/**
 * DEV ONLY (`?wpdemo`): the game's side of the Mesh Board app (`Mesh 1`: Get, List, Read, Seen, Post, Reply, Edit, Delete,
 * Drop), on SYNTHETIC boards and posts. Every alias and post is invented (the canvas mock's), never a real player's.
 */
import type { AppDemo } from './demo-types';

const ME = 'Q7x2Lm40';
const BOARDS = [
  { key: 'general', title: 'General', description: 'Talk, rumors and complaints from across the Mesh.' },
  { key: 'trade', title: 'Buy / Sell', description: 'Goods wanted and goods going. Cash, trade or favors.' },
  { key: 'ads', title: 'Advertisements', description: 'Services, shops and crews looking for work or hands.' },
];
type Row = { row: number; handle: string; text: string; when: string; at: number; mine?: boolean; edited?: boolean; deleted?: boolean; seen?: boolean };
type Thread = { topic: number; board: string; title: string; rows: Row[] };
const now = () => Math.floor(Date.now() / 1000);

export function demoWorld() {
  const t = now();
  const threads: Thread[] = [
    { topic: 12, board: 'general', title: 'Crew wanted', rows: [
      { row: 1, handle: ME, text: 'Need two people for a scrubber refit on a hauler at Dock Nine. Two days of work, maybe three. Bring your own gloves.', when: 'May 08 19:02', at: t - 30000, mine: true, edited: true, seen: true },
      { row: 2, handle: 'Brannock', text: 'What does it pay?', when: 'May 08 21:17', at: t - 22000, seen: true },
      { row: 3, handle: ME, text: 'Still looking. Two days of work, maybe three, paid on the day.', when: 'May 09 01:41', at: t - 9000, mine: true, seen: true },
      { row: 4, handle: 'Halyard', text: 'Count me in if you still need a second pair of hands on the scrubbers. I can start after second shift.', when: 'May 09 02:41', at: t - 300 },
    ] },
    { topic: 11, board: 'trade', title: 'Selling a rebreather', rows: [
      { row: 1, handle: 'k3stral', text: 'Barely used, filter changed last week. Dockside, cash only, no haggling.', when: 'May 09 02:35', at: t - 700 },
    ] },
    { topic: 14, board: 'ads', title: 'Hull patching, fast', rows: [
      { row: 1, handle: 'Tinroof', text: 'Breach kits fitted while you wait. Ask for me at the outer ring, bring your own sealant if you want it cheaper.', when: 'May 09 01:52', at: t - 3200 },
    ] },
    { topic: 9, board: 'general', title: 'Lev noise again', rows: [
      { row: 1, handle: 'Teodor', text: 'Anyone else hear the lev brakes squeal at the spine stop?', when: 'May 08 20:02', at: t - 26000, seen: true },
      { row: 2, handle: 'Marisol', text: 'The night run screams the whole length of the spine. Somebody file a complaint, I already did twice.', when: 'May 08 23:10', at: t - 14000, seen: true },
    ] },
  ];
  return { threads, outbox: [] as Array<Record<string, unknown>>, nextId: 1 };
}

export const demo: AppDemo = (() => {
  const w = demoWorld();
  const boardTitle = (k: string) => BOARDS.find((b) => b.key === k)?.title ?? 'Mesh';
  const post = (th: Thread, r: Row, clip = 0) => ({
    topic: th.topic, row: r.row, board: th.board, board_title: boardTitle(th.board), title: th.title, handle: r.handle,
    text: r.deleted ? '' : clip && r.text.length > clip ? r.text.slice(0, clip) : r.text, clipped: !!clip && r.text.length > clip, at: r.at, when: r.when,
    edited: !!r.edited, starter: r.row === 1, deleted: !!r.deleted, mine: !!r.mine, yours: !r.mine && th.rows[0]!.mine === true, new: !r.seen && !r.mine,
  });
  const feed = () => {
    const posts = w.threads.flatMap((th) => th.rows.map((r) => post(th, r, 280))).sort((a, b) => b.at - a.at).slice(0, 20);
    return {
      available: true, live: true, handle: ME, unread: posts.filter((p) => p.new).length, posts, outbox: w.outbox,
      boards: BOARDS.map((b) => { const ts = w.threads.filter((x) => x.board === b.key); const last = Math.max(0, ...ts.flatMap((x) => x.rows.map((r) => r.at))); return { ...b, topics: ts.length, last, last_when: last ? 'May 09 02:41' : '' }; }),
    };
  };
  const find = (n: number) => w.threads.find((x) => x.topic === Number(n));
  return {
    answer(pkg, data, reply) {
      if (!pkg.startsWith('Mesh.')) return false;
      const ref = data?.ref;
      const res = (action: string, ok: boolean, text: string, extra: Record<string, unknown> = {}) => { reply('Mesh.Result', { action, ok, text, ...(ref ? { ref } : {}), ...extra }, 400); reply('Mesh.Feed', feed(), 450); };
      switch (pkg) {
        case 'Mesh.Get': reply('Mesh.Feed', feed()); break;
        case 'Mesh.List': {
          const b = BOARDS.find((x) => x.key === data?.board);
          if (!b) { reply('Mesh.Board', { board: String(data?.board ?? ''), error: 'There is no such board on the Mesh.' }); break; }
          const ts = w.threads.filter((x) => x.board === b.key);
          reply('Mesh.Board', { board: b.key, title: b.title, description: b.description, page: 1, pages: 1, total: ts.length, live: true,
            topics: ts.map((x) => ({ topic: x.topic, title: x.title, handle: x.rows[0]!.handle, at: x.rows[0]!.at, when: x.rows[0]!.when, last: x.rows.at(-1)!.at, last_when: x.rows.at(-1)!.when, replies: x.rows.length - 1, rows: x.rows.length, new: x.rows.some((r) => !r.seen && !r.mine), mine: !!x.rows[0]!.mine })) });
          break;
        }
        case 'Mesh.Read': {
          const th = find(data?.topic);
          if (!th) { reply('Mesh.Topic', { topic: Number(data?.topic) || 0, error: `There is no topic ${Number(data?.topic) || 0} on the Mesh.` }); break; }
          const posts = th.rows.map((r) => post(th, r));
          for (const r of th.rows) r.seen = true;
          reply('Mesh.Topic', { topic: th.topic, board: th.board, board_title: boardTitle(th.board), title: th.title, page: 1, pages: 1, total: th.rows.length, first: 1, live: true, posts, pending: [] });
          reply('Mesh.Feed', feed(), 200);
          break;
        }
        case 'Mesh.Seen': for (const th of w.threads) for (const r of th.rows) r.seen = true; reply('Mesh.Feed', feed()); break;
        case 'Mesh.Post': {
          const topic = Math.max(...w.threads.map((x) => x.topic)) + 1;
          w.threads.push({ topic, board: data.board, title: data.title, rows: [{ row: 1, handle: ME, text: data.body, when: 'May 09 02:50', at: now(), mine: true }] });
          res('post', true, `Your topic "${data.title}" is up on ${boardTitle(data.board)} as ${ME}, topic ${topic}.`, { status: 'posted', topic, row: 1 });
          break;
        }
        case 'Mesh.Reply': {
          const th = find(data?.topic);
          if (!th) { res('reply', false, `There is no topic ${Number(data?.topic) || 0} on the Mesh.`); break; }
          const row = th.rows.length + 1;
          th.rows.push({ row, handle: ME, text: data.body, when: 'May 09 02:50', at: now(), mine: true });
          res('reply', true, `Your reply to "${th.title}" is up on ${boardTitle(th.board)} as ${ME}, post #${row} in topic ${th.topic}.`, { status: 'posted', topic: th.topic, row });
          break;
        }
        case 'Mesh.Edit': {
          const r = find(data?.topic)?.rows.find((x) => x.row === Number(data?.row));
          if (!r?.mine) { res('edit', false, "That post isn't yours to change."); break; }
          r.text = data.body; r.edited = true;
          res('edit', true, `Post #${r.row} in "${find(data.topic)!.title}" now reads as you wrote it.`, { topic: Number(data.topic), row: r.row });
          break;
        }
        case 'Mesh.Delete': {
          const th = find(data?.topic), r = th?.rows.find((x) => x.row === Number(data?.row));
          if (!th || !r?.mine) { res('delete', false, "That post isn't yours to take down."); break; }
          r.deleted = true;
          res('delete', true, `You take down post #${r.row} in "${th.title}".`, { topic: th.topic, row: r.row, gone: false });
          break;
        }
        case 'Mesh.Drop': res('drop', false, "There's nothing like that in the outbox."); break;
        default: return false;
      }
      return true;
    },
  };
})();
