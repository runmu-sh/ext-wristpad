/**
 * The Mesh Board app on the pad (program keys `board`, `mesh`): the IC Mesh boards (General, Buy / Sell, Advertisements)
 * drawn ON the wristpad's screen, as the canvas design (wristpad-mock App-board.html) has them. It speaks the game's own
 * `Mesh 1` package (the one ext-mesh speaks; ~/work/ext-mesh README "The server contract"), so it needs no server change:
 *
 *   in   Mesh.Feed {available, live, handle, unread, boards, posts, outbox, cached?, cached_when?, error?}
 *        Mesh.Board {board, title, description, page, pages, total, live, topics} | {board, error}
 *        Mesh.Topic {topic, board, board_title, title, page, pages, total, first, live, posts, pending} | {topic, error}
 *        Mesh.Result {action, ok, text, status?, topic?, row?, gone?, ref?}
 *   out  Mesh.Get {} · Mesh.List {board, page} · Mesh.Read {topic, page?} · Mesh.Seen {all: true}
 *        Mesh.Post {board, title, body, ref} · Mesh.Reply {topic, body, ref} · Mesh.Edit {topic, row, body, ref}
 *        Mesh.Delete {topic, row, ref} · Mesh.Drop {id, ref}
 *
 * The game's `gmcp_mesh` runs each write through the same gate and calls `=board` does (the pad, the app running, the
 * carrier, holding for the next sync off-net) and answers with the line `=board` prints. Mesh.* schemas belong to ext-mesh,
 * so this module declares no messages of its own (board.messages.json is empty).
 *
 * Screens (AppView.screen): `feed` (Latest or one board, by `tab`), `topic`, `new`, `edit`, `confirm` (take down / drop),
 * and the stopped state drawn over any of them while the program is stopped. "Open in its own panel" opens ext-mesh when
 * it is installed (ctx.openPanel('mesh')).
 *
 * Game text is only ever set as text, never as markup.
 */
import { glyphOf } from '../model';
import type { WristpadApp } from '../types';
import type { AppCtx, AppKit, AppModule, AppView } from './types';

// ─── the Mesh 1 shapes, normalized ───
export interface MeshBoard { key: string; title: string; description: string; topics: number; last: number; last_when: string }
export interface MeshPost { topic: number; row: number; board: string; board_title: string; title: string; handle: string; text: string; clipped: boolean; when: string; edited: boolean; starter: boolean; deleted: boolean; mine: boolean; yours: boolean; new: boolean }
export interface MeshEntry { id: number; kind: 'start' | 'reply'; board_title: string; topic: number; title: string; text: string; status: string; when: string; arrives_when: string; note: string }
export interface MeshFeed { available: boolean; live: boolean; handle: string; unread: number; boards: MeshBoard[]; posts: MeshPost[]; outbox: MeshEntry[]; error: string; cached: number; cached_when: string }
export interface MeshTopicRow { topic: number; title: string; handle: string; when: string; last: number; last_when: string; replies: number; new: boolean; mine: boolean }
export interface MeshBoardPage { board: string; title: string; description: string; page: number; pages: number; total: number; live: boolean; topics: MeshTopicRow[]; error: string }
export interface MeshPending { id: number; status: string; handle: string; text: string; when: string }
export interface MeshTopic { topic: number; board: string; board_title: string; title: string; page: number; pages: number; total: number; first: number; live: boolean; posts: MeshPost[]; pending: MeshPending[]; error: string }
export interface MeshResult { action: string; ok: boolean; text: string; status: string; topic: number; row: number; gone: boolean; ref: string }

/** What the game takes (ext-mesh types.ts). */
export const TITLE_MAX = 200;
export const BODY_MAX = 4096;

const obj = (v: unknown): Record<string, unknown> | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null);
const str = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
const int = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : 0);
const bool = (v: unknown) => v === true || v === 1;
const arr = <T>(v: unknown, f: (x: unknown) => T | null): T[] => (Array.isArray(v) ? v.map(f).filter((x): x is T => x !== null) : []);
const STATUSES = new Set(['held', 'sent', 'delivered', 'bounced']);

export function postOf(v: unknown): MeshPost | null {
  const d = obj(v);
  if (!d || int(d.topic) <= 0 || int(d.row) <= 0) return null;
  return {
    topic: int(d.topic), row: int(d.row), board: str(d.board), board_title: str(d.board_title) || 'Mesh', title: str(d.title), handle: str(d.handle) || 'someone',
    text: str(d.text), clipped: bool(d.clipped), when: str(d.when), edited: bool(d.edited), starter: bool(d.starter), deleted: bool(d.deleted),
    mine: bool(d.mine), yours: bool(d.yours), new: bool(d.new),
  };
}
const boardOf = (v: unknown): MeshBoard | null => {
  const d = obj(v);
  return d && str(d.key) ? { key: str(d.key), title: str(d.title) || str(d.key), description: str(d.description), topics: int(d.topics), last: int(d.last), last_when: str(d.last_when) } : null;
};
const entryOf = (v: unknown): MeshEntry | null => {
  const d = obj(v);
  if (!d || !STATUSES.has(str(d.status))) return null;
  return { id: int(d.id), kind: str(d.kind) === 'start' ? 'start' : 'reply', board_title: str(d.board_title) || 'Mesh', topic: int(d.topic), title: str(d.title), text: str(d.text), status: str(d.status), when: str(d.when), arrives_when: str(d.arrives_when), note: str(d.note) };
};
/** A `Mesh.Feed`, or null when it is not one. */
export function feedOf(data: unknown): MeshFeed | null {
  const d = obj(data);
  if (!d || !('available' in d)) return null;
  return {
    available: bool(d.available), live: bool(d.live), handle: str(d.handle), unread: int(d.unread), boards: arr(d.boards, boardOf), posts: arr(d.posts, postOf),
    outbox: arr(d.outbox, entryOf), error: str(d.error).trim(), cached: int(d.cached), cached_when: str(d.cached_when),
  };
}
const topicRowOf = (v: unknown): MeshTopicRow | null => {
  const d = obj(v);
  return d && int(d.topic) > 0 ? { topic: int(d.topic), title: str(d.title), handle: str(d.handle) || 'someone', when: str(d.when), last: int(d.last), last_when: str(d.last_when), replies: int(d.replies), new: bool(d.new), mine: bool(d.mine) } : null;
};
/** A `Mesh.Board`. */
export function boardPageOf(data: unknown): MeshBoardPage | null {
  const d = obj(data);
  if (!d || !str(d.board)) return null;
  return { board: str(d.board), title: str(d.title) || str(d.board), description: str(d.description), page: Math.max(1, int(d.page)), pages: Math.max(1, int(d.pages)), total: int(d.total), live: bool(d.live), topics: arr(d.topics, topicRowOf), error: str(d.error) };
}
const pendingOf = (v: unknown): MeshPending | null => {
  const d = obj(v);
  return d && STATUSES.has(str(d.status)) ? { id: int(d.id), status: str(d.status), handle: str(d.handle), text: str(d.text), when: str(d.when) } : null;
};
/** A `Mesh.Topic`. */
export function topicOf(data: unknown): MeshTopic | null {
  const d = obj(data);
  if (!d || int(d.topic) <= 0) return null;
  return {
    topic: int(d.topic), board: str(d.board), board_title: str(d.board_title) || 'Mesh', title: str(d.title), page: Math.max(1, int(d.page)), pages: Math.max(1, int(d.pages)),
    total: int(d.total), first: int(d.first), live: bool(d.live), posts: arr(d.posts, postOf), pending: arr(d.pending, pendingOf), error: str(d.error),
  };
}
/** A `Mesh.Result`. */
export function meshResultOf(data: unknown): MeshResult | null {
  const d = obj(data);
  if (!d || !str(d.action)) return null;
  return { action: str(d.action), ok: bool(d.ok), text: str(d.text), status: str(d.status), topic: int(d.topic), row: int(d.row), gone: bool(d.gone), ref: str(d.ref) };
}
/** Length as the game counts it (code points). */
const lengthOf = (s: string) => [...s].length;

// ─── per-session state (the feed is the session's, whichever panel shows it) ───
const feeds = new Map<string, MeshFeed>();
/** When each session last asked for the feed (ms), so a redraw never floods the game (it answers Get at most every 2 s). */
const asked = new Map<string, number>();
/** The retry for a Get the game dropped inside its 2 s window. */
const retries = new Map<string, ReturnType<typeof setTimeout>>();
/** ext-mesh answered openPanel with false: stop offering it until the next load. */
let panelMissing = false;
let refSeq = 0;
const nextRef = () => `wp${Date.now().toString(36)}${(++refSeq).toString(36)}`;
/** The Get schedule (ms), mutable for tests: no feed → ask; ask again after `retry` if none came; a feed with an error is re-asked at most every `stale`. */
export const ASK = { retry: 2500, stale: 5000 };

// Views (the module's own state on the pad's stack).
type Tab = string; // 'latest' or a board key
interface FeedV extends AppView { screen: 'feed'; tab: Tab; page: number; data: MeshBoardPage | null }
interface TopicV extends AppView { screen: 'topic'; topic: number; title: string; page: number; data: MeshTopic | null; draft: string; ref: string; sending: boolean; err: string }
interface NewV extends AppView { screen: 'new'; board: string; title: string; body: string; ref: string; sending: boolean; err: string }
interface EditV extends AppView { screen: 'edit'; topic: number; row: number; title: string; body: string; was: string; ref: string; sending: boolean; err: string }
interface ConfirmV extends AppView { screen: 'confirm'; what: 'delete' | 'drop'; topic: number; row: number; id: number; title: string; text: string; ref: string; sending: boolean; err: string }
type BoardView = FeedV | TopicV | NewV | EditV | ConfirmV;

/** Every string this app shows. The game's own words where it has them (=board, gmcp_mesh); the rest are drafts. US spelling. */
export const C = {
  title: 'Mesh Board',
  latest: 'Latest',
  boardsLabel: 'Boards',
  /** The strip's short names (the canvas design); any other board shows its own title. */
  short: { ads: 'Ads' } as Record<string, string>,
  live: 'Live',
  as: 'as',
  noCarrier: 'No carrier',
  lastSync: 'last sync',
  offLine: (when: string) => `No carrier. Showing what your last sync brought down, ${when}.`,
  liveOnly: 'Editing and taking down a post need the Mesh live.',
  postingAs: (h: string) => `Posting as ${h}`,
  waitOnPad: 'Posts wait on the pad',
  newTopic: 'New topic',
  newN: (n: number) => `${n} new`,
  outbox: 'Outbox',
  status: { held: 'Held', sent: 'Sending', delivered: 'Up', bounced: 'Bounced' } as Record<string, string>,
  landsAround: (w: string) => `lands around ${w}`,
  nextSync: 'goes up at your next sync',
  re: (t: string) => `Re: ${t}`,
  tagNew: 'New',
  tagMine: 'Yours',
  tagToYou: 'Reply to you',
  takenDown: 'Taken down',
  edited: 'edited',
  replies: (n: number) => (n === 1 ? '1 reply' : `${n} replies`),
  by: (h: string) => `by ${h}`,
  topicN: (n: number) => `topic ${n}`,
  pageOf: (p: number, of: number) => `page ${p} of ${of}`,
  prev: 'Prev',
  next: 'Next',
  noPosts: 'Nothing on the boards yet',
  noTopics: 'No topics on this board yet',
  markRead: 'Mark all read',
  ownPanel: 'Open in its own panel',
  noPanel: 'The Mesh panel is not installed. Find it under Extensions.',
  loading: 'Loading',
  noSignal: 'No signal',
  notSynced: 'Only the part of this topic your last sync brought down is shown.',
  reply: 'Reply',
  replyTo: (n: number) => `Reply to topic ${n}`,
  send: 'Send',
  post: 'Post',
  hold: 'Hold for sync',
  save: 'Save',
  cancel: 'Cancel',
  sending: 'Sending',
  edit: 'Edit',
  takeDown: 'Take down',
  drop: 'Drop',
  board: 'Board',
  topicTitle: 'Title',
  body: 'Post',
  titleHint: 'What is it about',
  bodyHint: "Say what you're after, what you'll pay, and where to find you.",
  len: (n: number, max: number) => `${n} / ${max}`,
  offNetNote: 'No carrier: this waits on your wristpad and goes up at your next sync.',
  editHead: (row: number) => `Edit post #${row}`,
  takeDownQ: (row: number) => `Take down post #${row}?`,
  takeDownWhy: 'Its number stays in the topic; the text is gone for good.',
  dropQ: 'Drop this post?',
  dropWhy: 'It never went out. It comes off the pad.',
  // the game's own refusals (gmcp_mesh)
  needTitle: 'A topic needs a title.',
  needBody: "There's nothing to post.",
  tooLong: (max: number) => `That's over ${max} characters.`,
  stopped: 'Program stopped',
  stoppedWhy: (t: string) => `The ${t} program is stopped.`,
  run: (t: string) => `Run ${t}`,
  runningNow: 'Running now',
  stop: 'Stop',
  nothingRunning: 'Nothing else is running.',
};

const short = (b: { key: string; title: string }) => C.short[b.key] ?? b.title;
const timer = (f: () => void, ms: number) => { const t = setTimeout(f, ms); (t as unknown as { unref?: () => void }).unref?.(); return t; };
const tries = new Map<string, number>();

/** Ask the game for the feed: never twice inside its 2 s window; when no feed comes, again after ASK.retry (three times at most). */
function ask(ctx: AppCtx, again = false) {
  const sid = ctx.sid;
  if (!sid) return;
  if (!again) tries.set(sid, 0);
  const now = Date.now(), last = asked.get(sid) ?? 0;
  const t0 = retries.get(sid);
  if (t0) { clearTimeout(t0); retries.delete(sid); }
  if (now - last < 2100) { retries.set(sid, timer(() => { retries.delete(sid); ask(ctx, true); }, 2100 - (now - last))); return; }
  asked.set(sid, now);
  void ctx.sendRaw('Mesh.Get', {});
  const n = (tries.get(sid) ?? 0) + 1;
  tries.set(sid, n);
  if (n < 3) retries.set(sid, timer(() => { retries.delete(sid); if (!feeds.has(sid) && ctx.views().length) ask(ctx, true); }, ASK.retry));
}
const list = (ctx: AppCtx, board: string, page = 1) => void ctx.sendRaw('Mesh.List', { board, page });
const read = (ctx: AppCtx, topic: number, page = 0) => void ctx.sendRaw('Mesh.Read', page ? { topic, page } : { topic });
const feedFor = (ctx: AppCtx) => (ctx.sid ? feeds.get(ctx.sid) ?? null : null);
const appOf = (ctx: AppCtx, keys: string[]): WristpadApp | null => { try { return ctx.status().apps.find((a) => keys.includes(a.key)) ?? null; } catch { return null; } };
const isTop = (ctx: AppCtx, v: BoardView) => ctx.top() === v;

const openTopic = (ctx: AppCtx, topic: number, title: string) => {
  ctx.push('topic', { topic, title, page: 0, data: null, draft: '', ref: '', sending: false, err: '' });
  read(ctx, topic);
};
const openTab = (ctx: AppCtx, v: FeedV, tab: Tab) => {
  v.tab = tab; v.page = 1; v.data = null;
  if (tab !== 'latest') list(ctx, tab, 1);
  ctx.redraw();
};

/** The caret of the field being typed in, so a redraw (a live feed) does not throw it to the start. */
let caret: { k: string; at: number } | null = null;
function field(kit: AppKit, tag: 'input' | 'textarea', k: string, value: string, attrs: Record<string, unknown>, onInput: (v: string) => void, onSend?: () => void) {
  const el = kit.h(tag, { ...kit.key(k), class: `mb-field${tag === 'textarea' ? ' tall' : ''}`, ...attrs }) as HTMLInputElement | HTMLTextAreaElement;
  el.value = value;
  el.addEventListener('input', () => { onInput(el.value); caret = { k, at: el.selectionStart ?? el.value.length }; });
  el.addEventListener('keyup', () => { caret = { k, at: el.selectionStart ?? el.value.length }; });
  if (onSend) el.addEventListener('keydown', (e) => { const ev = e as KeyboardEvent; if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); onSend(); } });
  if (caret?.k === k) { const at = caret.at; queueMicrotask(() => { if (el.ownerDocument.activeElement === el) try { el.setSelectionRange(at, at); } catch { /* */ } }); }
  return el;
}

// ─── drawing ───
function linkLine(kit: AppKit, f: MeshFeed, label?: string) {
  const { h } = kit;
  return h('div', { class: 'mb-link', 'data-testid': 'mb-link', 'data-live': f.live ? 'live' : 'off' },
    h('span', { class: `lamp${f.live ? '' : ' off'}` }), h('span', {}, label ?? (f.live ? C.live : C.noCarrier)),
    f.live ? (f.handle ? h('span', { class: 'r' }, `${C.as} `, h('b', {}, f.handle)) : null)
      : (f.cached_when ? h('span', { class: 'r' }, `${C.lastSync} `, h('b', {}, f.cached_when)) : null));
}
function headWith(ctx: AppCtx, kit: AppKit, f: MeshFeed | null, board = '') {
  const head = kit.head(C.title, 'mesh');
  if (f && !f.error && f.boards.length) {
    head.append(kit.h('button', { ...kit.key('mb-new'), class: 'mb-hb', type: 'button', 'data-testid': 'mb-new', 'aria-label': C.newTopic, title: C.newTopic, onclick: () => newTopic(ctx, board) }, kit.h('span', { class: 'mb-plus', 'aria-hidden': 'true' }, '+')));
  }
  return head;
}
const newTopic = (ctx: AppCtx, board = '') => {
  const f = feedFor(ctx);
  ctx.push('new', { board: board || f?.boards[0]?.key || '', title: '', body: '', ref: '', sending: false, err: '' });
};
const tags = (kit: AppKit, p: { new: boolean; mine: boolean; yours?: boolean }) => [
  p.new ? kit.h('span', { class: 'mb-tag', 'data-testid': 'mb-tag' }, C.tagNew) : null,
  p.yours && p.new && !p.mine ? kit.h('span', { class: 'mb-tag y', 'data-testid': 'mb-tag' }, C.tagToYou) : null,
  p.mine ? kit.h('span', { class: 'mb-tag m', 'data-testid': 'mb-tag' }, C.tagMine) : null,
];
const postBtn = (ctx: AppCtx, kit: AppKit, p: MeshPost, i: number) => kit.h('button', { ...kit.key(`mbp${i}`), class: `mb-post${p.new ? ' unread' : ''}`, type: 'button', 'data-testid': 'mb-post', 'data-topic': String(p.topic), 'data-row': String(p.row), onclick: () => openTopic(ctx, p.topic, p.title) },
  kit.h('span', { class: 'meta' }, ...tags(kit, p), kit.h('span', { class: 'n' }, String(p.topic)), kit.h('span', {}, p.board_title), kit.h('span', { class: 'when' }, p.when)),
  kit.h('span', { class: 'h4' }, p.starter ? p.title : C.re(p.title)),
  p.deleted ? kit.h('span', { class: 'p gone' }, C.takenDown) : kit.h('span', { class: 'p' }, kit.h('b', {}, `${p.handle}:`), ` ${p.clipped ? `${p.text}…` : p.text}`));

function outboxRows(ctx: AppCtx, kit: AppKit, f: MeshFeed) {
  const open = f.outbox.filter((e) => e.status !== 'delivered');
  if (!open.length) return [];
  return [kit.sec(C.outbox, open.length), ...open.map((e) => kit.h('div', { class: 'mb-box', 'data-testid': 'mb-outbox', 'data-status': e.status },
    kit.h('span', { class: `st ${e.status}` }, C.status[e.status] ?? e.status),
    kit.h('span', { class: 'tx' }, kit.h('span', {}, e.kind === 'start' ? e.title : C.re(e.title)),
      kit.h('small', {}, [e.board_title, e.status === 'sent' && e.arrives_when ? C.landsAround(e.arrives_when) : e.status === 'held' ? C.nextSync : e.status === 'bounced' ? e.note : ''].filter(Boolean).join(' · '))),
    e.status === 'held' ? kit.h('button', { ...kit.key(`mbdrop${e.id}`), class: 'pill ghost', type: 'button', 'data-testid': 'mb-drop', onclick: () => ctx.push('confirm', { what: 'drop', id: e.id, topic: 0, row: 0, title: e.title, text: e.text, ref: '', sending: false, err: '' }) }, C.drop) : null))];
}

function stoppedScreen(ctx: AppCtx, kit: AppKit, a: WristpadApp) {
  const { h } = kit;
  let st: ReturnType<AppCtx['status']> | null = null;
  try { st = ctx.status(); } catch { /* */ }
  const others = (st?.apps ?? []).filter((x) => x.state === 'running' && x.key !== a.key);
  return [kit.statusBar(), kit.head(C.title, 'mesh'), h('div', { class: 'body', 'data-testid': 'mb-stopped' },
    kit.state(C.stopped, C.stoppedWhy(a.title || C.title), 'mb-stopped-state'),
    kit.sec(C.runningNow, others.length || undefined),
    ...(others.length ? others.map((o) => h('div', { class: 'item' }, kit.icon(glyphOf(o.key)), h('span', { class: 'grow' }, o.title),
      h('button', { ...kit.key(`mbstop-${o.key}`), class: 'pill ghost', type: 'button', 'data-testid': 'mb-stop', 'aria-label': `${C.stop} ${o.title}`, onclick: () => ctx.runStop(o.key, false) }, C.stop)))
      : [h('p', { class: 'fine' }, C.nothingRunning)])),
  h('div', { class: 'mb-foot' }, h('span', { class: 'grow' }), h('button', { ...kit.key('mbrun'), class: 'pill', type: 'button', 'data-testid': 'mb-run', onclick: () => ctx.runStop(a.key, true) }, C.run(a.title || C.title)))];
}

function ownPanel(ctx: AppCtx, kit: AppKit) {
  if (panelMissing) return null;
  return kit.h('button', { ...kit.key('mbpanel'), class: 'txt mb-own', type: 'button', 'data-testid': 'mb-own-panel', onclick: async () => {
    const ok = await ctx.openPanel('mesh');
    if (!ok) { panelMissing = true; ctx.toast(C.title, C.noPanel); ctx.redraw(); }
  } }, C.ownPanel);
}

function renderFeed(ctx: AppCtx, kit: AppKit, v: FeedV, f: MeshFeed): HTMLElement[] {
  const { h } = kit;
  const tabs = [{ key: 'latest', label: C.latest }, ...f.boards.map((b) => ({ key: b.key, label: short(b) }))];
  if (v.tab !== 'latest' && !f.boards.some((b) => b.key === v.tab)) v.tab = 'latest';
  const strip = h('div', { class: 'mb-seg', role: 'tablist', 'aria-label': C.boardsLabel },
    ...tabs.map((t) => h('button', { ...kit.key(`mbtab-${t.key}`), type: 'button', role: 'tab', class: t.key === v.tab ? 'on' : '', 'aria-selected': String(t.key === v.tab), 'data-testid': 'mb-tab', 'data-tab': t.key, onclick: () => openTab(ctx, v, t.key) }, t.label)));
  const body: Array<HTMLElement | null> = [];
  if (!f.live) body.push(h('p', { class: 'mb-note', 'data-testid': 'mb-offline' }, C.offLine(f.cached_when)));
  if (v.tab === 'latest') {
    body.push(...outboxRows(ctx, kit, f));
    body.push(kit.sec(C.latest, f.unread ? C.newN(f.unread) : f.posts.length || undefined));
    if (!f.posts.length) body.push(h('p', { class: 'fine' }, C.noPosts));
    f.posts.forEach((p, i) => body.push(postBtn(ctx, kit, p, i)));
    if (f.unread > 0 && f.live) body.push(h('div', { class: 'mb-acts' }, h('button', { ...kit.key('mbseen'), class: 'txt', type: 'button', 'data-testid': 'mb-mark-read', onclick: () => void ctx.sendRaw('Mesh.Seen', { all: true }) }, C.markRead)));
  } else {
    const b = f.boards.find((x) => x.key === v.tab)!;
    const d = v.data;
    if (b.description) body.push(h('p', { class: 'mb-note' }, b.description));
    if (!d) body.push(kit.state(C.loading, '', 'mb-loading', true));
    else if (d.error) body.push(kit.state(C.noSignal, d.error, 'mb-board-error'));
    else {
      body.push(kit.sec(d.title || b.title, d.total));
      if (!d.topics.length) body.push(h('p', { class: 'fine' }, C.noTopics));
      d.topics.forEach((t, i) => body.push(h('button', { ...kit.key(`mbt${i}`), class: `mb-post${t.new ? ' unread' : ''}`, type: 'button', 'data-testid': 'mb-topic-row', 'data-topic': String(t.topic), onclick: () => openTopic(ctx, t.topic, t.title) },
        h('span', { class: 'meta' }, ...tags(kit, t), h('span', { class: 'n' }, String(t.topic)), h('span', {}, C.replies(t.replies)), h('span', { class: 'when' }, t.replies ? t.last_when : t.when)),
        h('span', { class: 'h4' }, t.title), h('span', { class: 'p' }, C.by(t.handle)))));
      body.push(pager(kit, 'mbbp', d.page, d.pages, (p) => { v.page = p; v.data = null; list(ctx, v.tab, p); ctx.redraw(); }));
    }
  }
  if (!f.live) body.push(h('p', { class: 'mb-note' }, C.liveOnly));
  body.push(ownPanel(ctx, kit));
  return [kit.statusBar(), headWith(ctx, kit, f, v.tab === 'latest' ? '' : v.tab), linkLine(kit, f), strip,
    h('div', { class: `body${f.live ? '' : ' mb-old'}`, 'data-testid': 'mb-feed' }, ...body),
    h('div', { class: 'mb-foot' }, h('span', { class: 'faint' }, f.live ? (f.handle ? C.postingAs(f.handle) : '') : C.waitOnPad),
      f.boards.length ? h('button', { ...kit.key('mbnewf'), class: 'pill', type: 'button', 'data-testid': 'mb-new-foot', onclick: () => newTopic(ctx, v.tab === 'latest' ? '' : v.tab) }, C.newTopic) : null)];
}

function pager(kit: AppKit, k: string, page: number, pages: number, go: (p: number) => void) {
  if (pages <= 1) return null;
  return kit.h('div', { class: 'mb-pager', 'data-testid': 'mb-pager' },
    kit.h('button', { ...kit.key(`${k}-prev`), class: 'pill ghost', type: 'button', disabled: page <= 1 ? true : undefined, 'data-testid': 'mb-prev', onclick: () => go(page - 1) }, C.prev),
    kit.h('span', { class: 'grow' }, C.pageOf(page, pages)),
    kit.h('button', { ...kit.key(`${k}-next`), class: 'pill ghost', type: 'button', disabled: page >= pages ? true : undefined, 'data-testid': 'mb-next', onclick: () => go(page + 1) }, C.next));
}

function renderTopic(ctx: AppCtx, kit: AppKit, v: TopicV, f: MeshFeed): HTMLElement[] {
  const { h } = kit;
  const d = v.data;
  const head = headWith(ctx, kit, f, d?.board ?? '');
  if (!d) return [kit.statusBar(), head, h('div', { class: 'body' }, kit.state(C.loading, '', 'mb-loading', true))];
  if (d.error) return [kit.statusBar(), head, h('div', { class: 'body' }, kit.state(C.noSignal, d.error, 'mb-topic-error'))];
  const live = d.live && f.live;
  const goPage = (p: number) => { v.page = p; v.data = null; read(ctx, v.topic, p); ctx.redraw(); };
  const rows: Array<HTMLElement | null> = [];
  if (d.first > 1) rows.push(h('p', { class: 'mb-note' }, C.notSynced));
  for (const p of d.posts) {
    rows.push(h('div', { class: `mb-row${p.new ? ' unread' : ''}`, 'data-testid': 'mb-topic-post', 'data-row': String(p.row) },
      h('div', { class: 'h' }, h('span', { class: 'num' }, `#${p.row}`), h('span', { class: 'who' }, p.handle), ...tags(kit, { ...p, yours: false }), h('span', { class: 'when' }, p.edited ? `${p.when} · ${C.edited}` : p.when)),
      p.deleted ? h('p', { class: 'gone' }, C.takenDown) : h('p', {}, p.text),
      p.mine && !p.deleted && live ? h('div', { class: 'own' },
        h('button', { ...kit.key(`mbedit${p.row}`), class: 'txt', type: 'button', 'data-testid': 'mb-edit', onclick: () => ctx.push('edit', { topic: v.topic, row: p.row, title: d.title, body: p.text, was: p.text, ref: '', sending: false, err: '' }) }, C.edit),
        h('button', { ...kit.key(`mbdel${p.row}`), class: 'txt', type: 'button', 'data-testid': 'mb-take-down', onclick: () => ctx.push('confirm', { what: 'delete', topic: v.topic, row: p.row, id: 0, title: d.title, text: p.text, ref: '', sending: false, err: '' }) }, C.takeDown)) : null));
  }
  if (d.page === d.pages) for (const e of d.pending) {
    rows.push(h('div', { class: 'mb-row pend', 'data-testid': 'mb-pending', 'data-status': e.status },
      h('div', { class: 'h' }, h('span', { class: 'mb-tag' }, C.status[e.status] ?? e.status), h('span', { class: 'who' }, e.handle), h('span', { class: 'when' }, e.when)),
      h('p', {}, e.text)));
  }
  rows.push(pager(kit, 'mbtp', d.page, d.pages, goPage));
  const sendIt = () => sendReply(ctx, v);
  const ta = field(kit, 'textarea', `mbreply${v.topic}`, v.draft, { name: 'reply', rows: '2', placeholder: C.replyTo(v.topic), 'aria-label': C.replyTo(v.topic), 'data-testid': 'mb-reply-text', disabled: v.sending ? true : undefined }, (x) => { v.draft = x; }, sendIt);
  return [kit.statusBar(), head,
    h('div', { class: 'mb-th', 'data-testid': 'mb-topic-head' }, h('span', { class: 'k' }, h('span', {}, d.board_title), h('span', {}, C.topicN(d.topic)), d.pages > 1 ? h('span', { class: 'r' }, C.pageOf(d.page, d.pages)) : null),
      h('span', { class: 'h3', role: 'heading', 'aria-level': '3', 'data-testid': 'mb-topic-title' }, d.title)),
    h('div', { class: 'body', 'data-testid': 'mb-topic' }, ...rows),
    h('div', { class: 'mb-reply', 'data-testid': 'mb-reply' },
      v.err ? h('p', { class: 'mb-err', role: 'alert', 'data-testid': 'mb-reply-error' }, v.err) : null,
      live ? null : h('p', { class: 'mb-note' }, C.offNetNote),
      h('div', { class: 'mb-rl' }, ta, h('button', { ...kit.key('mbsend'), class: 'pill', type: 'button', 'data-testid': 'mb-reply-send', disabled: v.sending ? true : undefined, onclick: sendIt }, v.sending ? C.sending : live ? C.send : C.hold)))];
}
function sendReply(ctx: AppCtx, v: TopicV) {
  if (v.sending) return;
  const body = v.draft.trim();
  v.err = !body ? C.needBody : lengthOf(body) > BODY_MAX ? C.tooLong(BODY_MAX) : '';
  if (!v.err) { v.ref = nextRef(); v.sending = true; void ctx.sendRaw('Mesh.Reply', { topic: v.topic, body, ref: v.ref }); }
  ctx.redraw();
}

function renderNew(ctx: AppCtx, kit: AppKit, v: NewV, f: MeshFeed): HTMLElement[] {
  const { h } = kit;
  if (!f.boards.some((b) => b.key === v.board)) v.board = f.boards[0]?.key ?? '';
  const n = lengthOf(v.title);
  const count = h('span', { 'data-testid': 'mb-title-len' }, C.len(n, TITLE_MAX));
  const submit = () => sendNew(ctx, v);
  const title = field(kit, 'input', 'mbtitle', v.title, { name: 'title', type: 'text', maxlength: String(TITLE_MAX), placeholder: C.titleHint, 'aria-label': C.topicTitle, autocomplete: 'off', 'data-testid': 'mb-new-title', disabled: v.sending ? true : undefined },
    (x) => { v.title = x; count.textContent = C.len(lengthOf(x), TITLE_MAX); });
  const body = field(kit, 'textarea', 'mbbody', v.body, { name: 'body', rows: '6', placeholder: C.bodyHint, 'aria-label': C.body, 'data-testid': 'mb-new-body', disabled: v.sending ? true : undefined }, (x) => { v.body = x; }, submit);
  return [kit.statusBar(), kit.head(C.title, 'mesh'), linkLine(kit, f, C.newTopic),
    h('div', { class: 'body', 'data-testid': 'mb-new-form' },
      h('div', { class: 'mb-lab' }, h('span', {}, C.board)),
      h('div', { class: 'mb-pick', role: 'radiogroup', 'aria-label': C.board }, ...f.boards.map((b) => h('button', { ...kit.key(`mbpick-${b.key}`), type: 'button', role: 'radio', 'aria-checked': String(b.key === v.board), class: b.key === v.board ? 'on' : '', 'data-testid': 'mb-pick', 'data-board': b.key, onclick: () => { v.board = b.key; ctx.redraw(); } },
        h('i', {}), h('span', {}, h('b', {}, b.title), b.description ? h('small', {}, b.description) : null)))),
      h('div', { class: 'mb-lab' }, h('span', {}, C.topicTitle), count), title,
      h('div', { class: 'mb-lab' }, h('span', {}, C.body)), body,
      v.err ? h('p', { class: 'mb-err', role: 'alert', 'data-testid': 'mb-new-error' }, v.err) : null,
      f.live ? null : h('p', { class: 'mb-note' }, C.offNetNote)),
    h('div', { class: 'mb-foot' }, h('span', { class: 'grow' }),
      h('button', { ...kit.key('mbcancel'), class: 'pill ghost', type: 'button', 'data-testid': 'mb-cancel', onclick: () => ctx.back() }, C.cancel),
      h('button', { ...kit.key('mbpost'), class: 'pill', type: 'button', 'data-testid': 'mb-post-send', disabled: v.sending ? true : undefined, onclick: submit }, v.sending ? C.sending : f.live ? C.post : C.hold))];
}
function sendNew(ctx: AppCtx, v: NewV) {
  if (v.sending) return;
  const title = v.title.trim(), body = v.body.trim();
  v.err = !title ? C.needTitle : lengthOf(title) > TITLE_MAX ? C.tooLong(TITLE_MAX) : !body ? C.needBody : lengthOf(body) > BODY_MAX ? C.tooLong(BODY_MAX) : '';
  if (!v.err) { v.ref = nextRef(); v.sending = true; void ctx.sendRaw('Mesh.Post', { board: v.board, title, body, ref: v.ref }); }
  ctx.redraw();
}

function renderEdit(ctx: AppCtx, kit: AppKit, v: EditV, f: MeshFeed): HTMLElement[] {
  const { h } = kit;
  const submit = () => sendEdit(ctx, v);
  const body = field(kit, 'textarea', 'mbeditbody', v.body, { name: 'body', rows: '8', 'aria-label': C.body, 'data-testid': 'mb-edit-body', disabled: v.sending ? true : undefined }, (x) => { v.body = x; }, submit);
  return [kit.statusBar(), kit.head(C.title, 'mesh'), linkLine(kit, f, C.editHead(v.row)),
    h('div', { class: 'body', 'data-testid': 'mb-edit-form' },
      h('div', { class: 'mb-lab' }, h('span', {}, v.title)), body,
      v.err ? h('p', { class: 'mb-err', role: 'alert', 'data-testid': 'mb-edit-error' }, v.err) : null,
      f.live ? null : h('p', { class: 'mb-note' }, C.liveOnly)),
    h('div', { class: 'mb-foot' }, h('span', { class: 'grow' }),
      h('button', { ...kit.key('mbcancel'), class: 'pill ghost', type: 'button', 'data-testid': 'mb-cancel', onclick: () => ctx.back() }, C.cancel),
      h('button', { ...kit.key('mbsave'), class: 'pill', type: 'button', 'data-testid': 'mb-save', disabled: v.sending || !f.live ? true : undefined, onclick: submit }, v.sending ? C.sending : C.save))];
}
function sendEdit(ctx: AppCtx, v: EditV) {
  if (v.sending) return;
  const body = v.body.trim();
  if (body && body === v.was.trim()) { ctx.back(); return; }
  v.err = !body ? C.needBody : lengthOf(body) > BODY_MAX ? C.tooLong(BODY_MAX) : '';
  if (!v.err) { v.ref = nextRef(); v.sending = true; void ctx.sendRaw('Mesh.Edit', { topic: v.topic, row: v.row, body, ref: v.ref }); }
  ctx.redraw();
}

function renderConfirm(ctx: AppCtx, kit: AppKit, v: ConfirmV): HTMLElement[] {
  const { h } = kit;
  const go = () => {
    if (v.sending) return;
    v.ref = nextRef(); v.sending = true; v.err = '';
    if (v.what === 'delete') void ctx.sendRaw('Mesh.Delete', { topic: v.topic, row: v.row, ref: v.ref });
    else void ctx.sendRaw('Mesh.Drop', { id: v.id, ref: v.ref });
    ctx.redraw();
  };
  const word = v.what === 'delete' ? C.takeDown : C.drop;
  return [kit.statusBar(), kit.head(C.title, 'mesh'),
    h('div', { class: 'body', 'data-testid': 'mb-confirm', 'data-what': v.what },
      kit.sec(v.what === 'delete' ? C.takeDownQ(v.row) : C.dropQ),
      h('div', { class: 'mb-quote' }, h('b', {}, v.title), h('p', {}, v.text)),
      h('p', { class: 'mb-note' }, v.what === 'delete' ? C.takeDownWhy : C.dropWhy),
      v.err ? h('p', { class: 'mb-err', role: 'alert', 'data-testid': 'mb-confirm-error' }, v.err) : null),
    h('div', { class: 'mb-foot' }, h('span', { class: 'grow' }),
      h('button', { ...kit.key('mbcancel'), class: 'pill ghost', type: 'button', 'data-testid': 'mb-cancel', onclick: () => ctx.back() }, C.cancel),
      h('button', { ...kit.key('mbconfirm'), class: 'pill', type: 'button', 'data-testid': 'mb-confirm-go', disabled: v.sending ? true : undefined, onclick: go }, v.sending ? C.sending : word))];
}

const CSS = `
.wp .mb-link{display:flex;align-items:center;gap:8px;min-height:30px;padding:0 12px;flex:none;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim);border-bottom:1px dashed var(--wp-faint)}
.wp .mb-link b{font-weight:400;color:var(--wp-lcd-hi);letter-spacing:.08em;text-transform:none}
.wp .mb-link .r{margin-left:auto;letter-spacing:.04em;text-transform:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.wp .mb-hb{width:44px;height:44px;display:grid;place-items:center;flex:none}
.wp .mb-plus{font-size:22px;line-height:1;color:var(--wp-lcd-hi)}
.wp .mb-seg{display:flex;gap:4px;padding:8px 12px 6px;flex:none;overflow-x:auto;scrollbar-width:none}
.wp .mb-seg button{flex:1 0 auto;min-height:44px;padding:0 6px;font-size:12px;text-align:center;text-transform:uppercase;letter-spacing:.04em;border:1px solid var(--wp-faint);white-space:nowrap}
.wp .mb-seg button.on{background:var(--wp-lcd);color:var(--wp-lcd-bg);border-color:var(--wp-lcd);text-shadow:none}
.wp .mb-box{display:flex;align-items:center;gap:10px;margin:6px 0 2px;padding:6px 10px;min-height:44px;border:1px dashed var(--wp-lcd-hi);font-size:13px}
.wp .mb-box .st{flex:none;font-size:12px;letter-spacing:.12em;text-transform:uppercase;padding:1px 5px;border:1px solid currentColor}
.wp .mb-box .st.held,.wp .mb-box .st.bounced{color:var(--wp-dim)}
.wp .mb-box .tx{flex:1;min-width:0;display:flex;flex-direction:column}
.wp .mb-box .tx span,.wp .mb-box .tx small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .mb-box .tx small{font-size:12px;color:var(--wp-dim)}
.wp .mb-post{display:block;width:100%;min-height:44px;padding:8px 0 9px;border-bottom:1px dashed var(--wp-faint);text-align:left}
.wp .mb-post.unread{box-shadow:inset 3px 0 0 var(--wp-lcd-hi);padding-left:8px}
.wp .mb-post .meta{display:flex;gap:7px;align-items:center;font-size:12px;color:var(--wp-dim);min-width:0}
.wp .mb-post .meta .n{color:var(--wp-lcd-hi);font-variant-numeric:tabular-nums}
.wp .mb-post .meta .when{margin-left:auto;font-variant-numeric:tabular-nums;white-space:nowrap}
.wp .mb-post .h4{display:block;margin:3px 0 1px;font-size:15px;color:var(--wp-lcd-hi);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .mb-old .mb-post .h4{color:var(--wp-lcd)}
.wp .mb-post .p{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13px;color:var(--wp-dim);overflow-wrap:anywhere}
.wp .mb-post .p b{font-weight:400;color:var(--wp-lcd)}
.wp .mb-post .p.gone,.wp .mb-row p.gone{font-style:italic;color:var(--wp-faint)}
.wp .mb-tag{flex:none;font-size:12px;letter-spacing:.12em;text-transform:uppercase;padding:0 5px;background:var(--wp-lcd-hi);color:var(--wp-lcd-bg);text-shadow:none}
.wp .mb-tag.y{background:none;color:var(--wp-lcd-hi);border:1px solid var(--wp-lcd-hi)}
.wp .mb-tag.m{background:none;color:var(--wp-dim);border:1px dashed var(--wp-dim)}
.wp .mb-th{flex:none;padding:8px 12px 6px;border-bottom:1px solid var(--wp-dim)}
.wp .mb-th .k{display:flex;gap:8px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-dim)}
.wp .mb-th .k .r{margin-left:auto;letter-spacing:.04em;text-transform:none}
.wp .mb-th .h3{display:block;margin:2px 0 0;font-size:18px;color:var(--wp-lcd-hi);letter-spacing:.02em;overflow-wrap:anywhere}
.wp .mb-row{padding:8px 0;border-bottom:1px dashed var(--wp-faint)}
.wp .mb-row .h{display:flex;gap:8px;align-items:center;min-height:22px;font-size:12px;color:var(--wp-dim)}
.wp .mb-row .h .num{min-width:22px;color:var(--wp-lcd-hi);font-variant-numeric:tabular-nums}
.wp .mb-row .h .who{color:var(--wp-lcd);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.wp .mb-row .h .when{margin-left:auto;font-variant-numeric:tabular-nums;white-space:nowrap}
.wp .mb-row p{margin:3px 0 0 30px;font-size:13px;line-height:1.38;white-space:pre-wrap;overflow-wrap:anywhere}
.wp .mb-row.unread .h .num::before{content:"";display:inline-block;width:5px;height:5px;margin-right:4px;vertical-align:2px;background:var(--wp-lcd-hi)}
.wp .mb-row .own{display:flex;gap:2px;margin:2px 0 -6px 24px}
.wp .mb-row.pend{border-bottom:0;border-left:2px solid var(--wp-lcd-hi);padding-left:8px;margin-top:6px}
.wp .mb-row.pend p{margin-left:0}
.wp .mb-reply{flex:none;display:flex;flex-direction:column;gap:6px;padding:8px 12px;border-top:1px solid var(--wp-dim)}
.wp .mb-rl{display:flex;gap:8px;align-items:stretch}
.wp .mb-field{flex:1;min-width:0;width:100%;min-height:44px;padding:6px 8px;font:inherit;font-size:13px;color:var(--wp-lcd);border:1px solid var(--wp-faint);border-radius:0;background:color-mix(in srgb,var(--wp-lcd-bg2) 70%,transparent);resize:none}
.wp .mb-field::placeholder{color:var(--wp-faint);opacity:1}
.wp .mb-field:focus{outline:none;border-color:var(--wp-lcd-hi)}
.wp .mb-field.tall{min-height:120px;resize:vertical}
.wp .mb-reply .mb-field.tall{min-height:44px;height:56px}
.wp .mb-field:disabled{opacity:.6}
.wp .mb-lab{display:flex;justify-content:space-between;margin:12px 0 4px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-dim)}
.wp .mb-lab span:last-child{letter-spacing:.04em;font-variant-numeric:tabular-nums}
.wp .mb-pick{display:flex;flex-direction:column;gap:6px}
.wp .mb-pick button{display:grid;grid-template-columns:18px 1fr;gap:8px;align-items:start;min-height:44px;padding:6px 8px;border:1px solid var(--wp-faint);text-align:left}
.wp .mb-pick button i{display:block;width:12px;height:12px;margin-top:3px;border:1px solid var(--wp-lcd)}
.wp .mb-pick button.on{border-color:var(--wp-lcd-hi)}
.wp .mb-pick button.on i{background:var(--wp-lcd-hi);box-shadow:0 0 5px var(--wp-lcd-hi)}
.wp .mb-pick b{font-weight:400;font-size:14px;color:var(--wp-lcd-hi)}
.wp .mb-pick small{display:block;font-size:12px;color:var(--wp-dim)}
.wp .mb-foot{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;font-size:12px;border-top:1px solid var(--wp-dim)}
.wp .mb-foot .grow{flex:1}
.wp .mb-foot .faint{color:var(--wp-faint);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.wp .mb-acts{display:flex;justify-content:flex-end}
.wp .mb-pager{display:flex;align-items:center;gap:8px;padding:8px 0;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .mb-pager .grow{flex:1;text-align:center}
.wp .mb-pager button:disabled{opacity:.4}
.wp .mb-note{margin:10px 0 0;font-size:12px;color:var(--wp-dim)}
.wp .mb-err{margin:6px 0 0;font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .mb-quote{margin:8px 0;padding:8px 10px;border-left:2px solid var(--wp-lcd-hi);font-size:13px}
.wp .mb-quote b{font-weight:400;color:var(--wp-lcd-hi)}
.wp .mb-quote p{margin:4px 0 0;white-space:pre-wrap;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
.wp .mb-own{display:block;margin:14px auto 0}
`;

/** A live feed: reload the open topic or board when the feed shows something newer than what is drawn. */
function onFeed(ctx: AppCtx, wasLive: boolean) {
  const f = feedFor(ctx);
  const v = ctx.top() as BoardView | null;
  // A refusal drawn while off-net (a topic not in the last sync): ask again once the carrier is back.
  const back = !!f && !f.error && f.live && !wasLive;
  if (back && v?.screen === 'topic' && v.data?.error) { v.data = null; read(ctx, v.topic, v.page); }
  else if (back && v?.screen === 'feed' && v.tab !== 'latest' && v.data?.error) { v.data = null; list(ctx, v.tab, v.page); }
  if (f && !f.error && v?.screen === 'topic' && v.data && !v.data.error && v.data.page === v.data.pages) {
    const d = v.data;
    const shown = Math.max(0, ...d.posts.map((p) => p.row));
    const newest = Math.max(0, ...f.posts.filter((p) => p.topic === v.topic).map((p) => p.row));
    const changed = f.posts.some((p) => p.topic === v.topic && d.posts.some((q) => q.row === p.row && ((!p.clipped && q.text !== p.text) || q.deleted !== p.deleted)));
    if (newest > shown || changed || d.live !== f.live) read(ctx, v.topic, v.page);
  } else if (f && !f.error && v?.screen === 'feed' && v.tab !== 'latest' && v.data && !v.data.error) {
    const b = f.boards.find((x) => x.key === v.tab);
    const last = Math.max(0, ...v.data.topics.map((t) => t.last));
    if (b && (b.last > last || b.topics !== v.data.total || v.data.live !== f.live)) list(ctx, v.tab, v.page);
  }
  ctx.redraw();
}

/** A Mesh.Result for a write this pad sent (by ref): show it in place, or toast the game's line and move on. */
function onResult(ctx: AppCtx, r: MeshResult) {
  const views = ctx.views() as BoardView[];
  const v = r.ref ? views.find((x) => 'ref' in x && x.ref === r.ref) : undefined;
  if (!v) {
    // Held posts going up (flush) say so on the pad while the app is open; the Mesh panel's own writes are its business.
    if (!r.ref && r.text && views.length) ctx.toast(C.title, r.text);
    return;
  }
  v.sending = false; v.ref = '';
  if (!r.ok) { v.err = r.text || C.noSignal; ctx.redraw(); return; }
  v.err = '';
  if (r.text) ctx.toast(C.title, r.text);
  if (v.screen === 'topic') { v.draft = ''; read(ctx, v.topic); ctx.redraw(); return; }
  const onTop = isTop(ctx, v);
  if (v.screen === 'new') {
    if (onTop) ctx.back();
    if (r.status === 'posted' && r.topic) openTopic(ctx, r.topic, v.title.trim());
    return;
  }
  if (v.screen === 'edit') { if (onTop) ctx.back(); const t = ctx.top() as BoardView | null; if (t?.screen === 'topic') read(ctx, t.topic, t.page); return; }
  if (v.screen === 'confirm') {
    if (onTop) ctx.back();
    const t = ctx.top() as BoardView | null;
    if (v.what === 'delete' && t?.screen === 'topic' && t.topic === v.topic) { if (r.gone) ctx.back(); else read(ctx, t.topic, t.page); }
  }
}

const KEYS = ['board', 'mesh'];

export const app: AppModule = {
  keys: KEYS,
  title: C.title,
  supports: ['Mesh 1'],
  inbound: ['Mesh.Feed', 'Mesh.Board', 'Mesh.Topic', 'Mesh.Result'],
  css: CSS,
  restorable: true,
  open(ctx) {
    ctx.push('feed', { tab: 'latest', page: 1, data: null });
    ask(ctx);
    return true;
  },
  render(ctx, kit, view) {
    const v = view as BoardView;
    const a = appOf(ctx, KEYS);
    if (a?.state === 'stopped') return stoppedScreen(ctx, kit, a);
    const f = feedFor(ctx);
    const sid = ctx.sid ?? '';
    if (!f || f.error) {
      // Re-ask now and then (a program just run, a carrier back): never more than every ASK.stale.
      if (sid && Date.now() - (asked.get(sid) ?? 0) > ASK.stale && !retries.has(sid)) ask(ctx);
      const waiting = !f && (retries.has(sid) || (tries.get(sid) ?? 0) < 3);
      return [kit.statusBar(), kit.head(C.title, 'mesh'), kit.h('div', { class: 'body', 'data-testid': 'mb-feed' },
        f ? kit.state(C.noSignal, f.error, 'mb-reason') : kit.state(waiting ? C.loading : C.noSignal, '', 'mb-waiting', waiting),
        ownPanel(ctx, kit))];
    }
    if (v.screen === 'topic') return renderTopic(ctx, kit, v, f);
    if (v.screen === 'new') return renderNew(ctx, kit, v, f);
    if (v.screen === 'edit') return renderEdit(ctx, kit, v, f);
    if (v.screen === 'confirm') return renderConfirm(ctx, kit, v);
    return renderFeed(ctx, kit, v as FeedV, f);
  },
  receive(ctx, pkg, data) {
    const sid = ctx.sid;
    if (!sid) return;
    const p = pkg.toLowerCase();
    if (p === 'mesh.feed') {
      const f = feedOf(data);
      if (!f) return;
      const wasLive = feeds.get(sid)?.live ?? false;
      feeds.set(sid, f);
      const t = retries.get(sid);
      if (t) { clearTimeout(t); retries.delete(sid); }
      if (ctx.views().length) onFeed(ctx, wasLive);
    } else if (p === 'mesh.board') {
      const b = boardPageOf(data);
      if (!b) return;
      const v = [...(ctx.views() as BoardView[])].reverse().find((x): x is FeedV => x.screen === 'feed' && x.tab === b.board);
      if (v) { v.data = b; v.page = b.page; if (isTop(ctx, v)) ctx.redraw(); }
    } else if (p === 'mesh.topic') {
      const t = topicOf(data);
      if (!t) return;
      const v = [...(ctx.views() as BoardView[])].reverse().find((x): x is TopicV => x.screen === 'topic' && x.topic === t.topic);
      if (v) { v.data = t; v.page = t.page; v.title = t.title || v.title; if (isTop(ctx, v)) ctx.redraw(); }
    } else if (p === 'mesh.result') {
      const r = meshResultOf(data);
      if (r) onResult(ctx, r);
    }
  },
};

/** For tests: forget every session's feed and timers. */
export function resetBoard() {
  feeds.clear(); asked.clear(); tries.clear(); panelMissing = false; caret = null;
  for (const t of retries.values()) clearTimeout(t);
  retries.clear();
}
