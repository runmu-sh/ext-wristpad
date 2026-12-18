/** The shared test harness: the headless μClient host, a happy-dom document, the source loader and the panel setup. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Window } from 'happy-dom';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
function find() {
  if (process.env.MUCLIENT_DEV_TEST) return process.env.MUCLIENT_DEV_TEST;
  try { return createRequire(join(ROOT, 'package.json')).resolve('@runmu.sh/dev/test'); } catch { /* next */ }
  throw new Error('@runmu.sh/dev/test was not found. Run npm install (it is in the @runmu.sh/dev devDependency).');
}
export const { createHost } = await import(pathToFileURL(find()).href);
export const { validate } = await import('./schema.mjs');

export const win = new Window({ url: 'http://localhost/' });
for (const k of ['window', 'document', 'HTMLElement', 'Node', 'MouseEvent', 'KeyboardEvent', 'Event', 'Element', 'SVGElement']) globalThis[k] = k === 'window' ? win : win[k];

/** The pure exports and the fixtures, bundled with esbuild (the SDK import stubbed). */
export async function loadSource(entry, { realSdk = false } = {}) {
  const { build } = await import('esbuild');
  const r = await build({
    entryPoints: [join(ROOT, entry)], bundle: true, format: 'esm', write: false, platform: 'neutral', target: 'es2022', absWorkingDir: ROOT,
    plugins: realSdk ? [] : [{ name: 'sdk', setup(b) { b.onResolve({ filter: /^@muclient\/sdk$/ }, () => ({ path: 'sdk', namespace: 'sdk' })); b.onLoad({ filter: /.*/, namespace: 'sdk' }, () => ({ contents: 'export const defineExtension = (d) => d; export const h = () => null;', loader: 'js' })); } }],
  });
  return import(`data:text/javascript;base64,${Buffer.from(r.outputFiles[0].contents).toString('base64')}`);
}
export const M = await loadSource('src/index.ts');
export const F = await loadSource('src/fixtures.ts');
export const { FIXTURES, NOTE, BANK, MAIL, MESSAGE, RESULT_FAIL, FIXTURE_NOW } = F;
export const PKG = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
export const MSGS = PKG.muclient.contributes.gmcp[0].messages;
export const schemaOf = (name) => JSON.parse(readFileSync(join(ROOT, MSGS[name].schema), 'utf8'));
export const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
export const clone = (x) => structuredClone(x);

export async function setup({ sized = false, settings = {}, owner = true, panels = {} } = {}) {
  const host = createHost({ root: ROOT, sessions: [{ id: 's1', worldId: 'w1' }], settings });
  const badges = [], touches = [], sizes = [], announced = [];
  host.mu.panels.badge = (id, b, sid) => badges.push([id, b, sid]);
  host.mu.panels.touch = (id, sid) => touches.push([id, sid]);
  // The test host's stubs answer any name with a function: say plainly which host this is.
  if (sized) host.mu.panels.size = (id, s, sid) => { sizes.push([id, s, sid]); return true; };
  else Object.defineProperty(host.mu.panels, 'size', { value: undefined, configurable: true, writable: true });
  host.mu.prefs.get = () => false;
  host.mu.effects.owner = () => owner;
  host.mu.a11y.announce = (text) => announced.push(text);
  for (const [k, v] of Object.entries(panels)) host.mu.panels[k] = v;
  await host.load('src/index.ts');
  const mount = (sid = 's1') => {
    const el = document.createElement('div');
    document.body.append(el);
    const off = host.panels.get('wristpad').mount(el, { sid, worldId: 'w1', params: {} });
    const q = (s) => el.querySelector(s);
    const all = (s) => [...el.querySelectorAll(s)];
    const click = (s) => { const b = typeof s === 'string' ? q(s) : s; assert.ok(b, `no ${s}`); b.dispatchEvent(new win.MouseEvent('click', { bubbles: true })); };
    return { el, q, all, click, off };
  };
  const gmcpOut = (pkg) => host.sends('gmcp').filter((s) => !pkg || s.pkg === pkg);
  return { host, mount, badges, touches, sizes, announced, gmcpOut };
}

