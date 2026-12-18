/**
 * `npm test`: the extension in the headless μClient host (@runmu.sh/dev/test) with a happy-dom document for the
 * panel. Every payload is SYNTHETIC (src/fixtures.ts): no real player names, handles or game data.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, win, loadSource, createHost, validate, M, F, FIXTURES, NOTE, BANK, MAIL, MESSAGE, RESULT_FAIL, FIXTURE_NOW, PKG, MSGS, schemaOf, tick, clone, setup } from './harness.mjs';

// ─── manifest and schemas ───

test('manifest: id, activation, the Wristpad 1 package with a schema for every CONTRACT message', () => {
  const m = PKG.muclient;
  assert.equal(PKG.name, '@runmu.sh/ext-wristpad');
  assert.equal(PKG.version, '0.2.1');
  assert.equal(m.id, 'wristpad');
  assert.equal(m.displayName, 'Torchship Wristpad Companion');
  assert.deepEqual(m.activation, ['onGmcp:Wristpad']);
  assert.deepEqual(m.capabilities, ['send-commands', 'files']);
  assert.equal(m.publisher, 'bitmuse');
  assert.deepEqual(m.contributes.storage.world, ['fold', 'screen']);
  assert.equal(m.contributes.gmcp[0].package, 'Wristpad 1');
  const want = { 'Wristpad.Status': 'in', 'Wristpad.Note': 'in', 'Wristpad.Result': 'in', 'Wristpad.Bank': 'in', 'Wristpad.Mail': 'in', 'Wristpad.Message': 'in',
    'Wristpad.Get': 'out', 'Wristpad.Light': 'out', 'Wristpad.Run': 'out', 'Wristpad.Stop': 'out', 'Wristpad.Open': 'out', 'Wristpad.Read': 'out',
    'Wristpad.PhotoSet': 'out', 'Wristpad.PhotoGet': 'out', 'Wristpad.Photo': 'in' };
  // Each app's own messages (src/apps/<key>.messages.json), merged in by the build: run `npm run build` after adding one.
  for (const f of readdirSync(join(ROOT, 'src', 'apps')).filter((f) => f.endsWith('.messages.json')))
    for (const [k, v] of Object.entries(JSON.parse(readFileSync(join(ROOT, 'src', 'apps', f), 'utf8')))) { assert.equal(want[k], undefined, `${k} twice`); want[k] = v.dir; }
  assert.deepEqual(Object.fromEntries(Object.entries(MSGS).map(([k, v]) => [k, v.dir])), want);
  for (const v of Object.values(MSGS)) assert.ok(existsSync(join(ROOT, v.schema)), v.schema);
  // chrome/width are runtime-only (CONTRACT "Host change").
  for (const p of m.contributes.panels) { assert.equal(p.chrome, undefined); assert.equal(p.width, undefined); }
});

test('schemas: every fixture validates, and broken payloads do not', () => {
  for (const [name, st] of Object.entries(FIXTURES)) assert.equal(validate(schemaOf('Wristpad.Status'), st), null, name);
  assert.equal(validate(schemaOf('Wristpad.Note'), NOTE), null);
  assert.equal(validate(schemaOf('Wristpad.Result'), RESULT_FAIL), null);
  assert.equal(validate(schemaOf('Wristpad.Bank'), BANK), null);
  assert.equal(validate(schemaOf('Wristpad.Mail'), MAIL), null);
  assert.equal(validate(schemaOf('Wristpad.Message'), MESSAGE), null);
  assert.equal(validate(schemaOf('Wristpad.Get'), {}), null);
  assert.equal(validate(schemaOf('Wristpad.Light'), { on: true }), null);
  assert.equal(validate(schemaOf('Wristpad.Light'), {}), null);
  for (const k of ['Wristpad.Run', 'Wristpad.Stop', 'Wristpad.Open']) assert.equal(validate(schemaOf(k), { app: 'gigs' }), null);
  assert.equal(validate(schemaOf('Wristpad.Read'), { n: 2 }), null);
  assert.equal(validate(schemaOf('Wristpad.PhotoSet'), { data: 'data:image/jpeg;base64,/9j/' }), null);
  assert.ok(validate(schemaOf('Wristpad.PhotoSet'), {}));
  assert.equal(validate(schemaOf('Wristpad.PhotoGet'), {}), null);
  assert.equal(validate(schemaOf('Wristpad.PhotoGet'), { key: 'k1' }), null);
  assert.equal(validate(schemaOf('Wristpad.Photo'), { key: '', token: 'ab12', data: 'data:image/png;base64,AA==' }), null);
  assert.ok(validate(schemaOf('Wristpad.Photo'), { key: '' }));
  assert.equal(validate(schemaOf('Wristpad.Result'), { action: 'photoset', ok: true, text: '', photo: 'ab12' }), null);
  assert.equal(validate(schemaOf('Wristpad.Status'), { ...FIXTURES.pro, account: { ...FIXTURES.pro.account, photo: 'ab12' } }), null);
  assert.ok(validate(schemaOf('Wristpad.Status'), { pad: {} }));
  assert.ok(validate(schemaOf('Wristpad.Status'), { ...FIXTURES.pro, carrier: { state: 'sideways' } }));
  assert.ok(validate(schemaOf('Wristpad.Read'), { n: 'one' }));
  assert.ok(validate(schemaOf('Wristpad.Open'), {}));
});

test('fixtures are synthetic: none of the CONTRACT example names, handles or ids', () => {
  const all = JSON.stringify([FIXTURES, NOTE, BANK, MAIL, MESSAGE]);
  for (const real of ['Vesper', '7Kq2x91a', '4hbt20', '509D8w79', '1081']) assert.ok(!all.includes(real), real);
});

// ─── normalizers ───

test('statusOf: the contract shape, defaults, clamps and the unavailable case', () => {
  const st = M.statusOf(FIXTURES.refurb);
  assert.equal(st.available, true);
  assert.equal(st.pad.family, 'refurbished');
  assert.equal(st.pad.ports_sealed, 1);
  assert.equal(st.carrier.state, 'black');
  assert.equal(st.apps.length, 8);
  assert.equal(st.apps.find((a) => a.key === 'messages').badge, 2);
  assert.equal(st.apps.find((a) => a.key === 'gigs').why, '');
  assert.equal(st.latest.length, 3);
  assert.equal(st.bank, null);
  assert.equal(st.clock.rate, 2);
  assert.equal(M.statusOf(null), null);
  assert.equal(M.statusOf({}), null);
  assert.equal(M.statusOf({ available: 'yes' }), null);
  const off = M.statusOf(FIXTURES.nopad);
  assert.equal(off.available, false);
  assert.equal(off.pad, null);
  assert.equal(off.carrier.state, 'nosignal');
  assert.equal(off.error, 'You are not wearing a wristpad.');
  assert.equal(off.pads.length, 1);
  const odd = M.statusOf({ available: true, pad: { label: 'Mil-Spec Wristpad', family: 'MILSPEC', ports: 2, ports_used: 9, condition: 'bent' }, carrier: { state: 'weird' }, apps: [{ key: '' }, { key: 'X', state: 'odd' }], latest: [1, 2, 3, 4, 5].map((i) => ({ text: `t${i}` })), light: { fitted: false, on: true } });
  assert.equal(odd.pad.family, 'milspec');
  assert.equal(odd.pad.ports_used, 2);
  assert.equal(odd.pad.condition, 'good');
  assert.equal(odd.carrier.state, 'nosignal');
  assert.deepEqual(odd.apps.map((a) => [a.key, a.state]), [['x', 'stopped']]);
  assert.equal(odd.latest.length, 3);
  assert.equal(odd.light.on, false, 'no light when none is fitted');
});

test('familyOf reads an unknown family from the label', () => {
  assert.equal(M.familyOf('', 'Courier Wristpad'), 'courier');
  assert.equal(M.familyOf('nonsense', 'Cyberpad'), 'cyberpad');
  assert.equal(M.familyOf(undefined, 'Some Pad'), 'standard');
});

test('note, result, bank, mail and message normalizers', () => {
  assert.deepEqual(M.noteOf(NOTE), { app: 'messages', kind: 'mail', text: NOTE.text, when: NOTE.when });
  assert.equal(M.noteOf({ text: '  ' }), null);
  assert.deepEqual(M.resultOf(RESULT_FAIL), { ...RESULT_FAIL, app: '' });
  // The additive keys the server sends (CONTRACT "Additive keys"): app on Run/Stop/Open, on for Light.
  assert.deepEqual(M.resultOf({ action: 'run', app: 'TexEd', ok: false, text: 'x' }), { action: 'run', app: 'texed', ok: false, text: 'x' });
  assert.deepEqual(M.resultOf({ action: 'light', ok: true, on: true, text: '' }), { action: 'light', app: '', ok: true, on: true, text: '' });
  // A stray escape sequence never shows raw.
  assert.equal(M.noteOf({ kind: 'text', text: '[TEXT] \u001b[1mAb12Cd34\u001b[0m: hi' }).text, '[TEXT] Ab12Cd34: hi');
  assert.equal(M.noteBody({ kind: 'text', text: '[TEXT] Ab12Cd34: hi' }), 'Ab12Cd34: hi', 'the tag the label already says is left off');
  assert.equal(M.noteBody({ kind: 'notice', text: '[MAIL] x' }), '[MAIL] x');
  assert.equal(M.noteBody({ kind: 'storage', text: 'STORAGE FULL' }), 'STORAGE FULL');
  assert.equal(M.resultOf({ action: 'x' }), null);
  const b = M.bankOf(BANK);
  assert.equal(b.accounts.length, 2);
  assert.equal(b.log[0].amount, '+1,200');
  assert.equal(M.bankOf({}), null);
  const m = M.mailOf(MAIL);
  assert.equal(m.stored, 3);
  assert.equal(m.rows[1].from, 'Tamsin Reyes');
  assert.equal(M.mailOf({ rows: [{ n: 0 }, { n: 4, unread: true }] }).unread, 1);
  assert.equal(m.rows[0].dir, 'in');
  const out = M.mailOf({ rows: [{ n: 1, kind: 'text', dir: 'out', from: 'Me', to: 'Zz99Yy88', status: 'held', subject: 'on my way', unread: true }] }).rows[0];
  assert.deepEqual([out.dir, out.to, out.status, out.unread], ['out', 'Zz99Yy88', 'held', false], 'outgoing: to and status, never unread');
  assert.equal(M.messageOf(MESSAGE).body, MESSAGE.body);
  assert.deepEqual((({ dir, to, status }) => [dir, to, status])(M.messageOf({ n: 2, dir: 'out', to: 'Zz99Yy88', status: 'delivered', body: 'b' })), ['out', 'Zz99Yy88', 'delivered']);
  assert.equal(M.messageOf({ n: 0 }), null);
});

test('clock: ctime offset, ticking at rate, formatting in UTC', () => {
  const c = M.clockOf({ ic: 12476106020, real: 1797558810, rate: 2, text: 'Sun May 09 02:48:56 2365' });
  const at = (ms) => M.icNow(c, ms);
  assert.equal(M.hhmm(at(1797558810 * 1000)), '02:48');
  assert.equal(M.dateLine(at(1797558810 * 1000)), 'Sun May 09 2365');
  // 30 real seconds at rate 2 is a minute of IC time.
  assert.equal(M.hhmm(at((1797558810 + 30) * 1000)), '02:49');
  // A game in another zone: the text says 04:48 for the same ic; the client follows the text.
  const z = M.clockOf({ ic: 12476106020, real: 1797558810, rate: 2, text: 'Sun May 09 04:48:56 2365' });
  assert.equal(M.hhmm(M.icNow(z, 1797558810 * 1000)), '04:48');
  assert.equal(M.ctimeSeconds('nonsense'), null);
  assert.equal(M.clockOf({ ic: 'x' }), null);
});

test('client rules: shell, wear and backlight from family and condition', () => {
  const pad = (family, condition = 'good') => M.padOf({ label: 'x', family, condition });
  assert.deepEqual(['standard', 'refurbished', 'pro', 'slimline', 'rugged', 'milspec', 'courier', 'cyberpad'].map((f) => M.shellOf(pad(f))),
    ['polymer', 'yellowed', 'gunmetal', 'gunmetal', 'orange', 'olive', 'black', 'bare']);
  assert.equal(M.wearOf(pad('refurbished')), 'salvaged');
  for (const c of ['damaged', 'critical', 'wrecked']) assert.equal(M.wearOf(pad('pro', c)), 'salvaged');
  assert.equal(M.wearOf(pad('pro', 'worn')), 'used');
  assert.equal(M.wearOf(pad('standard')), 'salvaged');
  for (const f of ['pro', 'slimline', 'milspec', 'courier', 'rugged']) assert.equal(M.wearOf(pad(f)), 'clean', f);
  assert.equal(M.padBacklight(pad('milspec')), 'green');
  assert.equal(M.padBacklight(pad('standard')), 'amber');
});

test('ports, the storage meter and tiles', () => {
  assert.equal(M.portRow(M.padOf({ label: 'x', family: 'refurbished', ports: 2, ports_used: 2, ports_sealed: 1 })), 'ppx');
  assert.equal(M.portRow(M.padOf({ label: 'x', family: 'pro', ports: 4, ports_used: 1 })), 'pooo');
  assert.equal(M.portRow(M.padOf({ label: 'x', family: 'cyberpad', ports: 2 })), '');
  assert.equal(M.storageSegments({ free: 2500, total: 2500 }), '........');
  assert.equal(M.storageSegments({ free: 0, total: 2500 }), 'gggggaar');
  assert.equal(M.storageSegments({ free: 1250, total: 2500 }), 'gggg....');
  assert.equal(M.storageSegments(null), '........');
  const many = Array.from({ length: 11 }, (_, i) => ({ key: `a${i}`, title: `A${i}`, state: i === 10 ? 'running' : 'nomodule', why: '', badge: i === 9 ? 1 : 0 }));
  const t = M.tilesOf(many);
  assert.equal(t.length, 9);
  assert.equal(t[8].key, 'device');
  assert.ok(t.some((x) => x.key === 'a9') && t.some((x) => x.key === 'a10'));
  assert.equal(M.agoOf(0), '');
  assert.equal(M.agoOf(1000, 1000 * 1000 + 10_000), 'now');
  assert.equal(M.agoOf(1000, (1000 + 600) * 1000), '10 min');
});

// ─── the panel in the host ───

test('declares Wristpad 1 and registers a framed right-top panel on a host without panels.size', async () => {
  const { host } = await setup();
  assert.ok(host.calls.some((c) => c.path === 'gmcp.supports' && c.args[0].includes('Wristpad 1')));
  const spec = host.panels.get('wristpad');
  assert.equal(spec.defaultPosition, 'right-top');
  assert.equal(spec.chrome, undefined);
  assert.deepEqual(host.settingsSchema.items.map((i) => i.key), ['backlight', 'steady', 'wear', 'alerts']);
  await host.unload();
});

test('on a host with panels.size: bare, left, 392px; folding resizes the column to 72 and back', async () => {
  const { host, mount, sizes } = await setup({ sized: true });
  const spec = host.panels.get('wristpad');
  assert.equal(spec.chrome, 'bare');
  assert.equal(spec.defaultPosition, 'left');
  assert.deepEqual(spec.width, { initial: 392, min: 80, max: 480 });
  assert.equal(spec.grip, false, 'no host grip strip: the cap screw is the close');
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.refurb);
  const p = mount();
  const close = p.q('[data-testid=wp-close]');
  assert.ok(close, 'the right cap screw is a button');
  assert.equal(close.getAttribute('aria-label'), 'Close the wristpad panel');
  assert.ok(close.querySelector('.screw'));
  p.click(close);
  assert.ok(host.calls.some((c) => c.path === 'panels.close' && c.args[0] === 'wristpad'));
  sizes.length = 0;
  p.click('[data-testid=wp-latch]');
  assert.equal(p.q('.wp').getAttribute('data-fold'), 'folded');
  assert.deepEqual(sizes.at(-1)[1], { width: 80, min: 80, max: 80 });
  p.click('[data-testid=wp-latch]');
  assert.deepEqual(sizes.at(-1)[1], { width: 392, min: 300, max: 480 });
  p.off(); await host.unload();
});

test('LCD states: disconnected, waiting and no pad', async () => {
  const { host, mount } = await setup();
  const p = mount();
  assert.ok(p.q('[data-testid=wp-waiting]'), 'waiting before the first status');
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.nopad);
  assert.ok(p.q('[data-testid=wp-nopad]'));
  assert.match(p.q('[data-testid=wp-nopad]').textContent, /not wearing a wristpad/);
  assert.match(p.q('[data-testid=wp-nopad]').textContent, /Standard Wristpad/);
  host.setState('s1', 'disconnected');
  assert.ok(p.q('[data-testid=wp-disconnected]'));
  const nos = mount(null);
  assert.ok(nos.q('[data-testid=wp-disconnected]'));
  p.off(); nos.off(); await host.unload();
});

test('home: case, cap, ID card, link line, feed, grid and the serial plate (refurbished, salvaged)', async () => {
  const { host, mount, touches, badges } = await setup();
  host.gmcp('s1', 'Char.Name', { name: 'Ada Quill', fullname: 'Ada Quill' });
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.refurb);
  const p = mount();
  const wp = p.q('.wp');
  assert.equal(wp.getAttribute('data-shell'), 'yellowed');
  assert.equal(wp.getAttribute('data-wear'), 'salvaged');
  assert.equal(wp.getAttribute('data-backlight'), 'amber');
  assert.equal(p.q('[data-testid=wp-model]').textContent, 'Refurbished Wristpad');
  assert.equal(p.q('[data-testid=wp-name]').textContent, 'Ada Quill');
  assert.match(p.q('[data-testid=wp-link]').textContent, /Black/);
  assert.match(p.q('[data-testid=wp-link]').textContent, /21 min ago|20 min ago|Synced/);
  assert.ok(p.q('[data-testid=wp-black]'), 'BLACK in the status bar');
  assert.ok(p.q('.sig.black'));
  assert.equal(p.all('[data-testid=wp-feed-row]').length, 3);
  const tiles = p.all('[data-testid=wp-app]');
  assert.equal(tiles.length, 9);
  assert.equal(tiles.at(-1).getAttribute('data-app'), 'device');
  assert.equal(p.q('[data-app=radio]').getAttribute('data-state'), 'nomodule');
  assert.equal(p.q('[data-app=bankcorp]').getAttribute('data-state'), 'blocked');
  assert.equal(p.q('[data-app=messages] [data-testid=wp-badge]').textContent, '2');
  assert.match(p.q('[data-app=messages]').getAttribute('aria-label'), /2 new/);
  // ports: one plugged, one open, one epoxied
  assert.deepEqual(p.all('[data-testid=wp-ports] i').map((i) => i.className), ['p', '', 'x']);
  assert.equal(p.q('[data-testid=wp-plate]').textContent, 'ID zz01ab');
  // the light pip: fitted, off
  assert.equal(p.q('[data-testid=wp-light]').getAttribute('aria-pressed'), 'false');
  // storage meter: 2080 of 2500 used, 83%
  assert.match(p.q('[data-testid=wp-storage]').getAttribute('aria-label'), /83%/);
  assert.deepEqual(touches, [['wristpad', 's1']]);
  assert.deepEqual(badges.at(-1), ['wristpad', { count: 3 }, 's1']);
  p.off(); await host.unload();
});

test('a clean pro pad: gunmetal, clean, linked, lit, no epoxy; a borrowed standard pad', async () => {
  const { host, mount } = await setup();
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  const p = mount();
  const wp = p.q('.wp');
  assert.equal(wp.getAttribute('data-shell'), 'gunmetal');
  assert.equal(wp.getAttribute('data-wear'), 'clean');
  assert.equal(wp.getAttribute('data-backlight'), 'ice');
  assert.ok(p.q('.sig.linked'));
  assert.equal(p.q('[data-testid=wp-black]'), null);
  assert.equal(p.q('[data-testid=wp-light]').getAttribute('aria-pressed'), 'true');
  assert.ok(!p.all('[data-testid=wp-ports] i').some((i) => i.className === 'x'));
  assert.equal(p.q('[data-testid=wp-name]').textContent, 'Kd83Pq1z', 'no Char.Name: the handle');
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.standard);
  assert.equal(p.q('[data-testid=wp-name]').textContent, 'Borrowed pad');
  assert.equal(p.q('[data-testid=wp-light]'), null, 'no pip without a light');
  assert.equal(p.q('.wp').getAttribute('data-wear'), 'salvaged', 'a street pad shows its repairs');
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.cyber);
  assert.equal(p.q('.wp').getAttribute('data-shell'), 'bare');
  assert.equal(p.q('[data-testid=wp-ports]'), null, 'a cyberpad has no ports');
  p.off(); await host.unload();
});

test('settings: backlight override, show wear off, reduce flicker sets steady', async () => {
  const { host, mount } = await setup({ settings: { backlight: 'green', wear: false, steady: true } });
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.refurb);
  const p = mount();
  const wp = p.q('.wp');
  assert.equal(wp.getAttribute('data-backlight'), 'green');
  assert.equal(wp.getAttribute('data-wear'), 'clean');
  assert.ok(wp.hasAttribute('data-steady'));
  assert.ok(!wp.classList.contains('booting'), 'no boot flash while steady');
  p.off(); await host.unload();
});

test('the light pip sends Wristpad.Light with the new state', async () => {
  const { host, mount, gmcpOut } = await setup();
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.refurb);
  const p = mount();
  p.click('[data-testid=wp-light]');
  assert.deepEqual(gmcpOut('Wristpad.Light').map((s) => s.data), [{ on: true }]);
  p.off(); await host.unload();
});

test('tiles: Open for pad programs, a refusal for blocked ones, Spacebook drawn on the pad', async () => {
  const opened = [];
  const { host, mount, gmcpOut } = await setup({ panels: { open: (id, params, o) => opened.push([id, o]) } });
  // A program with no pad screen (no app module) still opens on the pad: an invented one stands in for it, since the
  // fixture's programs all get their own screens.
  const st = clone(FIXTURES.refurb);
  st.apps = st.apps.map((a) => (a.key === 'outfit' ? { key: 'calc', title: 'Calculator', state: 'running' } : a));
  host.gmcp('s1', 'Wristpad.Status', st);
  const p = mount();
  // The Gigs app draws on the pad now (src/apps/gigs.ts): its stopped program shows the stopped screen, no Open.
  p.click('[data-app=gigs]');
  assert.ok(p.q('[data-testid=gigs-stopped]'));
  p.click('[data-testid=wp-key-home]');
  p.click('[data-app=calc]');
  assert.deepEqual(gmcpOut('Wristpad.Open').map((s) => s.data), [{ app: 'calc' }]);
  // Open waits for the game: ok → "opened"; a refusal → only the game's words, never both.
  assert.equal(p.all('[data-testid=wp-toast]').length, 0);
  host.gmcp('s1', 'Wristpad.Result', { action: 'open', app: 'calc', ok: true, text: '' });
  assert.match(p.q('[data-testid=wp-toasts]').textContent, /Calculator: opened on your pad/);
  p.click('[data-app=map]');
  assert.ok(p.q('[data-testid=map-stopped]'));
  p.click('[data-testid=wp-key-home]');
  // A Run refusal is labeled with the program, not the action word.
  host.gmcp('s1', 'Wristpad.Result', { action: 'run', app: 'gigs', ok: false, text: 'Not enough compute.' });
  assert.equal(p.all('[data-testid=wp-toast] .tk').at(-1).textContent, 'Gigs');
  p.click('[data-app=radio]');
  assert.equal(gmcpOut('Wristpad.Open').length, 1, 'a nomodule tile does not send');
  assert.match(p.q('[data-testid=wp-toasts]').textContent, /no radio module/);
  // Spacebook is drawn on the pad now (src/apps/spacebook.ts): no Open, it asks the game for the book instead.
  p.click('[data-app=spacebook]');
  await tick();
  assert.equal(gmcpOut('Wristpad.Open').length, 1, 'the Spacebook tile does not run it on the pad');
  assert.ok(p.q('[data-testid=sb-loading]'), 'the Spacebook screen is on the pad');
  assert.deepEqual(gmcpOut('Spacebook.Get').map((s) => s.data), [{}]);
  p.off(); await host.unload();
});

test('Spacebook and the Mesh Board draw on the pad and each offers its own panel when its extension answers ctx.api', async () => {
  const host = createHost({ root: ROOT, sessions: [{ id: 's1', worldId: 'w1' }] });
  Object.defineProperty(host.mu.panels, 'size', { value: undefined, configurable: true, writable: true });
  host.mu.prefs.get = () => false;
  const opened = [];
  host.mu.panels.open = (id, params, o) => opened.push([id, o]);
  // Load with a ctx whose api resolves (as the real host does for an installed extension).
  const mod = await loadSource('src/index.ts', { realSdk: true });
  const def = mod.default;
  const subs = [];
  def.activate({ id: 'wristpad', version: '0.1.0', mu: host.mu, subscriptions: { push: (...d) => subs.push(...d) }, api: async (id) => ({ id }) });
  const el = document.createElement('div');
  document.body.append(el);
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  // The panel spec registered through host.mu.panels.register lands in host.panels.
  const off = host.panels.get('wristpad').mount(el, { sid: 's1', worldId: 'w1', params: {} });
  el.querySelector('[data-app=spacebook]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  host.gmcp('s1', 'Spacebook.List', { self: { name: 'Juniper Ash', blurb: '', public: false, share_friends: true, portrait: '' }, pending: [], buddies: [] });
  assert.ok(el.querySelector('[data-testid=sb-people]'), 'the Spacebook screen is on the pad');
  assert.deepEqual(opened.map(([id]) => id), [], 'the Spacebook tile no longer opens the panel');
  el.querySelector('[data-testid=sb-panel]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  await tick();
  el.querySelector('[data-testid=wp-key-home]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  // The Mesh Board draws on the pad now (Mesh.Get), whether or not the Mesh panel is installed; its panel is one key away.
  el.querySelector('[data-app=board]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  await tick();
  assert.deepEqual(opened.map(([id, o]) => [id, o.focus]), [['spacebook', true]]);
  assert.equal(host.sends('gmcp').filter((s) => s.pkg === 'Mesh.Get').length, 1);
  assert.ok(el.querySelector('[data-testid=mb-feed]'), 'the Mesh Board is on the pad');
  el.querySelector('[data-testid=mb-own-panel]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  await tick();
  assert.deepEqual(opened.map(([id, o]) => [id, o.focus]), [['spacebook', true], ['mesh', true]]);
  assert.equal(host.sends('gmcp').filter((s) => s.pkg === 'Wristpad.Open').length, 0);
  off();
  for (const d of subs) { try { typeof d === 'function' ? d() : d?.dispose?.(); } catch { /* */ } }
});

test('Back goes back one screen; Home goes home; Alerts opens the shade', async () => {
  const { host, mount, gmcpOut } = await setup();
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  const p = mount();
  p.click('[data-app=device]');
  assert.ok(p.q('[data-testid=wp-device]'));
  p.click('[data-app]') ; // nothing: no tiles on the device screen
  p.click('[data-testid=wp-key-alerts]');
  assert.ok(p.q('[data-testid=wp-shade]'));
  assert.equal(p.q('[data-testid=wp-key-alerts]').getAttribute('aria-expanded'), 'true');
  p.click('[data-testid=wp-key-back]');
  assert.ok(p.q('[data-testid=wp-device]'), 'back to the device screen, not home');
  p.click('[data-testid=wp-key-back]');
  assert.ok(p.q('[data-testid=wp-home]'));
  p.click('[data-app=bankcorp]');
  assert.deepEqual(gmcpOut('Wristpad.Bank').map((s) => s.data), [{}]);
  p.click('[data-testid=wp-key-home]');
  assert.ok(p.q('[data-testid=wp-home]'));
  p.off(); await host.unload();
});

test('device screen: model, condition, encryption, ports, storage, compute, modules, carrier, programs, other pads', async () => {
  const { host, mount, gmcpOut } = await setup();
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.refurb);
  const p = mount();
  p.click('[data-app=device]');
  const t = p.q('[data-testid=wp-device]').textContent;
  for (const s of ['Refurbished Wristpad', 'Worn', 'Rating 1', '1 open, 1 in use, 1 sealed', '420u free of 2,500u', '4 of 4 cu in use', 'flashlight module', 'In the black', 'Standard Wristpad', 'Carried'])
    assert.ok(t.includes(s), s);
  const gigs = p.all('[data-testid=wp-prog]').find((r) => r.getAttribute('data-app') === 'gigs');
  p.click(gigs.querySelector('[data-testid=wp-runstop]'));
  const msgs = p.all('[data-testid=wp-prog]').find((r) => r.getAttribute('data-app') === 'messages');
  p.click(msgs.querySelector('[data-testid=wp-runstop]'));
  assert.deepEqual(gmcpOut().filter((s) => /Run|Stop/.test(s.pkg)).map((s) => [s.pkg, s.data.app]), [['Wristpad.Run', 'gigs'], ['Wristpad.Stop', 'messages']]);
  assert.equal(p.all('[data-testid=wp-prog]').find((r) => r.getAttribute('data-app') === 'radio').querySelector('[data-testid=wp-runstop]'), null);
  p.off(); await host.unload();
});

test('BankCorp: native and read-only from Wristpad.Bank; a refusal shows in place', async () => {
  const { host, mount } = await setup();
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  const p = mount();
  p.click('[data-app=bankcorp]');
  host.gmcp('s1', 'Wristpad.Bank', BANK);
  const b = p.q('[data-testid=wp-bank]');
  assert.ok(b);
  assert.equal(p.all('[data-testid=wp-acct]').length, 2);
  assert.match(p.all('[data-testid=wp-acct]')[0].textContent, /12,480 cats/);
  assert.equal(p.all('[data-testid=wp-ledger] li').length, 3);
  assert.equal(b.querySelectorAll('input, textarea, select').length, 0, 'read-only');
  p.click('[data-testid=wp-back]');
  p.click('[data-app=bankcorp]');
  host.gmcp('s1', 'Wristpad.Result', { action: 'bank', ok: false, text: 'BankCorp needs a carrier.' });
  assert.match(p.q('[data-testid=wp-bank-error]').textContent, /needs a carrier/);
  p.off(); await host.unload();
});

test('Messages: the list from Wristpad.Mail, reading one from Wristpad.Message', async () => {
  const { host, mount, gmcpOut } = await setup();
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  const p = mount();
  p.click('[data-app=messages]');
  assert.deepEqual(gmcpOut('Wristpad.Mail').map((s) => s.data), [{}]);
  host.gmcp('s1', 'Wristpad.Mail', MAIL);
  assert.equal(p.all('[data-testid=wp-mail-row]').length, 3);
  // The Messages app (src/apps/messages.ts) lists them newest first, as the design does; n stays the game's own number.
  assert.deepEqual(p.all('[data-testid=wp-mail-row]').map((r) => r.getAttribute('data-n')), ['3', '2', '1']);
  assert.ok(p.q('[data-testid=wp-mail-row][data-n="1"]').hasAttribute('data-unread'));
  assert.match(p.q('[data-testid=wp-mail]').textContent, /3 stored · 2 unread/);
  p.click('[data-testid=wp-mail-row][data-n="1"]');
  assert.deepEqual(gmcpOut('Wristpad.Read').map((s) => s.data), [{ n: 1 }]);
  host.gmcp('s1', 'Wristpad.Message', MESSAGE);
  // Game messages have no subject line ("subject" is the =msg preview): the app's header names the sender, as the design does.
  assert.equal(p.q('[data-testid=wp-msg-subject]').textContent, 'Dock Office');
  assert.equal(p.q('[data-testid=wp-msg-who]').textContent, 'From Dock Office');
  assert.match(p.q('[data-testid=wp-msg-body]').textContent, /Pay at the window/);
  p.click('[data-testid=wp-key-back]');
  assert.ok(p.q('[data-testid=wp-mail]'), 'back to the list');
  // An outgoing row says who it went to and how it stands, not "from" yourself.
  host.gmcp('s1', 'Wristpad.Mail', { ...MAIL, rows: [...MAIL.rows, { n: 4, kind: 'text', dir: 'out', from: 'Kd83Pq1z', to: 'Tamsin Reyes', status: 'held', when: 1, subject: 'on my way', unread: false }] });
  const out = p.q('[data-testid=wp-mail-row][data-n="4"]');
  assert.match(out.textContent, /To Tamsin Reyes/);
  assert.equal(out.querySelector('[data-testid=wp-mail-plate]').textContent, 'Held');
  p.click('[data-testid=wp-mail-row][data-n="4"]');
  host.gmcp('s1', 'Wristpad.Message', { n: 4, kind: 'text', dir: 'out', from: 'Kd83Pq1z', to: 'Tamsin Reyes', status: 'delivered', when: 1, subject: 'on my way', body: 'on my way' });
  assert.equal(p.q('[data-testid=wp-msg-who]').textContent, 'To Tamsin Reyes · Delivered');
  p.off(); await host.unload();
});

test('game text is text: markup in a payload is never parsed', async () => {
  const { host, mount } = await setup();
  const evil = '<img src=x onerror=alert(1)><b>bold</b>';
  host.gmcp('s1', 'Wristpad.Status', { ...clone(FIXTURES.pro), pad: { ...FIXTURES.pro.pad, label: evil }, latest: [{ app: 'messages', from: evil, kind: 'mail', text: evil, when: 1, read: false }] });
  const p = mount();
  assert.equal(p.el.querySelectorAll('img, [onerror]').length, 0);
  assert.ok(![...p.el.querySelectorAll('b')].some((b) => b.textContent === 'bold'), 'no <b> from the payload');
  assert.equal(p.q('[data-testid=wp-model]').textContent, evil);
  host.gmcp('s1', 'Wristpad.Note', { app: 'messages', kind: 'mail', text: evil, when: 1 });
  p.click('[data-testid=wp-key-alerts]');
  assert.equal(p.el.querySelectorAll('img').length, 0);
  assert.ok(p.q('[data-testid=wp-shade]').textContent.includes(evil));
  p.off(); await host.unload();
});

test('notes: a live note toasts on the LCD, joins the feed and shade, and replays are ignored', async () => {
  const { host, mount, badges, announced } = await setup();
  host.gmcp('s1', 'Wristpad.Note', NOTE);
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  const p = mount();
  assert.equal(p.all('[data-testid=wp-toast]').length, 0, 'a note before the mount is not toasted again');
  host.gmcp('s1', 'Wristpad.Note', { ...NOTE, text: 'A second note' });
  assert.equal(p.all('[data-testid=wp-toast]').length, 1);
  assert.match(p.q('[data-testid=wp-toast]').textContent, /A second note/);
  assert.match(p.all('[data-testid=wp-feed-row]')[0].textContent, /A second note/);
  assert.ok(p.q('[data-testid=wp-key-alerts]').hasAttribute('data-unseen'));
  assert.ok(announced.includes('A second note'));
  assert.equal(badges.at(-1)[1].count, 3 + 2, 'program badges plus unseen notes');
  const before = p.all('[data-testid=wp-feed-row]').map((r) => r.textContent);
  p.click('[data-testid=wp-key-alerts]');
  assert.equal(p.all('[data-testid=wp-note]').length, 2 + 2);
  assert.ok(!p.q('[data-testid=wp-key-alerts]').hasAttribute('data-unseen'), 'opening the shade clears unseen');
  p.click('[data-testid=wp-clear]');
  assert.equal(p.all('[data-testid=wp-note]').length, 2, 'clear all keeps the game\'s latest list');
  assert.ok(before.length);
  p.off(); await host.unload();
});

test('notes: a text that also lands in latest shows once, under its sender, with no [TEXT] tag', async () => {
  const { host, mount } = await setup();
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  const p = mount();
  const when = FIXTURES.pro.latest[0].when + 400;
  host.gmcp('s1', 'Wristpad.Note', { app: 'messages', kind: 'text', text: '[TEXT] Ab12Cd34: Second check.', when });
  assert.equal(p.all('[data-testid=wp-feed-row]').length, 3);
  assert.match(p.all('[data-testid=wp-feed-row]')[0].textContent, /^Ab12Cd34: Second check\./, 'a live note, tag left off');
  host.gmcp('s1', 'Wristpad.Status', { ...clone(FIXTURES.pro), latest: [{ app: 'messages', from: 'Ab12Cd34', kind: 'text', text: 'Second check.', when, read: false }, ...FIXTURES.pro.latest].slice(0, 3) });
  const rows = p.all('[data-testid=wp-feed-row]').map((r) => r.textContent);
  assert.equal(rows.filter((t) => t.includes('Second check.')).length, 1, 'the note and its latest row are one event');
  assert.match(rows[0], /^Ab12Cd34 Second check\./);
  p.click('[data-testid=wp-key-alerts]');
  assert.equal(p.all('[data-testid=wp-note]').filter((n) => n.textContent.includes('Second check.')).length, 1);
  assert.ok(M.sameEvent({ app: 'messages', kind: 'mail', text: '[MAIL] BankCorp: citation CR-1 has defaulted and been referred', when: 10 },
    { app: 'messages', from: 'BankCorp', kind: 'mail', text: 'BankCorp: citation CR-1 has def...', when: 12, read: false }), 'a trimmed preview matches');
  assert.ok(!M.sameEvent({ app: 'messages', kind: 'text', text: 'x: hi', when: 10 }, { app: 'messages', from: 'x', kind: 'text', text: 'hi', when: 60, read: false }), 'not when far apart');
  p.off(); await host.unload();
});

test('replay guard: Note, Result, Bank and Message delivered as replays do nothing', async () => {
  const host = createHost({ root: ROOT, sessions: [{ id: 's1', worldId: 'w1' }] });
  Object.defineProperty(host.mu.panels, 'size', { value: undefined, configurable: true, writable: true });
  host.mu.prefs.get = () => false;
  const ons = new Map();
  const realOn = host.mu.gmcp.on;
  host.mu.gmcp.on = (pkg, fn, o) => { ons.set(pkg, fn); return realOn(pkg, fn, o); };
  await host.load('src/index.ts');
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  const el = document.createElement('div');
  document.body.append(el);
  const off = host.panels.get('wristpad').mount(el, { sid: 's1', worldId: 'w1', params: {} });
  el.querySelector('[data-app=bankcorp]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  const meta = { replay: true, sid: 's1' };
  ons.get('Wristpad.Note')(NOTE, meta);
  ons.get('Wristpad.Result')(RESULT_FAIL, meta);
  ons.get('Wristpad.Bank')(BANK, meta);
  assert.equal(el.querySelectorAll('[data-testid=wp-toast]').length, 0);
  assert.equal(el.querySelector('[data-testid=wp-bank]'), null, 'a replayed bank answer is not shown');
  ons.get('Wristpad.Bank')(BANK, { replay: false, sid: 's1' });
  assert.ok(el.querySelector('[data-testid=wp-bank]'));
  off(); await host.unload();
});

test('alerts off: notes still land in the shade but do not toast', async () => {
  const { host, mount } = await setup({ settings: { alerts: false } });
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  const p = mount();
  host.gmcp('s1', 'Wristpad.Note', NOTE);
  assert.equal(p.all('[data-testid=wp-toast]').length, 0);
  p.click('[data-testid=wp-key-alerts]');
  assert.match(p.q('[data-testid=wp-shade]').textContent, /Dock Office: new message/);
  p.off(); await host.unload();
});

test('fold: rail with portrait, apps and badges; the hidden half is inert; aria-expanded; kept per world', async () => {
  const { host, mount } = await setup();
  // An invented program with no pad screen: a rail tap on it opens it on the pad and leaves the rail folded.
  const st = clone(FIXTURES.refurb);
  st.apps = st.apps.map((a) => (a.key === 'outfit' ? { key: 'calc', title: 'Calculator', state: 'running' } : a));
  host.gmcp('s1', 'Wristpad.Status', st);
  const p = mount();
  const latch = p.q('[data-testid=wp-latch]');
  assert.equal(latch.getAttribute('aria-expanded'), 'true');
  assert.ok(p.q('[data-testid=wp-mini]').hasAttribute('inert'));
  assert.ok(!p.q('[data-testid=wp-full]').hasAttribute('inert'));
  p.click(latch);
  assert.equal(latch.getAttribute('aria-expanded'), 'false');
  assert.ok(p.q('[data-testid=wp-full]').hasAttribute('inert'));
  assert.ok(!p.q('[data-testid=wp-mini]').hasAttribute('inert'));
  assert.equal(p.all('[data-testid=wp-rail-app]').length, 9);
  assert.equal(p.q('[data-testid=wp-rail-app][data-app=messages] .b').textContent, '2');
  assert.ok(p.q('.mport .sil'));
  // a note while folded opens the flyout beside the rail
  host.gmcp('s1', 'Wristpad.Note', NOTE);
  assert.ok(p.q('[data-testid=wp-flyout]').classList.contains('on'));
  assert.match(p.q('[data-testid=wp-flyout]').textContent, /Dock Office/);
  // a rail tile still launches
  p.click('[data-testid=wp-rail-app][data-app=calc]');
  assert.deepEqual(host.sends('gmcp').filter((s) => s.pkg === 'Wristpad.Open').map((s) => s.data), [{ app: 'calc' }]);
  p.off();
  // a new mount in the same world comes back folded
  const p2 = mount();
  assert.equal(p2.q('.wp').getAttribute('data-fold'), 'folded');
  p2.click('[data-testid=wp-latch]');
  assert.equal(p2.q('.wp').getAttribute('data-fold'), 'open');
  p2.off(); await host.unload();
});

test('the screen comes back on a new mount, re-asking its data once the pad is known', async () => {
  const { host, mount, gmcpOut } = await setup();
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  const p = mount();
  p.click('[data-app=messages]');
  p.off();
  await host.unload();
  // A fresh activation in the same client (a reload): the panel mounts before the first status.
  host.mu.panels.size = undefined;
  await host.load('src/index.ts');
  host.gmcp('s1', 'Wristpad.Status', undefined);
  const el = document.createElement('div');
  document.body.append(el);
  const off = host.panels.get('wristpad').mount(el, { sid: 's1', worldId: 'w1', params: {} });
  assert.ok(el.querySelector('[data-testid=wp-waiting]'));
  const before = gmcpOut('Wristpad.Mail').length;
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  assert.equal(gmcpOut('Wristpad.Mail').length, before + 1);
  assert.equal(el.querySelector('[data-testid=wp-title]').textContent, 'Messages');
  off(); await host.unload();
});

test('a11y: 44px targets are buttons with names; the running programs are announced when they change', async () => {
  const { host, mount, announced } = await setup();
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  const p = mount();
  for (const b of p.all('button')) assert.ok(b.getAttribute('aria-label') || b.textContent.trim(), b.outerHTML.slice(0, 80));
  const next = clone(FIXTURES.pro);
  next.apps.find((a) => a.key === 'gigs').state = 'running';
  host.gmcp('s1', 'Wristpad.Status', next);
  assert.ok(announced.some((t) => /^Running: .*Gigs/.test(t)), announced.join(' | '));
  p.off(); await host.unload();
});

test('asks with Wristpad.Get until a status arrives', async () => {
  const saved = [...M.RETRY.delays];
  const { host } = await setup();
  // The module instance the host loaded has its own RETRY; check the first ask after the first delay instead.
  await tick(2100);
  assert.ok(host.sends('gmcp').some((s) => s.pkg === 'Wristpad.Get'));
  const n = host.sends('gmcp').filter((s) => s.pkg === 'Wristpad.Get').length;
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  await tick(50);
  assert.equal(host.sends('gmcp').filter((s) => s.pkg === 'Wristpad.Get').length, n);
  assert.deepEqual(M.RETRY.delays, saved);
  await host.unload();
});

test('the published bundle has no demo feed or fixtures', () => {
  const dist = join(ROOT, 'dist', 'index.js');
  if (!existsSync(dist)) return;
  const js = readFileSync(dist, 'utf8');
  for (const s of ['Tamsin Reyes', 'Dock Office', 'Berth fees', 'URLSearchParams']) assert.ok(!js.includes(s), s);
  void FIXTURE_NOW;
});
