/** The Gigs app on the pad (src/apps/gigs.ts): Wristpad.GigsGet / GigsAbandon out, Wristpad.GigsList in, on synthetic claims (invented names only). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setup, FIXTURES, clone, tick, validate, loadSource, schemaOf, ROOT, MSGS } from './harness.mjs';

const G = await loadSource('src/apps/gigs.ts');
const D = await loadSource('src/apps/gigs.demo.ts');

/** The pro fixture with the Gigs program running (the fixtures have it stopped). */
const running = (state = 'running', badge = 2) => { const st = clone(FIXTURES.pro); st.apps = st.apps.map((a) => (a.key === 'gigs' ? { ...a, state, badge } : a)); return st; };

const LIST = {
  mine: true, terminal: false,
  claims: [
    {
      ref: 'K2TB', name: 'Treat Patients', state: 'claimed', urgent: true,
      warning: 'Walking out will cost you standing with Rosa Imbert, and word will get around.',
      tally: { label: 'Patients', done: 2, total: 5 },
      rows: [
        { label: 'Reports to', value: 'Rosa Imbert @ Lantern Clinic [V-6T15]' },
        { label: 'Patients', value: '2 / 5' },
        { label: 'Pay', value: '2,304 cats' },
        { label: 'Status', value: 'expires in 13 min' },
      ],
    },
    {
      ref: 'P8XN', name: 'Parcel Run', state: 'carrying', urgent: false, warning: '',
      rows: [
        { label: 'Pick up from', value: 'Odo Fenn @ Fenn Freight [V-6T15]' },
        { label: 'Deliver to', value: 'Maru Quist @ Quist Tailoring [V-6T15]' },
        { label: 'Pay', value: '252 cats' },
        { label: 'Status', value: 'expires in 96 min' },
      ],
    },
  ],
  intros: [{
    title: 'Introduction: Teodor Lusk', kind: 'introduction', name: 'Teodor Lusk',
    paras: ['Someone introduced me to Teodor Lusk, fence, three days ago.', "To Teodor Lusk I'm still just an acquaintance.", "I have ten days left. If Teodor Lusk isn't at least friendly with me by then, they'll drop me."],
  }],
};

async function open(status = running(), opts = {}) {
  G.resetGigs();
  const s = await setup(opts);
  s.host.gmcp('s1', 'Wristpad.Status', status);
  const p = s.mount();
  p.click('[data-app=gigs]');
  await tick();
  return { ...s, p, gets: () => s.gmcpOut('Wristpad.GigsGet'), drops: () => s.gmcpOut('Wristpad.GigsAbandon') };
}

test('module: key, inbound, actions; the messages file and its schemas', () => {
  assert.deepEqual(G.app.keys, ['gigs']);
  assert.equal(G.app.stub, undefined);
  assert.deepEqual(G.app.inbound, ['Wristpad.GigsList']);
  assert.deepEqual(G.app.actions, ['gigsget', 'gigsabandon']);
  const msgs = JSON.parse(readFileSync(join(ROOT, 'src/apps/gigs.messages.json'), 'utf8'));
  assert.deepEqual(Object.fromEntries(Object.entries(msgs).map(([k, v]) => [k, v.dir])), { 'Wristpad.GigsGet': 'out', 'Wristpad.GigsList': 'in', 'Wristpad.GigsAbandon': 'out' });
  assert.equal(MSGS['Wristpad.GigsList'].dir, 'in', 'merged into package.json by the build');
  assert.equal(validate(schemaOf('Wristpad.GigsGet'), {}), null);
  assert.equal(validate(schemaOf('Wristpad.GigsAbandon'), { ref: 'K2TB' }), null);
  assert.notEqual(validate(schemaOf('Wristpad.GigsAbandon'), {}), null);
  assert.equal(validate(schemaOf('Wristpad.GigsList'), LIST), null);
  assert.equal(validate(schemaOf('Wristpad.GigsList'), { mine: true, terminal: false, claims: [], intros: [] }), null);
  assert.equal(validate(schemaOf('Wristpad.GigsList'), D.demoList()), null, 'the demo list matches the schema');
  assert.notEqual(validate(schemaOf('Wristpad.GigsList'), { claims: [{ ref: 'X', name: 'Y', state: 'done', rows: [] }] }), null);
});

test('listOf: normalizes, strips escapes, finds the tally in the rows when the key is missing, drops strays', () => {
  const L = G.listOf({ claims: [{ ref: 'ab12', name: 'Fault\u001b[31m Repair', state: 'weird', rows: [{ label: 'Plates served', value: '1 / 3' }, 'x', {}] }, 'x', { name: 'no ref' }], intros: [{ title: 'My word: Juno Pell', paras: ['a', 7, ''] }, {}] });
  assert.equal(L.mine, true);
  assert.equal(L.terminal, false);
  assert.equal(L.claims.length, 1);
  assert.deepEqual(L.claims[0], { ref: 'AB12', name: 'Fault Repair', state: 'claimed', rows: [{ label: 'Plates served', value: '1 / 3' }], urgent: false, warning: '', tally: { label: 'Plates served', done: 1, total: 3 } });
  assert.deepEqual(L.intros, [{ title: 'My word: Juno Pell', kind: 'word', name: 'Juno Pell', paras: ['a', '7'] }]);
  assert.equal(G.listOf({ mine: false, terminal: true, claims: [] }).terminal, false, 'someone else\'s pad never offers a drop');
  assert.equal(G.listOf('nope'), null);
  assert.equal(G.listOf({ intros: [] }), null);
});

test('placeOf, whereOf, introLine: the card\'s lines from the game\'s rows', () => {
  assert.deepEqual(G.placeOf('Rosa Imbert @ Lantern Clinic [V-6T15]'), { who: 'Rosa Imbert', where: 'Lantern Clinic · V-6T15' });
  assert.deepEqual(G.placeOf('burst steam pipe'), { who: 'burst steam pipe', where: '' });
  const L = G.listOf(LIST);
  assert.equal(G.whereOf(L.claims[0]), 'Lantern Clinic');
  assert.equal(G.whereOf(L.claims[1]), 'Deliver to Maru Quist', 'carrying: who it goes to');
  assert.equal(G.introLine(L.intros[0]), 'I have ten days left.');
});

test('open: the tile draws Gigs on the pad and sends one GigsGet; the claims and introductions land', async () => {
  const { host, p, gets, gmcpOut } = await open();
  assert.equal(gmcpOut('Wristpad.Open').length, 0, 'no Open on the pad');
  assert.equal(gets().length, 1);
  assert.deepEqual(gets()[0].data, {});
  assert.ok(p.q('[data-testid=gigs-wait]'));
  host.gmcp('s1', 'Wristpad.GigsList', clone(LIST));
  await tick();
  const cards = p.all('[data-testid=gigs-card]');
  assert.deepEqual(cards.map((c) => c.getAttribute('data-ref')), ['K2TB', 'P8XN']);
  assert.match(cards[0].textContent, /Treat Patients.*K2TB.*claimed.*Lantern Clinic.*2 \/ 5 patients.*2,304 cats.*expires in 13 min/);
  assert.match(cards[1].querySelector('.plate').getAttribute('class'), /\bon\b/, 'carrying is lit');
  assert.match(cards[0].querySelector('[data-testid=gigs-left]').getAttribute('class'), /\bhot\b/, 'urgent');
  assert.equal(cards[0].querySelectorAll('.gigs-tally .bar i').length, 5);
  assert.equal(cards[0].querySelectorAll('.gigs-tally .bar i.on').length, 2);
  assert.equal(cards[0].querySelector('[data-testid=gigs-tally]').getAttribute('aria-label'), 'Patients: 2 of 5');
  assert.match(p.q('[data-testid=gigs-intro]').textContent, /Introduction: Teodor Lusk.*I have ten days left\./);
  assert.match(p.q('[data-testid=gigs-foot]').textContent, /Drop a claim at a terminal/);
  assert.equal(p.q('[data-testid=wp-title]').textContent, 'Gigs');
  p.off(); await host.unload();
});

test('a claim: its rows in the game\'s words, places split, no drop away from a terminal; Back returns', async () => {
  const { host, p } = await open();
  host.gmcp('s1', 'Wristpad.GigsList', clone(LIST));
  await tick();
  p.click('[data-testid=gigs-card][data-ref=K2TB]');
  await tick();
  assert.ok(p.q('[data-testid=gigs-claim]'));
  const rows = p.all('[data-testid=gigs-rows] > div').map((d) => [d.querySelector('dt').textContent, d.querySelector('dd').textContent]);
  assert.deepEqual(rows, [['Reports to', 'Rosa ImbertLantern Clinic · V-6T15'], ['Patients', '2 / 5'], ['Pay', '2,304 cats'], ['Status', 'expires in 13 min']]);
  assert.equal(p.q('[data-testid=gigs-abandon]'), null);
  assert.match(p.q('[data-testid=gigs-foot]').textContent, /To walk out on it, go to a gig terminal/);
  p.click('[data-testid=wp-back]');
  await tick();
  assert.ok(p.q('[data-testid=gigs-list] [data-testid=gigs-card]'));
  p.click('[data-testid=gigs-intro]');
  await tick();
  const paras = p.all('.gigs-j p');
  assert.equal(paras.length, 3);
  assert.match(paras[2].getAttribute('class'), /\bdue\b/, 'the days-left line stands out');
  assert.match(p.q('[data-testid=gigs-intro-screen]').textContent, /being judged.*Teodor Lusk/);
  p.off(); await host.unload();
});

test('at a gig terminal: Abandon behind the warning, Keep it backs out, Walk away sends GigsAbandon once; Abandoned goes back to the list', async () => {
  const { host, p, drops } = await open();
  host.gmcp('s1', 'Wristpad.GigsList', { ...clone(LIST), terminal: true });
  await tick();
  assert.match(p.q('[data-testid=gigs-foot]').textContent, /You are at a gig terminal/);
  p.click('[data-testid=gigs-card][data-ref=K2TB]');
  await tick();
  p.click('[data-testid=gigs-abandon]');
  await tick();
  assert.equal(p.q('[data-testid=gigs-warning]').textContent, 'Walking out will cost you standing with Rosa Imbert, and word will get around.');
  assert.equal(drops().length, 0, 'nothing sent before the confirm');
  p.click('[data-testid=gigs-keep]');
  await tick();
  assert.ok(p.q('[data-testid=gigs-claim]'));
  p.click('[data-testid=gigs-abandon]');
  await tick();
  p.click('[data-testid=gigs-confirm]');
  p.click('[data-testid=gigs-confirm]');
  await tick();
  assert.deepEqual(drops().map((s) => s.data), [{ ref: 'K2TB' }]);
  assert.equal(validate(schemaOf('Wristpad.GigsAbandon'), drops()[0].data), null);
  assert.ok(p.q('[data-testid=gigs-dropping]'));
  assert.ok(p.q('[data-testid=gigs-confirm]').disabled);
  host.gmcp('s1', 'Wristpad.Result', { action: 'gigsabandon', ok: true, text: 'Abandoned K2TB.', ref: 'K2TB' });
  await tick();
  assert.ok(p.q('[data-testid=gigs-list]'), 'back on the list');
  assert.deepEqual(p.all('[data-testid=gigs-card]').map((c) => c.getAttribute('data-ref')), ['P8XN']);
  assert.match(p.q('[data-testid=wp-toasts]').textContent, /Abandoned K2TB\./);
  p.off(); await host.unload();
});

test('a free drop says it costs nothing; a refused drop shows the game\'s words in place, no toast', async () => {
  const { host, p } = await open();
  host.gmcp('s1', 'Wristpad.GigsList', { ...clone(LIST), terminal: true });
  await tick();
  p.click('[data-testid=gigs-card][data-ref=P8XN]');
  await tick();
  p.click('[data-testid=gigs-abandon]');
  await tick();
  assert.equal(p.q('[data-testid=gigs-warning]').textContent, 'Dropping this one costs you nothing.');
  p.click('[data-testid=gigs-confirm]');
  await tick();
  host.gmcp('s1', 'Wristpad.Result', { action: 'gigsabandon', ok: false, text: 'To walk out on it, go to a gig terminal. It tells you what dropping it costs first.', ref: 'P8XN' });
  await tick();
  assert.match(p.q('[data-testid=gigs-drop-err]').textContent, /go to a gig terminal/);
  assert.equal(p.all('[data-testid=wp-toast]').length, 0, 'shown in place');
  assert.equal(p.q('[data-testid=gigs-confirm]').disabled, false);
  // A silent refusal (the main window said why) still frees the key and says to look there.
  p.click('[data-testid=gigs-confirm]');
  host.gmcp('s1', 'Wristpad.Result', { action: 'gigsabandon', ok: false, text: '', ref: 'P8XN' });
  await tick();
  assert.match(p.q('[data-testid=gigs-drop-err]').textContent, /main window/);
  p.off(); await host.unload();
});

test('someone else\'s pad: their gigs, no drop offered', async () => {
  const { host, p } = await open();
  host.gmcp('s1', 'Wristpad.GigsList', { ...clone(LIST), mine: false, terminal: true });
  await tick();
  assert.match(p.q('[data-testid=gigs-foot]').textContent, /someone else's account/);
  p.click('[data-testid=gigs-card][data-ref=K2TB]');
  await tick();
  assert.equal(p.q('[data-testid=gigs-abandon]'), null);
  assert.match(p.q('[data-testid=gigs-foot]').textContent, /Only they can walk out on it/);
  p.off(); await host.unload();
});

test('nothing held: Nothing outstanding, introductions still listed', async () => {
  const { host, p } = await open();
  host.gmcp('s1', 'Wristpad.GigsList', { mine: true, terminal: false, claims: [], intros: clone(LIST.intros) });
  await tick();
  assert.match(p.q('[data-testid=gigs-empty]').textContent, /Nothing outstanding.*You hold no claims right now\. Gig terminals list open work\./);
  assert.equal(p.all('[data-testid=gigs-intro]').length, 1);
  assert.match(p.q('[data-testid=gigs-foot]').textContent, /Claims you take at a terminal show up here/);
  p.off(); await host.unload();
});

test('a gigsget refusal shows in place with Try again, which waits out the game\'s 2 s window', async () => {
  const { host, p, gets } = await open();
  host.gmcp('s1', 'Wristpad.Result', { action: 'gigsget', ok: false, text: "You can't use that while restrained." });
  await tick();
  assert.equal(p.q('[data-testid=gigs-refusal]').textContent, "You can't use that while restrained.");
  assert.equal(p.all('[data-testid=wp-toast]').length, 0);
  p.click('[data-testid=gigs-retry]');
  await tick();
  assert.equal(gets().length, 1, 'held: the last one went out under 2 s ago');
  await tick(2200);
  assert.equal(gets().length, 2, 'sent once the window passed');
  host.gmcp('s1', 'Wristpad.GigsList', clone(LIST));
  await tick();
  assert.equal(p.all('[data-testid=gigs-card]').length, 2);
  p.off(); await host.unload();
});

test('the claim count changes in Status: the list is asked for again', async () => {
  const { host, p, gets } = await open();
  host.gmcp('s1', 'Wristpad.GigsList', clone(LIST));
  await tick();
  assert.equal(gets().length, 1);
  host.gmcp('s1', 'Wristpad.Status', running('running', 2));
  await tick();
  assert.equal(gets().length, 1, 'same count: no ask');
  host.gmcp('s1', 'Wristpad.Status', running('running', 3));
  await tick(2200);
  assert.equal(gets().length, 2, 'a claim was taken: asked again');
  p.off(); await host.unload();
});

test('stopped: Program stopped with the Run key and the running list; no Get until it runs, then one', async () => {
  const { host, p, gets, gmcpOut } = await open(clone(FIXTURES.pro));
  assert.ok(p.q('[data-testid=gigs-stopped]'));
  assert.match(p.q('[data-testid=gigs-stopped-state]').textContent, /Program stopped.*The Gigs program is stopped\./);
  assert.equal(gets().length, 0);
  assert.equal(gmcpOut('Wristpad.Open').length, 0);
  const others = FIXTURES.pro.apps.filter((a) => a.state === 'running' && a.key !== 'gigs').length;
  assert.equal(p.all('[data-testid=gigs-stop]').length, others);
  p.click('[data-testid=gigs-stop]');
  assert.equal(gmcpOut('Wristpad.Stop').length, 1);
  p.click('[data-testid=gigs-run]');
  assert.deepEqual(gmcpOut('Wristpad.Run').map((s) => s.data), [{ app: 'gigs' }]);
  host.gmcp('s1', 'Wristpad.Result', { action: 'run', app: 'gigs', ok: false, text: 'Not enough compute.' });
  await tick();
  assert.match(p.q('[data-testid=wp-toasts]').textContent, /Not enough compute/);
  host.gmcp('s1', 'Wristpad.Status', running());
  await tick();
  assert.equal(gets().length, 1, 'running now: the list is asked for');
  assert.ok(p.q('[data-testid=gigs-wait]'));
  p.off(); await host.unload();
});

test('steady: the loading dots do not move', async () => {
  const s = await open(running(), { settings: { steady: true } });
  assert.ok(s.p.q('[data-testid=gigs-wait]'));
  assert.equal(s.p.q('[data-testid=gigs-wait] .dots'), null);
  s.p.off(); await s.host.unload();
});

test('the demo answers as the game does: a list, a drop with the terminal\'s line and a fresh list', async () => {
  const out = [];
  const reply = (pkg, data, ms) => out.push([pkg, data, ms]);
  const st = clone(FIXTURES.pro);
  D.demo.status(st);
  assert.equal(st.apps.find((a) => a.key === 'gigs').state, 'running');
  assert.equal(D.demo.answer('Wristpad.GigsGet', {}, reply), true);
  assert.equal(out[0][0], 'Wristpad.GigsList');
  assert.equal(D.demo.answer('Wristpad.GigsAbandon', { ref: 'w9ke' }, reply), true);
  assert.deepEqual(out[1].slice(0, 2), ['Wristpad.Result', { action: 'gigsabandon', ok: true, text: 'Abandoned W9KE.', ref: 'W9KE' }]);
  assert.ok(!out[2][1].claims.some((c) => c.ref === 'W9KE'));
  assert.equal(D.demo.answer('Wristpad.Other', {}, reply), false);
});

test('copy and fixtures: invented names only, US spelling, no ids', () => {
  const src = ['src/apps/gigs.ts', 'src/apps/gigs.demo.ts', 'schema/gigs/list.json', 'schema/gigs/get.json', 'schema/gigs/abandon.json'].map((f) => readFileSync(join(ROOT, f), 'utf8')).join('\n');
  assert.doesNotMatch(src, /Vesper|Mags Odell|Big Roy|Vamika|Juliana/);
  assert.doesNotMatch(src, /\b(colour|grey|centre|metre|favour|armour|behaviour|neighbour|travelled|cancelled|rumour|defence)\b/i);
  assert.doesNotMatch(JSON.stringify(D.demoList()), /#[0-9A-F]{6}-|#\d+/);
});
