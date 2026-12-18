/** The TexEd app (src/apps/texed.ts): files on every drive, one file, replace / insert / delete a line, add, new, close, stopped. SYNTHETIC data only (invented names). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setup, FIXTURES, clone, tick, validate, schemaOf, win, loadSource, ROOT, MSGS } from './harness.mjs';

const TEX = await loadSource('src/apps/texed.ts');

/** A pad with TexEd in the given state. */
const padWith = (state = 'running') => {
  const st = clone(FIXTURES.pro);
  st.apps = [...st.apps.filter((a) => a.key !== 'texed').slice(0, 5), { key: 'texed', title: 'TexEd', state }];
  return st;
};

const LINES = ['Shift notes, cold store.', '', 'Corwin owes me a crate tag.', 'Filters x2 for the loader.'];
const FILES = {
  running: true, title: 'TexEd 2.1', tag: 'unregistered',
  open: { path: 'PDA:/notes/shift.txt', lines: 4, size: 77 },
  drives: [
    { root: 'PDA:/', free: 312, locked: false, files: [
      { path: 'PDA:/welcome.txt', name: 'welcome.txt', lines: 7, size: 0, open: false },
      { path: 'PDA:/notes/shift.txt', name: 'shift.txt', lines: 4, size: 77, open: true },
    ] },
    { root: 'TAPE:/', free: 40, locked: false, files: [] },
    { root: 'CHIP:/', free: -1, locked: true, files: [] },
  ],
};
const DOC = { path: 'PDA:/notes/shift.txt', lines: LINES, size: 77, stock: false, max: { chars: 240, lines: 400 } };
const STOPPED = {
  running: false, why: 'The TexEd program is stopped. (=run texed)', run_why: '', need: 1, used: 3, total: 6,
  programs: [{ key: 'messages', title: 'Messages', cu: 1 }, { key: 'map', title: 'Map', cu: 2 }],
};

const type = (el, value) => { el.value = value; el.dispatchEvent(new win.Event('input', { bubbles: true })); };

async function openTex(status = padWith()) {
  const s = await setup();
  s.host.gmcp('s1', 'Wristpad.Status', status);
  const p = s.mount();
  p.click('[data-app=texed]');
  await tick();
  return { ...s, p };
}
async function openDoc() {
  const s = await openTex();
  s.host.gmcp('s1', 'Wristpad.TexFiles', FILES);
  s.host.gmcp('s1', 'Wristpad.TexFile', DOC);
  s.p.click('[data-testid=tex-file][data-path="PDA:/notes/shift.txt"]');
  return s;
}

test('TexEd module: key, inbound, actions, CSS scoped; messages merged with schemas the payloads fit', () => {
  assert.deepEqual(TEX.app.keys, ['texed']);
  assert.equal(TEX.app.stub, undefined);
  assert.deepEqual(TEX.app.inbound, ['Wristpad.TexFiles', 'Wristpad.TexFile']);
  assert.deepEqual(TEX.app.actions, ['texget', 'texopen', 'texnew', 'texclose', 'texset', 'texins', 'texadd', 'texdel']);
  for (const rule of TEX.app.css.split('\n').filter((l) => l.includes('{'))) {
    for (const one of rule.slice(0, rule.indexOf('{')).split(',')) assert.match(one.trim(), /^\.wp (\.tex-|button\.tex-|textarea\.tex-|\[data-testid=tex-)/, one);
  }
  const msgs = JSON.parse(readFileSync(join(ROOT, 'src/apps/texed.messages.json'), 'utf8'));
  for (const k of Object.keys(msgs)) { assert.match(k, /^Wristpad\.Tex[A-Z][a-z]+$/); assert.ok(MSGS[k], `${k} merged by the build`); }
  assert.equal(validate(schemaOf('Wristpad.TexFiles'), FILES), null);
  assert.equal(validate(schemaOf('Wristpad.TexFiles'), { ...FILES, open: 0 }), null);
  assert.equal(validate(schemaOf('Wristpad.TexFiles'), STOPPED), null);
  assert.equal(validate(schemaOf('Wristpad.TexFile'), DOC), null);
});

test('TexEd: one TexGet on open; the drives with their text files, free storage, a locked drive, what is open', async () => {
  const { host, p, gmcpOut } = await openTex();
  assert.deepEqual(gmcpOut('Wristpad.TexGet').map((s) => s.data), [{}]);
  host.gmcp('s1', 'Wristpad.TexFiles', FILES);
  host.gmcp('s1', 'Wristpad.TexFile', DOC);
  assert.equal(gmcpOut('Wristpad.TexGet').length, 1, 'asked once');
  assert.equal(p.q('[data-testid=wp-title]').textContent, 'TexEd 2.1');
  assert.equal(p.q('[data-testid=tex-open-line]').textContent, 'Open: PDA:/notes/shift.txt');
  assert.deepEqual(p.all('[data-testid=tex-drive]').map((d) => d.textContent), ['PDA:/312u free', 'TAPE:/40u free', 'CHIP:/']);
  assert.deepEqual(p.all('[data-testid=tex-file]').map((f) => f.textContent), ['welcome.txt7 lines0u', 'notes/shift.txt4 lines77u']);
  assert.ok(p.q('[data-testid=tex-file][data-path="PDA:/notes/shift.txt"]').classList.contains('on'));
  assert.match(p.q('[data-testid=tex-list]').textContent, /No text files here\..*Filesystem is currently encrypted; access denied\./);
  p.off(); await host.unload();
});

test('TexEd: tapping the open file shows it without typing; tapping another types =tex edit and waits for it', async () => {
  const { host, p, gmcpOut } = await openDoc();
  assert.equal(gmcpOut('Wristpad.TexOpen').length, 0, 'already open: no command');
  assert.equal(p.q('[data-testid=tex-path]').textContent, 'PDA:/notes/shift.txt');
  assert.equal(p.q('[data-testid=tex-meta]').textContent, '4 lines · 77u');
  assert.deepEqual(p.all('[data-testid=tex-line]').map((l) => l.textContent), ['1Shift notes, cold store.', '2 ', '3Corwin owes me a crate tag.', '4Filters x2 for the loader.']);
  p.click('[data-testid=wp-back]');
  p.click('[data-testid=tex-file][data-path="PDA:/welcome.txt"]');
  assert.deepEqual(gmcpOut('Wristpad.TexOpen').map((s) => s.data), [{ path: 'PDA:/welcome.txt' }]);
  assert.equal(validate(schemaOf('Wristpad.TexOpen'), { path: 'PDA:/welcome.txt' }), null);
  assert.ok(p.q('[data-testid=tex-file-loading]'));
  host.gmcp('s1', 'Wristpad.Result', { action: 'texopen', ok: true, text: '' });
  assert.ok(p.q('[data-testid=tex-file-loading]'), 'still loading until the file lands');
  host.gmcp('s1', 'Wristpad.TexFiles', { ...FILES, open: { path: 'PDA:/welcome.txt', lines: 2, size: 0 } });
  host.gmcp('s1', 'Wristpad.TexFile', { path: 'PDA:/welcome.txt', lines: ['Welcome aboard.', '-- the night clerk'], size: 0, stock: true, max: { chars: 240, lines: 400 } });
  assert.equal(p.q('[data-testid=tex-path]').textContent, 'PDA:/welcome.txt');
  p.click('[data-testid=tex-line][data-n="1"]');
  assert.match(p.q('[data-testid=tex-stock]').textContent, /came with the pad and costs no storage/);
  p.off(); await host.unload();
});

test('TexEd: a refused open shows the game\'s words on the file screen, not a toast', async () => {
  const { host, p } = await openTex();
  host.gmcp('s1', 'Wristpad.TexFiles', { ...FILES, open: 0 });
  p.click('[data-testid=tex-file][data-path="PDA:/welcome.txt"]');
  host.gmcp('s1', 'Wristpad.Result', { action: 'texopen', ok: false, text: "You're already entering a command; wait for the previous one to finish." });
  assert.match(p.q('[data-testid=tex-file-error]').textContent, /already entering a command/);
  assert.equal(p.q('[data-testid=wp-toast]'), null);
  p.off(); await host.unload();
});

test('TexEd: replace a line sends TexSet; the 240 limit stops the key; a refusal shows in place; ok goes back to the file', async () => {
  const { host, p, gmcpOut } = await openDoc();
  p.click('[data-testid=tex-line][data-n="3"]');
  assert.equal(p.q('[data-testid=wp-title]').textContent, 'Line 3');
  assert.deepEqual(p.all('[data-testid=tex-line-set] .tex-ctx [data-testid=tex-line]').map((l) => l.getAttribute('data-n')), ['2', '3', '4']);
  const box = p.q('[data-testid=tex-line-text]');
  assert.equal(box.value, 'Corwin owes me a crate tag.');
  assert.equal(p.q('[data-testid=tex-count]').textContent, '27 / 240');
  type(p.q('[data-testid=tex-line-text]'), 'x'.repeat(241));
  assert.equal(p.q('[data-testid=tex-count]').textContent, '241 / 240');
  assert.match(p.q('[data-testid=tex-too-long]').textContent, /limited to 240 characters/);
  assert.equal(p.q('[data-testid=tex-write]').disabled, true);
  p.click('[data-testid=tex-write]');
  assert.equal(gmcpOut('Wristpad.TexSet').length, 0);
  type(p.q('[data-testid=tex-line-text]'), 'Corwin paid up.');
  assert.equal(p.q('[data-testid=tex-too-long]'), null);
  assert.equal(p.q('[data-testid=tex-line-text]').value, 'Corwin paid up.', 'the box survives the redraw');
  p.click('[data-testid=tex-write]');
  const sent = gmcpOut('Wristpad.TexSet').map((s) => s.data);
  assert.deepEqual(sent, [{ path: 'PDA:/notes/shift.txt', n: 3, text: 'Corwin paid up.' }]);
  assert.equal(validate(schemaOf('Wristpad.TexSet'), sent[0]), null);
  host.gmcp('s1', 'Wristpad.Result', { action: 'texset', ok: false, text: 'TexEd has PDA:/welcome.txt open now.' });
  assert.match(p.q('[data-testid=tex-line-err]').textContent, /welcome\.txt open now/);
  p.click('[data-testid=tex-write]');
  host.gmcp('s1', 'Wristpad.Result', { action: 'texset', ok: true, text: '' });
  assert.ok(p.q('[data-testid=tex-doc]'), 'back on the file');
  assert.ok(p.q('[data-testid=tex-pending]'));
  host.gmcp('s1', 'Wristpad.TexFile', { ...DOC, lines: [LINES[0], LINES[1], 'Corwin paid up.', LINES[3]] });
  assert.equal(p.q('[data-testid=tex-pending]'), null);
  assert.equal(p.q('[data-testid=tex-line][data-n="3"]').textContent, '3Corwin paid up.');
  p.off(); await host.unload();
});

test('TexEd: Insert before sends TexIns; Delete line sends TexDel only after the confirm', async () => {
  const { host, p, gmcpOut } = await openDoc();
  p.click('[data-testid=tex-line][data-n="2"]');
  p.click('[data-testid=tex-ins]');
  assert.equal(p.q('[data-testid=wp-title]').textContent, 'Insert before line 2');
  type(p.q('[data-testid=tex-line-text]'), 'Night shift.');
  p.click('[data-testid=tex-write]');
  assert.deepEqual(gmcpOut('Wristpad.TexIns').map((s) => s.data), [{ path: 'PDA:/notes/shift.txt', n: 2, text: 'Night shift.' }]);
  host.gmcp('s1', 'Wristpad.Result', { action: 'texins', ok: true, text: '' });
  assert.ok(p.q('[data-testid=tex-doc]'));

  p.click('[data-testid=tex-line][data-n="4"]');
  p.click('[data-testid=tex-del]');
  assert.equal(gmcpOut('Wristpad.TexDel').length, 0);
  assert.equal(p.q('[data-testid=tex-del-ask]').textContent.startsWith('Delete line 4?'), true);
  p.click('[data-testid=tex-del-no]');
  assert.equal(p.q('[data-testid=tex-del-ask]'), null);
  p.click('[data-testid=tex-del]');
  p.click('[data-testid=tex-del-yes]');
  const d = gmcpOut('Wristpad.TexDel').map((s) => s.data);
  assert.deepEqual(d, [{ path: 'PDA:/notes/shift.txt', a: 4 }]);
  assert.equal(validate(schemaOf('Wristpad.TexDel'), d[0]), null);
  host.gmcp('s1', 'Wristpad.Result', { action: 'texdel', ok: false, text: 'Usage: =tex del <n> or <n>-<m>, lines 1-3.' });
  assert.match(p.q('[data-testid=tex-line-err]').textContent, /lines 1-3/);
  assert.equal(p.q('[data-testid=tex-del-ask]'), null, 'the confirm folds away on a refusal');
  p.off(); await host.unload();
});

test('TexEd: Add a line sends TexAdd; Close sends TexClose and returns to the list when the game says it is closed', async () => {
  const { host, p, gmcpOut } = await openDoc();
  p.click('[data-testid=tex-add]');
  assert.ok(p.q('[data-testid=tex-line-add]'));
  type(p.q('[data-testid=tex-line-text]'), 'Gloves.');
  p.click('[data-testid=tex-write]');
  assert.deepEqual(gmcpOut('Wristpad.TexAdd').map((s) => s.data), [{ path: 'PDA:/notes/shift.txt', text: 'Gloves.' }]);
  assert.equal(validate(schemaOf('Wristpad.TexAdd'), { path: 'x', text: '' }), null);
  host.gmcp('s1', 'Wristpad.Result', { action: 'texadd', ok: true, text: '' });
  p.click('[data-testid=tex-close]');
  assert.deepEqual(gmcpOut('Wristpad.TexClose').map((s) => s.data), [{ path: 'PDA:/notes/shift.txt' }]);
  host.gmcp('s1', 'Wristpad.Result', { action: 'texclose', ok: true, text: '' });
  host.gmcp('s1', 'Wristpad.TexFiles', { ...FILES, open: 0 });
  assert.ok(p.q('[data-testid=tex-list]'));
  assert.equal(p.q('[data-testid=tex-open-line]').textContent, 'No file open.');
  p.off(); await host.unload();
});

test('TexEd: a new file checks the extension, sends TexNew and opens on the name the game gave it', async () => {
  const { host, p, gmcpOut } = await openTex();
  host.gmcp('s1', 'Wristpad.TexFiles', { ...FILES, open: 0 });
  type(p.q('[data-testid=tex-new-name]'), 'plan.doc');
  p.click('[data-testid=tex-create]');
  assert.equal(gmcpOut('Wristpad.TexNew').length, 0);
  assert.equal(p.q('[data-testid=tex-error]').textContent, 'TexEd writes text: .txt, .log, .cfg, .md or .note.');
  type(p.q('[data-testid=tex-new-name]'), 'tape:/plan.txt');
  p.click('[data-testid=tex-create]');
  assert.deepEqual(gmcpOut('Wristpad.TexNew').map((s) => s.data), [{ path: 'tape:/plan.txt' }]);
  host.gmcp('s1', 'Wristpad.Result', { action: 'texnew', ok: true, text: '' });
  assert.ok(p.q('[data-testid=tex-file-loading]'));
  host.gmcp('s1', 'Wristpad.TexFiles', { ...FILES, open: { path: 'TAPE:/plan.txt', lines: 0, size: 1 } });
  host.gmcp('s1', 'Wristpad.TexFile', { path: 'TAPE:/plan.txt', lines: [], size: 1, stock: false, max: { chars: 240, lines: 400 } });
  assert.equal(p.q('[data-testid=tex-path]').textContent, 'TAPE:/plan.txt');
  assert.equal(p.q('[data-testid=tex-empty]').textContent, '(empty) =tex add <text>');
  p.off(); await host.unload();
});

test('TexEd: game text is set as text, never markup', async () => {
  const { host, p } = await openDoc();
  host.gmcp('s1', 'Wristpad.TexFile', { ...DOC, lines: ['<b onclick=x>bold</b>'] });
  assert.equal(p.q('[data-testid=tex-line] b'), null);
  assert.equal(p.q('[data-testid=tex-line]').textContent, '1<b onclick=x>bold</b>');
  p.off(); await host.unload();
});

test('TexEd stopped: stopped words without the command, the running list with Stop, and Run', async () => {
  const { host, p, gmcpOut } = await openTex(padWith('stopped'));
  host.gmcp('s1', 'Wristpad.TexFiles', STOPPED);
  assert.equal(p.q('[data-testid=tex-stopped-why]').textContent, 'The TexEd program is stopped.');
  assert.equal(p.q('[data-testid=tex-run-why]'), null, 'nothing in the way of =run');
  assert.equal(p.q('[data-testid=tex-cu]').getAttribute('aria-label'), 'Compute: 3 of 6 cu in use');
  assert.deepEqual(p.all('[data-testid=tex-running]').map((r) => r.getAttribute('data-app')), ['messages', 'map']);
  p.click('[data-testid=tex-running][data-app=map] [data-testid=tex-stop]');
  assert.deepEqual(gmcpOut('Wristpad.Stop').map((s) => s.data), [{ app: 'map' }]);
  p.click('[data-testid=tex-run]');
  assert.deepEqual(gmcpOut('Wristpad.Run').map((s) => s.data), [{ app: 'texed' }]);
  host.gmcp('s1', 'Wristpad.Status', padWith('running'));
  await tick();
  assert.equal(gmcpOut('Wristpad.TexGet').length, 2, 'asked again once it runs');
  host.gmcp('s1', 'Wristpad.TexFiles', FILES);
  assert.ok(p.q('[data-testid=tex-list]'));
  p.off(); await host.unload();
});
