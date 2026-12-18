/** The Radio app on the pad (src/apps/radio.ts): Wristpad.Radio* in and out, on invented names only. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setup, FIXTURES, clone, tick, validate, loadSource, ROOT, MSGS, schemaOf, win } from './harness.mjs';

const R = await loadSource('src/apps/radio.ts');
const D = await loadSource('src/apps/radio.demo.ts');

const COMMON = ['citizen', 'commerce', 'distress', 'dockside', 'gossip', 'hazard', 'medical', 'news', 'security', 'transit', 'weather', 'atc'];
const STATE = {
  handle: 'Kestrel9', module: 'quad-channel radio module', channels: 4, encryption: 'standard', tuned: 'citizen',
  listen: [{ freq: 'news', live: true }, { freq: 'dockside', live: true }], common: COMMON,
  keys: [
    { key: '$crew', label: 'crew', cipher: 'standard', heard: 'clear', send: true },
    { key: '$ninebay', label: 'ninebay', cipher: 'advanced', heard: 'garbled', send: false },
  ],
  linked: true, name_cost: '',
};
const now = () => Math.floor(Date.now() / 1000);
const LINE = { freq: 'citizen', from: 'Teodor', text: 'Anyone else hear the lev brakes squeal at the spine stop?', how: 'clear', me: false, when: now() };

async function open(fixture = FIXTURES.pro, opts = {}) {
  R.resetRadio();
  const s = await setup(opts);
  s.host.gmcp('s1', 'Wristpad.Status', clone(fixture));
  const p = s.mount();
  p.click('[data-app=radio]');
  await tick();
  return { ...s, p, out: (n) => s.gmcpOut(n ? `Wristpad.${n}` : undefined).filter((x) => x.pkg.startsWith('Wristpad.Radio')) };
}
const state = (host, d = STATE) => host.gmcp('s1', 'Wristpad.RadioState', clone(d));
const line = (host, d = LINE) => host.gmcp('s1', 'Wristpad.RadioLine', clone(d));
const result = (host, r) => host.gmcp('s1', 'Wristpad.Result', r);
const texts = (p, sel) => p.all(sel).map((e) => e.textContent);
const type = (el, v) => { el.value = v; el.dispatchEvent(new win.Event('input', { bubbles: true })); };

test('module: built, keys, messages declared with schemas, actions listed, CSS scoped', () => {
  assert.equal(R.app.stub, undefined);
  assert.deepEqual(R.app.keys, ['radio']);
  assert.deepEqual(R.app.inbound, ['Wristpad.RadioState', 'Wristpad.RadioLine']);
  assert.deepEqual(R.app.actions, ['radioget', 'radiotune', 'radiosay', 'radiocommand']);
  const frag = JSON.parse(readFileSync(join(ROOT, 'src/apps/radio.messages.json'), 'utf8'));
  assert.deepEqual(Object.keys(frag).sort(), ['Wristpad.RadioCommand', 'Wristpad.RadioGet', 'Wristpad.RadioLine', 'Wristpad.RadioSay', 'Wristpad.RadioState', 'Wristpad.RadioTune']);
  for (const [k, v] of Object.entries(frag)) { assert.match(k, /^Wristpad\.Radio[A-Z][a-z]+$/); assert.deepEqual(MSGS[k], v, `${k} merged into the manifest`); }
  assert.equal(validate(schemaOf('Wristpad.RadioState'), STATE), null);
  assert.equal(validate(schemaOf('Wristpad.RadioLine'), LINE), null);
  for (const sel of R.app.css.match(/[^{}]+(?=\{)/g)) for (const one of sel.split(',')) assert.match(one.trim(), /^\.wp \.rd-/, one);
  assert.doesNotMatch(R.app.css, /animation|transition/, 'no motion in the module CSS');
});

test('the demo answers validate against the schemas', () => {
  const w = D.demoRadio();
  assert.equal(validate(schemaOf('Wristpad.RadioState'), D.radioState(w)), null);
  const sent = [];
  assert.equal(D.demo.answer('Wristpad.RadioGet', {}, (pkg, data) => sent.push([pkg, data])), true);
  assert.ok(sent.some(([p]) => p === 'Wristpad.RadioLine'));
  for (const [pkg, data] of sent) assert.equal(validate(schemaOf(pkg), data), null, pkg);
  assert.equal(D.demo.answer('Wristpad.Bank', {}, () => {}), false);
});

test('the tile opens the app on the pad and asks for the radio; loading until it comes', async () => {
  const { p, out, gmcpOut } = await open();
  assert.equal(out('RadioGet').length, 1);
  assert.equal(validate(schemaOf('Wristpad.RadioGet'), out('RadioGet')[0].data), null);
  assert.equal(gmcpOut('Wristpad.Open').length, 0, 'not run on the pad');
  assert.ok(p.q('[data-testid=rd-wait]'));
});

test('main screen: on air as, encryption in words, the channel strip, keys and an empty log', async () => {
  const { host, p } = await open();
  state(host);
  await tick();
  assert.equal(p.q('[data-testid=rd-handle]').textContent, 'Kestrel9');
  assert.equal(p.q('[data-testid=rd-enc]').textContent, 'Standard encryption');
  assert.doesNotMatch(p.q('[data-testid=rd-enc]').textContent, /\d/, 'no rating figure on the glass');
  const slots = texts(p, '[data-testid=rd-slot]');
  assert.deepEqual(slots, ['Ch 1TXcitizen', 'Ch 2RXnews', 'Ch 3RXdockside', 'Ch 4free']);
  assert.match(p.q('[data-testid=rd-chan]').getAttribute('aria-label'), /Channels 3 of 4 in use/);
  assert.deepEqual(texts(p, '[data-testid=rd-key-chip]'), ['$crew', '$ninebay']);
  assert.ok(p.q('[data-testid=rd-quiet]'));
  assert.match(p.q('.rd-tx small').textContent, /Transmit on citizen/);
});

test('chatter: lines show in the Heard log only, never as a toast; garbled ones are marked; PMs from notes are listed', async () => {
  const { host, p } = await open();
  state(host);
  await tick();
  line(host);
  line(host, { freq: '$ninebay', from: 'Ha#%e!', text: 'Dock %:^^ ^@^ =?=&? after *^~:+: shift.', how: 'garbled', me: false, when: now() });
  line(host, { freq: 'citizen', from: 'Kestrel9', text: 'Ask the lev crew.', how: 'clear', me: true, when: now() });
  await tick();
  const items = p.all('[data-testid=rd-line]');
  assert.equal(items.length, 3);
  assert.match(items[0].textContent, /\[citizen\]Teodor: Anyone else hear/);
  assert.equal(items[1].getAttribute('data-how'), 'garbled');
  assert.match(items[1].textContent, /partly garbled/);
  assert.ok(items[2].classList.contains('me'));
  assert.equal(p.all('[data-testid=wp-toast]').length, 0, 'chatter never toasts');
  assert.equal(p.all('[data-testid=wp-toasts] *').length, 0);
  // game text is text: markup in a line is not parsed
  line(host, { ...LINE, from: '<b>Corvo</b>', text: '<img src=x onerror=alert(1)>', when: now() + 1 });
  await tick();
  assert.equal(p.q('[data-testid=rd-log]').querySelectorAll('img, b b').length, 0);
  assert.match(p.all('[data-testid=rd-line]').at(-1).textContent, /<img src=x/);
  // a radio PM arrives as the pad's own Note (it toasts, as notes do) and joins the Heard log
  host.gmcp('s1', 'Wristpad.Note', { app: 'radio', kind: 'pm', text: '[PM] Halden: Still need a hand at Dock Nine?', when: now() });
  await tick();
  assert.ok(texts(p, '[data-testid=rd-line]').some((t) => /\[PM\]Halden: Still need a hand/.test(t)));
});

test('chatter arriving while the app is closed is kept (memory only) and never toasts', async () => {
  const { host, p } = await open();
  state(host);
  await tick();
  p.click('[data-testid=wp-key-home]');
  await tick();
  line(host);
  await tick();
  assert.equal(p.all('[data-testid=wp-toast]').length, 0);
  p.click('[data-app=radio]');
  await tick();
  assert.equal(p.all('[data-testid=rd-line]').length, 1);
  // capped
  for (let i = 0; i < R.LOG_MAX + 5; i++) line(host, { ...LINE, text: `line ${i}` });
  await tick();
  assert.equal(p.all('[data-testid=rd-line]').length, R.LOG_MAX);
});

test('transmit: the field sends RadioSay; Sending until the Result; cleared on ok; a refusal shows on the screen', async () => {
  const { host, p, out } = await open();
  state(host);
  await tick();
  type(p.q('[data-testid=rd-say]'), 'Anyone near the spine stop now?');
  p.click('[data-testid=rd-send]');
  await tick();
  assert.deepEqual(out('RadioSay').map((x) => x.data), [{ text: 'Anyone near the spine stop now?' }]);
  assert.equal(validate(schemaOf('Wristpad.RadioSay'), out('RadioSay')[0].data), null);
  assert.match(p.q('[data-testid=rd-send]').textContent, /Sending/);
  assert.ok(p.q('[data-testid=rd-send]').disabled);
  result(host, { action: 'radiosay', ok: true, text: '' });
  await tick();
  assert.equal(p.q('[data-testid=rd-say]').value, '');
  assert.equal(p.q('[data-testid=rd-send]').textContent, 'Send');
  type(p.q('[data-testid=rd-say]'), 'again');
  p.click('[data-testid=rd-send]');
  result(host, { action: 'radiosay', ok: false, text: "You're already entering a command; wait for the previous one to finish." });
  await tick();
  assert.match(p.q('[data-testid=rd-error]').textContent, /already entering a command/);
  assert.equal(p.q('[data-testid=rd-say]').value, 'again', 'kept for another try');
  // an empty field sends nothing
  type(p.q('[data-testid=rd-say]'), '   ');
  p.click('[data-testid=rd-send]');
  await tick();
  assert.equal(out('RadioSay').length, 2);
});

test('tuned to a key the pad cannot encode: Send is off and the screen says why', async () => {
  const { host, p, out } = await open();
  state(host, { ...STATE, tuned: '$ninebay', listen: [{ freq: 'news', live: true }, { freq: 'citizen', live: true }] });
  await tick();
  assert.ok(p.q('[data-testid=rd-send]').disabled);
  assert.match(p.q('[data-testid=rd-error]').textContent, /can't encode \$ninebay/);
  type(p.q('[data-testid=rd-say]'), 'hello');
  p.click('[data-testid=rd-send]');
  await tick();
  assert.equal(out('RadioSay').length, 0);
});

test('frequency list: tuned, listening, saved and off rows; Listen only with a free channel; Tune, Listen and Drop send RadioTune', async () => {
  const { host, p, out } = await open();
  state(host, { ...STATE, channels: 3, listen: [{ freq: 'news', live: true }, { freq: 'dockside', live: true }, { freq: 'gossip', live: false }] });
  await tick();
  p.click('[data-testid=rd-tune-key]');
  await tick();
  assert.ok(p.q('[data-testid=rd-tune]'));
  const row = (f) => p.q(`[data-testid=rd-freq][data-freq=${f}]`);
  assert.equal(row('citizen').getAttribute('data-state'), 'tuned');
  assert.equal(row('news').getAttribute('data-state'), 'listening');
  assert.equal(row('gossip').getAttribute('data-state'), 'saved');
  assert.equal(row('atc').getAttribute('data-state'), 'off');
  assert.equal(row('citizen').querySelectorAll('button').length, 0);
  assert.equal(p.q('[data-testid=rd-used]').textContent, '3 / 3');
  assert.equal(p.all('[data-testid=rd-listen]').length, 0, 'no free channel: no Listen');
  row('news').querySelector('[data-testid=rd-drop]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  await tick();
  assert.deepEqual(out('RadioTune').map((x) => x.data), [{ freq: 'news', mode: 'drop' }]);
  assert.equal(validate(schemaOf('Wristpad.RadioTune'), out('RadioTune')[0].data), null);
  assert.ok(p.all('[data-testid=rd-tune]').length && p.all('[data-testid=rd-freq] button').every((b) => b.disabled), 'one at a time');
  result(host, { action: 'radiotune', ok: true, text: '' });
  state(host, { ...STATE, channels: 3, listen: [{ freq: 'dockside', live: true }, { freq: 'gossip', live: true }] });
  await tick();
  assert.equal(row('gossip').getAttribute('data-state'), 'listening');
  // a free channel on a 4-channel module: Listen appears
  state(host);
  await tick();
  assert.ok(row('atc').querySelector('[data-testid=rd-listen]'));
  row('atc').querySelector('[data-testid=rd-listen]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  result(host, { action: 'radiotune', ok: false, text: "Every channel on your transceiver is in use. Drop one first with 'pfrequency -<name>'." });
  await tick();
  assert.match(p.q('[data-testid=rd-error]').textContent, /Every channel on your transceiver is in use/);
  row('weather').querySelector('[data-testid=rd-tune]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  await tick();
  assert.deepEqual(out('RadioTune').at(-1).data, { freq: 'weather', mode: 'tune' });
  // a single-channel module never offers Listen
  result(host, { action: 'radiotune', ok: true, text: '' });
  state(host, { ...STATE, channels: 1, listen: [] });
  await tick();
  assert.equal(p.all('[data-testid=rd-listen]').length, 0);
  // keys listed with how this pad hears them, in words
  const keys = p.all('[data-testid=rd-keyrow]');
  assert.equal(keys.length, 2);
  assert.match(keys[1].textContent, /\$ninebay.*Partly garbled/);
});

test('key screen: cipher and pad in words, the warning when the pad cannot encode it, last heard, tune / share / forget', async () => {
  const { host, p, out } = await open();
  state(host);
  await tick();
  line(host, { freq: '$ninebay', from: 'Ha#%e!', text: 'Dock %:^^ after *^~:+: shift.', how: 'garbled', me: false, when: now() });
  await tick();
  p.click(p.all('[data-testid=rd-key-chip]')[1]);
  await tick();
  assert.equal(p.q('[data-testid=rd-key-name]').textContent, '$ninebay');
  assert.equal(p.q('[data-testid=rd-cipher]').textContent, 'Advanced encryption');
  assert.equal(p.q('[data-testid=rd-pad]').textContent, 'Standard encryption');
  assert.equal(p.q('[data-testid=rd-heard]').textContent, 'Partly garbled');
  assert.match(p.q('[data-testid=rd-warn]').textContent, /can't encode \$ninebay/);
  assert.doesNotMatch(p.q('[data-testid=rd-key]').textContent, /rating \d/);
  assert.equal(p.all('[data-testid=rd-keylog] [data-testid=rd-line]').length, 1);
  // tune
  p.click('[data-testid=rd-tune-key]');
  await tick();
  assert.deepEqual(out('RadioTune').at(-1).data, { freq: '$ninebay', mode: 'tune' });
  result(host, { action: 'radiotune', ok: true, text: '' });
  await tick();
  // share: the field types the game's command
  p.click('[data-testid=rd-share]');
  await tick();
  p.click('[data-testid=rd-share-go]');
  await tick();
  assert.match(p.q('[data-testid=rd-error]').textContent, /Who do you want to share it with/);
  type(p.q('[data-testid=rd-who]'), 'Halden');
  p.click('[data-testid=rd-share-go]');
  await tick();
  assert.deepEqual(out('RadioCommand').at(-1).data, { line: 'share $ninebay to Halden' });
  assert.equal(validate(schemaOf('Wristpad.RadioCommand'), out('RadioCommand').at(-1).data), null);
  result(host, { action: 'radiocommand', ok: true, text: '' });
  await tick();
  assert.match(p.q('[data-testid=rd-done]').textContent, /main window/);
  assert.equal(p.q('[data-testid=rd-who]'), null, 'the share field closes');
  // forget asks first
  p.click('[data-testid=rd-forget]');
  await tick();
  assert.match(p.q('[data-testid=rd-forget-confirm]').textContent, /Forget the \$ninebay key\?/);
  p.click('[data-testid=rd-forget-cancel]');
  await tick();
  assert.equal(p.q('[data-testid=rd-forget-confirm]'), null);
  p.click('[data-testid=rd-forget]');
  await tick();
  p.click('[data-testid=rd-forget-go]');
  await tick();
  assert.deepEqual(out('RadioCommand').at(-1).data, { line: 'forget $ninebay' });
  result(host, { action: 'radiocommand', ok: true, text: '' });
  state(host, { ...STATE, keys: STATE.keys.slice(0, 1) });
  await tick();
  assert.ok(p.q('[data-testid=rd-gone]'));
});

test('command field: types a Radio command (pm, newfreq, name); the game refuses others; the name price in words', async () => {
  const { host, p, out } = await open();
  state(host);
  await tick();
  p.click('[data-testid=rd-cmd-key]');
  await tick();
  assert.ok(p.q('[data-testid=rd-cmdform]'));
  assert.match(p.q('[data-testid=rd-namecost]').textContent, /first change of on-air name is free/);
  p.click('[data-testid=rd-cmd-go]');
  await tick();
  assert.match(p.q('[data-testid=rd-error]').textContent, /Type a Radio command/);
  assert.equal(out('RadioCommand').length, 0);
  p.click(p.all('[data-testid=rd-example]')[0]);
  await tick();
  assert.equal(p.q('[data-testid=rd-cmd]').value, 'pm ');
  type(p.q('[data-testid=rd-cmd]'), 'pm Halden = Bay four is clear.');
  p.click('[data-testid=rd-cmd-go]');
  await tick();
  assert.deepEqual(out('RadioCommand').map((x) => x.data), [{ line: 'pm Halden = Bay four is clear.' }]);
  result(host, { action: 'radiocommand', ok: false, text: "No carrier: Halden is out of radio range and you have no NetSat link. (Send a text: it goes out on your next =sync.)" });
  await tick();
  assert.match(p.q('[data-testid=rd-error]').textContent, /No carrier: Halden/);
  assert.equal(p.q('[data-testid=rd-cmd]').value, 'pm Halden = Bay four is clear.');
  type(p.q('[data-testid=rd-cmd]'), 'newfreq ninebay');
  p.click('[data-testid=rd-cmd-go]');
  result(host, { action: 'radiocommand', ok: true, text: '' });
  await tick();
  assert.equal(p.q('[data-testid=rd-cmd]').value, '');
  assert.match(p.q('[data-testid=rd-done]').textContent, /Typed on your pad/);
  state(host, { ...STATE, name_cost: '100 cats' });
  await tick();
  assert.match(p.q('[data-testid=rd-namecost]').textContent, /costs 100 cats/);
});

test('no NetSat link: the summary says so; short range only', async () => {
  const { host, p } = await open();
  state(host, { ...STATE, linked: false });
  await tick();
  assert.equal(p.q('[data-testid=rd-nolink]').textContent, 'No NetSat link');
  line(host, { freq: 'dockside', from: 'C-r.o', text: '.-y f-ur .s cl.a.', how: 'faint', me: false, when: now() });
  await tick();
  assert.match(p.q('[data-testid=rd-line]').textContent, /breaking up/);
});

test('a refused RadioGet shows the game\'s words; no toast', async () => {
  const { host, p } = await open();
  result(host, { action: 'radioget', ok: false, text: 'Your wristpad has no signal here. PDAs only work in character.' });
  await tick();
  assert.equal(p.q('[data-testid=rd-reason]').textContent, 'Your wristpad has no signal here. PDAs only work in character.');
  assert.equal(p.all('[data-testid=wp-toast]').length, 0);
  state(host);
  await tick();
  assert.ok(p.q('[data-testid=rd-main]'));
});

test('stopped program: Program stopped, the running list with Stop, and a Run key (Wristpad.Run)', async () => {
  const st = clone(FIXTURES.pro);
  st.apps = st.apps.map((a) => (a.key === 'radio' ? { ...a, state: 'stopped' } : a));
  const { host, p, gmcpOut } = await open(st);
  assert.ok(p.q('[data-testid=rd-stopped]'));
  assert.match(p.q('[data-testid=rd-stopped-state]').textContent, /Program stopped/);
  assert.ok(p.all('[data-testid=rd-stop]').length >= 1);
  p.click('[data-testid=rd-run]');
  await tick();
  assert.deepEqual(gmcpOut('Wristpad.Run').map((x) => x.data), [{ app: 'radio' }]);
  result(host, { action: 'run', ok: false, app: 'radio', text: 'Not enough compute: Radio needs 1 cu, 0 cu free. =stop something first.' });
  await tick();
  assert.ok(texts(p, '[data-testid=wp-toast]').some((t) => t.includes('Not enough compute')));
  // started: the app asks for its state again (the first ask was answered with the stopped refusal)
  result(host, { action: 'radioget', ok: false, text: 'The Radio program is stopped. (=run radio)' });
  await tick();
  const asks = gmcpOut('Wristpad.RadioGet').length;
  st.apps = st.apps.map((a) => (a.key === 'radio' ? { ...a, state: 'running' } : a));
  host.gmcp('s1', 'Wristpad.Status', clone(st));
  await tick(2200);
  assert.ok(gmcpOut('Wristpad.RadioGet').length > asks, 'asked again once running');
  state(host);
  await tick();
  assert.ok(p.q('[data-testid=rd-main]'));
});

test('no radio module: the tile toasts the game\'s reason and nothing is asked', async () => {
  R.resetRadio();
  const s = await setup();
  s.host.gmcp('s1', 'Wristpad.Status', clone(FIXTURES.refurb));
  const p = s.mount();
  p.click('[data-app=radio]');
  await tick();
  assert.equal(s.gmcpOut('Wristpad.RadioGet').length, 0);
  assert.match(p.q('[data-testid=wp-toasts]').textContent, /no radio module/);
});

test('a result for another app or with no waiting screen is left alone; an unknown line shape is ignored', async () => {
  const { host, p } = await open();
  state(host);
  await tick();
  host.gmcp('s1', 'Wristpad.RadioLine', { freq: '', from: 'x', text: '' });
  host.gmcp('s1', 'Wristpad.RadioLine', 'nonsense');
  host.gmcp('s1', 'Wristpad.RadioState', { nope: 1 });
  await tick();
  assert.equal(p.all('[data-testid=rd-line]').length, 0);
  assert.ok(p.q('[data-testid=rd-main]'));
  result(host, { action: 'radiotune', ok: true, text: '' });
  await tick();
  assert.equal(p.all('[data-testid=wp-toast]').length, 0);
});
