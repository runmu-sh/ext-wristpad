/** The Mesh Board app on the pad (src/apps/board.ts): Mesh 1 in and out, on synthetic boards (invented aliases only). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setup, FIXTURES, clone, tick, validate, loadSource, ROOT } from './harness.mjs';

const B = await loadSource('src/apps/board.ts');
const D = await loadSource('src/apps/board.demo.ts');

// The Mesh 1 schemas are ext-mesh's: check what this app sends against them when that checkout is beside this one.
const MESH = join(ROOT, '..', 'ext-mesh', 'schema');
const meshSchema = (n) => (existsSync(join(MESH, `${n}.json`)) ? JSON.parse(readFileSync(join(MESH, `${n}.json`), 'utf8')) : null);
const SCHEMA = { 'Mesh.Get': 'empty', 'Mesh.List': 'list', 'Mesh.Read': 'read', 'Mesh.Seen': 'seen', 'Mesh.Post': 'post', 'Mesh.Reply': 'reply', 'Mesh.Edit': 'edit', 'Mesh.Delete': 'delete', 'Mesh.Drop': 'drop' };
function checkOut(sends) {
  for (const s of sends) {
    const sc = SCHEMA[s.pkg] && meshSchema(SCHEMA[s.pkg]);
    if (sc) assert.equal(validate(sc, s.data), null, `${s.pkg} ${JSON.stringify(s.data)}`);
  }
}

const ME = 'Q7x2Lm40';
const post = (o) => ({ topic: 12, row: 1, board: 'general', board_title: 'General', title: 'Crew wanted', handle: 'Halyard', text: 'Count me in.', clipped: false, at: 1, when: 'May 09 02:41', edited: false, starter: false, deleted: false, mine: false, yours: false, new: false, ...o });
const BOARDS = [
  { key: 'general', title: 'General', description: 'Talk, rumors and complaints from across the Mesh.', topics: 3, last: 100, last_when: 'May 09 02:41' },
  { key: 'trade', title: 'Buy / Sell', description: 'Goods wanted and goods going. Cash, trade or favors.', topics: 1, last: 90, last_when: 'May 09 02:35' },
  { key: 'ads', title: 'Advertisements', description: 'Services, shops and crews looking for work or hands.', topics: 7, last: 80, last_when: 'May 09 01:52' },
];
const FEED = {
  available: true, live: true, handle: ME, unread: 2, boards: BOARDS, outbox: [],
  posts: [
    post({ row: 4, new: true, yours: true }),
    post({ topic: 11, row: 1, board: 'trade', board_title: 'Buy / Sell', title: 'Selling a rebreather', handle: 'k3stral', text: 'Barely used.', starter: true, new: true }),
    post({ row: 3, handle: ME, text: 'Still looking.', mine: true }),
  ],
};
const TOPIC = {
  topic: 12, board: 'general', board_title: 'General', title: 'Crew wanted', page: 1, pages: 1, total: 3, first: 1, live: true, pending: [],
  posts: [
    post({ row: 1, handle: ME, text: 'Need two people for a scrubber refit.', starter: true, mine: true, edited: true }),
    post({ row: 2, handle: 'Brannock', text: 'What does it pay?' }),
    post({ row: 3, handle: 'Halyard', text: 'Count me in.', new: true }),
  ],
};

async function open(fixture = FIXTURES.pro, opts = {}) {
  B.resetBoard();
  const s = await setup(opts);
  s.host.gmcp('s1', 'Wristpad.Status', clone(fixture));
  const p = s.mount();
  p.click('[data-app=board]');
  await tick();
  return { ...s, p, mesh: () => s.gmcpOut().filter((x) => x.pkg.startsWith('Mesh.')) };
}

test('module: keys, Mesh 1 declared, the tile draws the board on the pad and asks for the feed', async () => {
  assert.deepEqual(B.app.keys, ['board', 'mesh']);
  assert.equal(B.app.stub, undefined);
  assert.deepEqual(B.app.supports, ['Mesh 1']);
  const { host, p, mesh, gmcpOut } = await open();
  const sup = host.calls.filter((c) => c[0] === 'gmcp.supports').flatMap((c) => c[1]?.[0] ?? c[1] ?? []);
  assert.ok(JSON.stringify(host.calls).includes('Mesh 1'), `supports sent: ${JSON.stringify(sup).slice(0, 200)}`);
  assert.deepEqual(mesh().map((s) => [s.pkg, s.data]), [['Mesh.Get', {}]]);
  assert.equal(gmcpOut('Wristpad.Open').length, 0, 'never opened by the game: it is drawn here');
  assert.ok(p.q('[data-testid=mb-waiting]'), 'loading until the feed comes');
  p.off(); await host.unload();
});

test('feed: link line, board strip, posts with tags, outbox, mark all read', async () => {
  const { host, p, mesh } = await open();
  host.gmcp('s1', 'Mesh.Feed', { ...clone(FEED), outbox: [{ id: 3, kind: 'reply', board: 'general', board_title: 'General', topic: 9, title: 'Lev noise again', text: 'Same here.', status: 'sent', when: 'May 09 02:44', arrives_when: 'May 09 02:52', note: '' }] });
  assert.match(p.q('[data-testid=mb-link]').textContent, new RegExp(`Live.*as ${ME}`));
  assert.deepEqual(p.all('[data-testid=mb-tab]').map((b) => b.textContent), ['Latest', 'General', 'Buy / Sell', 'Ads']);
  const rows = p.all('[data-testid=mb-post]');
  assert.equal(rows.length, 3);
  assert.match(rows[0].textContent, /New.*Reply to you.*12.*General.*Re: Crew wanted.*Halyard: Count me in\./);
  assert.match(rows[1].textContent, /Selling a rebreather/);
  assert.doesNotMatch(rows[1].textContent, /Re: /, 'a topic starter has no Re:');
  assert.match(rows[2].textContent, /Yours/);
  assert.match(p.q('[data-testid=mb-outbox]').textContent, /Sending.*Re: Lev noise again.*lands around May 09 02:52/);
  assert.match(p.q('.wp .body').textContent, /2 new/);
  assert.match(p.q('.mb-foot').textContent, new RegExp(`Posting as ${ME}`));
  p.click('[data-testid=mb-mark-read]');
  assert.deepEqual(mesh().at(-1).data, { all: true });
  checkOut(mesh());
  p.off(); await host.unload();
});

test('a board tab lists its topics (Mesh.List) and pages them', async () => {
  const { host, p, mesh } = await open();
  host.gmcp('s1', 'Mesh.Feed', clone(FEED));
  p.click('[data-tab=ads]');
  assert.deepEqual(mesh().at(-1), { ...mesh().at(-1), pkg: 'Mesh.List', data: { board: 'ads', page: 1 } });
  assert.ok(p.q('[data-testid=mb-loading]'));
  host.gmcp('s1', 'Mesh.Board', { board: 'ads', title: 'Advertisements', description: 'Services.', page: 1, pages: 2, total: 7, live: true,
    topics: [{ topic: 14, title: 'Hull patching, fast', handle: 'Tinroof', at: 5, when: 'May 09 01:52', last: 5, last_when: 'May 09 01:52', replies: 0, rows: 1, new: true, mine: false }] });
  const row = p.q('[data-testid=mb-topic-row]');
  assert.match(row.textContent, /New.*14.*0 replies.*Hull patching, fast.*by Tinroof/);
  assert.match(p.q('[data-testid=mb-pager]').textContent, /page 1 of 2/);
  p.click('[data-testid=mb-next]');
  assert.deepEqual(mesh().at(-1).data, { board: 'ads', page: 2 });
  // The board's own refusal is shown as the game wrote it.
  host.gmcp('s1', 'Mesh.Board', { board: 'ads', error: 'There is no such board on the Mesh.' });
  assert.match(p.q('[data-testid=mb-board-error]').textContent, /There is no such board on the Mesh\./);
  checkOut(mesh());
  p.off(); await host.unload();
});

test('topic: Mesh.Read, posts, own-post keys, reply with a ref and the result in place', async () => {
  const { host, p, mesh } = await open();
  host.gmcp('s1', 'Mesh.Feed', clone(FEED));
  p.click('[data-testid=mb-post]');
  assert.deepEqual(mesh().at(-1).data, { topic: 12 });
  host.gmcp('s1', 'Mesh.Topic', clone(TOPIC));
  assert.match(p.q('[data-testid=mb-topic-head]').textContent, /General.*topic 12.*Crew wanted/);
  const rows = p.all('[data-testid=mb-topic-post]');
  assert.equal(rows.length, 3);
  assert.match(rows[0].textContent, new RegExp(`#1${ME}Yours.*edited`));
  assert.equal(p.all('[data-testid=mb-edit]').length, 1, 'only my own post');
  // An empty reply is refused here in the game's words, nothing sent.
  const before = mesh().length;
  p.click('[data-testid=mb-reply-send]');
  assert.equal(mesh().length, before);
  assert.match(p.q('[data-testid=mb-reply-error]').textContent, /There's nothing to post\./);
  const ta = p.q('[data-testid=mb-reply-text]');
  ta.value = 'I can bring gloves.'; ta.dispatchEvent(new window.Event('input'));
  p.click('[data-testid=mb-reply-send]');
  const sent = mesh().at(-1);
  assert.equal(sent.pkg, 'Mesh.Reply');
  assert.equal(sent.data.topic, 12); assert.equal(sent.data.body, 'I can bring gloves.');
  assert.match(sent.data.ref, /^wp/);
  assert.equal(p.q('[data-testid=mb-reply-send]').textContent, 'Sending');
  // Another client's result (no ref) does not touch this draft.
  host.gmcp('s1', 'Mesh.Result', { action: 'reply', ok: false, text: 'Someone else.', ref: 'mXYZ' });
  assert.equal(p.q('[data-testid=mb-reply-send]').textContent, 'Sending');
  host.gmcp('s1', 'Mesh.Result', { action: 'reply', ok: true, text: `Your reply to "Crew wanted" is up on General as ${ME}, post #4 in topic 12.`, status: 'posted', topic: 12, row: 4, ref: sent.data.ref });
  assert.match(p.q('[data-testid=wp-toasts]').textContent, /is up on General/);
  assert.deepEqual(mesh().at(-1).data, { topic: 12 }, 'reads the topic again');
  assert.equal(p.q('[data-testid=mb-reply-text]').value, '');
  checkOut(mesh());
  p.off(); await host.unload();
});

test('a refused reply keeps the draft and shows the game line', async () => {
  const { host, p, mesh } = await open();
  host.gmcp('s1', 'Mesh.Feed', clone(FEED));
  p.click('[data-testid=mb-post]');
  host.gmcp('s1', 'Mesh.Topic', clone(TOPIC));
  const ta = p.q('[data-testid=mb-reply-text]');
  ta.value = 'Hello'; ta.dispatchEvent(new window.Event('input'));
  p.click('[data-testid=mb-reply-send]');
  host.gmcp('s1', 'Mesh.Result', { action: 'reply', ok: false, text: 'The board app hangs for a moment. Try again.', ref: mesh().at(-1).data.ref });
  assert.match(p.q('[data-testid=mb-reply-error]').textContent, /hangs for a moment/);
  assert.equal(p.q('[data-testid=mb-reply-text]').value, 'Hello');
  assert.equal(p.q('[data-testid=mb-reply-send]').textContent, 'Send');
  p.off(); await host.unload();
});

test('take down asks first on the pad, then sends Mesh.Delete; Edit sends Mesh.Edit', async () => {
  const { host, p, mesh } = await open();
  host.gmcp('s1', 'Mesh.Feed', clone(FEED));
  p.click('[data-testid=mb-post]');
  host.gmcp('s1', 'Mesh.Topic', clone(TOPIC));
  p.click('[data-testid=mb-take-down]');
  assert.equal(mesh().at(-1).pkg, 'Mesh.Read', 'nothing sent before the confirm');
  assert.match(p.q('[data-testid=mb-confirm]').textContent, /Take down post #1\?.*the text is gone for good/);
  p.click('[data-testid=mb-cancel]');
  assert.ok(p.q('[data-testid=mb-topic]'));
  p.click('[data-testid=mb-take-down]');
  p.click('[data-testid=mb-confirm-go]');
  const del = mesh().at(-1);
  assert.deepEqual({ ...del.data, ref: '' }, { topic: 12, row: 1, ref: '' });
  assert.equal(del.pkg, 'Mesh.Delete');
  host.gmcp('s1', 'Mesh.Result', { action: 'delete', ok: true, text: 'You take down post #1 in "Crew wanted".', topic: 12, row: 1, gone: false, ref: del.data.ref });
  assert.ok(p.q('[data-testid=mb-topic]'), 'back on the topic');
  assert.deepEqual(mesh().at(-1).data, { topic: 12, page: 1 });
  host.gmcp('s1', 'Mesh.Topic', clone(TOPIC));
  p.click('[data-testid=mb-edit]');
  const body = p.q('[data-testid=mb-edit-body]');
  assert.equal(body.value, 'Need two people for a scrubber refit.');
  body.value = 'Need three people.'; body.dispatchEvent(new window.Event('input'));
  p.click('[data-testid=mb-save]');
  const ed = mesh().at(-1);
  assert.equal(ed.pkg, 'Mesh.Edit');
  assert.equal(ed.data.body, 'Need three people.');
  host.gmcp('s1', 'Mesh.Result', { action: 'edit', ok: true, text: 'Post #1 in "Crew wanted" now reads as you wrote it.', topic: 12, row: 1, ref: ed.data.ref });
  assert.ok(p.q('[data-testid=mb-topic]'));
  checkOut(mesh());
  p.off(); await host.unload();
});

test('new topic: board pick, title counter, checks, Mesh.Post, opens the new topic when posted', async () => {
  const { host, p, mesh } = await open();
  host.gmcp('s1', 'Mesh.Feed', clone(FEED));
  p.click('[data-testid=mb-new-foot]');
  assert.deepEqual(p.all('[data-testid=mb-pick]').map((b) => b.dataset.board), ['general', 'trade', 'ads']);
  assert.match(p.q('[data-testid=mb-pick][aria-checked=true]').textContent, /General.*rumors/);
  p.click('[data-board=trade]');
  p.click('[data-testid=mb-post-send]');
  assert.match(p.q('[data-testid=mb-new-error]').textContent, /A topic needs a title\./);
  const t = p.q('[data-testid=mb-new-title]');
  t.value = 'Selling a spare filter'; t.dispatchEvent(new window.Event('input'));
  assert.equal(p.q('[data-testid=mb-title-len]').textContent, '22 / 200');
  const b = p.q('[data-testid=mb-new-body]');
  b.value = 'x'.repeat(4097); b.dispatchEvent(new window.Event('input'));
  p.click('[data-testid=mb-post-send]');
  assert.match(p.q('[data-testid=mb-new-error]').textContent, /over 4096 characters/);
  b.value = 'Fits a standard rebreather.'; b.dispatchEvent(new window.Event('input'));
  p.click('[data-testid=mb-post-send]');
  const s = mesh().at(-1);
  assert.equal(s.pkg, 'Mesh.Post');
  assert.deepEqual({ ...s.data, ref: '' }, { board: 'trade', title: 'Selling a spare filter', body: 'Fits a standard rebreather.', ref: '' });
  host.gmcp('s1', 'Mesh.Result', { action: 'post', ok: true, text: `Your topic "Selling a spare filter" is up on Buy / Sell as ${ME}, topic 15.`, status: 'posted', topic: 15, row: 1, ref: s.data.ref });
  assert.deepEqual(mesh().at(-1).data, { topic: 15 });
  checkOut(mesh());
  p.off(); await host.unload();
});

test('no carrier: last sync, offline note, held outbox with Drop (asks first), no Edit/Take down, Hold for sync', async () => {
  const { host, p, mesh } = await open();
  host.gmcp('s1', 'Mesh.Feed', { ...clone(FEED), live: false, cached: 1, cached_when: 'May 09 01:20',
    outbox: [{ id: 7, kind: 'start', board: 'trade', board_title: 'Buy / Sell', topic: 0, title: 'Wanted: a spare filter', text: 'Paying cash.', status: 'held', when: 'May 09 02:10', arrives_when: '', note: '' }] });
  assert.match(p.q('[data-testid=mb-link]').textContent, /No carrier.*last sync May 09 01:20/);
  assert.match(p.q('[data-testid=mb-offline]').textContent, /No carrier\. Showing what your last sync brought down, May 09 01:20\./);
  assert.match(p.q('[data-testid=mb-outbox]').textContent, /Held.*Wanted: a spare filter.*Buy \/ Sell/);
  assert.match(p.q('.mb-foot').textContent, /Posts wait on the pad/);
  p.click('[data-testid=mb-drop]');
  assert.match(p.q('[data-testid=mb-confirm]').textContent, /Drop this post\?/);
  p.click('[data-testid=mb-confirm-go]');
  const d = mesh().at(-1);
  assert.equal(d.pkg, 'Mesh.Drop'); assert.equal(d.data.id, 7);
  host.gmcp('s1', 'Mesh.Result', { action: 'drop', ok: false, text: "That one has already gone up; it can't be called back.", ref: d.data.ref });
  assert.match(p.q('[data-testid=mb-confirm-error]').textContent, /already gone up/);
  p.click('[data-testid=mb-cancel]');
  p.click('[data-testid=mb-post]');
  host.gmcp('s1', 'Mesh.Topic', { ...clone(TOPIC), live: false, first: 2, pending: [{ id: 8, status: 'held', handle: ME, text: 'Still need hands?', when: 'May 09 02:12' }] });
  assert.equal(p.all('[data-testid=mb-edit]').length, 0);
  assert.equal(p.all('[data-testid=mb-take-down]').length, 0);
  assert.match(p.q('[data-testid=mb-pending]').textContent, /Held.*Still need hands\?/);
  assert.match(p.q('[data-testid=mb-topic]').textContent, /Only the part of this topic your last sync brought down is shown\./);
  assert.equal(p.q('[data-testid=mb-reply-send]').textContent, 'Hold for sync');
  checkOut(mesh());
  p.off(); await host.unload();
});

test("the game's refusal (no pad, program off, nothing cached) is shown as text, never markup", async () => {
  const { host, p } = await open();
  host.gmcp('s1', 'Mesh.Feed', { available: false, live: false, handle: '', unread: 0, boards: [], posts: [], outbox: [], error: 'No carrier, and nothing cached. <b>x</b>' });
  const r = p.q('[data-testid=mb-reason]');
  assert.match(r.textContent, /No carrier, and nothing cached\. <b>x<\/b>/);
  assert.equal(r.querySelector('b'), null);
  p.off(); await host.unload();
});

test('stopped program: Program stopped, Run key, running list with Stop', async () => {
  const st = clone(FIXTURES.pro);
  st.apps = st.apps.map((a) => (a.key === 'board' ? { ...a, state: 'stopped' } : a));
  const { host, p, gmcpOut } = await open(st);
  assert.match(p.q('[data-testid=mb-stopped]').textContent, /Program stopped.*The Mesh Board program is stopped\..*Running now/);
  p.click('[data-testid=mb-run]');
  assert.deepEqual(gmcpOut('Wristpad.Run').at(-1).data, { app: 'board' });
  p.click('[data-testid=mb-stop]');
  assert.equal(gmcpOut('Wristpad.Stop').length, 1);
  assert.notEqual(gmcpOut('Wristpad.Stop')[0].data.app, 'board');
  // Running again (a Status with it running): the board comes back.
  host.gmcp('s1', 'Wristpad.Status', clone(FIXTURES.pro));
  host.gmcp('s1', 'Mesh.Feed', clone(FEED));
  assert.ok(p.q('[data-testid=mb-post]'));
  p.off(); await host.unload();
});

test('Open in its own panel: opens ext-mesh when installed, else says so once and hides the key', async () => {
  const opened = [];
  const { host, p } = await open(FIXTURES.pro, { panels: { open: (id, params, o) => opened.push([id, o]) } });
  host.gmcp('s1', 'Mesh.Feed', clone(FEED));
  p.click('[data-testid=mb-own-panel]');
  await tick();
  // The test host's ctx.api throws (ext-mesh not installed).
  assert.deepEqual(opened, []);
  assert.match(p.q('[data-testid=wp-toasts]').textContent, /Mesh panel is not installed/);
  assert.equal(p.q('[data-testid=mb-own-panel]'), null);
  p.off(); await host.unload();
});

test('a live feed reloads the open topic when it has a newer post', async () => {
  const { host, p, mesh } = await open();
  host.gmcp('s1', 'Mesh.Feed', clone(FEED));
  p.click('[data-testid=mb-post]');
  // The topic as the feed has it: rows 3 and 4 match the feed's.
  const t = clone(TOPIC);
  t.posts[2] = post({ row: 3, handle: ME, text: 'Still looking.', mine: true });
  t.posts.push(post({ row: 4, new: true, yours: true }));
  host.gmcp('s1', 'Mesh.Topic', t);
  const n = mesh().length;
  host.gmcp('s1', 'Mesh.Feed', clone(FEED));
  assert.equal(mesh().length, n, 'nothing new: no read');
  host.gmcp('s1', 'Mesh.Feed', { ...clone(FEED), posts: [post({ row: 5, handle: 'Marisol', text: 'Me too.', new: true }), ...FEED.posts] });
  assert.deepEqual(mesh().at(-1), { ...mesh().at(-1), pkg: 'Mesh.Read', data: { topic: 12, page: 1 } });
  p.off(); await host.unload();
});

test('demo: answers Mesh.* with synthetic data that fits the schemas; no real alias', () => {
  const out = [];
  const reply = (pkg, data) => out.push([pkg, data]);
  assert.equal(D.demo.answer('Mesh.Get', {}, reply), true);
  assert.equal(D.demo.answer('Wristpad.Open', {}, reply), false);
  D.demo.answer('Mesh.List', { board: 'general', page: 1 }, reply);
  D.demo.answer('Mesh.Read', { topic: 12 }, reply);
  D.demo.answer('Mesh.Reply', { topic: 12, body: 'Sure.', ref: 'wpx' }, reply);
  const names = { 'Mesh.Feed': 'feed', 'Mesh.Board': 'board', 'Mesh.Topic': 'topic', 'Mesh.Result': 'result' };
  for (const [pkg, data] of out) {
    assert.ok(B[{ 'Mesh.Feed': 'feedOf', 'Mesh.Board': 'boardPageOf', 'Mesh.Topic': 'topicOf', 'Mesh.Result': 'meshResultOf' }[pkg]](data), pkg);
    const sc = meshSchema(names[pkg]);
    if (sc) assert.equal(validate(sc, data), null, pkg);
  }
  assert.ok(out.some(([pkg, d]) => pkg === 'Mesh.Result' && d.ok && d.ref === 'wpx'));
  assert.doesNotMatch(JSON.stringify(out), /509D8w79/);
});
