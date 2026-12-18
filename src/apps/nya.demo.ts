/**
 * DEV ONLY (`?wpdemo`): the game's side of the Niyanya app's messages, on SYNTHETIC data. Every handle, title, comment,
 * clip and number is invented (the canvas mock's tinman, kestrel_dee, LUMEN, pipwick, Odalys, Halloran), never a real
 * player's. Sponsors are the game's NPC brands. The demo character starts with no channel: picking a name opens it,
 * and from there the board, take and drop, upload, the feed, watching, rating and commenting work on the invented data.
 * Never in the published bundle.
 */
import type { AppDemo } from './demo-types';

type Row = { id: number; title: string; handle: string; views: number; ratings: number[]; comments: Array<{ handle: string; text: string }>; edited?: boolean; ms: number; mine?: boolean };
type Bounty = { sponsor: string; ask: string; pay: string; left: string };

const stats = (u: Row) => {
  const v = `${u.views.toLocaleString('en-US')} ${u.views === 1 ? 'view' : 'views'}`;
  const r = u.ratings.length ? `rated ${(u.ratings.reduce((a, x) => a + x, 0) / u.ratings.length).toFixed(1)} (${u.ratings.length})` : 'unrated';
  const c = u.comments.length ? `${u.comments.length} ${u.comments.length === 1 ? 'comment' : 'comments'}` : 'no comments';
  return `${v}, ${r}, ${c}`;
};
const tc = (ms: number) => { const s = Math.round(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

export function demoNya() {
  const feed: Row[] = [
    { id: 82, title: 'Dock Nine at shift change', handle: 'tinman', views: 330, ratings: [], comments: [], ms: 41000 },
    { id: 81, title: 'Rag Market haul', handle: 'kestrel_dee', views: 4670, ratings: [5, 5, 4, 5, 4], comments: [{ handle: 'Halloran', text: 'that stall shorted me twice' }, { handle: 'tinman', text: 'saw you there, should have said hi' }], ms: 100000 },
    { id: 80, title: 'Free noodles, no catch', handle: 'LUMEN', views: 10548, ratings: [5, 5, 5], comments: [{ handle: 'pipwick', text: 'there was a catch' }], ms: 62000 },
    { id: 79, title: 'Fight on the Spinward Promenade', handle: 'pipwick', views: 8939, ratings: [3, 4, 2, 3], comments: [], edited: true, ms: 18000 },
    { id: 78, title: 'Tank tops for Gulp Max', handle: 'Odalys', views: 43, ratings: [4, 5], comments: [], ms: 30000 },
    { id: 77, title: 'Museum Promenade walk', handle: 'Halloran', views: 4876, ratings: [], comments: [], ms: 240000 },
  ];
  for (let i = 76; i > 60; i--) feed.push({ id: i, title: `Night shift ${77 - i}`, handle: ['tinman', 'LUMEN', 'Odalys'][i % 3]!, views: 100 + i * 7, ratings: [], comments: [], ms: 20000 });
  return {
    handle: '', subs: 0, views: 0,
    hint: 'Your viewers mostly just want to hang out with you.',
    board: [
      { sponsor: 'Smile Tabs', ask: 'Scroll yourself playing or singing: a minute of it', pay: 'c.216', left: '1h left' },
      { sponsor: 'Gulp Max', ask: 'Scroll a tour: Salvage Bazaar (Yellow) and Rag Market (Yellow)', pay: 'c.323', left: '1h left' },
      { sponsor: 'Three Basins', ask: 'Drink a bottle of Three Basins water on camera', pay: 'c.91', left: '1d left' },
    ] as Bounty[],
    held: [] as Bounty[],
    holds: 1,
    feed,
    seen: new Set<number>([80, 78]),
    watched: new Set<number>(),
    playing: 0,
    rated: new Map<number, number>(),
    mine: [] as Array<{ id: number; title: string; views: number }>,
    clips: [
      { path: 'PDA:/vid/clip-1.vid', on: 'wristpad', size: '92u', length: '01:57', why: '' },
      { path: 'CAM:/vid/clip-2.vid', on: 'camcorder', size: '56u', length: '00:35', why: '' },
      { path: 'CAM:/vid/clip-3.vid', on: 'camcorder', size: '44u', length: '00:00', why: "That isn't a finished recording." },
    ],
  };
}

export const demo: AppDemo = (() => {
  const w = demoNya();
  const TYPED = 1600; // the typing pause before a typed command lands
  /** Inside an action that went through: the fresh screen follows the Result. */
  let late = 0;
  const channel = () => (!w.handle ? { named: false, none: "You don't have a channel yet.", online: true, playing: w.playing } : {
    named: true, online: true, playing: w.playing, handle: w.handle, subs: w.subs, views: w.views + w.mine.reduce((a, u) => a + u.views, 0), counting: w.mine.reduce((a, u) => a + u.views, 0), hint: w.hint,
    recent: w.mine.slice(-5).reverse().map((u) => ({ id: u.id, title: u.title, stats: stats(w.feed.find((x) => x.id === u.id)!), bonus: true })),
    ledger: [
      { when: '11:23am', kind: 'bounty', what: 'Smile Tabs: playing or singing', amount: 'c.216', unpaid: '' },
      { when: '9:02pm', kind: 'views bonus', what: 'Dock Nine, shift change', amount: '', unpaid: 'not paid: weekly cap reached' },
    ].slice(0, w.mine.length ? 2 : 0),
    outbox: [],
  });
  const board = () => ({ cached: false, rows: w.board.map((b, i) => ({ n: i + 1, ...b })), held: w.held.map((b, i) => ({ n: i + 1, ...b })), holds: w.holds });
  const feedPage = (fresh: boolean, page: number) => {
    const ids = w.feed.filter((u) => !fresh || !w.seen.has(u.id));
    const pages = Math.max(1, Math.ceil(ids.length / 12));
    const p = Math.max(1, Math.min(pages, page || 1));
    return { fresh, page: p, pages, rows: ids.slice((p - 1) * 12, p * 12).map((u) => ({ id: u.id, title: u.title, handle: u.handle, seen: w.seen.has(u.id), stats: stats(u), edited: !!u.edited })) };
  };
  const viddy = (u: Row) => ({
    id: u.id, title: u.title, handle: u.handle, stats: stats(u), edited: !!u.edited, length: tc(u.ms), down: false, mine: !!u.mine, named: !!w.handle,
    watched: w.seen.has(u.id) || w.watched.has(u.id), rated: w.rated.get(u.id) ?? 0,
    comments_left: 3 - u.comments.filter((c) => c.handle === w.handle).length, playing: w.playing === u.id, comments: u.comments.slice(-15),
  });
  return {
    status(st) {
      const apps = st.apps as Array<Record<string, unknown>> | undefined;
      if (apps && !apps.some((a) => a.key === 'nya')) apps.push({ key: 'nya', title: 'Niyanya', state: 'running' });
    },
    answer(pkg, data, reply) {
      if (!pkg.startsWith('Wristpad.Nya')) return false;
      const d = (data ?? {}) as Record<string, unknown>;
      const fail = (action: string, text: string) => reply('Wristpad.Result', { action, ok: false, text }, 120);
      const done = (action: string, text: string, then: () => void) => { reply('Wristpad.Result', { action, ok: true, text }, TYPED); late = TYPED + 50; try { then(); } finally { late = 0; } };
      const send = (what: string, n = 0, ms0 = 180) => {
        const ms = late || ms0;
        if (what === 'channel') return reply('Wristpad.NyaChannel', channel(), ms);
        if (what === 'board') return w.handle ? reply('Wristpad.NyaBoard', board(), ms) : fail('nyaget', 'Pick a streamer name first: =nya name <handle>.');
        if (what === 'feed' || what === 'new') return reply('Wristpad.NyaFeed', feedPage(what === 'new', n), ms);
        if (what === 'clips') return reply('Wristpad.NyaClips', { named: !!w.handle, online: true, clips: w.clips }, ms);
        const u = w.feed.find((x) => x.id === n);
        return u ? reply('Wristpad.NyaViddy', viddy(u), ms) : fail('nyaget', 'No such viddy. =nya feed lists them.');
      };
      const id = Number(d.id) || 0;
      const u = w.feed.find((x) => x.id === id);
      switch (pkg) {
        case 'Wristpad.NyaGet': { const what = String(d.what || 'channel'); send(what, what === 'viddy' ? id : Number(d.page) || 0); return true; }
        case 'Wristpad.NyaName': {
          const h = String(d.handle ?? '').trim();
          if (!/^[a-zA-Z0-9_.-]{3,16}$/.test(h)) fail('nyaname', 'A handle is 3 to 16 letters, digits, dots, dashes or underscores.');
          else if (w.feed.some((x) => x.handle.toLowerCase() === h.toLowerCase())) fail('nyaname', `Somebody already streams as ${h}.`);
          else done('nyaname', `You're on Niyanya as ${h}. Go scroll something.`, () => { w.handle = h; send('channel', 0, 0); });
          return true;
        }
        case 'Wristpad.NyaTake': case 'Wristpad.NyaDrop': {
          const take = pkg === 'Wristpad.NyaTake';
          const list = take ? w.board : w.held;
          let i = (Number(d.n) || 0) - 1;
          if (d.ask && list[i]?.ask !== d.ask) i = list.findIndex((b) => b.ask === d.ask);
          if (i < 0 || !list[i]) fail(take ? 'nyatake' : 'nyadrop', take ? "That bounty isn't on your board any more." : "You aren't holding that bounty any more.");
          else if (take && w.held.length >= w.holds) fail('nyatake', `You can only hold ${w.holds} at once. =nya drop one first.`);
          else {
            const b = list[i]!;
            done(take ? 'nyatake' : 'nyadrop', take ? `Held: ${b.ask} (${b.pay}). Scroll it before it runs out.` : `Dropped: ${b.ask}.`, () => {
              list.splice(i, 1);
              if (take) w.held.push(b);
              send('board', 0, 0);
            });
          }
          return true;
        }
        case 'Wristpad.NyaUpload': {
          const c = w.clips.find((x) => x.path === d.path);
          if (!c) { fail('nyaupload', `No recording at '${String(d.path ?? '')}'.`); return true; }
          if (c.why) { fail('nyaupload', c.why); return true; }
          const title = String(d.title ?? '').replace(/"/g, '').trim() || `${w.handle} #${w.mine.length + 1}`;
          const nid = Math.max(...w.feed.map((x) => x.id)) + 1;
          done('nyaupload', `"${title}" is up on Niyanya as #${nid}.`, () => {
            c.why = 'That viddy is already on Niyanya. Nobody gets paid twice for the same clip.';
            w.feed.unshift({ id: nid, title, handle: w.handle, views: 0, ratings: [], comments: [], ms: 30000, mine: true });
            w.mine.push({ id: nid, title, views: 0 });
            send('channel', 0, 0);
          });
          return true;
        }
        case 'Wristpad.NyaWatch':
          if (!u) fail('nyawatch', 'No such viddy. =nya feed lists them.');
          else done('nyawatch', `Scrolling "${u.title}" by ${u.handle}.`, () => {
            // the demo counts a viddy as watched as soon as it plays
            w.playing = u.id; w.watched.add(u.id); send('viddy', u.id, 0);
          });
          return true;
        case 'Wristpad.NyaStop':
          if (!w.playing) fail('nyastop', "You aren't watching anything.");
          else done('nyastop', 'You stop scrolling.', () => { w.watched.add(w.playing); w.playing = 0; if (u) send('viddy', u.id, 0); });
          return true;
        case 'Wristpad.NyaRate': {
          const n = Number(d.score) || 0;
          if (!u) fail('nyarate', 'No such viddy. =nya feed lists them.');
          else if (n < 1 || n > 5) fail('nyarate', 'Rate it from 1 to 5.');
          else if (u.mine) fail('nyarate', "You can't rate your own viddy.");
          else if (!w.seen.has(u.id) && !w.watched.has(u.id)) fail('nyarate', 'Watch most of it first (=nya watch).');
          else {
            const old = w.rated.get(u.id) ?? 0;
            done('nyarate', old ? `You change your rating of "${u.title}" from ${old} to ${n}.` : `You rate "${u.title}" ${n} out of 5.`, () => {
              if (old) u.ratings.splice(u.ratings.indexOf(old), 1);
              u.ratings.push(n); w.rated.set(u.id, n); send('viddy', u.id, 0);
            });
          }
          return true;
        }
        case 'Wristpad.NyaComment': {
          const t = String(d.text ?? '').trim();
          if (!u) fail('nyacomment', 'No such viddy. =nya feed lists them.');
          else if (!w.handle) fail('nyacomment', 'Pick a streamer name first: =nya name <handle>.');
          else if (!w.seen.has(u.id) && !w.watched.has(u.id)) fail('nyacomment', 'Watch most of it first (=nya watch).');
          else if (!t) fail('nyacomment', 'Usage: =nya comment <#> <text>');
          else if (t.length > 200) fail('nyacomment', "That's too long for a comment.");
          else done('nyacomment', `You comment on "${u.title}" as ${w.handle}.`, () => { u.comments.push({ handle: w.handle, text: t }); send('viddy', u.id, 0); });
          return true;
        }
      }
      return false;
    },
  };
})();

