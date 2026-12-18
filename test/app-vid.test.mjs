/** The VidEd app (src/apps/vid.ts): recording, frames, a frame, retype behind a confirm, tools, refusals in place, stopped. SYNTHETIC data only (invented names). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setup, FIXTURES, clone, tick, validate, schemaOf, win, loadSource, ROOT, MSGS } from './harness.mjs';

const VID = await loadSource('src/apps/vid.ts');

/** A pad with VidEd in the given state (the fixtures have no VidEd). */
const padWith = (state = 'running') => {
  const st = clone(FIXTURES.pro);
  st.apps = [...st.apps.slice(0, 5), { key: 'vid', title: 'VidEd', state }];
  return st;
};

const STATE = {
  running: true, title: 'VidEd 0.9b', tag: 'cracked',
  open: { path: 'PDA:/vid/dock.vid', frames: 14, length: '01:24', size: 88, known: 2 },
  files: [
    { path: 'PDA:/vid/dock.vid', frames: 14, length: '01:24', size: 88, open: true },
    { path: 'PDA:/vid/short.vid', frames: 2, length: '00:20', size: 40, open: false },
  ],
};
const rows = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => {
  const n = from + i;
  return n === 4 ? { n, tc: '00:12', kind: 'scene', text: '[ the picture cuts to Cargo Ring - Cold Store ]', edited: 0 }
    : { n, tc: `00:${String(n * 5).padStart(2, '0')}`, kind: 'line', text: n === 3 ? 'Corwin hands Halley (you) a crate tag.' : `Corwin says, "line ${n}."`, edited: n === 3 ? 1 : n === 7 ? 2 : 0 };
});
const CLIP = { path: 'PDA:/vid/dock.vid', frames: 14, length: '01:24', size: 88, known: 2, from: 1, to: 12, rows: rows(1, 12) };
const FRAME3 = {
  path: 'PDA:/vid/dock.vid', n: 3, of: 14, tc: '00:09', kind: 'line', text: 'Corwin hands Halley (you) a crate tag.', edited: 1,
  still: ['Cargo Ring - Cold Store (lower decks)', 'Frost furs the ribbed walls of a long, low hold.', 'You see a hand truck on the floor.', 'Halley (you) and Corwin are standing here.', '[ Exits:  north ]'],
  extra: [], edit: '{2} hands {1} a crate tag.', names: [{ n: 1, name: 'Halley (you)' }, { n: 2, name: 'Corwin' }],
};
const STOPPED = {
  running: false, why: 'The VidEd program is stopped. (=run vid)', run_why: 'Not enough compute: VidEd needs 2 cu, 0 cu free. =stop something first.',
  need: 2, used: 6, total: 6, programs: [{ key: 'messages', title: 'Messages', cu: 1 }, { key: 'spacebook', title: 'Spacebook', cu: 2 }],
};

const type = (el, value) => { el.value = value; el.dispatchEvent(new win.Event('input', { bubbles: true })); };

async function openVid(status = padWith()) {
  const s = await setup();
  s.host.gmcp('s1', 'Wristpad.Status', status);
  const p = s.mount();
  p.click('[data-app=vid]');
  await tick();
  return { ...s, p };
}

test('VidEd module: key, inbound, actions, CSS scoped; messages merged with schemas the payloads fit', () => {
  assert.deepEqual(VID.app.keys, ['vid']);
  assert.equal(VID.app.stub, undefined);
  assert.deepEqual(VID.app.inbound, ['Wristpad.VidState', 'Wristpad.VidClip', 'Wristpad.VidFrame']);
  for (const a of ['vidget', 'vidshow', 'vidopen', 'vidclose', 'vidset', 'vidadd', 'viddel', 'vidcut', 'vidsplice']) assert.ok(VID.app.actions.includes(a), a);
  for (const rule of VID.app.css.split('\n').filter((l) => l.includes('{'))) {
    const sel = rule.slice(0, rule.indexOf('{'));
    for (const one of sel.split(',')) assert.match(one.trim(), /^\.wp \.(vid-|body \.item)/, one);
  }
  const msgs = JSON.parse(readFileSync(join(ROOT, 'src/apps/vid.messages.json'), 'utf8'));
  for (const k of Object.keys(msgs)) { assert.match(k, /^Wristpad\.Vid[A-Z][a-z]+$/); assert.ok(MSGS[k], `${k} merged by the build`); }
  assert.equal(validate(schemaOf('Wristpad.VidState'), STATE), null);
  assert.equal(validate(schemaOf('Wristpad.VidState'), { ...STATE, open: 0 }), null);
  assert.equal(validate(schemaOf('Wristpad.VidState'), STOPPED), null);
  assert.equal(validate(schemaOf('Wristpad.VidClip'), CLIP), null);
  assert.equal(validate(schemaOf('Wristpad.VidFrame'), FRAME3), null);
});

test('VidEd: one VidGet on open; the file card and the frames as =vid list shows them, edited marks and a spotted seam', async () => {
  const { host, p, gmcpOut } = await openVid();
  assert.deepEqual(gmcpOut('Wristpad.VidGet').map((s) => s.data), [{}], 'asked once');
  assert.ok(p.q('[data-testid=vid-loading]'));
  host.gmcp('s1', 'Wristpad.VidState', STATE);
  host.gmcp('s1', 'Wristpad.VidClip', CLIP);
  assert.equal(p.q('[data-testid=vid-path]').textContent, 'PDA:/vid/dock.vid');
  assert.match(p.q('[data-testid=vid-file]').textContent, /14 frames.*01:24.*88u.*2 edits you know of/);
  assert.equal(p.q('[data-testid=wp-title]').textContent, 'VidEd 0.9b');
  assert.equal(p.all('[data-testid=vid-row]').length, 12);
  assert.equal(p.q('[data-testid=vid-span]').textContent, 'Frames 1-12 of 14');
  assert.equal(p.q('[data-testid=vid-row][data-n="3"] [data-testid=vid-edited]').textContent, 'edited');
  assert.match(p.q('[data-testid=vid-row][data-n="7"] [data-testid=vid-edited]').textContent, /a seam in the timecode/);
  assert.equal(p.q('[data-testid=vid-row][data-n="1"] [data-testid=vid-edited]'), null);
  assert.ok(p.q('[data-testid=vid-row][data-n="4"] .sc'), 'a scene frame is dimmed');
  assert.equal(gmcpOut('Wristpad.VidGet').length, 1, 'drawing does not ask again');
  p.click('[data-testid=vid-later]');
  assert.deepEqual(gmcpOut('Wristpad.VidGet').at(-1).data, { from: 13 });
  assert.equal(validate(schemaOf('Wristpad.VidGet'), { from: 13 }), null);
  host.gmcp('s1', 'Wristpad.VidClip', { ...CLIP, from: 13, to: 14, rows: rows(13, 14) });
  assert.deepEqual(p.all('[data-testid=vid-row]').map((r) => r.getAttribute('data-n')), ['13', '14']);
  assert.equal(p.q('[data-testid=vid-later]').disabled, true);
  p.off(); await host.unload();
});

test('VidEd: game text is set as text, never markup', async () => {
  const { host, p } = await openVid();
  host.gmcp('s1', 'Wristpad.VidState', STATE);
  host.gmcp('s1', 'Wristpad.VidClip', { ...CLIP, rows: [{ n: 1, tc: '00:00', kind: 'line', text: '<img src=x onerror=alert(1)> waves.', edited: 0 }] });
  assert.equal(p.q('[data-testid=vid-row] img'), null);
  assert.match(p.q('[data-testid=vid-row]').textContent, /<img src=x/);
  p.off(); await host.unload();
});

test('VidEd: a frame shows the still, the line and the names held; prev/next ask for the next frame', async () => {
  const { host, p, gmcpOut } = await openVid();
  host.gmcp('s1', 'Wristpad.VidState', STATE);
  host.gmcp('s1', 'Wristpad.VidClip', CLIP);
  p.click('[data-testid=vid-row][data-n="3"]');
  assert.deepEqual(gmcpOut('Wristpad.VidShow').map((s) => s.data), [{ n: 3 }]);
  assert.ok(p.q('[data-testid=vid-frame-loading]'));
  host.gmcp('s1', 'Wristpad.VidFrame', FRAME3);
  assert.equal(p.q('[data-testid=wp-title]').textContent, 'Frame 3 of 14');
  const still = p.q('[data-testid=vid-still]');
  assert.match(still.textContent, /00:09/);
  assert.equal(still.querySelector('.rn').textContent, 'Cargo Ring - Cold Store (lower decks)');
  assert.ok(still.querySelector('.rd'), 'the description is clamped');
  assert.match(still.textContent, /Halley \(you\) and Corwin are standing here/);
  assert.match(p.q('[data-testid=vid-fline]').textContent, /Corwin hands Halley \(you\) a crate tag\.edited/);
  assert.match(p.q('[data-testid=vid-tok]').textContent, /\{2\} hands \{1\} a crate tag\..*\{1\} Halley \(you\), \{2\} Corwin/);
  p.click('[data-testid=vid-next]');
  assert.deepEqual(gmcpOut('Wristpad.VidShow').at(-1).data, { n: 4 });
  assert.equal(validate(schemaOf('Wristpad.VidShow'), { n: 4 }), null);
  host.gmcp('s1', 'Wristpad.Result', { action: 'vidshow', ok: false, text: 'Usage: =vid show <n>  (frames 1-14)' });
  assert.match(p.q('[data-testid=vid-frame-error]').textContent, /Usage: =vid show/);
  p.off(); await host.unload();
});

test('VidEd: Retype sends nothing until the confirm; then VidSet with path, n and the names held; a refusal shows in place', async () => {
  const { host, p, gmcpOut } = await openVid();
  host.gmcp('s1', 'Wristpad.VidState', STATE);
  host.gmcp('s1', 'Wristpad.VidClip', CLIP);
  p.click('[data-testid=vid-row][data-n="3"]');
  host.gmcp('s1', 'Wristpad.VidFrame', FRAME3);
  p.click('[data-testid=vid-retype]');
  const box = p.q('[data-testid=vid-set-text]');
  assert.equal(box.value, '{2} hands {1} a crate tag.');
  assert.match(p.q('[data-testid=vid-set]').textContent, /Corwin hands Halley \(you\) a crate tag\./, 'the line as it reads now');
  type(box, '{2} hands {1} a sealed crate tag.');
  p.click('[data-testid=vid-set-go]');
  assert.equal(gmcpOut('Wristpad.VidSet').length, 0, 'nothing before the confirm');
  assert.match(p.q('[data-testid=vid-set-ask]').textContent, /Retype frame 3 of PDA:\/vid\/dock\.vid\?/);
  p.click('[data-testid=vid-set-no]');
  assert.equal(p.q('[data-testid=vid-set-ask]'), null);
  assert.equal(p.q('[data-testid=vid-set-text]').value, '{2} hands {1} a sealed crate tag.', 'the text survives a redraw');
  p.click('[data-testid=vid-set-go]');
  p.click('[data-testid=vid-set-yes]');
  const sent = gmcpOut('Wristpad.VidSet').map((s) => s.data);
  assert.deepEqual(sent, [{ path: 'PDA:/vid/dock.vid', n: 3, text: '{2} hands {1} a sealed crate tag.' }]);
  assert.equal(validate(schemaOf('Wristpad.VidSet'), sent[0]), null);
  host.gmcp('s1', 'Wristpad.Result', { action: 'vidset', ok: false, text: 'VidEd has PDA:/vid/short.vid open now.' });
  assert.match(p.q('[data-testid=vid-set-err]').textContent, /short\.vid open now/);
  assert.equal(p.q('[data-testid=wp-toast]'), null, 'not a toast');
  p.off(); await host.unload();
});

test('VidEd: a typed retype goes back to the frame and says it is typing; fresh data clears it; "no change" shows in place', async () => {
  const { host, p } = await openVid();
  host.gmcp('s1', 'Wristpad.VidState', STATE);
  host.gmcp('s1', 'Wristpad.VidClip', CLIP);
  p.click('[data-testid=vid-row][data-n="3"]');
  host.gmcp('s1', 'Wristpad.VidFrame', FRAME3);
  p.click('[data-testid=vid-retype]');
  type(p.q('[data-testid=vid-set-text]'), '{2} hands {1} a tag.');
  p.click('[data-testid=vid-set-go]');
  p.click('[data-testid=vid-set-yes]');
  host.gmcp('s1', 'Wristpad.Result', { action: 'vidset', ok: true, text: '' });
  assert.ok(p.q('[data-testid=vid-frame]'), 'back on the frame');
  assert.ok(p.q('[data-testid=vid-pending]'));
  host.gmcp('s1', 'Wristpad.Result', { action: 'vidset', ok: false, text: "No change. VidEd's answer is in the main window." });
  assert.match(p.q('[data-testid=vid-note]').textContent, /main window/);
  host.gmcp('s1', 'Wristpad.VidState', STATE);
  assert.equal(p.q('[data-testid=vid-pending]'), null);
  p.off(); await host.unload();
});

test('VidEd: Delete frame behind a confirm; Cut, Add line, Save as and Splice send what the game types', async () => {
  const { host, p, gmcpOut } = await openVid();
  host.gmcp('s1', 'Wristpad.VidState', STATE);
  host.gmcp('s1', 'Wristpad.VidClip', CLIP);
  p.click('[data-testid=vid-row][data-n="3"]');
  host.gmcp('s1', 'Wristpad.VidFrame', FRAME3);
  p.click('[data-testid=vid-del]');
  assert.equal(gmcpOut('Wristpad.VidDel').length, 0);
  p.click('[data-testid=vid-del-yes]');
  assert.deepEqual(gmcpOut('Wristpad.VidDel').map((s) => s.data), [{ path: 'PDA:/vid/dock.vid', a: 3 }]);
  host.gmcp('s1', 'Wristpad.Result', { action: 'viddel', ok: true, text: '' });
  assert.ok(p.q('[data-testid=vid-main]'), 'back to the recording');

  p.click('[data-testid=vid-tool-cut]');
  type(p.q('[data-testid=vid-a]'), '2');
  type(p.q('[data-testid=vid-b]'), '9');
  p.click('[data-testid=vid-tool-go]');
  assert.match(p.q('[data-testid=vid-tool-ask]').textContent, /Keep frames 2 to 9/);
  p.click('[data-testid=vid-tool-yes]');
  assert.deepEqual(gmcpOut('Wristpad.VidCut').at(-1).data, { path: 'PDA:/vid/dock.vid', a: 2, b: 9 });
  host.gmcp('s1', 'Wristpad.Result', { action: 'vidcut', ok: false, text: 'Usage: =vid cut <a>-<b> [as <file>]  (frames 1-14)' });
  assert.match(p.q('[data-testid=vid-tool-err]').textContent, /Usage: =vid cut/);
  p.click('[data-testid=vid-tool-cancel]');

  p.click('[data-testid=vid-tool-add]');
  assert.equal(p.q('[data-testid=vid-a]').value, '15', 'adds last by default');
  type(p.q('[data-testid=vid-text]'), '{2} nods.');
  p.click('[data-testid=vid-tool-go]');
  p.click('[data-testid=vid-tool-yes]');
  assert.deepEqual(gmcpOut('Wristpad.VidAdd').at(-1).data, { path: 'PDA:/vid/dock.vid', n: 15, text: '{2} nods.' });
  host.gmcp('s1', 'Wristpad.Result', { action: 'vidadd', ok: true, text: '' });

  p.click('[data-testid=vid-tool-saveas]');
  type(p.q('[data-testid=vid-as]'), 'dock-2.vid');
  p.click('[data-testid=vid-tool-go]');
  assert.deepEqual(gmcpOut('Wristpad.VidCut').at(-1).data, { path: 'PDA:/vid/dock.vid', a: 1, b: 14, as: 'dock-2.vid' }, 'a whole copy: no confirm');
  host.gmcp('s1', 'Wristpad.Result', { action: 'vidcut', ok: true, text: '' });

  p.click('[data-testid=vid-tool-splice]');
  assert.deepEqual(p.all('[data-testid=vid-splice-file]').map((b) => b.getAttribute('data-path')), ['PDA:/vid/short.vid'], 'not the open one');
  p.click('[data-testid=vid-splice-file]');
  type(p.q('[data-testid=vid-at]'), '5');
  p.click('[data-testid=vid-tool-go]');
  p.click('[data-testid=vid-tool-yes]');
  const sp = gmcpOut('Wristpad.VidSplice').at(-1).data;
  assert.deepEqual(sp, { path: 'PDA:/vid/dock.vid', file: 'PDA:/vid/short.vid', at: 5 });
  for (const [k, d] of [['Wristpad.VidSplice', sp], ['Wristpad.VidDel', { path: 'x', a: 1 }], ['Wristpad.VidAdd', { path: 'x', n: 1, text: 'y' }], ['Wristpad.VidCut', { path: 'x', a: 1, b: 2, as: 'z.vid' }]]) assert.equal(validate(schemaOf(k), d), null, k);
  p.off(); await host.unload();
});

test('VidEd: no recording open lists the recordings; tapping one types =vid open; Close types =vid close', async () => {
  const { host, p, gmcpOut } = await openVid();
  host.gmcp('s1', 'Wristpad.VidState', { ...STATE, open: 0, files: STATE.files.map((f) => ({ ...f, open: false })) });
  assert.ok(p.q('[data-testid=vid-nofile]'));
  assert.match(p.q('[data-testid=vid-nofile]').textContent, /No recording open\./);
  p.click('[data-testid=vid-clip][data-path="PDA:/vid/short.vid"]');
  assert.deepEqual(gmcpOut('Wristpad.VidOpen').map((s) => s.data), [{ path: 'PDA:/vid/short.vid' }]);
  assert.equal(validate(schemaOf('Wristpad.VidOpen'), { path: 'PDA:/vid/short.vid' }), null);
  host.gmcp('s1', 'Wristpad.Result', { action: 'vidopen', ok: true, text: '' });
  host.gmcp('s1', 'Wristpad.VidState', STATE);
  host.gmcp('s1', 'Wristpad.VidClip', CLIP);
  assert.ok(p.q('[data-testid=vid-main]'));
  p.click('[data-testid=vid-close]');
  assert.deepEqual(gmcpOut('Wristpad.VidClose').map((s) => s.data), [{ path: 'PDA:/vid/dock.vid' }]);
  host.gmcp('s1', 'Wristpad.Result', { action: 'vidclose', ok: false, text: "You're already entering a command; wait for the previous one to finish." });
  assert.match(p.q('[data-testid=vid-note]').textContent, /already entering a command/);
  p.off(); await host.unload();
});

test('VidEd: a refused VidGet shows the game\'s words in place', async () => {
  const { host, p } = await openVid();
  host.gmcp('s1', 'Wristpad.Result', { action: 'vidget', ok: false, text: 'Your wristpad has no signal here. PDAs only work in character.' });
  assert.match(p.q('[data-testid=vid-error]').textContent, /only work in character/);
  assert.equal(p.q('[data-testid=wp-toast]'), null);
  p.off(); await host.unload();
});

test('VidEd stopped: stopped words, the compute refusal, the running list with Stop, and Run', async () => {
  const { host, p, gmcpOut } = await openVid(padWith('stopped'));
  assert.ok(p.q('[data-testid=vid-stopped]'));
  assert.deepEqual(gmcpOut('Wristpad.VidGet').map((s) => s.data), [{}]);
  host.gmcp('s1', 'Wristpad.VidState', STOPPED);
  assert.equal(p.q('[data-testid=vid-stopped-why]').textContent, 'The VidEd program is stopped.');
  assert.equal(p.q('[data-testid=vid-run-why]').textContent, 'Not enough compute: VidEd needs 2 cu, 0 cu free. =stop something first.');
  assert.equal(p.q('[data-testid=vid-cu]').getAttribute('aria-label'), 'Compute: 6 of 6 cu in use');
  assert.deepEqual(p.all('[data-testid=vid-running]').map((r) => r.textContent.replace(/Stop$/, '')), ['Messages 1 cu', 'Spacebook 2 cu']);
  p.click('[data-testid=vid-running][data-app=spacebook] [data-testid=vid-stop]');
  assert.deepEqual(gmcpOut('Wristpad.Stop').map((s) => s.data), [{ app: 'spacebook' }]);
  p.click('[data-testid=vid-run]');
  assert.deepEqual(gmcpOut('Wristpad.Run').map((s) => s.data), [{ app: 'vid' }]);
  // Run went through: the Status says so and the panel asks for the recording.
  host.gmcp('s1', 'Wristpad.Status', padWith('running'));
  await tick();
  assert.equal(gmcpOut('Wristpad.VidGet').length, 2, 'asked again once it runs');
  host.gmcp('s1', 'Wristpad.VidState', STATE);
  assert.ok(p.q('[data-testid=vid-main]'));
  p.off(); await host.unload();
});
