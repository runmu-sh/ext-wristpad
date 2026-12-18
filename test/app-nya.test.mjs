/** The Niyanya app on the pad (src/apps/nya.ts): Wristpad.Nya* in and out, on invented data (invented handles only). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setup, FIXTURES, clone, tick, validate, loadSource, ROOT, MSGS, schemaOf } from './harness.mjs';

const N = await loadSource('src/apps/nya.ts');

const PRO = clone(FIXTURES.pro);
PRO.apps = [...PRO.apps, { key: 'nya', title: 'Niyanya', state: 'running' }];

const NONE = { named: false, none: "You don't have a channel yet.", online: true, playing: 0 };
const CHAN = {
  named: true, online: true, playing: 0, handle: 'kestrel_dee', subs: 14, views: 2360, counting: 410,
  hint: 'People stay to the end when you play for them.',
  recent: [{ id: 84, title: 'Three songs at the bar', stats: '1,820 views, rated 4.2 (6), 3 comments', bonus: true }, { id: 71, title: 'Rag Market at closing', stats: '540 views, unrated, no comments', bonus: false }],
  ledger: [{ when: '11:23am', kind: 'bounty', what: 'Smile Tabs: playing or singing', amount: 'c.216', unpaid: '' }, { when: '9:02pm', kind: 'views bonus', what: 'Dock Nine, shift change', amount: '', unpaid: 'not paid: weekly cap reached' }],
  outbox: [],
};
const BOARD = {
  cached: false, holds: 1, held: [],
  rows: [{ n: 1, sponsor: 'Smile Tabs', ask: 'Scroll yourself playing or singing: a minute of it', pay: 'c.216', left: '1h left' },
    { n: 2, sponsor: 'Gulp Max', ask: 'Scroll a tour: Salvage Bazaar (Yellow) and Rag Market (Yellow)', pay: 'c.323', left: '1d left' }],
};
const FEED = {
  fresh: false, page: 1, pages: 3,
  rows: [{ id: 82, title: 'Dock Nine at shift change', handle: 'tinman', seen: false, stats: '330 views, unrated, no comments', edited: false },
    { id: 80, title: 'Free noodles, no catch', handle: 'LUMEN', seen: true, stats: '10,548 views, rated 5.0 (3), 1 comment', edited: true }],
};
const VIDDY = {
  id: 81, title: 'Rag Market haul', handle: 'kestrel_dee', stats: '4,670 views, rated 4.6 (5), 2 comments', edited: false, length: '01:40', down: false,
  mine: false, named: true, watched: true, rated: 0, comments_left: 3, playing: false,
  comments: [{ handle: 'Halloran', text: 'that stall shorted me twice' }, { handle: 'tinman', text: 'saw you there, should have said hi' }],
};
const CLIPS = { named: true, online: true, clips: [
  { path: 'CAM:/vid/clip-2.vid', on: 'camcorder', size: '56u', length: '00:35', why: '' },
  { path: 'PDA:/vid/old.vid', on: 'wristpad', size: '72u', length: '00:49', why: "Niyanya's uploader can't read who shot this or when. The file's too old or too mangled to post." },
] };

async function open(fixture = PRO, opts = {}) {
  N.resetNya();
  const s = await setup(opts);
  s.host.gmcp('s1', 'Wristpad.Status', clone(fixture));
  const p = s.mount();
  p.click('[data-app=nya]');
  await tick();
  return { ...s, p, out: (n) => s.gmcpOut(n ? `Wristpad.${n}` : undefined).filter((x) => x.pkg.startsWith('Wristpad.Nya')) };
}
const send = (host, name, d) => host.gmcp('s1', `Wristpad.${name}`, clone(d));
const result = (host, r) => host.gmcp('s1', 'Wristpad.Result', r);
const texts = (p, sel) => p.all(sel).map((e) => e.textContent);
const input = (el, value) => { el.value = value; el.dispatchEvent(new el.ownerDocument.defaultView.Event('input', { bubbles: true })); };

test('module: built, keys, messages declared with schemas, actions listed, CSS under .wp .nya-', () => {
  assert.equal(N.app.stub, undefined);
  assert.deepEqual(N.app.keys, ['nya']);
  assert.equal(N.app.restorable, true);
  assert.deepEqual(N.app.inbound, ['Wristpad.NyaChannel', 'Wristpad.NyaBoard', 'Wristpad.NyaFeed', 'Wristpad.NyaViddy', 'Wristpad.NyaClips']);
  for (const a of ['nyaget', 'nyaname', 'nyatake', 'nyadrop', 'nyaupload', 'nyawatch', 'nyastop', 'nyarate', 'nyacomment']) assert.ok(N.app.actions.includes(a), a);
  const frag = JSON.parse(readFileSync(join(ROOT, 'src/apps/nya.messages.json'), 'utf8'));
  assert.equal(Object.keys(frag).length, 14);
  for (const [k, v] of Object.entries(frag)) { assert.match(k, /^Wristpad\.Nya[A-Z][a-z]+$/); assert.deepEqual(MSGS[k], v, `${k} merged into the manifest`); }
  for (const [k, d] of [['NyaChannel', CHAN], ['NyaChannel', NONE], ['NyaBoard', BOARD], ['NyaFeed', FEED], ['NyaViddy', VIDDY], ['NyaClips', CLIPS]]) assert.equal(validate(schemaOf(`Wristpad.${k}`), d), null, k);
  for (const sel of N.app.css.match(/[^{}]+(?=\{)/g)) for (const one of sel.split(',')) assert.match(one.trim(), /^\.wp \.nya-/, one);
});

test('the tile opens the app on the pad and asks for the channel; loading until it comes', async () => {
  const { p, out, gmcpOut } = await open();
  assert.deepEqual(out('NyaGet').map((x) => x.data), [{ what: 'channel' }]);
  assert.equal(validate(schemaOf('Wristpad.NyaGet'), out('NyaGet')[0].data), null);
  assert.equal(gmcpOut('Wristpad.Open').length, 0, 'not run on the pad');
  assert.ok(p.q('[data-testid=nya-waiting]'));
  assert.ok(p.q('[data-testid=nya-tab-channel]').classList.contains('on'));
});

test('no channel yet: the game line and a name field; a bad name is caught here, a good one is typed', async () => {
  const { host, p, out } = await open();
  send(host, 'NyaChannel', NONE);
  await tick();
  assert.ok(p.q('[data-testid=nya-none]'));
  assert.match(p.q('.nya-none').textContent, /No channel yet/);
  assert.match(p.q('.nya-none').textContent, /You don't have a channel yet\./);
  input(p.q('[data-testid=nya-handle]'), 'x');
  p.click('[data-testid=nya-name-go]');
  await tick();
  assert.equal(out('NyaName').length, 0);
  assert.match(p.q('[data-testid=nya-error]').textContent, /3 to 16 letters/);
  input(p.q('[data-testid=nya-handle]'), 'kestrel_dee');
  p.click('[data-testid=nya-name-go]');
  await tick();
  assert.deepEqual(out('NyaName').map((x) => x.data), [{ handle: 'kestrel_dee' }]);
  assert.equal(validate(schemaOf('Wristpad.NyaName'), out('NyaName')[0].data), null);
  assert.match(p.q('[data-testid=nya-name-go]').textContent, /Sending/);
  p.click('[data-testid=nya-name-go]');
  assert.equal(out('NyaName').length, 1, 'one send while it is typed');
  // taken: the game's words in place
  result(host, { action: 'nyaname', ok: false, text: 'Somebody already streams as kestrel_dee.' });
  await tick();
  assert.equal(p.q('[data-testid=nya-error]').textContent, 'Somebody already streams as kestrel_dee.');
  p.click('[data-testid=nya-name-go]');
  await tick();
  result(host, { action: 'nyaname', ok: true, text: "You're on Niyanya as kestrel_dee. Go scroll something." });
  send(host, 'NyaChannel', CHAN);
  await tick();
  assert.ok(p.q('[data-testid=nya-channel]'));
  assert.ok(texts(p, '[data-testid=wp-toast]').some((t) => t.includes("You're on Niyanya as kestrel_dee.")));
});

test('channel: handle, counts as the game gives them, audience line, recent with bonus plate, earnings with an unpaid row', async () => {
  const { host, p } = await open();
  send(host, 'NyaChannel', CHAN);
  await tick();
  assert.equal(p.q('[data-testid=nya-handle-shown]').textContent, 'kestrel_dee');
  assert.equal(p.q('[data-testid=nya-subs]').textContent, '14');
  assert.match(p.q('[data-testid=nya-views]').textContent, /^2,360410 still counting$/);
  assert.equal(p.q('[data-testid=nya-audience]').textContent, 'People stay to the end when you play for them.');
  const rec = p.all('[data-testid=nya-recent]');
  assert.equal(rec.length, 2);
  assert.match(rec[0].textContent, /#84.*Three songs at the bar.*1,820 views, rated 4\.2 \(6\), 3 comments.*bonus open/);
  assert.ok(!rec[1].textContent.includes('bonus open'));
  const led = texts(p, '[data-testid=nya-ledger] li');
  assert.equal(led[0], '11:23amSmile Tabs: playing or singingbountyc.216');
  assert.match(led[1], /not paid: weekly cap reached$/);
  assert.equal(p.q('[data-testid=nya-offline]'), null);
  send(host, 'NyaChannel', { ...CHAN, online: false });
  await tick();
  assert.ok(p.q('[data-testid=nya-offline]'));
});

test('tabs: Board and Feed ask for their screens; Channel again asks for the channel', async () => {
  const { host, p, out } = await open();
  send(host, 'NyaChannel', CHAN);
  await tick();
  p.click('[data-testid=nya-tab-board]');
  await tick();
  p.click('[data-testid=nya-tab-feed]');
  await tick();
  p.click('[data-testid=nya-tab-channel]');
  await tick();
  assert.deepEqual(out('NyaGet').map((x) => x.data.what), ['channel', 'board', 'feed', 'channel']);
  // the tabs replace one another (Back leaves the app rather than walking the tabs)
  assert.ok(p.q('[data-testid=nya-channel]'), 'the channel was kept and is drawn at once');
});

test('board: offers, Take asks first and sends the row and its ask; a moved board answers in the game words', async () => {
  const { host, p, out } = await open();
  send(host, 'NyaChannel', CHAN);
  await tick();
  p.click('[data-testid=nya-tab-board]');
  send(host, 'NyaBoard', BOARD);
  await tick();
  const cards = p.all('[data-testid=nya-bounty]');
  assert.equal(cards.length, 2);
  assert.match(cards[1].textContent, /Gulp Max.*1d left.*Salvage Bazaar.*c\.323/);
  assert.match(p.q('[data-testid=nya-board]').textContent, /Holding0 of 1/);
  p.click(p.all('[data-testid=nya-take]')[1]);
  await tick();
  assert.ok(p.q('[data-testid=nya-confirm]'));
  assert.equal(out('NyaTake').length, 0, 'nothing sent before the confirm');
  p.click('[data-testid=nya-go]');
  await tick();
  assert.deepEqual(out('NyaTake').map((x) => x.data), [{ n: 2, ask: 'Scroll a tour: Salvage Bazaar (Yellow) and Rag Market (Yellow)' }]);
  assert.equal(validate(schemaOf('Wristpad.NyaTake'), out('NyaTake')[0].data), null);
  result(host, { action: 'nyatake', ok: false, text: "That bounty isn't on your board any more." });
  await tick();
  assert.equal(p.q('[data-testid=nya-error]').textContent, "That bounty isn't on your board any more.");
  p.click('[data-testid=nya-go]');
  await tick();
  result(host, { action: 'nyatake', ok: true, text: 'Held: Scroll a tour: Salvage Bazaar (Yellow) and Rag Market (Yellow) (c.323). Scroll it before it runs out.' });
  send(host, 'NyaBoard', { ...BOARD, rows: [BOARD.rows[0]], held: [{ ...BOARD.rows[1], n: 1 }] });
  await tick();
  assert.ok(p.q('[data-testid=nya-board]'), 'back on the board');
  assert.equal(p.all('[data-testid=nya-held]').length, 1);
  assert.equal(p.q('[data-testid=nya-take]').disabled, true, 'holding all you may: Take is off');
  p.click('[data-testid=nya-drop]');
  await tick();
  p.click('[data-testid=nya-go]');
  await tick();
  assert.deepEqual(out('NyaDrop').map((x) => x.data), [{ n: 1, ask: 'Scroll a tour: Salvage Bazaar (Yellow) and Rag Market (Yellow)' }]);
});

test('board without a name: the game refusal is turned into a way to the channel; a cached board says so', async () => {
  const { host, p } = await open();
  send(host, 'NyaChannel', NONE);
  await tick();
  p.click('[data-testid=nya-tab-board]');
  await tick();
  result(host, { action: 'nyaget', ok: false, text: 'Pick a streamer name first: =nya name <handle>.' });
  await tick();
  assert.ok(p.q('[data-testid=nya-needname]'));
  assert.ok(!p.q('[data-testid=nya-needname]').textContent.includes('=nya'), 'no command syntax on the glass');
  p.click('[data-testid=nya-to-channel]');
  await tick();
  assert.ok(p.q('[data-testid=nya-none]'));
  send(host, 'NyaChannel', CHAN);
  p.click('[data-testid=nya-tab-board]');
  send(host, 'NyaBoard', { ...BOARD, cached: true });
  await tick();
  assert.match(p.q('.nya-bh').textContent, /cached, no carrier/);
});

test('feed: rows with handle, seen, [edited]; New to you and paging ask the game', async () => {
  const { host, p, out } = await open();
  send(host, 'NyaChannel', CHAN);
  p.click('[data-testid=nya-tab-feed]');
  send(host, 'NyaFeed', FEED);
  await tick();
  const rows = p.all('[data-testid=nya-row]');
  assert.equal(rows.length, 2);
  assert.match(rows[0].textContent, /#82Dock Nine at shift changetinman330 views/);
  assert.match(rows[1].textContent, /LUMEN \[edited\].*seen$/);
  assert.equal(p.q('[data-testid=nya-page]').textContent, 'Page 1 of 3');
  assert.equal(p.q('[data-testid=nya-prev]'), null);
  p.click('[data-testid=nya-next]');
  await tick();
  assert.deepEqual(out('NyaGet').at(-1).data, { what: 'feed', page: 2 });
  p.click('[data-testid=nya-feed-new]');
  await tick();
  assert.deepEqual(out('NyaGet').at(-1).data, { what: 'new' });
  assert.ok(p.q('[data-testid=nya-waiting]'), 'the everything page is not shown as new');
  send(host, 'NyaFeed', { fresh: true, page: 1, pages: 1, rows: [] });
  await tick();
  assert.equal(p.q('[data-testid=nya-feed-empty]').textContent, "You're all caught up.");
});

test('viddy: Scroll it types the watch; rate and comment; the game refusals in place', async () => {
  const { host, p, out } = await open();
  send(host, 'NyaChannel', CHAN);
  p.click('[data-testid=nya-tab-feed]');
  send(host, 'NyaFeed', FEED);
  await tick();
  p.click(p.all('[data-testid=nya-row]')[0]);
  await tick();
  assert.deepEqual(out('NyaGet').at(-1).data, { what: 'viddy', id: 82 });
  send(host, 'NyaViddy', VIDDY);
  send(host, 'NyaViddy', { ...VIDDY, id: 82, title: 'Dock Nine at shift change', watched: false, comments: [] });
  await tick();
  assert.equal(p.q('[data-testid=nya-title]').textContent, 'Dock Nine at shift change');
  assert.ok(p.all('[data-testid=nya-rate]').every((b) => b.disabled), 'not watched yet: no rating');
  assert.equal(p.q('[data-testid=nya-rate-note]').textContent, 'Watch most of it first.');
  assert.equal(p.q('[data-testid=nya-comment-box]'), null);
  p.click('[data-testid=nya-watch]');
  await tick();
  assert.deepEqual(out('NyaWatch').map((x) => x.data), [{ id: 82 }]);
  result(host, { action: 'nyawatch', ok: true, text: 'Scrolling "Dock Nine at shift change" by tinman.' });
  send(host, 'NyaViddy', { ...VIDDY, id: 82, title: 'Dock Nine at shift change', watched: false, playing: true, comments: [] });
  await tick();
  assert.ok(p.q('[data-testid=nya-viddy]'), 'stays on the viddy');
  assert.ok(p.q('[data-testid=nya-stop]'));
  p.click('[data-testid=nya-stop]');
  await tick();
  assert.deepEqual(out('NyaStop').map((x) => x.data), [{ id: 82 }]);
  // watched: rate and comment open up
  result(host, { action: 'nyastop', ok: true, text: 'You stop scrolling.' });
  send(host, 'NyaViddy', { ...VIDDY, id: 82, title: 'Dock Nine at shift change', comments: [] });
  await tick();
  p.click(p.all('[data-testid=nya-rate]')[3]);
  await tick();
  assert.deepEqual(out('NyaRate').map((x) => x.data), [{ id: 82, score: 4 }]);
  assert.equal(validate(schemaOf('Wristpad.NyaRate'), out('NyaRate')[0].data), null);
  result(host, { action: 'nyarate', ok: true, text: 'You rate "Dock Nine at shift change" 4 out of 5.' });
  send(host, 'NyaViddy', { ...VIDDY, id: 82, title: 'Dock Nine at shift change', rated: 4, comments: [] });
  await tick();
  assert.equal(p.all('[data-testid=nya-rate]')[3].getAttribute('aria-pressed'), 'true');
  assert.match(p.q('[data-testid=nya-rate-note]').textContent, /You rated it 4 out of 5/);
  const box = p.q('[data-testid=nya-comment-box]');
  assert.equal(box.getAttribute('placeholder'), 'Comment as kestrel_dee');
  input(box, 'x'.repeat(201));
  p.click('[data-testid=nya-post]');
  await tick();
  assert.equal(out('NyaComment').length, 0);
  assert.equal(p.q('[data-testid=nya-error]').textContent, "That's too long for a comment.");
  input(p.q('[data-testid=nya-comment-box]'), 'nice light on the dock');
  p.click('[data-testid=nya-post]');
  await tick();
  assert.deepEqual(out('NyaComment').map((x) => x.data), [{ id: 82, text: 'nice light on the dock' }]);
  result(host, { action: 'nyacomment', ok: false, text: 'Wait a bit before commenting again.' });
  await tick();
  assert.equal(p.q('[data-testid=nya-error]').textContent, 'Wait a bit before commenting again.');
  assert.equal(p.q('[data-testid=nya-comment-box]').value, 'nice light on the dock', 'the text is kept');
});

test('viddy: your own one has no rating; taken down has no watch key', async () => {
  const { host, p } = await open();
  send(host, 'NyaChannel', CHAN);
  await tick();
  p.click(p.all('[data-testid=nya-recent]')[0]);
  send(host, 'NyaViddy', { ...VIDDY, id: 84, mine: true });
  await tick();
  assert.equal(p.q('[data-testid=nya-rate-note]').textContent, "You can't rate your own viddy.");
  assert.ok(p.all('[data-testid=nya-rate]').every((b) => b.disabled));
  assert.ok(p.q('[data-testid=nya-comment-box]'), 'a reply under your own viddy is fine');
  send(host, 'NyaViddy', { ...VIDDY, id: 84, down: true });
  await tick();
  assert.equal(p.q('[data-testid=nya-watch]'), null);
  assert.match(p.q('[data-testid=nya-screen]').textContent, /That viddy has been taken down\./);
});

test('upload: the clips the pad reaches, refused ones grayed with why; it sends the path and the title', async () => {
  const { host, p, out } = await open();
  send(host, 'NyaChannel', CHAN);
  await tick();
  p.click('[data-testid=nya-upload]');
  await tick();
  assert.deepEqual(out('NyaGet').at(-1).data, { what: 'clips' });
  send(host, 'NyaClips', CLIPS);
  await tick();
  const opts = p.all('[data-testid=nya-clip-opt]');
  assert.equal(opts.length, 2);
  assert.equal(opts[1].disabled, true);
  assert.match(p.all('[data-testid=nya-clip]')[1].textContent, /too old or too mangled/);
  p.click('[data-testid=nya-upload-go]');
  await tick();
  assert.equal(p.q('[data-testid=nya-error]').textContent, 'Pick a clip.');
  opts[0].checked = true;
  opts[0].dispatchEvent(new opts[0].ownerDocument.defaultView.Event('change', { bubbles: true }));
  input(p.q('[data-testid=nya-upload-title]'), 'Night Market');
  p.click('[data-testid=nya-upload-go]');
  await tick();
  assert.deepEqual(out('NyaUpload').map((x) => x.data), [{ path: 'CAM:/vid/clip-2.vid', title: 'Night Market' }]);
  assert.equal(validate(schemaOf('Wristpad.NyaUpload'), out('NyaUpload')[0].data), null);
  result(host, { action: 'nyaupload', ok: true, text: '"Night Market" is up on Niyanya as #88.' });
  await tick();
  assert.ok(p.q('[data-testid=nya-channel]'), 'back on the channel');
  assert.ok(texts(p, '[data-testid=wp-toast]').some((t) => t.includes('is up on Niyanya as #88')));
  assert.deepEqual(out('NyaGet').at(-1).data, { what: 'channel' }, 'and it is asked fresh');
});

test('a refused NyaGet shows the game reason for that screen (no carrier, no app)', async () => {
  const { host, p } = await open();
  result(host, { action: 'nyaget', ok: false, text: 'The Niyanya program is stopped. (=run nya)' });
  await tick();
  assert.equal(p.q('[data-testid=nya-reason]').textContent, 'The Niyanya program is stopped. (=run nya)');
  assert.equal(p.all('[data-testid=wp-toast]').length, 0);
});

test('stopped program: Program stopped, the running list with Stop, and a Run key (Wristpad.Run)', async () => {
  const st = clone(PRO);
  // eight tiles at most, the badged and running first: make room for a stopped ninth
  st.apps = st.apps.filter((a) => a.key !== 'map').map((a) => (a.key === 'nya' ? { ...a, state: 'stopped' } : a));
  const { host, p, gmcpOut } = await open(st);
  assert.ok(p.q('[data-testid=nya-stopped]'));
  assert.match(p.q('[data-testid=nya-stopped-state]').textContent, /Program stopped/);
  assert.ok(p.all('[data-testid=nya-stop-prog]').length >= 1);
  p.click('[data-testid=nya-run]');
  await tick();
  assert.deepEqual(gmcpOut('Wristpad.Run').map((x) => x.data), [{ app: 'nya' }]);
  result(host, { action: 'run', ok: false, app: 'nya', text: 'Not enough compute: Niyanya needs 1 cu, 0 cu free. =stop something first.' });
  await tick();
  assert.ok(texts(p, '[data-testid=wp-toast]').some((t) => t.includes('Not enough compute')));
});

test('no Niyanya on the pad: no tile; removed while open: the screen says it is not installed', async () => {
  N.resetNya();
  const s = await setup();
  s.host.gmcp('s1', 'Wristpad.Status', clone(FIXTURES.pro));
  const p0 = s.mount();
  await tick();
  assert.equal(p0.q('[data-app=nya]'), null);
  const o = await open();
  send(o.host, 'NyaChannel', CHAN);
  await tick();
  o.host.gmcp('s1', 'Wristpad.Status', clone(FIXTURES.pro));
  await tick();
  assert.equal(o.p.q('[data-testid=nya-reason]').textContent, 'Your wristpad has no Niyanya app installed.');
});

test('text only: game strings with markup are shown as text', async () => {
  const { host, p } = await open();
  send(host, 'NyaChannel', { ...CHAN, handle: '<img src=x onerror=alert(1)>', recent: [{ id: 1, title: '<b>t</b>', stats: '', bonus: false }] });
  await tick();
  assert.equal(p.q('[data-testid=nya-handle-shown]').textContent, '<img src=x onerror=alert(1)>');
  assert.equal(p.q('img'), null);
  assert.equal(p.q('.nya-vt b b'), null);
});

test('normalizers: odd payloads do not throw', () => {
  assert.equal(N.channelOf(null), null);
  assert.equal(N.channelOf({ named: true }).named, false, 'named without a handle counts as none');
  assert.deepEqual(N.boardOf({ rows: [1, null, { n: 1, ask: 'a', pay: 'c.1' }] }).rows.length, 1);
  assert.equal(N.feedOf('x'), null);
  assert.equal(N.feedOf({ page: 0 }).page, 1);
  assert.equal(N.viddyOf({ id: 0 }), null);
  assert.deepEqual(N.clipsOf({ clips: [{ path: '' }, { path: 'A:/b.vid' }] }).clips.length, 1);
  assert.equal(N.msOf('01:40'), 100000);
  assert.equal(N.msOf('x'), 0);
});

test('demo: answers every Niyanya message with synthetic data that fits the schemas; invented names only', async () => {
  const sent = [];
  const reply = (pkg, data) => sent.push([pkg, data]);
  const D = await loadSource('src/apps/nya.demo.ts');
  const d = D.demo;
  const st = { apps: [] };
  d.status(st);
  assert.deepEqual(st.apps, [{ key: 'nya', title: 'Niyanya', state: 'running' }]);
  assert.equal(d.answer('Wristpad.Bank', {}, reply), false);
  for (const [pkg, data] of [['Wristpad.NyaGet', { what: 'channel' }], ['Wristpad.NyaGet', { what: 'board' }], ['Wristpad.NyaName', { handle: 'Wren_7' }],
    ['Wristpad.NyaGet', { what: 'board' }], ['Wristpad.NyaTake', { n: 1, ask: 'Scroll yourself playing or singing: a minute of it' }], ['Wristpad.NyaTake', { n: 1 }],
    ['Wristpad.NyaDrop', { n: 1, ask: 'Scroll yourself playing or singing: a minute of it' }], ['Wristpad.NyaGet', { what: 'feed', page: 2 }], ['Wristpad.NyaGet', { what: 'new' }],
    ['Wristpad.NyaGet', { what: 'viddy', id: 81 }], ['Wristpad.NyaRate', { id: 82, score: 4 }], ['Wristpad.NyaWatch', { id: 82 }], ['Wristpad.NyaStop', { id: 82 }],
    ['Wristpad.NyaRate', { id: 82, score: 4 }], ['Wristpad.NyaComment', { id: 82, text: 'nice' }], ['Wristpad.NyaGet', { what: 'clips' }],
    ['Wristpad.NyaUpload', { path: 'CAM:/vid/clip-2.vid', title: 'Night Market' }], ['Wristpad.NyaUpload', { path: 'CAM:/vid/clip-3.vid' }]]) {
    assert.equal(validate(schemaOf(pkg), data), null, pkg);
    assert.equal(d.answer(pkg, data, reply), true, pkg);
  }
  for (const [pkg, data] of sent) {
    const sc = pkg === 'Wristpad.Result' ? JSON.parse(readFileSync(join(ROOT, 'schema/result.json'), 'utf8')) : schemaOf(pkg);
    assert.equal(validate(sc, data), null, `${pkg} ${JSON.stringify(data)}`);
  }
  const results = sent.filter(([p]) => p === 'Wristpad.Result').map(([, r]) => [r.action, r.ok]);
  assert.deepEqual(results, [['nyaget', false], ['nyaname', true], ['nyatake', true], ['nyatake', false], ['nyadrop', true], ['nyarate', false], ['nyawatch', true], ['nyastop', true], ['nyarate', true], ['nyacomment', true], ['nyaupload', true], ['nyaupload', false]]);
  const all = JSON.stringify(sent) + readFileSync(join(ROOT, 'src/apps/nya.demo.ts'), 'utf8') + readFileSync(join(ROOT, 'src/apps/nya.ts'), 'utf8');
  for (const real of ['Ves' + 'per', 'Arch' + 'cubus', 'BadKi' + 'tty69', 'Star' + 'light']) assert.ok(!all.includes(real), 'no real name in the demo or the module');
});
