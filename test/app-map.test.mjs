/** The Map app on the pad (src/apps/map.ts): Wristpad.MapScan out, Wristpad.MapGrid in, on a synthetic deck (invented names only). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setup, FIXTURES, clone, tick, validate, loadSource, schemaOf, ROOT, MSGS } from './harness.mjs';

const MAP = await loadSource('src/apps/map.ts');
const D = await loadSource('src/apps/map.demo.ts');

/** The pro fixture with the Map program running (the fixtures have it stopped). */
const running = (state = 'running') => { const st = clone(FIXTURES.pro); st.apps = st.apps.map((a) => (a.key === 'map' ? { ...a, state } : a)); return st; };

const GRID = {
  area: 'Spoke Seven Canteen',
  rooms: [
    { x: 0, y: 0, icon: '()', name: 'Quiet Booth', kind: 'room', here: true },
    { x: -1, y: 0, icon: '::', name: 'Serving Line', kind: 'room' },
    { x: -1, y: -1, icon: 'L]', name: 'Galley', kind: 'room', mark: 'job' },
    { x: 0, y: -1, icon: '\\ ', name: 'Service Corridor', kind: 'room' },
    { x: 1, y: -2, icon: ' )', name: 'Service Corridor', kind: 'room' },
    { x: 0, y: -2, icon: '??', name: '', kind: 'dark' },
    { x: -2, y: -1, icon: '%%', name: 'Cold Store', kind: 'room', mark: 'crew', n: 1 },
    { x: 1, y: 2, icon: '##', name: 'Loading Apron', kind: 'outdoor' },
  ],
  links: [
    { x: -1, y: 0, dir: 'e', door: true }, { x: -1, y: -1, dir: 's', door: true }, { x: -1, y: -1, dir: 'se', door: false },
    { x: 0, y: -1, dir: 's', door: false }, { x: 1, y: -2, dir: 'sw', door: false }, { x: -2, y: -1, dir: 'e', door: false },
  ],
  legend: [
    { mark: 'crew', n: 1, name: 'Ilse Marrow' },
    { icon: '%%', name: 'Cold Store', kind: 'room' },
    { icon: 'L]', name: 'Galley', kind: 'room' },
    { icon: '\\ ', name: 'Service Corridor', kind: 'room' },
    { icon: '::', name: 'Serving Line', kind: 'room' },
    { icon: '##', name: 'Loading Apron', kind: 'outdoor' },
  ],
  job: true,
};

async function open(status = running(), opts = {}) {
  MAP.resetMap();
  const s = await setup(opts);
  s.host.gmcp('s1', 'Wristpad.Status', status);
  const p = s.mount();
  p.click('[data-app=map]');
  await tick();
  return { ...s, p, scans: () => s.gmcpOut('Wristpad.MapScan') };
}

test('module: key, inbound, actions; the messages file and its schemas', () => {
  assert.deepEqual(MAP.app.keys, ['map']);
  assert.equal(MAP.app.stub, undefined);
  assert.deepEqual(MAP.app.inbound, ['Wristpad.MapGrid']);
  assert.deepEqual(MAP.app.actions, ['mapscan']);
  const msgs = JSON.parse(readFileSync(join(ROOT, 'src/apps/map.messages.json'), 'utf8'));
  assert.deepEqual(Object.fromEntries(Object.entries(msgs).map(([k, v]) => [k, v.dir])), { 'Wristpad.MapScan': 'out', 'Wristpad.MapGrid': 'in' });
  assert.equal(MSGS['Wristpad.MapGrid'].dir, 'in', 'merged into package.json by the build');
  assert.equal(validate(schemaOf('Wristpad.MapScan'), {}), null);
  assert.equal(validate(schemaOf('Wristpad.MapGrid'), GRID), null);
  assert.equal(validate(schemaOf('Wristpad.MapGrid'), { state: 'static', text: 'Hm.  Nothing but static.', area: '', rooms: [], links: [], legend: [], job: false }), null);
  assert.equal(validate(schemaOf('Wristpad.MapGrid'), D.demoGrid()), null, 'the demo deck matches the schema');
  assert.notEqual(validate(schemaOf('Wristpad.MapGrid'), { ...GRID, links: [{ x: 0, y: 0, dir: 'n', door: false }] }), null);
});

test('gridOf: normalizes, keeps icon spaces, clamps cells, drops strays and escapes', () => {
  const g = MAP.gridOf({ ...GRID, rooms: [...GRID.rooms, { x: 9, y: -9, icon: 'ABC', name: 'Far\u001b[31m Room', kind: 'weird' }, { x: 0, y: 0, icon: 'zz', name: 'dup' }, 'x'], links: [...GRID.links, { x: 0, y: 0, dir: 'n' }] });
  assert.equal(g.rooms.length, GRID.rooms.length + 1);
  assert.deepEqual(g.rooms.at(-1), { x: 4, y: -4, icon: 'AB', name: 'Far Room', kind: 'room', here: false, mark: '', n: 0 });
  assert.equal(g.rooms.find((r) => r.name === 'Service Corridor' && r.x === 1).icon, ' )');
  assert.equal(g.links.length, GRID.links.length);
  assert.equal(g.legend[0].icon, '*1');
  assert.equal(MAP.gridOf('nope'), null);
  assert.equal(MAP.gridOf({ state: 'waiting' }).state, 'waiting');
});

test('whereOf and exitsOf: words for where a cell is, and its ways out from both ends of a link', () => {
  assert.equal(MAP.whereOf(0, 0), '');
  assert.equal(MAP.whereOf(-1, -1), 'One room north, one room west of you');
  assert.equal(MAP.whereOf(2, 3), 'Three rooms south, two rooms east of you');
  const g = MAP.gridOf(GRID);
  const galley = MAP.exitsOf(g, -1, -1);
  assert.deepEqual(galley.map((e) => [e.dir, e.door, e.to?.name ?? null]), [['southeast', false, 'Quiet Booth'], ['south', true, 'Serving Line'], ['west', false, 'Cold Store']]);
  const booth = MAP.exitsOf(g, 0, 0);
  assert.deepEqual(booth.map((e) => [e.dir, e.door]), [['north', false], ['west', true], ['northwest', false]]);
});

test('open: the tile draws the map on the pad, says it is scanning and sends one MapScan; the grid lands', async () => {
  const { host, p, scans, gmcpOut } = await open();
  assert.equal(gmcpOut('Wristpad.Open').length, 0, 'no Open on the pad');
  assert.equal(scans().length, 1);
  assert.deepEqual(scans()[0].data, {});
  assert.equal(validate(schemaOf('Wristpad.MapScan'), scans()[0].data), null);
  assert.ok(p.q('[data-testid=map-wait]'));
  assert.ok(p.q('[data-testid=map-scan]').disabled, 'the Scan key waits for the answer');
  host.gmcp('s1', 'Wristpad.MapGrid', clone(GRID));
  await tick();
  assert.equal(p.all('[data-testid=map-cell]').length, GRID.rooms.length);
  assert.equal(p.all('[data-testid=map-link]').length, GRID.links.length);
  assert.equal(p.all('[data-testid=map-door]').length, 2);
  assert.equal(p.q('[data-testid=map-area]').textContent, 'Spoke Seven Canteen');
  assert.match(p.q('[data-testid=map-sum]').textContent, /Scanned \d\d:\d\d/);
  const you = p.q('[data-testid=map-cell][data-x="0"][data-y="0"]');
  assert.match(you.getAttribute('class'), /\byou\b/);
  assert.equal(you.querySelector('text').textContent, '()');
  assert.equal(p.q('[data-testid=map-cell][data-x="-1"][data-y="-1"] text').textContent, 'XX', 'the job mark');
  assert.equal(p.q('[data-testid=map-cell][data-x="-2"][data-y="-1"] text').textContent, '*1', 'the coworker');
  // Names live in the legend, not on the grid.
  assert.doesNotMatch([...p.q('[data-testid=map-grid]').querySelectorAll('text')].map((t) => t.textContent).join(''), /Galley/);
  const leg = p.all('[data-testid=map-leg]').map((b) => b.textContent);
  assert.deepEqual(leg, ['()You are here', '*1Ilse Marrow', '%%Cold Store', 'L]Galley', '\\ Service Corridor', '::Serving Line', '##Loading Apron', 'XXYour job']);
  assert.equal(p.q('[data-testid=map-scan]').disabled, false);
  p.off(); await host.unload();
});

test('tap a cell: its name, kind, where it is and ways out; a way out moves to that cell; Back returns to the scan', async () => {
  const { host, p } = await open();
  host.gmcp('s1', 'Wristpad.MapGrid', clone(GRID));
  await tick();
  p.click('[data-testid=map-cell][data-x="-1"][data-y="-1"]');
  await tick();
  assert.ok(p.q('[data-testid=map-cell-screen]'));
  assert.equal(p.q('[data-testid=map-cell-name]').textContent, 'Galley');
  assert.deepEqual(p.all('[data-testid=map-cell-fact]').map((e) => e.textContent), ['One room north, one room west of you', 'Indoors', 'Your job is here']);
  assert.deepEqual(p.all('[data-testid=map-exit]').map((e) => e.textContent), ['southeast- open(you)', 'south+ doorServing Line', 'west- openCold Store']);
  assert.match(p.q('[data-testid=map-cell][data-x="-1"][data-y="-1"]').getAttribute('class'), /\bsel\b/);
  p.click(p.all('[data-testid=map-exit]')[2]);
  await tick();
  assert.equal(p.q('[data-testid=map-cell-name]').textContent, 'Cold Store');
  assert.match(p.all('[data-testid=map-cell-fact]').map((e) => e.textContent).join('|'), /Coworker here: Ilse Marrow/);
  p.click('[data-testid=wp-back]');
  await tick();
  assert.ok(p.q('[data-testid=map-scan-screen]'), 'one Back: the cell screen replaced itself');
  // A dark cell and the legend: the dark cell has no name; a legend row opens its nearest room.
  p.click('[data-testid=map-cell][data-x="0"][data-y="-2"]');
  await tick();
  assert.equal(p.q('[data-testid=map-cell-name]').textContent, 'Too dark to make out');
  p.click('[data-testid=wp-back]');
  await tick();
  p.click(p.all('[data-testid=map-leg]').find((b) => b.textContent.endsWith('Loading Apron')));
  await tick();
  assert.equal(p.q('[data-testid=map-cell-name]').textContent, 'Loading Apron');
  assert.ok(p.all('[data-testid=map-cell-fact]').some((e) => e.textContent === 'Outdoors'));
  p.off(); await host.unload();
});

test('Scan again: never inside the game\'s 2 s window, never twice while one is out', async () => {
  const { host, p, scans } = await open();
  host.gmcp('s1', 'Wristpad.MapGrid', clone(GRID));
  await tick();
  p.click('[data-testid=map-scan]');
  await tick();
  assert.equal(scans().length, 1, 'held: the last one went out under 2 s ago');
  assert.ok(p.q('[data-testid=map-scan]').disabled);
  assert.match(p.q('[data-testid=map-sum]').textContent, /Scanning/);
  p.click('[data-testid=map-scan]');
  await tick(2200);
  assert.equal(scans().length, 2, 'sent once the window passed, and only once');
  host.gmcp('s1', 'Wristpad.MapGrid', clone(GRID));
  await tick();
  assert.equal(p.q('[data-testid=map-scan]').disabled, false);
  p.off(); await host.unload();
});

test('the scan\'s own refusal lines: static on the screen, the Result refusal in place, no toast', async () => {
  const { host, p } = await open();
  host.gmcp('s1', 'Wristpad.MapGrid', { state: 'static', text: 'Hm.  Nothing but static.', area: '', rooms: [], links: [], legend: [], job: false });
  await tick();
  assert.equal(p.q('[data-testid=map-static-text]').textContent, 'Hm.  Nothing but static.');
  assert.match(p.q('[data-testid=map-sum]').textContent, /No fix/);
  assert.ok(p.q('.map-static.snow'), 'the snow moves when not steady');
  host.gmcp('s1', 'Wristpad.Result', { action: 'mapscan', ok: false, text: "You can't use that while restrained." });
  await tick();
  assert.equal(p.q('[data-testid=map-refusal]').textContent, "You can't use that while restrained.");
  assert.equal(p.all('[data-testid=wp-toast]').length, 0, 'shown in place');
  host.gmcp('s1', 'Wristpad.MapGrid', { state: 'waiting', area: '', rooms: [], links: [], legend: [], job: false });
  await tick();
  assert.match(p.q('[data-testid=map-waiting-state]').textContent, /still waiting/);
  host.gmcp('s1', 'Wristpad.MapGrid', { state: 'elsewhere', area: '', rooms: [], links: [], legend: [], job: false });
  await tick();
  assert.match(p.q('[data-testid=map-elsewhere-state]').textContent, /main window/);
  p.off(); await host.unload();
});

test('a silent refusal (the main window already said why) frees the Scan key and says to look there', async () => {
  const { host, p } = await open();
  host.gmcp('s1', 'Wristpad.Result', { action: 'mapscan', ok: false, text: '' });
  await tick();
  assert.match(p.q('[data-testid=map-noscan]').textContent, /main window/);
  assert.equal(p.q('[data-testid=map-scan]').disabled, false);
  assert.equal(p.all('[data-testid=wp-toast]').length, 0);
  p.off(); await host.unload();
});

test('steady: the static screen does not move', async () => {
  const s = await open(running(), { settings: { steady: true } });
  s.host.gmcp('s1', 'Wristpad.MapGrid', { state: 'static', text: "Hm.  It's too dark to pull up a useful map.", area: '', rooms: [], links: [], legend: [], job: false });
  await tick();
  assert.ok(s.p.q('.map-static'));
  assert.equal(s.p.q('.map-static.snow'), null);
  s.p.off(); await s.host.unload();
});

test('stopped: Program stopped with the Run key and the running list; no scan until it runs, then one', async () => {
  const { host, p, scans, gmcpOut } = await open(clone(FIXTURES.pro));
  assert.ok(p.q('[data-testid=map-stopped]'));
  assert.match(p.q('[data-testid=map-stopped-state]').textContent, /Program stopped.*The Map program is stopped\./);
  assert.equal(scans().length, 0);
  const others = FIXTURES.pro.apps.filter((a) => a.state === 'running' && a.key !== 'map').length;
  assert.equal(p.all('[data-testid=map-stop]').length, others);
  p.click('[data-testid=map-stop]');
  assert.equal(gmcpOut('Wristpad.Stop').length, 1);
  p.click('[data-testid=map-run]');
  assert.deepEqual(gmcpOut('Wristpad.Run').map((s) => s.data), [{ app: 'map' }]);
  // The compute refusal is the pad's toast (action run), not this app's.
  host.gmcp('s1', 'Wristpad.Result', { action: 'run', app: 'map', ok: false, text: 'Not enough compute.' });
  await tick();
  assert.match(p.q('[data-testid=wp-toasts]').textContent, /Not enough compute/);
  host.gmcp('s1', 'Wristpad.Status', running());
  await tick();
  assert.equal(scans().length, 1, 'running now: the scan is asked for');
  assert.ok(p.q('[data-testid=map-wait]'));
  p.off(); await host.unload();
});

test('copy and fixtures: invented names only, US spelling, no ids', () => {
  const src = ['src/apps/map.ts', 'src/apps/map.demo.ts', 'schema/map/grid.json', 'schema/map/scan.json'].map((f) => readFileSync(join(ROOT, f), 'utf8')).join('\n');
  assert.doesNotMatch(src, /Vesper|purring|pussy/i);
  assert.doesNotMatch(src, /\b(colour|grey|centre|metre|favour|armour|behaviour|neighbour|travelled|cancelled)\b/i);
  assert.doesNotMatch(JSON.stringify(D.demoGrid()), /#[0-9A-F]{6}-|#\d+/);
});
