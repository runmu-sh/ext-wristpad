/**
 * The Niyanya app on the pad (program key `nya`): what the pad's Niyanya program offers (=nya, =nya name, =nya board,
 * =nya take / drop, =nya upload, =nya feed, =nya watch / stop, =nya vote, =nya comment, =nya comments) drawn on the
 * wristpad's screen, as the canvas design has it (wristpad-mock App-nya.html).
 *
 *   out  Wristpad.NyaGet {what: channel|board|feed|new|viddy|clips, page?, id?}
 *        Wristpad.NyaName {handle} · Wristpad.NyaTake {n, ask} · Wristpad.NyaDrop {n, ask} · Wristpad.NyaUpload {path, title?}
 *        Wristpad.NyaWatch {id} · Wristpad.NyaStop {id?} · Wristpad.NyaRate {id, score} · Wristpad.NyaComment {id, text}
 *   in   Wristpad.NyaChannel · Wristpad.NyaBoard · Wristpad.NyaFeed · Wristpad.NyaViddy · Wristpad.NyaClips
 *        Wristpad.Result {action: nyaget|nyaname|nyatake|nyadrop|nyaupload|nyawatch|nyastop|nyarate|nyacomment, ok, text}
 *
 * Every action is typed on the pad by the game as the player would type it (the typing pause, the room emote, the
 * command's own checks). A refusal comes straight back as a Result in the game's words. A change that went through
 * comes back as an ok Result (the command's own line) once the typing is done, then that screen fresh. A viddy plays
 * on the wristpad's screen, so the main window shows it; this panel shows its line, the rating and the comments.
 * Counts are as the game words them ("330 views, unrated, no comments").
 *
 * Screens (AppView.screen): `channel` (yours, or "no channel yet" with a name field), `board`, `feed` (the three
 * tabs), `viddy`, `upload` (the clips the pad can reach), `name` (a new streamer name), `confirm` (take, drop),
 * and the stopped state drawn over any of them.
 *
 * Game text is only ever set as text, never as markup.
 */
import { glyphOf } from '../model';
import type { WristpadApp } from '../types';
import type { AppCtx, AppKit, AppModule, AppView } from './types';

// ─── the wire shapes, normalized ───
export interface NyRecent { id: number; title: string; stats: string; bonus: boolean }
export interface NyLedger { when: string; kind: string; what: string; amount: string; unpaid: string }
export interface NyChannel { named: boolean; none: string; online: boolean; playing: number; handle: string; subs: number; views: number; counting: number; hint: string; recent: NyRecent[]; ledger: NyLedger[]; outbox: string[] }
export interface NyBounty { n: number; sponsor: string; ask: string; pay: string; left: string }
export interface NyBoard { cached: boolean; rows: NyBounty[]; held: NyBounty[]; holds: number }
export interface NyFeedRow { id: number; title: string; handle: string; seen: boolean; stats: string; edited: boolean }
export interface NyFeed { fresh: boolean; page: number; pages: number; rows: NyFeedRow[] }
export interface NyComment { handle: string; text: string }
export interface NyViddy { id: number; title: string; handle: string; stats: string; edited: boolean; length: string; down: boolean; mine: boolean; named: boolean; watched: boolean; rated: number; commentsLeft: number; playing: boolean; comments: NyComment[] }
export interface NyClip { path: string; on: string; size: string; length: string; why: string }
export interface NyClips { named: boolean; online: boolean; clips: NyClip[] }

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const str = (x: unknown) => (typeof x === 'string' ? x : typeof x === 'number' ? String(x) : '');
const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : Number(x) || 0);
const bool = (x: unknown) => x === true || x === 1;
const arr = <T,>(x: unknown, f: (o: Record<string, unknown>) => T): T[] => (Array.isArray(x) ? x.filter(isObj).map(f) : []);
const bountyOf = (o: Record<string, unknown>): NyBounty => ({ n: num(o.n), sponsor: str(o.sponsor), ask: str(o.ask), pay: str(o.pay), left: str(o.left) });

export function channelOf(d: unknown): NyChannel | null {
  if (!isObj(d)) return null;
  return {
    named: bool(d.named) && !!str(d.handle), none: str(d.none), online: d.online === undefined ? true : bool(d.online), playing: num(d.playing),
    handle: str(d.handle), subs: num(d.subs), views: num(d.views), counting: num(d.counting), hint: str(d.hint),
    recent: arr(d.recent, (u) => ({ id: num(u.id), title: str(u.title), stats: str(u.stats), bonus: bool(u.bonus) })),
    ledger: arr(d.ledger, (l) => ({ when: str(l.when), kind: str(l.kind), what: str(l.what), amount: str(l.amount), unpaid: str(l.unpaid) })),
    outbox: Array.isArray(d.outbox) ? d.outbox.map(str).filter(Boolean) : [],
  };
}
export function boardOf(d: unknown): NyBoard | null {
  if (!isObj(d)) return null;
  return { cached: bool(d.cached), rows: arr(d.rows, bountyOf), held: arr(d.held, bountyOf), holds: num(d.holds) };
}
export function feedOf(d: unknown): NyFeed | null {
  if (!isObj(d)) return null;
  return {
    fresh: bool(d.fresh), page: Math.max(1, num(d.page)), pages: Math.max(1, num(d.pages)),
    rows: arr(d.rows, (u) => ({ id: num(u.id), title: str(u.title), handle: str(u.handle), seen: bool(u.seen), stats: str(u.stats), edited: bool(u.edited) })),
  };
}
export function viddyOf(d: unknown): NyViddy | null {
  if (!isObj(d) || !num(d.id)) return null;
  return {
    id: num(d.id), title: str(d.title), handle: str(d.handle), stats: str(d.stats), edited: bool(d.edited), length: str(d.length), down: bool(d.down),
    mine: bool(d.mine), named: bool(d.named), watched: bool(d.watched), rated: num(d.rated), commentsLeft: num(d.comments_left), playing: bool(d.playing),
    comments: arr(d.comments, (c) => ({ handle: str(c.handle), text: str(c.text) })),
  };
}
export function clipsOf(d: unknown): NyClips | null {
  if (!isObj(d)) return null;
  return { named: bool(d.named), online: d.online === undefined ? true : bool(d.online), clips: arr(d.clips, (c) => ({ path: str(c.path), on: str(c.on), size: str(c.size), length: str(c.length), why: str(c.why) })).filter((c) => c.path) };
}
/** "01:36" / "1:02:03" in milliseconds (0 when it can't be read). */
export function msOf(tc: string): number {
  const p = tc.split(':').map((x) => Number(x));
  if (!p.length || p.some((x) => !Number.isFinite(x))) return 0;
  return p.reduce((a, x) => a * 60 + x, 0) * 1000;
}

// ─── copy: the game's own words where it has them (#6437, $niyanya); the rest is new (DRAFT) ───
export const C = {
  title: 'Niyanya',
  loading: 'Loading',
  noAnswer: "Your wristpad doesn't answer.",
  noApp: 'Your wristpad has no Niyanya app installed.',
  tabs: [['channel', 'Channel'], ['board', 'Board'], ['feed', 'Feed']] as Array<[Tab, string]>,
  // =nya (profile)
  yourChannel: 'Your channel',
  by: 'by Mirai Global',
  subs: 'Subscribers',
  views: 'Views',
  counting: (n: number) => `${n.toLocaleString('en-US')} still counting`,
  recent: 'Recent viddies',
  noRecent: 'Nothing posted yet.',
  bonusOpen: 'bonus open',
  earnings: 'Earnings',
  notPaid: 'not paid',
  outbox: 'In the outbox',
  outboxFine: 'These go up at the next sync.',
  streamingAs: (h: string) => `Streaming as ${h}`,
  upload: 'Upload a viddy',
  rename: 'Change name',
  noCarrierChannel: 'No carrier. These are the numbers from your last sync.',
  // no channel yet
  none: 'No channel yet',
  noneWhy: "You don't have a channel yet.",
  pickName: 'Pick a streamer name',
  nameHint: '3 to 16 letters, digits, dots, dashes or underscores. Other streamers see it on everything you post.',
  badName: 'A handle is 3 to 16 letters, digits, dots, dashes or underscores.',
  start: 'Start my channel',
  newName: 'New streamer name',
  renameFine: 'Your old name is freed for anyone to take.',
  save: 'Change it',
  sending: 'Sending',
  // =nya board
  board: 'Sponsor board',
  cached: 'cached, no carrier',
  offers: (n: number) => `${n} ${n === 1 ? 'offer' : 'offers'}`,
  empty: 'Nothing on the board right now.',
  take: 'Take it',
  drop: 'Drop',
  holding: (k: number, of: number) => `${k} of ${of}`,
  holdingLabel: 'Holding',
  held0: 'Nothing held. Take one, scroll it happening, then upload the clip. The sponsor pays if they can see it on screen.',
  boardFine: 'Bounties go stale, so scroll fast. Only a clip you start recording after you take a bounty can pay it.',
  needName: 'Pick a streamer name first.',
  toChannel: 'Start a channel',
  // confirm steps (DRAFT)
  cancel: 'Cancel',
  takeQ: 'Hold this bounty?',
  takeWhy: (k: number) => `You can hold ${k} at once. Only clips you start recording from now on can pay it.`,
  dropQ: 'Drop this bounty?',
  dropWhy: "It's gone, not put back on the board.",
  // =nya feed
  everything: 'Everything',
  newToYou: 'New to you',
  seen: 'seen',
  edited: '[edited]',
  page: (p: number, of: number) => `Page ${p} of ${of}`,
  prev: 'Previous',
  next: 'Next page',
  caughtUp: "You're all caught up.",
  nothing: 'Nothing posted yet.',
  // =nya watch / vote / comments
  scroll: 'Scroll it',
  stop: 'Stop',
  playing: "Playing on your wristpad's screen.",
  playsWhere: "It plays on your wristpad's screen.",
  takenDown: 'That viddy has been taken down.',
  rateIt: 'Rate it',
  rate: (n: number) => `Rate ${n} of 5`,
  rated: (n: number) => `You rated it ${n} out of 5. Tap another to change it.`,
  unrated: "You haven't rated it.",
  ownViddy: "You can't rate your own viddy.",
  watchFirst: 'Watch most of it first.',
  comments: 'Comments',
  noComments: 'No comments yet.',
  commentAs: (h: string) => `Comment as ${h}`,
  post: 'Post',
  tooLong: "That's too long for a comment.",
  noMore: "You can't comment on that one again.",
  nameToComment: 'Pick a streamer name to comment.',
  // =nya upload
  uploadTitle: 'Upload',
  clips: 'Your clips',
  noClips: 'No viddies on this wristpad or anything you carry.',
  titleLabel: 'Title',
  titleHint: 'Leave it empty to number it after your name.',
  uploadGo: 'Upload',
  uploadFine: 'Only clips you shot yourself go up. A clip pays a held bounty only if it shows what the sponsor asked for.',
  uploadOffline: 'No carrier. It waits in the outbox and goes up at the next sync.',
  pickClip: 'Pick a clip.',
  // stopped
  stopped: 'Program stopped',
  stoppedWhy: (t: string) => `The ${t} program is stopped.`,
  run: (t: string) => `Run ${t}`,
  runningNow: 'Running now',
  stopProg: 'Stop',
  nothingRunning: 'Nothing else is running.',
};

type Tab = 'channel' | 'board' | 'feed';
type Act = 'nyaname' | 'nyatake' | 'nyadrop' | 'nyaupload' | 'nyawatch' | 'nyastop' | 'nyarate' | 'nyacomment';
const SEND: Record<Act, string> = { nyaname: 'NyaName', nyatake: 'NyaTake', nyadrop: 'NyaDrop', nyaupload: 'NyaUpload', nyawatch: 'NyaWatch', nyastop: 'NyaStop', nyarate: 'NyaRate', nyacomment: 'NyaComment' };

interface Base extends AppView { sending: Act | ''; err: string }
interface ChannelV extends Base { screen: 'channel'; handle: string }
interface BoardV extends Base { screen: 'board' }
interface FeedV extends Base { screen: 'feed'; fresh: boolean; page: number }
interface ViddyV extends Base { screen: 'viddy'; id: number; text: string }
interface UploadV extends Base { screen: 'upload'; path: string; title: string }
interface NameV extends Base { screen: 'name'; handle: string }
interface ConfirmV extends Base { screen: 'confirm'; what: 'take' | 'drop'; b: NyBounty }
type NyView = ChannelV | BoardV | FeedV | ViddyV | UploadV | NameV | ConfirmV;

// ─── per-session data (the game's last answer), shared by every mounted panel of a session ───
const chans = new Map<string, NyChannel>();
const boards = new Map<string, NyBoard>();
const feeds = new Map<string, NyFeed>();
const viddies = new Map<string, Map<number, NyViddy>>();
const clipss = new Map<string, NyClips>();
/** The game's refusal of the last NyGet, with what it was for. */
const errors = new Map<string, { what: string; text: string }>();
const lastAsk = new Map<string, string>();
const timers = new Set<ReturnType<typeof setTimeout>>();
const timer = (f: () => void, ms: number) => { const t = setTimeout(() => { timers.delete(t); f(); }, ms); (t as unknown as { unref?: () => void }).unref?.(); timers.add(t); return t; };
/** An action is answered once the typing has finished (the game waits up to 30 s); after this the panel stops waiting. */
export const ACTION_WAIT = 45000;
const HANDLE = /^[a-zA-Z0-9_.-]{3,16}$/;
const COMMENT_MAX = 200;

/** Ask the game for a screen's data. It answers at most every 2 s and holds the latest ask inside that, so a fast ask is never lost. */
function ask(ctx: AppCtx, what: string, n = 0) {
  const sid = ctx.sid;
  if (!sid) return;
  lastAsk.set(sid, what);
  const e = errors.get(sid);
  if (e && e.what === what) errors.delete(sid);
  const data: Record<string, unknown> = { what };
  if (what === 'viddy') data.id = n;
  else if ((what === 'feed' || what === 'new') && n > 1) data.page = n;
  void ctx.send('NyaGet', data);
}
const whatOf = (v: NyView): [string, number] => {
  switch (v.screen) {
    case 'board': case 'confirm': return ['board', 0];
    case 'feed': return [v.fresh ? 'new' : 'feed', v.page];
    case 'viddy': return ['viddy', v.id];
    case 'upload': return ['clips', 0];
    default: return ['channel', 0];
  }
};
const askFor = (ctx: AppCtx, v: NyView) => { const [w, n] = whatOf(v); ask(ctx, w, n); };

const waits = new WeakMap<NyView, ReturnType<typeof setTimeout>>();
function act(ctx: AppCtx, v: NyView, action: Act, data: Record<string, unknown>) {
  if (v.sending) return;
  v.sending = action; v.err = '';
  void ctx.send(SEND[action], data);
  const t0 = waits.get(v);
  if (t0) clearTimeout(t0);
  waits.set(v, timer(() => { if (v.sending === action) { v.sending = ''; v.err = C.noAnswer; if (ctx.top() === v) ctx.redraw(); } }, ACTION_WAIT));
  ctx.redraw();
}

const appOf = (ctx: AppCtx): WristpadApp | null => { try { return ctx.status().apps.find((a) => a.key === 'nya') ?? null; } catch { return null; } };
const sidOf = (ctx: AppCtx) => ctx.sid ?? '';
const fresh = (): Base => ({ sending: '', err: '' }) as Base;

// ─── drawing ───
const head = (kit: AppKit, title = C.title) => kit.head(title, glyphOf('nya'));
function tabs(ctx: AppCtx, kit: AppKit, on: Tab) {
  return kit.h('div', { class: 'nya-seg', role: 'tablist', 'data-testid': 'nya-tabs' }, ...C.tabs.map(([id, label]) => kit.h('button', {
    ...kit.key(`nya-tab-${id}`), type: 'button', role: 'tab', class: on === id ? 'on' : undefined, 'aria-selected': on === id ? 'true' : 'false', 'data-testid': `nya-tab-${id}`,
    onclick: () => { if (on === id) return; go(ctx, id); },
  }, label)));
}
function go(ctx: AppCtx, tab: Tab) {
  const v = tab === 'feed' ? { ...fresh(), fresh: false, page: 1 } : tab === 'channel' ? { ...fresh(), handle: '' } : fresh();
  ctx.replace(tab, v);
  askFor(ctx, ctx.top() as NyView);
}
const errLine = (kit: AppKit, text: string) => (text ? kit.h('p', { class: 'nya-err', role: 'alert', 'data-testid': 'nya-error' }, text) : null);
const body = (kit: AppKit, testid: string, ...kids: Array<HTMLElement | null>) => kit.h('div', { class: 'body nya-body', 'data-testid': testid }, ...kids.filter((x): x is HTMLElement => !!x));
function waiting(ctx: AppCtx, kit: AppKit, what: string, top: HTMLElement[]): HTMLElement[] {
  const e = errors.get(sidOf(ctx));
  return [...top, body(kit, 'nya-wait', e && e.what === what ? kit.state(e.text, '', 'nya-reason') : kit.state(C.loading, '', 'nya-waiting', true))];
}
const fmt = (n: number) => n.toLocaleString('en-US');

function vrow(ctx: AppCtx, kit: AppKit, u: { id: number; title: string; stats: string }, by: HTMLElement | null, plate: string, testid: string) {
  const { h } = kit;
  return h('button', { ...kit.key(`nya-v${u.id}-${testid}`), type: 'button', class: 'nya-vrow', 'data-testid': testid, 'data-id': String(u.id), onclick: () => openViddy(ctx, u.id) },
    h('span', { class: 'nya-vn' }, `#${u.id}`),
    h('span', { class: 'nya-vt' }, h('b', {}, u.title), by, h('small', {}, u.stats)),
    plate ? h('span', { class: 'plate' }, plate) : h('span', {}));
}
function openViddy(ctx: AppCtx, id: number) {
  ctx.push('viddy', { ...fresh(), id, text: '' });
  ask(ctx, 'viddy', id);
}

function nameForm(ctx: AppCtx, kit: AppKit, v: ChannelV | NameV, button: string) {
  const { h } = kit;
  const send = () => {
    if (v.sending) return;
    const hd = v.handle.trim();
    if (!HANDLE.test(hd)) { v.err = C.badName; ctx.redraw(); return; }
    act(ctx, v, 'nyaname', { handle: hd });
  };
  const input = h('input', { ...kit.key('nya-handle'), id: 'nya-handle', class: 'nya-input', type: 'text', autocomplete: 'off', spellcheck: 'false', maxlength: '16', 'data-testid': 'nya-handle', 'aria-describedby': 'nya-handle-hint' }) as HTMLInputElement;
  input.value = v.handle;
  input.addEventListener('input', () => { v.handle = input.value; });
  input.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') { e.preventDefault(); send(); } });
  return [
    h('label', { class: 'sec', for: 'nya-handle' }, v.screen === 'name' ? C.newName : C.pickName),
    h('div', { class: 'nya-fld' }, input),
    h('p', { class: 'nya-hint', id: 'nya-handle-hint' }, C.nameHint),
    errLine(kit, v.err),
    h('button', { ...kit.key('nya-name-go'), class: 'pill nya-go', type: 'button', 'data-testid': 'nya-name-go', disabled: v.sending ? true : undefined, onclick: send }, v.sending ? `${C.sending}…` : button),
  ].filter((x) => !!x) as HTMLElement[];
}

function renderChannel(ctx: AppCtx, kit: AppKit, v: ChannelV): HTMLElement[] {
  const { h } = kit;
  const top = [kit.statusBar(), head(kit), tabs(ctx, kit, 'channel')];
  const c = chans.get(sidOf(ctx));
  if (!c) return waiting(ctx, kit, 'channel', top);
  if (!c.named) {
    return [...top, body(kit, 'nya-none',
      h('div', { class: 'nya-none' }, kit.icon('nya'), h('span', { class: 'big' }, C.none), h('span', { class: 'why' }, c.none || C.noneWhy)),
      ...nameForm(ctx, kit, v, C.start))];
  }
  return [...top, body(kit, 'nya-channel',
    h('section', { class: 'nya-card' },
      h('span', { class: 'nya-ey' }, h('span', {}, C.yourChannel), h('span', {}, C.by)),
      h('span', { class: 'nya-hn', 'data-testid': 'nya-handle-shown' }, c.handle),
      h('dl', { class: 'nya-st' },
        h('div', {}, h('dt', {}, C.subs), h('dd', { 'data-testid': 'nya-subs' }, fmt(c.subs))),
        h('div', {}, h('dt', {}, C.views), h('dd', { 'data-testid': 'nya-views' }, fmt(c.views), c.counting ? h('small', {}, C.counting(c.counting)) : null))),
      c.hint ? h('p', { class: 'nya-hint2', 'data-testid': 'nya-audience' }, c.hint) : null),
    c.online ? null : h('p', { class: 'fine nya-off', 'data-testid': 'nya-offline' }, C.noCarrierChannel),
    c.outbox.length ? kit.sec(C.outbox, c.outbox.length) : null,
    ...c.outbox.map((t) => h('div', { class: 'item', 'data-testid': 'nya-outbox' }, h('span', { class: 'grow' }, t))),
    c.outbox.length ? h('p', { class: 'fine' }, C.outboxFine) : null,
    kit.sec(C.recent, c.recent.length || undefined),
    ...(c.recent.length ? c.recent.map((u) => vrow(ctx, kit, u, null, u.bonus ? C.bonusOpen : '', 'nya-recent')) : [h('p', { class: 'fine' }, C.noRecent)]),
    c.ledger.length ? kit.sec(C.earnings) : null,
    c.ledger.length ? h('ul', { class: 'ledger nya-ledger', 'data-testid': 'nya-ledger' }, ...c.ledger.map((l) => h('li', {},
      h('span', { class: 'ld' }, l.when),
      h('span', { class: `ln${l.amount ? '' : ' nya-un'}` }, l.what, h('small', {}, l.kind)),
      h('span', { class: 'la' }, l.amount ? h('b', {}, l.amount) : h('span', { class: 'nya-unpaid' }, l.unpaid || C.notPaid))))) : null),
    h('div', { class: 'nya-foot' },
      h('button', { ...kit.key('nya-rename'), class: 'txt', type: 'button', 'data-testid': 'nya-rename', onclick: () => ctx.push('name', { ...fresh(), handle: '' }) }, C.rename),
      h('button', { ...kit.key('nya-upload'), class: 'pill', type: 'button', 'data-testid': 'nya-upload', onclick: () => openUpload(ctx) }, C.upload))];
}
function openUpload(ctx: AppCtx) {
  ctx.push('upload', { ...fresh(), path: '', title: '' });
  ask(ctx, 'clips');
}

function renderName(ctx: AppCtx, kit: AppKit, v: NameV): HTMLElement[] {
  const c = chans.get(sidOf(ctx));
  return [kit.statusBar(), head(kit, C.rename), body(kit, 'nya-name',
    c?.handle ? kit.h('p', { class: 'nya-was' }, C.streamingAs(c.handle)) : null,
    ...nameForm(ctx, kit, v, C.save),
    kit.h('p', { class: 'fine' }, C.renameFine))];
}

function needName(ctx: AppCtx, kit: AppKit, top: HTMLElement[], text: string): HTMLElement[] {
  return [...top, body(kit, 'nya-needname', kit.state(text, '', 'nya-reason'),
    kit.h('div', { class: 'nya-center' }, kit.h('button', { ...kit.key('nya-to-channel'), class: 'pill', type: 'button', 'data-testid': 'nya-to-channel', onclick: () => go(ctx, 'channel') }, C.toChannel)))];
}
const isNeedName = (t: string) => /^Pick a streamer name first/.test(t);

function bountyCard(ctx: AppCtx, kit: AppKit, b: NyBounty, held: boolean, holdsFull: boolean) {
  const { h } = kit;
  return h('article', { class: `nya-bounty${held ? ' held' : ''}`, 'data-testid': held ? 'nya-held' : 'nya-bounty' },
    h('span', { class: 'nya-bsp' }, b.sponsor), h('span', { class: 'nya-left' }, b.left),
    h('span', { class: 'nya-ask' }, b.ask),
    h('span', { class: 'nya-bfoot' }, h('span', { class: 'nya-pay' }, b.pay),
      held
        ? h('button', { ...kit.key(`nya-drop${b.n}`), class: 'pill ghost', type: 'button', 'data-testid': 'nya-drop', 'aria-label': `${C.drop}: ${b.ask}`, onclick: () => ctx.push('confirm', { ...fresh(), what: 'drop', b }) }, C.drop)
        : h('button', { ...kit.key(`nya-take${b.n}`), class: 'pill', type: 'button', 'data-testid': 'nya-take', 'aria-label': `${C.take}: ${b.ask}`, disabled: holdsFull ? true : undefined, onclick: () => ctx.push('confirm', { ...fresh(), what: 'take', b }) }, C.take)));
}
function renderBoard(ctx: AppCtx, kit: AppKit): HTMLElement[] {
  const { h } = kit;
  const top = [kit.statusBar(), head(kit), tabs(ctx, kit, 'board')];
  const sid = sidOf(ctx);
  const b = boards.get(sid);
  const e = errors.get(sid);
  if (!b) {
    if (e && e.what === 'board' && isNeedName(e.text)) return needName(ctx, kit, top, C.needName);
    const c = chans.get(sid);
    if (c && !c.named && !e) return needName(ctx, kit, top, C.needName);
    return waiting(ctx, kit, 'board', top);
  }
  const full = b.held.length >= b.holds;
  return [...top, body(kit, 'nya-board',
    h('div', { class: 'nya-bh' }, h('b', {}, C.board), h('span', {}, b.cached ? C.cached : C.offers(b.rows.length))),
    ...(b.rows.length ? b.rows.map((x) => bountyCard(ctx, kit, x, false, full)) : [h('p', { class: 'fine', 'data-testid': 'nya-board-empty' }, C.empty)]),
    kit.sec(C.holdingLabel, C.holding(b.held.length, b.holds)),
    ...(b.held.length ? b.held.map((x) => bountyCard(ctx, kit, x, true, full)) : [h('div', { class: 'nya-held0' }, C.held0)]),
    h('p', { class: 'fine' }, C.boardFine))];
}

function renderConfirm(ctx: AppCtx, kit: AppKit, v: ConfirmV): HTMLElement[] {
  const { h } = kit;
  const b = boards.get(sidOf(ctx));
  const take = v.what === 'take';
  const send = () => act(ctx, v, take ? 'nyatake' : 'nyadrop', { n: v.b.n, ask: v.b.ask });
  return [kit.statusBar(), head(kit), body(kit, 'nya-confirm',
    h('p', { class: 'nya-q' }, take ? C.takeQ : C.dropQ),
    bountyCardStatic(kit, v.b),
    h('p', { class: 'nya-why' }, take ? C.takeWhy(b?.holds || 1) : C.dropWhy),
    errLine(kit, v.err),
    h('div', { class: 'nya-two' },
      h('button', { ...kit.key('nya-cancel'), class: 'pill ghost', type: 'button', 'data-testid': 'nya-cancel', onclick: () => ctx.back() }, C.cancel),
      h('button', { ...kit.key('nya-go'), class: 'pill', type: 'button', 'data-testid': 'nya-go', 'data-what': v.what, disabled: v.sending ? true : undefined, onclick: send }, v.sending ? `${C.sending}…` : take ? C.take : C.drop)))];
}
const bountyCardStatic = (kit: AppKit, b: NyBounty) => kit.h('div', { class: 'nya-bounty' },
  kit.h('span', { class: 'nya-bsp' }, b.sponsor), kit.h('span', { class: 'nya-left' }, b.left), kit.h('span', { class: 'nya-ask' }, b.ask), kit.h('span', { class: 'nya-bfoot' }, kit.h('span', { class: 'nya-pay' }, b.pay)));

function renderFeed(ctx: AppCtx, kit: AppKit, v: FeedV): HTMLElement[] {
  const { h } = kit;
  const top = [kit.statusBar(), head(kit), tabs(ctx, kit, 'feed')];
  const which = h('div', { class: 'nya-seg2', role: 'tablist' }, ...([[false, C.everything], [true, C.newToYou]] as Array<[boolean, string]>).map(([f, label]) => h('button', {
    ...kit.key(`nya-f${f ? 1 : 0}`), type: 'button', role: 'tab', class: v.fresh === f ? 'on' : undefined, 'aria-selected': v.fresh === f ? 'true' : 'false', 'data-testid': f ? 'nya-feed-new' : 'nya-feed-all',
    onclick: () => { if (v.fresh === f) return; v.fresh = f; v.page = 1; feeds.delete(sidOf(ctx)); askFor(ctx, v); ctx.redraw(); },
  }, label)));
  const f = feeds.get(sidOf(ctx));
  if (!f || f.fresh !== v.fresh) return waiting(ctx, kit, v.fresh ? 'new' : 'feed', [...top, which]);
  const turn = (p: number) => { v.page = p; askFor(ctx, v); };
  return [...top, which, body(kit, 'nya-feed',
    ...(f.rows.length ? f.rows.map((u) => vrow(ctx, kit, u, h('span', { class: 'nya-by' }, u.handle, u.edited ? h('span', { class: 'nya-ed' }, ` ${C.edited}`) : null), u.seen ? C.seen : '', 'nya-row'))
      : [h('p', { class: 'fine', 'data-testid': 'nya-feed-empty' }, f.fresh ? C.caughtUp : C.nothing)]),
    f.rows.length ? h('div', { class: 'nya-pg' },
      f.page > 1 ? h('button', { ...kit.key('nya-prev'), class: 'txt', type: 'button', 'data-testid': 'nya-prev', onclick: () => turn(f.page - 1) }, C.prev) : h('span', {}),
      h('span', { 'data-testid': 'nya-page' }, C.page(f.page, f.pages)),
      f.page < f.pages ? h('button', { ...kit.key('nya-next'), class: 'txt', type: 'button', 'data-testid': 'nya-next', onclick: () => turn(f.page + 1) }, C.next) : h('span', {})) : null)];
}

function renderViddy(ctx: AppCtx, kit: AppKit, v: ViddyV): HTMLElement[] {
  const { h } = kit;
  const u = viddies.get(sidOf(ctx))?.get(v.id);
  const top = [kit.statusBar(), head(kit, `#${v.id}`)];
  if (!u) return waiting(ctx, kit, 'viddy', top);
  const busy = !!v.sending;
  const watchKey = u.down ? null : u.playing
    ? h('button', { ...kit.key('nya-stop'), class: 'pill ghost', type: 'button', 'data-testid': 'nya-stop', disabled: busy ? true : undefined, onclick: () => act(ctx, v, 'nyastop', { id: u.id }) }, v.sending === 'nyastop' ? `${C.sending}…` : C.stop)
    : h('button', { ...kit.key('nya-watch'), class: 'pill', type: 'button', 'data-testid': 'nya-watch', disabled: busy ? true : undefined, onclick: () => act(ctx, v, 'nyawatch', { id: u.id }) }, v.sending === 'nyawatch' ? `${C.sending}…` : C.scroll);
  const canRate = !u.mine && u.watched;
  const rateNote = u.mine ? C.ownViddy : !u.watched ? C.watchFirst : u.rated ? C.rated(u.rated) : C.unrated;
  const canComment = u.named && u.watched && u.commentsLeft > 0;
  const commentWhy = !u.named ? C.nameToComment : !u.watched ? C.watchFirst : u.commentsLeft <= 0 ? C.noMore : '';
  const c = chans.get(sidOf(ctx));
  const out = [...top, body(kit, 'nya-viddy',
    h('div', { class: 'nya-screen', 'data-testid': 'nya-screen' },
      h('span', { class: 'nya-rec' }, `#${u.id}`),
      h('p', { class: 'nya-sc' }, u.down ? C.takenDown : u.playing ? C.playing : C.playsWhere),
      u.length ? h('p', { class: 'nya-len' }, u.length) : null),
    h('div', { class: 'nya-bar' }, watchKey),
    h('h4', { class: 'nya-wt', 'data-testid': 'nya-title' }, u.title),
    h('span', { class: 'nya-wby' }, [u.handle ? `by ${u.handle}` : '', u.stats].filter(Boolean).join(' · '), u.edited ? h('span', { class: 'nya-ed' }, ` ${C.edited}`) : null),
    u.down ? null : kit.sec(C.rateIt),
    u.down ? null : h('div', { class: 'nya-rate', role: 'group', 'aria-label': C.rateIt }, ...[1, 2, 3, 4, 5].map((n) => h('button', {
      ...kit.key(`nya-rate${n}`), type: 'button', class: u.rated === n ? 'on' : undefined, 'data-testid': 'nya-rate', 'aria-label': C.rate(n), 'aria-pressed': u.rated === n ? 'true' : 'false',
      disabled: !canRate || busy ? true : undefined, onclick: () => act(ctx, v, 'nyarate', { id: u.id, score: n }),
    }, String(n)))),
    u.down ? null : h('p', { class: 'nya-note', 'data-testid': 'nya-rate-note' }, rateNote),
    errLine(kit, v.err),
    kit.sec(C.comments, u.comments.length || undefined),
    ...(u.comments.length ? u.comments.map((m) => h('div', { class: 'nya-cm', 'data-testid': 'nya-comment' }, h('b', {}, `${m.handle}:`), ` ${m.text}`)) : [h('p', { class: 'fine' }, C.noComments)]),
    !u.down && commentWhy ? h('p', { class: 'fine', 'data-testid': 'nya-comment-why' }, commentWhy) : null)];
  if (!u.down && canComment) {
    const send = () => {
      if (v.sending) return;
      const t = v.text.trim();
      if (!t) return;
      if (t.length > COMMENT_MAX) { v.err = C.tooLong; ctx.redraw(); return; }
      act(ctx, v, 'nyacomment', { id: u.id, text: t });
    };
    const label = C.commentAs(c?.handle || '');
    const input = h('input', { ...kit.key('nya-cbox'), class: 'nya-cin', type: 'text', maxlength: String(COMMENT_MAX), placeholder: label, 'aria-label': label, 'data-testid': 'nya-comment-box' }) as HTMLInputElement;
    input.value = v.text;
    input.addEventListener('input', () => { v.text = input.value; });
    input.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') { e.preventDefault(); send(); } });
    out.push(h('div', { class: 'nya-ibar' }, h('label', { class: 'nya-ilab' }, input),
      h('button', { ...kit.key('nya-post'), class: 'pill', type: 'button', 'data-testid': 'nya-post', disabled: busy ? true : undefined, onclick: send }, v.sending === 'nyacomment' ? `${C.sending}…` : C.post)));
  }
  return out;
}

function renderUpload(ctx: AppCtx, kit: AppKit, v: UploadV): HTMLElement[] {
  const { h } = kit;
  const top = [kit.statusBar(), head(kit, C.uploadTitle)];
  const cl = clipss.get(sidOf(ctx));
  if (!cl) return waiting(ctx, kit, 'clips', top);
  if (!cl.named) return needName(ctx, kit, top, C.needName);
  const send = () => {
    if (v.sending) return;
    if (!v.path) { v.err = C.pickClip; ctx.redraw(); return; }
    const data: Record<string, unknown> = { path: v.path };
    if (v.title.trim()) data.title = v.title.trim();
    act(ctx, v, 'nyaupload', data);
  };
  const title = h('input', { ...kit.key('nya-utitle'), id: 'nya-utitle', class: 'nya-input', type: 'text', maxlength: '60', autocomplete: 'off', 'data-testid': 'nya-upload-title', 'aria-describedby': 'nya-utitle-hint' }) as HTMLInputElement;
  title.value = v.title;
  title.addEventListener('input', () => { v.title = title.value; });
  return [...top, body(kit, 'nya-upload-form',
    kit.sec(C.clips, cl.clips.length || undefined),
    ...(cl.clips.length ? cl.clips.map((c, i) => {
      const radio = h('input', { type: 'radio', name: 'nya-clip', value: c.path, 'data-testid': 'nya-clip-opt', ...kit.key(`nya-clip${i}`), disabled: c.why ? true : undefined }) as HTMLInputElement;
      radio.checked = c.path === v.path;
      radio.addEventListener('change', () => { if (radio.checked) { v.path = c.path; v.err = ''; } });
      return h('label', { class: `nya-clip${c.why ? ' no' : ''}`, 'data-testid': 'nya-clip' }, radio,
        h('span', { class: 'nya-ct' }, h('b', {}, c.path), h('small', {}, [c.on, c.length, c.size].filter(Boolean).join(' · ')), c.why ? h('small', { class: 'nya-cwhy' }, c.why) : null));
    }) : [h('p', { class: 'fine', 'data-testid': 'nya-no-clips' }, C.noClips)]),
    h('label', { class: 'sec', for: 'nya-utitle' }, C.titleLabel),
    h('div', { class: 'nya-fld' }, title),
    h('p', { class: 'nya-hint', id: 'nya-utitle-hint' }, C.titleHint),
    cl.online ? null : h('p', { class: 'fine nya-off', 'data-testid': 'nya-offline' }, C.uploadOffline),
    errLine(kit, v.err),
    h('button', { ...kit.key('nya-upload-go'), class: 'pill nya-go', type: 'button', 'data-testid': 'nya-upload-go', disabled: v.sending || !cl.clips.some((c) => !c.why) ? true : undefined, onclick: send }, v.sending ? `${C.sending}…` : C.uploadGo),
    h('p', { class: 'fine' }, C.uploadFine))];
}

function stoppedScreen(ctx: AppCtx, kit: AppKit, a: WristpadApp): HTMLElement[] {
  const { h } = kit;
  let others: WristpadApp[] = [];
  try { others = ctx.status().apps.filter((x) => x.state === 'running' && x.key !== a.key); } catch { /* */ }
  return [kit.statusBar(), head(kit), h('div', { class: 'body nya-body', 'data-testid': 'nya-stopped' },
    kit.state(C.stopped, C.stoppedWhy(a.title || C.title), 'nya-stopped-state'),
    kit.sec(C.runningNow, others.length || undefined),
    ...(others.length ? others.map((o) => h('div', { class: 'item' }, kit.icon(glyphOf(o.key)), h('span', { class: 'grow' }, o.title),
      h('button', { ...kit.key(`nya-stop-${o.key}`), class: 'pill ghost', type: 'button', 'data-testid': 'nya-stop-prog', 'aria-label': `${C.stopProg} ${o.title}`, onclick: () => ctx.runStop(o.key, false) }, C.stopProg)))
      : [h('p', { class: 'fine' }, C.nothingRunning)])),
  h('div', { class: 'nya-foot' }, h('span', {}), h('button', { ...kit.key('nya-run'), class: 'pill', type: 'button', 'data-testid': 'nya-run', onclick: () => ctx.runStop(a.key, true) }, C.run(a.title || C.title)))];
}

const CSS = `
.wp .nya-seg{display:flex;gap:4px;padding:0 12px 6px;flex:none}
.wp .nya-seg button,.wp .nya-seg2 button{flex:1;min-height:44px;border:1px solid var(--wp-faint);font-size:12px;letter-spacing:.1em;text-transform:uppercase;text-align:center;color:var(--wp-dim)}
.wp .nya-seg button.on,.wp .nya-seg2 button.on{border-color:var(--wp-lcd-hi);color:var(--wp-lcd-hi)}
.wp .nya-seg2{display:flex;gap:4px;padding:0 12px 6px;flex:none}
.wp .nya-card{border:2px solid var(--wp-lcd);margin-top:8px;padding:12px;display:flex;flex-direction:column;gap:8px}
.wp .nya-ey{display:flex;justify-content:space-between;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .nya-hn{font-size:24px;line-height:1.1;color:var(--wp-lcd-hi);letter-spacing:.06em;overflow-wrap:anywhere}
.wp .nya-st{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0}
.wp .nya-st div{border:1px dashed var(--wp-faint);padding:6px 8px;min-width:0}
.wp .nya-st dt{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .nya-st dd{margin:2px 0 0;font-size:22px;color:var(--wp-lcd-hi);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.wp .nya-st dd small{display:block;font-size:12px;color:var(--wp-dim)}
.wp .nya-hint2{font-size:13px;margin:0;color:var(--wp-lcd)}
.wp .nya-vrow{display:grid;grid-template-columns:40px 1fr auto;gap:8px;align-items:start;padding:8px 0;min-height:44px;border-bottom:1px dashed var(--wp-faint);width:100%;text-align:left}
.wp .nya-vrow:hover{background:color-mix(in srgb,var(--wp-lcd) 12%,transparent)}
.wp .nya-vn{font-size:13px;color:var(--wp-dim);font-variant-numeric:tabular-nums;padding-top:1px}
.wp .nya-vt{display:flex;flex-direction:column;min-width:0;gap:1px}
.wp .nya-vt b{font-weight:400;color:var(--wp-lcd-hi);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .nya-vt small{font-size:12px;color:var(--wp-dim)}
.wp .nya-by{font-size:13px;color:var(--wp-lcd);overflow-wrap:anywhere}
.wp .nya-ed{color:var(--wp-faint)}
.wp .nya-vrow .plate{align-self:center}
.wp .nya-ledger .nya-un{color:var(--wp-dim)}
.wp .nya-unpaid{display:block;max-width:110px;font-size:12px;color:var(--wp-dim);white-space:normal;text-align:right}
.wp .nya-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 12px 10px;border-top:1px solid var(--wp-dim);flex:none}
.wp .nya-bh{display:flex;justify-content:space-between;align-items:baseline;font-size:13px;margin:6px 0 8px;color:var(--wp-dim)}
.wp .nya-bh b{font-weight:400;color:var(--wp-lcd-hi);letter-spacing:.1em;text-transform:uppercase}
.wp .nya-bounty{border:1px solid var(--wp-faint);padding:10px;display:grid;grid-template-columns:1fr auto;gap:6px 10px;margin-bottom:8px}
.wp .nya-bounty.held{border-color:var(--wp-lcd)}
.wp .nya-bsp{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .nya-left{font-size:12px;color:var(--wp-dim);align-self:center;text-align:right}
.wp .nya-ask{grid-column:1 / -1;font-size:14px;line-height:1.35;overflow-wrap:anywhere}
.wp .nya-bfoot{grid-column:1 / -1;display:flex;justify-content:space-between;align-items:center;gap:8px}
.wp .nya-pay{font-size:22px;color:var(--wp-lcd-hi);font-variant-numeric:tabular-nums}
.wp .nya-held0{border:1px dashed var(--wp-faint);padding:12px;font-size:13px;color:var(--wp-dim)}
.wp .nya-pg{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;color:var(--wp-dim);padding-top:6px}
.wp .nya-screen{position:relative;border:1px solid var(--wp-dim);background:var(--wp-lcd-bg2);padding:10px 10px 8px;margin-top:8px;font-size:13px;display:flex;flex-direction:column;gap:6px;min-height:64px;background-image:repeating-linear-gradient(0deg,color-mix(in srgb,var(--wp-lcd) 7%,transparent) 0 1px,transparent 1px 3px)}
.wp .nya-screen p{margin:0;padding-right:44px}
.wp .nya-sc{color:var(--wp-dim)}
.wp .nya-len{font-size:12px;font-variant-numeric:tabular-nums;color:var(--wp-dim)}
.wp .nya-rec{position:absolute;top:8px;right:8px;font-size:12px;letter-spacing:.14em;color:var(--wp-lcd-hi)}
.wp .nya-bar{display:flex;justify-content:flex-end;margin-top:6px}
.wp .nya-wt{margin:10px 0 0;font-size:16px;font-weight:400;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .nya-wby{font-size:13px;color:var(--wp-dim);overflow-wrap:anywhere}
.wp .nya-rate{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:6px}
.wp .nya-rate button{min-height:44px;border:1px solid var(--wp-faint);text-align:center;font-size:16px;font-variant-numeric:tabular-nums}
.wp .nya-rate button.on{background:var(--wp-lcd-hi);color:var(--wp-lcd-bg);border-color:var(--wp-lcd-hi);text-shadow:none}
.wp .nya-rate button:disabled{opacity:.45}
.wp .nya-note{font-size:12px;color:var(--wp-dim);margin:4px 0 0}
.wp .nya-cm{padding:6px 0;border-bottom:1px dashed var(--wp-faint);font-size:13px;overflow-wrap:anywhere}
.wp .nya-cm b{font-weight:400;color:var(--wp-lcd-hi)}
.wp .nya-ibar{display:flex;gap:8px;padding:8px 12px;border-top:1px solid var(--wp-dim);flex:none;align-items:center}
.wp .nya-ilab{flex:1;display:flex;min-height:44px;border:1px dashed var(--wp-faint);align-items:center;padding:0 10px;min-width:0}
.wp .nya-cin{flex:1;min-width:0;background:none;border:0;color:var(--wp-lcd);font:inherit;font-size:13px;outline:none}
.wp .nya-cin::placeholder{color:var(--wp-faint)}
.wp .nya-fld{display:flex;align-items:center;min-height:52px;padding:0 12px;margin-top:6px;border:1px solid var(--wp-lcd)}
.wp .nya-input{flex:1;min-width:0;background:none;border:0;outline:0;padding:0;color:var(--wp-lcd-hi);font:inherit;font-size:18px}
.wp .nya-hint{font-size:12px;color:var(--wp-faint);margin:4px 0 0}
.wp .nya-go{width:100%;min-height:52px;margin-top:14px;font-size:15px;letter-spacing:.08em}
.wp .nya-err{margin:10px 0 0;font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .nya-none{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:18px 12px 8px}
.wp .nya-none .big{font-size:18px;letter-spacing:.18em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .nya-none .why{font-size:13px;color:var(--wp-dim);max-width:30ch}
.wp .nya-none .ic{width:44px;height:44px;opacity:.6}
.wp .nya-center{display:flex;justify-content:center;margin-top:12px}
.wp .nya-was{font-size:13px;color:var(--wp-dim);margin:10px 0 0}
.wp .nya-q{font-size:16px;color:var(--wp-lcd-hi);margin:16px 0 8px}
.wp .nya-why{font-size:13px;color:var(--wp-dim);margin:0}
.wp .nya-two{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:12px}
.wp .nya-off{color:var(--wp-dim)}
.wp .nya-clip{display:flex;align-items:flex-start;gap:10px;min-height:48px;padding:8px 10px;margin-top:6px;cursor:pointer;border:1px solid var(--wp-faint);min-width:0}
.wp .nya-clip:has(input:checked){border-color:var(--wp-lcd-hi)}
.wp .nya-clip.no{cursor:default;color:var(--wp-dim)}
.wp .nya-clip input{appearance:none;margin:3px 0 0;width:16px;height:16px;border:1px solid var(--wp-lcd);display:grid;place-items:center;flex:none}
.wp .nya-clip input:checked::after{content:"";width:8px;height:8px;background:var(--wp-lcd-hi)}
.wp .nya-clip input:disabled{border-color:var(--wp-faint)}
.wp .nya-clip input:focus-visible{outline:1px solid var(--wp-lcd-hi);outline-offset:2px}
.wp .nya-ct{display:flex;flex-direction:column;min-width:0;gap:2px}
.wp .nya-ct b{font-weight:400;font-size:13px;overflow-wrap:anywhere;color:var(--wp-lcd-hi)}
.wp .nya-clip.no .nya-ct b{color:var(--wp-dim)}
.wp .nya-ct small{font-size:12px;color:var(--wp-dim)}
.wp .nya-cwhy{color:var(--wp-faint)}
`;

// ─── answers ───
function onResult(ctx: AppCtx, action: string, ok: boolean, text: string): boolean {
  const sid = sidOf(ctx);
  if (action === 'nyaget') {
    if (ok) return true;
    const what = lastAsk.get(sid) ?? 'channel';
    errors.set(sid, { what, text: text || C.noAnswer });
    if (what === 'board') boards.delete(sid);
    else if (what === 'feed' || what === 'new') feeds.delete(sid);
    else if (what === 'clips') clipss.delete(sid);
    else if (what === 'channel') chans.delete(sid);
    if (ctx.views().length) ctx.redraw();
    return true;
  }
  const vs = [...(ctx.views() as NyView[])].reverse();
  const v = vs.find((x) => x.sending === action);
  if (!v) { if (text) ctx.toast(C.title, text); return true; }
  const t = waits.get(v);
  if (t) { clearTimeout(t); waits.delete(v); }
  v.sending = '';
  if (!ok) { v.err = text || C.noAnswer; if (ctx.top() === v) ctx.redraw(); return true; }
  v.err = '';
  if (text) ctx.toast(C.title, text);
  if (v.screen === 'viddy') {
    if (action === 'nyacomment') v.text = '';
    if (action === 'nyawatch') watchLater(ctx, v);
    ctx.redraw();
    return true;
  }
  if (v.screen === 'channel') { v.handle = ''; ctx.redraw(); return true; }
  if (ctx.top() === v) ctx.back();
  else ctx.redraw();
  if (action === 'nyaupload') { const top = ctx.top() as NyView | null; if (top) askFor(ctx, top); }
  return true;
}
/** A viddy that started playing: once it has run its length, ask again (watched most of it, so rating and comments open up). */
function watchLater(ctx: AppCtx, v: ViddyV) {
  const u = viddies.get(sidOf(ctx))?.get(v.id);
  const ms = msOf(u?.length ?? '');
  if (!ms) return;
  timer(() => { if (ctx.top() === v) ask(ctx, 'viddy', v.id); }, Math.min(ms, 20 * 60000) + 3000);
}

export const app: AppModule = {
  keys: ['nya'],
  title: C.title,
  inbound: ['Wristpad.NyaChannel', 'Wristpad.NyaBoard', 'Wristpad.NyaFeed', 'Wristpad.NyaViddy', 'Wristpad.NyaClips'],
  actions: ['nyaget', 'nyaname', 'nyatake', 'nyadrop', 'nyaupload', 'nyawatch', 'nyastop', 'nyarate', 'nyacomment'],
  css: CSS,
  restorable: true,
  open(ctx) {
    if (ctx.sid) errors.delete(ctx.sid);
    ctx.push('channel', { ...fresh(), handle: '' });
    ask(ctx, 'channel');
    return true;
  },
  render(ctx, kit, view) {
    const v = view as NyView;
    const a = appOf(ctx);
    if (!a) return [kit.statusBar(), head(kit), body(kit, 'nya-missing', kit.state(C.noApp, '', 'nya-reason'))];
    if (a.state === 'stopped') return stoppedScreen(ctx, kit, a);
    switch (v.screen) {
      case 'board': return renderBoard(ctx, kit);
      case 'feed': return renderFeed(ctx, kit, v);
      case 'viddy': return renderViddy(ctx, kit, v);
      case 'upload': return renderUpload(ctx, kit, v);
      case 'name': return renderName(ctx, kit, v);
      case 'confirm': return renderConfirm(ctx, kit, v);
      default: return renderChannel(ctx, kit, v as ChannelV);
    }
  },
  receive(ctx, pkg, data) {
    const sid = ctx.sid;
    if (!sid) return;
    const p = pkg.toLowerCase();
    const clear = (what: string[]) => { const e = errors.get(sid); if (e && what.includes(e.what)) errors.delete(sid); };
    if (p === 'wristpad.nyachannel') {
      const c = channelOf(data);
      if (!c) return;
      chans.set(sid, c); clear(['channel']);
      // A new name: the board and the clips can be read now.
      if (c.named) { const e = errors.get(sid); if (e && isNeedName(e.text)) errors.delete(sid); }
    } else if (p === 'wristpad.nyaboard') {
      const b = boardOf(data);
      if (!b) return;
      boards.set(sid, b); clear(['board']);
    } else if (p === 'wristpad.nyafeed') {
      const f = feedOf(data);
      if (!f) return;
      feeds.set(sid, f); clear(['feed', 'new']);
      for (const v of ctx.views() as NyView[]) if (v.screen === 'feed' && v.fresh === f.fresh) v.page = f.page;
    } else if (p === 'wristpad.nyaviddy') {
      const u = viddyOf(data);
      if (!u) return;
      let m = viddies.get(sid);
      if (!m) { m = new Map(); viddies.set(sid, m); }
      m.set(u.id, u); clear(['viddy']);
    } else if (p === 'wristpad.nyaclips') {
      const c = clipsOf(data);
      if (!c) return;
      clipss.set(sid, c); clear(['clips']);
      for (const v of ctx.views() as NyView[]) if (v.screen === 'upload' && v.path && !c.clips.some((x) => x.path === v.path && !x.why)) v.path = '';
    } else return;
    if (ctx.views().length) ctx.redraw();
  },
  result(ctx, r) {
    return onResult(ctx, r.action, r.ok, typeof r.text === 'string' ? r.text : '');
  },
};

/** For tests: forget every session's data and timers. */
export function resetNya() {
  chans.clear(); boards.clear(); feeds.clear(); viddies.clear(); clipss.clear(); errors.clear(); lastAsk.clear();
  for (const t of timers) clearTimeout(t);
  timers.clear();
}
