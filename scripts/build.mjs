#!/usr/bin/env node
/**
 * Build src/index.ts into dist/index.js the way μClient bundles extensions (clients/web/build/muExtensions.ts
 * and the dev server): ESM, es2022, `vue`, `@muclient/sdk` and `@muclient/ui` external (the host's import
 * map supplies them), everything else bundled. Then check the `muclient` manifest with the host's rules.
 *
 * Lazy modules (SDK 1.13, `muclient.modules`, loaded with `mu.modules.load`): each listed `dist/<name>.js` is built
 * the same way from `src/<name>.ts` (or `.js`), as its own file. Put a heavy dependency there so the entry stays
 * small. With the object form (path → sha256) the build writes the new hashes into package.json.
 *
 *   node scripts/build.mjs            build + check
 *   node scripts/build.mjs --check    check the manifest only
 *   node scripts/build.mjs --sourcemap
 *
 * ext-wristpad: the published bundle swaps src/demo.ts (the dev-only `?wpdemo` fixture feed) for src/demo-off.ts,
 * so neither the demo code nor the synthetic fixtures ship. `npm run dev` serves src/ as it is.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateManifest } from './manifest.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const EXTERNAL = ['vue', '@muclient/sdk', '@muclient/ui'];
const args = new Set(process.argv.slice(2));

/** The source of a lazy module: `dist/a/b.js` → `src/a/b.ts` (or .js, .mts). Null when there is none. */
export function moduleSource(path) {
  const stem = path.replace(/^dist\//, 'src/').replace(/\.m?js$/, '');
  for (const ext of ['.ts', '.mts', '.js', '.mjs']) if (existsSync(join(ROOT, stem + ext))) return stem + ext;
  return null;
}

const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));

/**
 * ext-wristpad app modules: each src/apps/<key>.messages.json lists that app's own `Wristpad.<Name>` messages
 * ({"Wristpad.MapGet": {"dir": "out", "schema": "schema/map/get.json"}}). They are merged into the Wristpad 1 package of
 * the manifest here (the core messages stay as written in package.json); two apps declaring one name is an error.
 */
export const CORE_MESSAGES = ['Wristpad.Status', 'Wristpad.Note', 'Wristpad.Result', 'Wristpad.Bank', 'Wristpad.Mail', 'Wristpad.Message',
  'Wristpad.Get', 'Wristpad.Light', 'Wristpad.Run', 'Wristpad.Stop', 'Wristpad.Open', 'Wristpad.Read', 'Wristpad.PhotoSet', 'Wristpad.PhotoGet', 'Wristpad.Photo'];
export function appMessages() {
  const dir = join(ROOT, 'src', 'apps'), out = {}, from = {};
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.messages.json')).sort()) {
    const frag = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    for (const [k, v] of Object.entries(frag)) {
      if (CORE_MESSAGES.includes(k) || from[k]) throw new Error(`src/apps/${f}: ${k} is already declared${from[k] ? ` by ${from[k]}` : ' by the pad'}`);
      if (!/^Wristpad\.[A-Z][A-Za-z]+$/.test(k)) throw new Error(`src/apps/${f}: ${k} is not Wristpad.<Name>`);
      if (!v || (v.dir !== 'in' && v.dir !== 'out') || typeof v.schema !== 'string' || !existsSync(join(ROOT, v.schema))) throw new Error(`src/apps/${f}: ${k} needs dir in|out and an existing schema file`);
      out[k] = v; from[k] = f;
    }
  }
  return out;
}
{
  const g = pkg.muclient.contributes.gmcp[0];
  const merged = {};
  for (const k of CORE_MESSAGES) if (g.messages[k]) merged[k] = g.messages[k];
  let extra;
  try { extra = appMessages(); } catch (e) { console.error(e.message); process.exit(1); }
  Object.assign(merged, extra);
  if (JSON.stringify(merged) !== JSON.stringify(g.messages)) {
    g.messages = merged;
    writeFileSync(join(ROOT, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`);
    console.log(`package.json: Wristpad 1 now lists ${Object.keys(merged).length} messages`);
  }
}
let m;
try { m = validateManifest(pkg); } catch (e) { console.error(`package.json: ${e.message}`); process.exit(1); }

if (!args.has('--check')) {
  const { build } = await import('esbuild');
  /** src/demo.ts → src/demo-off.ts in the published bundle. */
  const noDemo = { name: 'no-demo', setup(b) { b.onResolve({ filter: /^\.\/demo$/ }, (a) => (a.importer.endsWith(join('src', 'index.ts')) ? { path: join(ROOT, 'src', 'demo-off.ts') } : undefined)); } };
  const one = async (src, outRel) => {
    const t0 = Date.now();
    const r = await build({
      entryPoints: [join(ROOT, src)], bundle: true, format: 'esm', target: 'es2022', write: false,
      external: EXTERNAL, legalComments: 'none', sourcemap: args.has('--sourcemap') ? 'inline' : false,
      logLevel: 'warning', absWorkingDir: ROOT, plugins: [noDemo],
    });
    const out = join(ROOT, outRel);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, r.outputFiles[0].contents);
    console.log(`built ${outRel} (${r.outputFiles[0].contents.length} bytes, ${Date.now() - t0} ms)`);
    return r.outputFiles[0].contents;
  };
  await one(m.source, m.entry);
  const pins = {};
  for (const p of Object.keys(m.modules ?? {})) {
    const src = moduleSource(p);
    if (!src) { console.error(`${p} is listed in muclient.modules, but there is no source for it (${p.replace(/^dist\//, 'src/').replace(/\.m?js$/, '.ts')}).`); process.exit(1); }
    pins[p] = createHash('sha256').update(await one(src, p)).digest('hex');
  }
  // The object form carries hashes: keep them in step with what was just built.
  const raw = pkg.muclient.modules;
  if (raw && !Array.isArray(raw) && typeof raw === 'object' && Object.keys(pins).some((p) => raw[p] !== pins[p])) {
    pkg.muclient.modules = { ...raw, ...pins };
    writeFileSync(join(ROOT, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
    console.log('pinned muclient.modules in package.json');
  }
}
for (const [p, h] of Object.entries(m.wasm ?? {})) {
  if (!existsSync(join(ROOT, p))) console.warn(`note: ${p} is listed in muclient.wasm but not built yet (npm run build:wasm)`);
  else if (!h) console.warn(`note: ${p} has no sha256 in muclient.wasm; npm run build:wasm pins it`);
}
console.log(`manifest ok: ${m.id} ${m.version} (api ${m.api})`);
