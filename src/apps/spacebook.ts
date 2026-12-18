/**
 * The Spacebook app on the pad (program key `spacebook`), drawn ON the pad from the `Spacebook 1` package the game
 * already speaks (the same one the Spacebook extension reads; its schemas are owned there, ~/work/ext-spacebook/schema):
 * in `Spacebook.List` / `Contacts` / `Contact` / `Profile` / `Results`, out `Spacebook.Get`, `GetContacts`, `Accept`,
 * `Add`, `Remove`, `SetBlurb`, `SetPublic`, `SetShareFriends`, `GetProfile`, `Search`, `AddNote`, `EditNote`, `DeleteNote`.
 * The game's Spacebook.* handlers run the same verbs as the =sb commands (gates, tells, refresh); a refusal comes back
 * as game text in the main window, a success as a fresh List / Contact.
 *
 * Screens (design: wristpad-mock App-spacebook.html + assets/app-spacebook.js, notes/canvas-spacebook.md):
 *   people    your card, the request strip, Buddies, Known by name (3 + See all), Open in its own panel
 *   feed      Waiting on you, then Lately: every contact's change of feeling merged newest first (from Contacts)
 *   known     everyone you know by name
 *   contact   one person: card, Add note / Add buddy, What you know, Lately, Your notes (edit, delete), Remove buddy
 *   requests  requests waiting (Accept / Decline = Spacebook.Remove on the pending key), Find someone (Search, Add)
 *   compose   your profile: preview, blurb (49), Public profile and Share friends switches
 * A stopped program draws the "stopped" screen with Run and the running list. Off-net (cached list or no carrier) and
 * on a borrowed pad every write is hidden and the game's own sentence says why.
 *
 * Game text is only ever set as text (`h` children), never as markup.
 */
import type { AppCtx, AppKit, AppModule, AppView } from './types';
import type { WristpadStatus } from '../types';

const KEY = 'spacebook';
const PFX = 'spacebook-';
const c = (s: string) => `${PFX}${s}`;
/** The game's limits: a blurb under 50 characters, a note at most 200. */
const BLURB_MAX = 49;
const NOTE_MAX = 200;
/** How long a write waits for the game's fresh List / Contact before the screen says to look at the main window. */
export const SB_TIMING = { busyMs: 5000 };

/** Every visible string. The game's own words are marked (game); the rest are drafts. */
export const SB_COPY = {
  title: 'Spacebook',
  people: 'People',
  feed: 'Feed',
  views: 'Spacebook views',
  requestsKey: 'Requests and search',
  isPublic: 'Public',
  isPrivate: 'Private',
  friendsShared: 'Friends shared',
  friendsHidden: 'Friends hidden',
  noBlurb: 'No blurb yet',
  editProfile: 'Your profile: edit',
  /** (game) "<name> wants to be your buddy." */
  wants: 'wants to be your buddy',
  buddies: 'Buddies',
  noBuddies: 'No buddies yet.',
  known: 'Known by name',
  noKnown: 'Nobody else you know by name is on Spacebook.',
  seeAll: 'See all',
  waitingOnYou: 'Waiting on you',
  accept: 'Accept',
  more: 'More',
  decline: 'Decline',
  lately: 'Lately',
  noLately: 'Nothing has changed lately.',
  better: 'Warmer',
  worse: 'Cooler',
  contact: 'Contact',
  privateProfile: 'Private profile: no blurb or whereabouts.',
  addNote: 'Add note',
  addBuddy: 'Add buddy',
  isBuddy: 'Buddy',
  removeBuddy: 'Remove buddy',
  /** (game) "Removed <name> from your Spacebook." */
  removeAsk: (name: string) => `Remove ${name} from your Spacebook?`,
  remove: 'Remove',
  cancel: 'Cancel',
  changePhoto: 'Change your photo',
  whatYouKnow: 'What you know',
  knowNothing: 'Nothing learned yet.',
  source: { told: 'they told you', gift: 'from a gift', delivery: 'from a delivery' } as Record<string, string>,
  yourNotes: 'Your notes',
  noNotes: 'No notes yet.',
  edit: 'Edit',
  delete: 'Delete',
  save: 'Save',
  deleteAsk: 'Delete this note?',
  edited: 'edited',
  noteLabel: 'Note',
  notePlaceholder: 'a note only you can see',
  requests: 'Requests',
  askingYou: 'Asking you',
  noRequests: 'No requests waiting.',
  declineAsk: (name: string) => `Decline ${name}'s request?`,
  findSomeone: 'Find someone',
  searchLabel: 'Search public profiles',
  search: 'Search',
  results: (n: number, term: string) => (n === 1 ? `1 public profile matches "${term}".` : `${n} public profiles match "${term}".`),
  noResults: (term: string) => `No public profiles match "${term}".`,
  searchFine: 'Private profiles never show up. You can also add someone standing with you.',
  add: 'Add',
  addLabel: (name: string) => `Send ${name} a buddy request`,
  yourProfile: 'Your profile',
  howSeen: 'How buddies see you',
  blurb: 'Blurb',
  shownUnder: 'Shown under your name',
  saveBlurb: 'Save blurb',
  clear: 'Clear',
  whoCanSee: 'Who can see you',
  publicProfile: 'Public profile',
  publicOn: 'Anyone can find you in a search.',
  publicOff: 'Only you and your buddies can open it.',
  share: 'Share friends',
  shareOn: 'Your buddies can see who you know.',
  shareOff: 'Nobody sees who you know.',
  openPanel: 'Open in its own panel',
  noPanel: 'The Spacebook panel is not installed.',
  loading: 'Loading',
  noSignal: 'No signal',
  cached: (ago: string) => `Cached · ${ago === 'now' ? 'just now' : `${ago} ago`}`,
  /** (game) the GMCP handler's refusal off-net. */
  offNet: 'Spacebook needs a NetSat carrier. Dock, or =sync at a bladeframe, and try again.',
  /** (game) the GMCP handler's refusal on a borrowed pad. */
  borrowed: "That wristpad is signed in to someone else's Spacebook: the panel is read-only. Use the sb commands on the pad.",
  sending: 'Sending',
  noAnswer: "Nothing changed here. Check the main window for the game's answer.",
  stoppedBig: 'Program stopped',
  /** (game) "The Spacebook program is stopped." */
  stoppedWhy: 'The Spacebook program is stopped.',
  run: 'Run Spacebook',
  runningNow: 'Running now',
  nothingRunning: 'Nothing else is running.',
  stop: 'Stop',
  compute: (used: number, total: number) => `${used} of ${total} cu in use`,
  status: { online: 'online', offline: 'offline', deceased: 'deceased', unknown: 'unknown' } as Record<string, string>,
};
const T = SB_COPY;

// ─── the wire shapes, normalized ───
interface Card { key: string; name: string; role: string; status: string; acquaintance: string; location: string; blurb: string; buddy: boolean; viewable: boolean; photo: string }
interface Learned { field: string; label: string; value: string; source: string; time: number }
interface Note { id: number; text: string; time: number; edited: number }
interface Lately { cause: string; effect: string; when: string; time: number }
interface Contact extends Card { learned: Learned[]; notes: Note[]; lately: Lately[] }
interface List { self: { name: string; blurb: string; public: boolean; share_friends: boolean; photo: string }; pending: Card[]; buddies: Card[]; error: string; cached: number }

const str = (v: unknown) => (typeof v === 'string' ? v : '');
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
export function cardOf(v: unknown): Card | null {
  const o = obj(v);
  const key = str(o.key), name = str(o.name);
  if (!key && !name) return null;
  return { key, name, role: str(o.role), status: str(o.status) || 'unknown', acquaintance: str(o.acquaintance), location: str(o.location), blurb: str(o.blurb), buddy: o.buddy === true, viewable: o.viewable === true, photo: str(o.photo) };
}
export function contactOf(v: unknown): Contact | null {
  const card = cardOf(v);
  if (!card) return null;
  const o = obj(v);
  return {
    ...card,
    learned: arr(o.learned).map(obj).filter((l) => str(l.value)).map((l) => ({ field: str(l.field), label: str(l.label), value: str(l.value), source: str(l.source), time: num(l.time) })),
    notes: arr(o.notes).map(obj).filter((n) => typeof n.id === 'number').map((n) => ({ id: num(n.id), text: str(n.text), time: num(n.time), edited: num(n.edited) })),
    lately: arr(o.lately).map(obj).filter((l) => str(l.effect)).map((l) => ({ cause: str(l.cause), effect: str(l.effect), when: str(l.when), time: num(l.time) })),
  };
}
export function listOf(v: unknown): List | null {
  const o = obj(v);
  if (!o.self || !Array.isArray(o.pending) || !Array.isArray(o.buddies)) return null;
  const s = obj(o.self);
  const cards = (a: unknown[]) => a.map(cardOf).filter((x): x is Card => !!x);
  return { self: { name: str(s.name), blurb: str(s.blurb), public: s.public === true, share_friends: s.share_friends === true, photo: str(s.photo) }, pending: cards(o.pending), buddies: cards(o.buddies).map((b) => ({ ...b, buddy: true })), error: str(o.error), cached: num(o.cached) };
}

/**
 * Whether a change of feeling is for the better: `likes/trusts/respects you … more` count up, `dislikes/fears you … more`
 * down, `less` the other way. 1 better, -1 worse, 0 mixed or unknown. Reads the game's words only, never a number.
 */
export function moodOf(effect: string): -1 | 0 | 1 {
  let score = 0;
  const re = /((?:likes|dislikes|trusts|fears|respects)(?:(?:,\s*(?:and\s+)?|\s+and\s+)(?:likes|dislikes|trusts|fears|respects))*)\s+you\b[^,]*?\b(more|less)\b/g;
  for (let m = re.exec(effect); m; m = re.exec(effect)) {
    const dir = m[2] === 'more' ? 1 : -1;
    for (const v of m[1]!.match(/likes|dislikes|trusts|fears|respects/g) ?? []) score += (v === 'dislikes' || v === 'fears' ? -1 : 1) * dir;
  }
  return score > 0 ? 1 : score < 0 ? -1 : 0;
}
/** The feed: every contact's lately rows, newest first. */
export function feedOf(contacts: Contact[]) {
  return contacts.flatMap((k) => k.lately.map((l) => ({ ...l, key: k.key, name: k.name }))).sort((a, b) => b.time - a.time);
}
const HOSTILE = /bad terms|rival|adversary|enemy|nemesis|disliked|feared|dreaded|terrifying|menacing|intimidating|unnerving/i;
const initials = (name: string) => {
  const w = name.trim().split(/\s+/).filter(Boolean);
  return (w.length > 1 ? w[0]![0]! + w[1]![0]! : (w[0] ?? '?').slice(0, 2)).toUpperCase();
};
const cap = (s: string) => (s ? s[0]!.toUpperCase() + s.slice(1) : s);

// ─── per-panel state ───
interface Busy { timer: ReturnType<typeof setTimeout> }
interface S {
  list: List | null;
  contacts: Contact[] | null;
  contactsError: string;
  profiles: Map<string, Contact & { error: string }>;
  results: { term: string; results: Card[] } | null;
  busy: Map<string, Busy>;
  missed: string;
  /** Whether the Spacebook extension answered ctx.openPanel (null: not tried). */
  panel: boolean | null;
  asked: boolean;
}
const states = new WeakMap<AppCtx, S>();
const st = (ctx: AppCtx): S => {
  let s = states.get(ctx);
  if (!s) { s = { list: null, contacts: null, contactsError: '', profiles: new Map(), results: null, busy: new Map(), missed: '', panel: null, asked: false }; states.set(ctx, s); }
  return s;
};
const ask = (ctx: AppCtx, s: S) => { s.asked = true; void ctx.sendRaw('Spacebook.Get', {}); void ctx.sendRaw('Spacebook.GetContacts', {}); };
const clearBusy = (s: S) => { for (const b of s.busy.values()) clearTimeout(b.timer); s.busy.clear(); };
/** Send a write and mark it busy until the game answers with fresh data (or say where the answer went). */
const act = (ctx: AppCtx, s: S, id: string, pkg: string, data: Record<string, unknown>) => {
  if (s.busy.has(id)) return;
  s.missed = '';
  void ctx.sendRaw(pkg, data);
  const timer = setTimeout(() => {
    if (s.busy.get(id)?.timer !== timer) return;
    s.busy.delete(id);
    s.missed = T.noAnswer;
    if (ctx.top()) ctx.redraw();
  }, SB_TIMING.busyMs);
  (timer as unknown as { unref?: () => void }).unref?.();
  s.busy.set(id, { timer });
  if (ctx.top()) ctx.redraw();
};
const appOf = (st0: WristpadStatus) => st0.apps.find((a) => a.key === KEY) ?? null;
/** Why writes are off ('' when they are on): the game's own sentences. */
const readOnly = (ctx: AppCtx, s: S) => {
  const pad = ctx.status();
  if (!pad.account.mine) return T.borrowed;
  if ((s.list && s.list.cached) || pad.carrier.state !== 'linked') return T.offNet;
  return '';
};

// ─── drawing helpers ───
const NS = 'http://www.w3.org/2000/svg';
const GLYPH: Record<string, string> = {
  pen: 'M4 20h4L19 9l-4-4L4 16zm9-13 4 4',
  check: 'm5 12 4 4 10-10',
  x: 'M6 6l12 12M18 6 6 18',
  note: 'M5 4h10l4 4v12H5zM8 11h8M8 15h6',
  up: 'M12 19V6M6 12l6-6 6 6',
  down: 'M12 5v13M6 12l6 6 6-6',
  flat: 'M5 12h14',
  plus: 'M12 5v14M5 12h14',
  find: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 20 20',
  chev: 'm9 6 6 6-6 6',
  panel: 'M4 5h16v14H4zM14 5v14',
};
const glyph = (id: string) => {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', GLYPH[id] ?? GLYPH.chev!); s.append(p);
  return s as unknown as HTMLElement;
};

function draw(ctx: AppCtx, kit: AppKit, view: AppView): HTMLElement[] {
  const { h } = kit;
  const s = st(ctx);
  const pad = ctx.status();
  const app = appOf(pad);
  const k = kit.key;
  const btn = (key: string, attrs: Record<string, unknown>, ...kids: Array<Node | string | null | false>) => h('button', { type: 'button', ...k(key), ...attrs }, ...kids);
  const busy = (id: string) => s.busy.has(id);
  const label = (id: string, text: string) => (busy(id) ? T.sending : text);
  const ro = readOnly(ctx, s);

  const head = (title: string, extra: HTMLElement | null = null) => {
    const el = kit.head(title, 'spacebook');
    if (extra) el.append(extra);
    return el;
  };
  const findKey = () => btn('sb-find', { class: c('hbtn'), 'aria-label': T.requestsKey, title: T.requestsKey, 'data-testid': 'sb-find', onclick: () => go('requests') }, glyph('find'));
  const go = (screen: string, state: Record<string, unknown> = {}) => { s.missed = ''; ctx.push(screen, state); };
  const tabs = (on: 'feed' | 'people') => h('div', { class: c('seg'), role: 'tablist', 'aria-label': T.views },
    ...(['feed', 'people'] as const).map((t) => btn(`sb-tab-${t}`, { role: 'tab', class: t === on ? 'on' : '', 'aria-selected': String(t === on), 'data-testid': `sb-tab-${t}`, onclick: () => { if (t !== on) { s.missed = ''; ctx.replace(t); } } }, t === 'feed' ? T.feed : T.people)));
  /** A person's face: their photo when they have one you may see (fetched once by its token), else their initials. */
  const face = (name: string, status: string, key: string, photo: string, big = false) => {
    const u = photo ? ctx.photo(key, photo) : null;
    return h('span', { class: `${c('av')}${big ? ' big' : ''}${status === 'deceased' ? ' dead' : ''}${u ? ' ph' : ''}`, 'aria-hidden': 'true' }, u ? h('img', { src: u, alt: '', draggable: 'false' }) : initials(name));
  };
  const av = (p: { name: string; status?: string; key?: string; photo?: string }) => face(p.name, p.status ?? '', p.key ?? '', p.photo ?? '');
  /** Your own face; on your own pad it opens the photo screen. */
  const meFace = (me: { name: string; photo: string }) => face(me.name, 'online', '', me.photo, true);
  const plate = (status: string) => h('span', { class: `plate${status === 'online' ? ' on' : ''} ${c('plate')}` }, T.status[status] ?? status);
  const conn = (w: string) => (w ? h('span', { class: `${c('conn')}${HOSTILE.test(w) ? ' bad' : ''}` }, w) : null);
  const line = (...parts: Array<HTMLElement | string | null>) => {
    const kids = parts.filter((p): p is HTMLElement | string => !!p);
    return kids.flatMap((p, i) => (i ? [' · ', p] : [p]));
  };
  const fine = (text: string, testid = '') => h('p', { class: `fine ${c('fine')}`, ...(testid ? { 'data-testid': testid } : {}) }, text);
  const banner = () => [
    ro ? fine(ro, 'sb-readonly') : null,
    s.list?.cached ? fine(T.cached(kit.ago(s.list.cached)), 'sb-cached') : null,
    s.missed ? h('p', { class: `fine ${c('missed')}`, role: 'status', 'data-testid': 'sb-missed' }, s.missed) : null,
  ];
  const openContact = (key: string, card: Card | null = null) => {
    if (!key) return;
    const known = s.contacts?.find((x) => x.key === key);
    if (!known && card?.viewable) void ctx.sendRaw('Spacebook.GetProfile', { key });
    go('contact', { key, card });
  };
  const personRow = (p: Card, sub: Array<HTMLElement | string | null>, extra: HTMLElement | null, testid: string) =>
    btn(`sb-p-${testid}-${p.key}`, { class: `${c('row')} ${p.status}`, 'data-testid': `sb-${testid}`, 'data-key': p.key, 'aria-label': `${p.name}, ${T.status[p.status] ?? p.status}`, onclick: () => openContact(p.key, p) },
      av(p), h('span', { class: c('rb') }, h('b', {}, p.name), h('small', {}, ...line(...sub)), extra), plate(p.status));

  // ─── the stopped program and other states ───
  if (app && app.state !== 'running') {
    if (app.state === 'stopped') {
      s.asked = false;
      const others = pad.apps.filter((a) => a.state === 'running');
      return [kit.statusBar(), head(T.title), h('div', { class: `body ${c('body')}`, 'data-testid': 'sb-stopped' },
        h('div', { class: c('stopped'), role: 'status' }, h('span', { class: c('big') }, T.stoppedBig), h('span', {}, T.stoppedWhy),
          pad.compute ? h('span', { class: c('cu') }, kit.meter(pad.compute.total ? pad.compute.used / pad.compute.total : 0), T.compute(pad.compute.used, pad.compute.total)) : null),
        btn('sb-run', { class: `pill ${c('wide')}`, 'data-testid': 'sb-run', onclick: () => ctx.runStop(KEY, true) }, T.run),
        kit.sec(T.runningNow, others.length || undefined),
        ...(others.length ? others.map((a) => h('div', { class: 'item', 'data-testid': 'sb-running' }, h('span', { class: 'grow' }, a.title),
          btn(`sb-stop-${a.key}`, { class: 'pill ghost', 'aria-label': `${T.stop} ${a.title}`, onclick: () => ctx.runStop(a.key, false) }, T.stop))) : [fine(T.nothingRunning)]))];
    }
    return [kit.statusBar(), head(T.title), h('div', { class: 'body' }, kit.state(T.title, app.why, 'sb-blocked'))];
  }
  if (!s.asked) ask(ctx, s);
  const l = s.list;
  if (!l) return [kit.statusBar(), head(T.title), h('div', { class: 'body' }, kit.state(T.loading, '', 'sb-loading', true))];
  if (l.error) return [kit.statusBar(), head(T.title), h('div', { class: 'body' }, kit.state(T.noSignal, l.error, 'sb-error'))];

  const contacts = s.contacts ?? [];
  const others = contacts.filter((x) => !x.buddy && !l.buddies.some((b) => b.key === x.key));
  const tally = (x: Contact) => [x.notes.length ? `${x.notes.length} note${x.notes.length === 1 ? '' : 's'}` : '', x.learned.length ? `${x.learned.length} known` : ''].filter(Boolean).join(' · ');
  const knownRow = (x: Contact) => personRow(x, [conn(x.acquaintance), x.role || null], tally(x) ? h('small', { class: c('tally') }, tally(x)) : null, 'known');
  const askRow = (text: string, yes: string, onYes: () => void, testid: string) => h('div', { class: c('ask'), role: 'group', 'aria-label': text, 'data-testid': testid },
    h('span', {}, text), h('span', { class: c('btns') },
      btn(`${testid}-yes`, { class: 'pill', 'data-testid': `${testid}-yes`, onclick: () => { view.ask = null; onYes(); } }, yes),
      btn(`${testid}-no`, { class: 'pill ghost', 'data-testid': `${testid}-no`, onclick: () => { view.ask = null; ctx.redraw(); } }, T.cancel)));
  const askIs = (kind: string, key: string, id = 0) => { const a = view.ask as { kind: string; key: string; id: number } | null | undefined; return !!a && a.kind === kind && a.key === key && (a.id ?? 0) === id; };
  const setAsk = (kind: string, key: string, id = 0) => { view.ask = { kind, key, id }; ctx.redraw(); };

  const pendingBlock = (p: Card, testid: string, full: boolean) => h('div', { class: c(full ? 'reqcard' : 'req'), 'data-testid': testid, 'data-key': p.key },
    h('div', { class: c('rq') }, av(p), h('span', { class: c('rb') }, h('b', {}, p.name), h('small', {}, full ? p.blurb || T.wants : T.wants)), full ? plate(p.status) : null),
    askIs('decline', p.key) ? askRow(T.declineAsk(p.name), T.decline, () => act(ctx, s, `remove:${p.key}`, 'Spacebook.Remove', { key: p.key }), 'sb-decline-ask')
      : ro ? null : h('div', { class: c('btns') },
        btn(`sb-accept-${p.key}`, { class: 'pill', 'data-testid': 'sb-accept', 'aria-busy': busy(`accept:${p.key}`) ? 'true' : null, onclick: () => act(ctx, s, `accept:${p.key}`, 'Spacebook.Accept', { key: p.key }) }, glyph('check'), label(`accept:${p.key}`, T.accept)),
        full ? btn(`sb-decline-${p.key}`, { class: 'pill ghost', 'data-testid': 'sb-decline', onclick: () => setAsk('decline', p.key) }, glyph('x'), label(`remove:${p.key}`, T.decline))
          : btn('sb-more', { class: 'pill ghost', 'data-testid': 'sb-more', onclick: () => go('requests') }, T.more)));

  switch (view.screen) {
    case 'feed': {
      const rows = feedOf(contacts);
      return [kit.statusBar(), head(T.title, findKey()), tabs('feed'), h('div', { class: `body ${c('body')}`, 'data-testid': 'sb-feed' },
        ...banner(),
        l.pending.length ? kit.sec(T.waitingOnYou, l.pending.length) : null,
        l.pending[0] ? pendingBlock(l.pending[0], 'sb-req', false) : null,
        kit.sec(T.lately),
        s.contacts === null ? fine(T.loading) : rows.length ? h('ol', { class: c('feed') }, ...rows.map((r, i) => {
          const mood = moodOf(r.effect);
          return h('li', {}, btn(`sb-ev${i}`, { class: `${c('ev')}${mood < 0 ? ' bad' : ''}`, 'data-testid': 'sb-ev', onclick: () => openContact(r.key) },
            av({ name: r.name, key: r.key, photo: s.contacts?.find((x) => x.key === r.key)?.photo ?? '' }), h('span', { class: c('evb') }, h('span', { class: c('evt') }, h('b', {}, r.name), ` ${r.effect}`), h('small', {}, r.cause)),
            h('span', { class: c('when') }, h('span', { class: c('mood'), role: 'img', 'aria-label': mood > 0 ? T.better : mood < 0 ? T.worse : '' }, glyph(mood > 0 ? 'up' : mood < 0 ? 'down' : 'flat')), h('span', {}, r.when))));
        })) : fine(s.contactsError || T.noLately))];
    }
    case 'known':
      return [kit.statusBar(), head(T.known), h('div', { class: `body ${c('body')}`, 'data-testid': 'sb-known-all' },
        ...banner(), kit.sec(T.known, others.length), ...(others.length ? others.map(knownRow) : [fine(s.contactsError || T.noKnown)]))];
    case 'contact': {
      const key = String(view.key ?? '');
      const contact = s.contacts?.find((x) => x.key === key) ?? null;
      const prof = s.profiles.get(key) ?? null;
      const p: Contact | null = contact ?? prof ?? (view.card ? { ...(view.card as Card), learned: [], notes: [], lately: [] } : null);
      if (!p) return [kit.statusBar(), head(T.contact), h('div', { class: 'body' }, kit.state(T.loading, '', 'sb-loading', true))];
      const isBuddy = p.buddy || l.buddies.some((b) => b.key === key);
      const pending = l.pending.find((x) => x.key === key) ?? null;
      const edit = view.edit as { id: number | null; text: string } | null | undefined;
      const canNote = !ro && !!contact;
      const editor = (id: number | null, text: string) => {
        const n = h('span', { class: 'n' }, `${text.length} / ${NOTE_MAX}`);
        const ta = h('textarea', { rows: '3', maxlength: String(NOTE_MAX), 'aria-label': T.noteLabel, placeholder: T.notePlaceholder, 'data-testid': 'sb-note-text', ...k(`sb-note-ed-${id ?? 'new'}`),
          oninput: (e: Event) => { const v = (e.target as HTMLTextAreaElement).value; if (edit) edit.text = v; n.textContent = `${v.length} / ${NOTE_MAX}`; } }, text);
        const was = id === null ? '' : p.notes.find((x) => x.id === id)?.text ?? '';
        return h('div', { class: c('field') }, ta, h('span', { class: c('cnt') }, h('span', {}, T.noteLabel), n),
          h('div', { class: c('btns') },
            btn('sb-note-save', { class: 'pill', 'data-testid': 'sb-note-save', onclick: () => {
              const t = (edit?.text ?? '').trim().slice(0, NOTE_MAX);
              view.edit = null;
              if (!t || t === was.trim()) { ctx.redraw(); return; }
              if (id === null) act(ctx, s, `note:${key}`, 'Spacebook.AddNote', { key, text: t });
              else act(ctx, s, `note:${key}`, 'Spacebook.EditNote', { key, id, text: t });
            } }, glyph('check'), T.save),
            btn('sb-note-cancel', { class: 'pill ghost', 'data-testid': 'sb-note-cancel', onclick: () => { view.edit = null; ctx.redraw(); } }, T.cancel)));
      };
      return [kit.statusBar(), head(T.contact), h('div', { class: `body ${c('body')}`, 'data-testid': 'sb-contact', 'data-key': key },
        ...banner(),
        h('section', { class: c('card') }, face(p.name, p.status, key, p.photo, true),
          h('span', { class: c('mb') }, h('span', { class: c('nm') }, h('b', { 'data-testid': 'sb-contact-name' }, p.name), plate(p.status)),
            p.role ? h('span', {}, p.role) : null, conn(p.acquaintance), p.location ? h('span', { class: c('dim') }, p.location) : null)),
        prof?.error && !contact ? fine(prof.error, 'sb-profile-error') : p.blurb ? h('p', { class: c('blurb') }, p.blurb) : !p.viewable ? fine(T.privateProfile) : null,
        h('div', { class: c('btns') },
          canNote && !edit ? btn('sb-addnote', { class: 'pill', 'data-testid': 'sb-addnote', onclick: () => { view.edit = { id: null, text: '' }; ctx.redraw(); } }, glyph('note'), label(`note:${key}`, T.addNote)) : null,
          isBuddy ? h('span', { class: `plate ${c('plate')}` }, T.isBuddy)
            : pending && !ro ? btn(`sb-accept-${key}`, { class: 'pill ghost', 'data-testid': 'sb-accept', onclick: () => act(ctx, s, `accept:${key}`, 'Spacebook.Accept', { key }) }, glyph('check'), label(`accept:${key}`, T.accept))
              : !ro ? btn('sb-addbuddy', { class: 'pill ghost', 'data-testid': 'sb-addbuddy', onclick: () => act(ctx, s, `add:${key}`, 'Spacebook.Add', { key }) }, glyph('plus'), label(`add:${key}`, T.addBuddy)) : null),
        edit && edit.id === null ? editor(null, edit.text) : null,
        kit.sec(T.whatYouKnow),
        ...(p.learned.length ? p.learned.map((x) => h('div', { class: c('kv'), 'data-testid': 'sb-learned' }, h('span', { class: 'k' }, x.label || cap(x.field)), h('span', { class: 'v' }, x.value, T.source[x.source] ? h('small', {}, T.source[x.source]!) : null))) : [fine(T.knowNothing)]),
        p.lately.length ? kit.sec(T.lately, p.lately.length) : null,
        p.lately.length ? h('ol', { class: `${c('feed')} tight` }, ...p.lately.map((x) => {
          const mood = moodOf(x.effect);
          return h('li', { 'data-testid': 'sb-lately' }, h('div', { class: `${c('ev')}${mood < 0 ? ' bad' : ''}` }, h('span', { class: c('evb') }, h('span', { class: c('evt') }, cap(x.effect)), h('small', {}, x.cause)),
            h('span', { class: c('when') }, h('span', { class: c('mood'), role: 'img', 'aria-label': mood > 0 ? T.better : mood < 0 ? T.worse : '' }, glyph(mood > 0 ? 'up' : mood < 0 ? 'down' : 'flat')), h('span', {}, x.when))));
        })) : null,
        contact ? kit.sec(T.yourNotes, p.notes.length) : null,
        ...(contact ? (p.notes.length ? p.notes.map((n) => edit && edit.id === n.id ? editor(n.id, edit.text)
          : h('div', { class: c('note'), 'data-testid': 'sb-note', 'data-id': String(n.id) }, h('p', {}, n.text),
            askIs('delnote', key, n.id) ? askRow(T.deleteAsk, T.delete, () => act(ctx, s, `note:${key}`, 'Spacebook.DeleteNote', { key, id: n.id }), 'sb-delnote-ask')
              : h('div', { class: c('nf') }, h('span', { class: c('dim') }, [kit.ago(n.time) ? `${kit.ago(n.time) === 'now' ? 'just now' : `${kit.ago(n.time)} ago`}` : '', n.edited ? T.edited : ''].filter(Boolean).join(' · ')),
                canNote && !edit ? h('span', {}, btn(`sb-edit-${n.id}`, { class: 'txt', 'data-testid': 'sb-note-edit', onclick: () => { view.edit = { id: n.id, text: n.text }; ctx.redraw(); } }, T.edit),
                  btn(`sb-del-${n.id}`, { class: 'txt', 'data-testid': 'sb-note-delete', onclick: () => setAsk('delnote', key, n.id) }, T.delete)) : null)))
          : [fine(T.noNotes)]) : []),
        isBuddy && !ro ? (askIs('remove', key) ? askRow(T.removeAsk(p.name), T.remove, () => act(ctx, s, `remove:${key}`, 'Spacebook.Remove', { key }), 'sb-remove-ask')
          : btn('sb-remove', { class: `txt ${c('remove')}`, 'data-testid': 'sb-remove', onclick: () => setAsk('remove', key) }, label(`remove:${key}`, T.removeBuddy))) : null)];
    }
    case 'requests': {
      const term = String(view.term ?? '');
      const res = s.results;
      const search = () => { const t = String(view.term ?? '').trim(); if (t) { s.missed = ''; void ctx.sendRaw('Spacebook.Search', { term: t }); } };
      return [kit.statusBar(), head(T.requests), h('div', { class: `body ${c('body')}`, 'data-testid': 'sb-requests' },
        ...banner(),
        kit.sec(T.askingYou, l.pending.length),
        ...(l.pending.length ? l.pending.map((p) => pendingBlock(p, 'sb-reqcard', true)) : [fine(T.noRequests)]),
        kit.sec(T.findSomeone),
        h('div', { class: c('search'), role: 'search' },
          glyph('find'),
          h('input', { type: 'search', value: term, 'aria-label': T.searchLabel, placeholder: T.searchLabel, 'data-testid': 'sb-term', ...k('sb-term'),
            oninput: (e: Event) => { view.term = (e.target as HTMLInputElement).value; },
            onkeydown: (e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); search(); } } }),
          btn('sb-search', { class: 'pill', 'data-testid': 'sb-search', onclick: () => search() }, T.search)),
        res ? fine(res.results.length ? T.results(res.results.length, res.term) : T.noResults(res.term), 'sb-results') : null,
        ...(res ? res.results.map((r) => h('div', { class: `${c('res')} ${r.status}`, 'data-testid': 'sb-result', 'data-key': r.key },
          btn(`sb-r-${r.key}`, { class: c('resopen'), 'aria-label': r.name, onclick: () => openContact(r.key, r) }, av(r), h('span', { class: c('rb') }, h('b', {}, r.name), h('small', {}, r.blurb || r.role))),
          r.buddy ? h('span', { class: `plate ${c('plate')}` }, T.isBuddy) : ro ? null
            : btn(`sb-add-${r.key}`, { class: 'pill ghost', 'data-testid': 'sb-add', 'aria-label': T.addLabel(r.name), onclick: () => act(ctx, s, `add:${r.key}`, 'Spacebook.Add', { key: r.key }) }, glyph('plus'), label(`add:${r.key}`, T.add)))) : []),
        fine(T.searchFine))];
    }
    case 'compose': {
      const me = l.self;
      const draft = typeof view.draft === 'string' ? view.draft : me.blurb;
      const prev = h('span', { class: c('blurb') }, draft || T.noBlurb);
      const n = h('span', { class: 'n' }, `${draft.length} / ${BLURB_MAX}`);
      const sw = (id: string, on: boolean, title: string, yes: string, no: string, pkg: string, field: string) =>
        btn(`sb-sw-${id}`, { class: c('sw'), role: 'switch', 'aria-checked': String(on), 'data-testid': `sb-sw-${id}`, disabled: ro ? true : null, 'aria-busy': busy(id) ? 'true' : null, onclick: () => { if (!ro) act(ctx, s, id, pkg, { [field]: !on }); } },
          h('span', { class: c('rb') }, h('b', {}, title), h('small', {}, busy(id) ? T.sending : on ? yes : no)), h('span', { class: `${c('tog')}${on ? ' on' : ''}`, 'aria-hidden': 'true' }, h('i', {})));
      return [kit.statusBar(), head(T.yourProfile), h('div', { class: `body ${c('body')}`, 'data-testid': 'sb-compose' },
        ...banner(),
        kit.sec(T.howSeen),
        h('section', { class: `${c('card')} prev` }, ro ? meFace(me) : btn('sb-photo', { class: c('phbtn'), 'data-testid': 'sb-photo', 'aria-label': T.changePhoto, title: T.changePhoto, onclick: () => ctx.pickPhoto() }, meFace(me), h('span', { class: c('phcam'), 'aria-hidden': 'true' }, kit.icon('camera'))), h('span', { class: c('mb') }, h('span', { class: c('nm') }, h('b', {}, me.name), plate('online')), prev)),
        kit.sec(T.blurb),
        h('label', { class: c('field') },
          h('textarea', { rows: '2', maxlength: String(BLURB_MAX), 'aria-label': T.blurb, 'data-testid': 'sb-blurb', disabled: ro ? true : null, ...k('sb-blurb'),
            oninput: (e: Event) => { const v = (e.target as HTMLTextAreaElement).value; view.draft = v; n.textContent = `${v.length} / ${BLURB_MAX}`; prev.textContent = v || T.noBlurb; } }, draft),
          h('span', { class: c('cnt') }, h('span', {}, T.shownUnder), n)),
        ro ? null : h('div', { class: c('btns') },
          btn('sb-blurb-save', { class: 'pill', 'data-testid': 'sb-blurb-save', onclick: () => { const t = String(view.draft ?? me.blurb).trim().slice(0, BLURB_MAX); if (t !== me.blurb) act(ctx, s, 'blurb', 'Spacebook.SetBlurb', { blurb: t }); } }, glyph('check'), label('blurb', T.saveBlurb)),
          btn('sb-blurb-clear', { class: 'pill ghost', 'data-testid': 'sb-blurb-clear', onclick: () => { view.draft = ''; if (me.blurb) act(ctx, s, 'blurb', 'Spacebook.SetBlurb', { blurb: '' }); else ctx.redraw(); } }, T.clear)),
        kit.sec(T.whoCanSee),
        sw('public', me.public, T.publicProfile, T.publicOn, T.publicOff, 'Spacebook.SetPublic', 'public'),
        sw('share', me.share_friends, T.share, T.shareOn, T.shareOff, 'Spacebook.SetShareFriends', 'share'))];
    }
    default: {
      const me = l.self;
      const first = l.pending[0];
      const known = others.slice(0, 3);
      return [kit.statusBar(), head(T.title, findKey()), tabs('people'), h('div', { class: `body ${c('body')}`, 'data-testid': 'sb-people' },
        ...banner(),
        btn('sb-me', { class: c('me'), 'data-testid': 'sb-me', 'aria-label': T.editProfile, onclick: () => go('compose', { draft: me.blurb }) },
          meFace(me),
          h('span', { class: c('mb') }, h('b', {}, me.name),
            h('span', { class: c('plates') }, h('span', { class: `plate ${c('plate')}` }, me.public ? T.isPublic : T.isPrivate), h('span', { class: `plate ${c('plate')}` }, me.share_friends ? T.friendsShared : T.friendsHidden)),
            h('span', { class: c('dim') }, me.blurb || T.noBlurb)),
          h('span', { class: c('go') }, glyph('pen'))),
        first ? btn('sb-strip', { class: c('strip'), 'data-testid': 'sb-strip', onclick: () => go('requests') },
          av(first), h('span', { class: c('rb') }, h('b', {}, first.name), h('small', {}, T.wants)), h('span', { class: c('count') }, String(l.pending.length)), glyph('chev')) : null,
        kit.sec(T.buddies, l.buddies.length),
        ...(l.buddies.length ? l.buddies.map((b) => personRow(b, [conn(b.acquaintance), b.location || b.role || null], null, 'buddy')) : [fine(T.noBuddies)]),
        kit.sec(T.known, s.contacts ? others.length : undefined),
        ...(s.contacts === null ? [fine(T.loading)] : known.length ? known.map(knownRow) : [fine(s.contactsError || T.noKnown)]),
        others.length > known.length ? btn('sb-seeall', { class: `txt ${c('more')}`, 'data-testid': 'sb-seeall', onclick: () => go('known') }, T.seeAll) : null,
        s.panel === false ? null : btn('sb-panel', { class: `txt ${c('panel')}`, 'data-testid': 'sb-panel', onclick: () => {
          void ctx.openPanel(KEY).then((ok) => { if (!ok) { s.panel = false; ctx.toast(T.title, T.noPanel); if (ctx.top()) ctx.redraw(); } else s.panel = true; });
        } }, glyph('panel'), T.openPanel))];
    }
  }
}

const CSS = `
.wp .spacebook-body{padding-top:6px}
.wp .spacebook-body .sec:first-child{margin-top:4px}
.wp .spacebook-hbtn{width:44px;height:44px;display:grid;place-items:center;flex:none}
.wp .spacebook-seg{display:flex;flex:none;border-bottom:1px solid var(--wp-dim)}
.wp .spacebook-seg button{flex:1;min-height:44px;text-align:center;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .spacebook-seg button.on{color:var(--wp-lcd-hi);box-shadow:inset 0 -2px 0 var(--wp-lcd-hi)}
.wp .spacebook-fine{margin:6px 0 0}
.wp .spacebook-missed{font-size:12px;margin:6px 0 0;color:var(--wp-lcd-hi)}
.wp .spacebook-dim{color:var(--wp-dim);font-size:12px}
.wp .spacebook-av{width:38px;height:38px;flex:none;display:grid;place-items:center;border:1px solid var(--wp-dim);font-size:13px;letter-spacing:.04em;color:var(--wp-lcd-hi);background:repeating-linear-gradient(0deg,color-mix(in srgb,var(--wp-lcd) 10%,transparent) 0 2px,transparent 2px 4px)}
.wp .spacebook-av.big{width:56px;height:56px;font-size:17px}
.wp .spacebook-av.ph{padding:0;overflow:hidden}
.wp .spacebook-av.ph img{width:100%;height:100%;object-fit:cover;display:block;filter:sepia(.35) saturate(.8) contrast(1.05)}
.wp .spacebook-phbtn{position:relative;flex:none;display:block;padding:0}
.wp .spacebook-phbtn:hover .spacebook-av,.wp .spacebook-phbtn:focus-visible .spacebook-av{border-color:var(--wp-lcd)}
.wp .spacebook-phcam{position:absolute;right:-4px;bottom:-4px;width:22px;height:22px;display:grid;place-items:center;color:var(--wp-lcd-hi);background:var(--wp-lcd-bg2);border:1px solid var(--wp-dim)}
.wp .spacebook-phcam .ic{width:14px;height:14px}
.wp .spacebook-av.dead{text-decoration:line-through;opacity:.6}
.wp .spacebook-plate{flex:none}
.wp .spacebook-conn{color:var(--wp-lcd-hi)}
.wp .spacebook-conn.bad{color:var(--wp-led-r1)}
.wp .spacebook-row{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:5px 0;border-bottom:1px dashed var(--wp-faint);text-align:left}
.wp .spacebook-row.offline .spacebook-av,.wp .spacebook-row.offline b,.wp .spacebook-row.unknown b{opacity:.7}
.wp .spacebook-rb{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.wp .spacebook-rb b{font-weight:400;font-size:14px;color:var(--wp-lcd-hi);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wp .spacebook-rb small{font-size:12px;color:var(--wp-dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wp .spacebook-tally{color:var(--wp-faint)!important}
.wp .spacebook-me{display:flex;align-items:center;gap:12px;width:100%;min-height:68px;padding:8px 10px;border:1px solid var(--wp-faint);text-align:left}
.wp .spacebook-mb{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;font-size:13px}
.wp .spacebook-me .spacebook-mb>b{font-weight:500;font-size:15px;color:var(--wp-lcd-hi)}
.wp .spacebook-plates{display:flex;gap:6px;flex-wrap:wrap}
.wp .spacebook-go{width:44px;height:44px;display:grid;place-items:center;flex:none;color:var(--wp-lcd-hi)}
.wp .spacebook-strip{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;margin-top:8px;padding:6px 8px;border:1px solid var(--wp-lcd-hi);background:color-mix(in srgb,var(--wp-lcd-hi) 8%,transparent);text-align:left}
.wp .spacebook-strip small{color:var(--wp-lcd-hi)!important}
.wp .spacebook-count{min-width:22px;height:22px;display:grid;place-items:center;flex:none;background:var(--wp-lcd-hi);color:var(--wp-lcd-bg);font-size:12px;text-shadow:none}
.wp .spacebook-more,.wp .spacebook-panel{display:flex;align-items:center;gap:6px;margin-top:4px}
.wp .spacebook-panel{margin-top:12px}
.wp .spacebook-req,.wp .spacebook-reqcard{display:flex;flex-direction:column;gap:6px;padding:8px;margin-top:6px;border:1px solid var(--wp-lcd-hi);background:color-mix(in srgb,var(--wp-lcd-hi) 8%,transparent)}
.wp .spacebook-rq{display:flex;align-items:center;gap:10px}
.wp .spacebook-btns{display:flex;gap:8px;margin-top:8px;align-items:center}
.wp .spacebook-btns .pill{flex:1}
.wp .spacebook-req .spacebook-btns,.wp .spacebook-reqcard .spacebook-btns{margin-top:0}
.wp .spacebook-ask{display:flex;flex-direction:column;gap:6px;padding:8px 0;font-size:13px;color:var(--wp-lcd-hi)}
.wp .spacebook-ask .spacebook-btns{margin-top:0}
.wp .spacebook-feed{list-style:none;margin:0;padding:0}
.wp .spacebook-feed li{border-bottom:1px dashed var(--wp-faint)}
.wp .spacebook-ev{display:grid;grid-template-columns:38px 1fr auto;gap:10px;align-items:start;width:100%;min-height:52px;padding:7px 0;text-align:left}
.wp .spacebook-feed.tight .spacebook-ev{grid-template-columns:1fr auto;min-height:44px;padding:5px 0}
.wp .spacebook-evb{display:flex;flex-direction:column;gap:2px;min-width:0}
.wp .spacebook-evt{font-size:13px;line-height:1.3}
.wp .spacebook-evt b{font-weight:500;color:var(--wp-lcd-hi)}
.wp .spacebook-evb small{font-size:12px;color:var(--wp-dim)}
.wp .spacebook-when{display:flex;flex-direction:column;align-items:flex-end;gap:2px;font-size:12px;color:var(--wp-faint);white-space:nowrap}
.wp .spacebook-mood{display:grid;place-items:center;color:var(--wp-lcd-hi)}
.wp .spacebook-mood .ic{width:14px;height:14px}
.wp .spacebook-ev.bad .spacebook-mood{color:var(--wp-led-r1)}
.wp .spacebook-card{display:flex;gap:12px;align-items:center;padding:10px;border:1px solid var(--wp-faint)}
.wp .spacebook-nm{display:flex;align-items:center;gap:8px;justify-content:space-between}
.wp .spacebook-nm b{font-weight:500;font-size:17px;color:var(--wp-lcd-hi);text-transform:uppercase;letter-spacing:.06em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wp .spacebook-blurb{font-size:13px;overflow-wrap:anywhere}
.wp p.spacebook-blurb{margin:8px 0 0}
.wp .spacebook-kv{display:grid;grid-template-columns:76px 1fr;gap:8px;padding:6px 0;font-size:13px;border-bottom:1px dashed var(--wp-faint)}
.wp .spacebook-kv .k{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim);padding-top:1px}
.wp .spacebook-kv .v small{display:block;font-size:12px;color:var(--wp-faint)}
.wp .spacebook-note{border:1px dashed var(--wp-dim);padding:8px 10px 0;margin-top:4px}
.wp .spacebook-note p{margin:0;font-size:14px;white-space:pre-wrap;overflow-wrap:anywhere}
.wp .spacebook-nf{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:44px}
.wp .spacebook-remove{margin-top:12px}
.wp .spacebook-search{display:flex;align-items:center;gap:8px;min-height:46px;padding:0 0 0 10px;border:1px solid var(--wp-dim)}
.wp .spacebook-search input{flex:1;min-width:0;min-height:44px;background:none;border:0;color:var(--wp-lcd-hi);font:inherit;font-size:15px;outline:none;padding:0}
.wp .spacebook-search .pill{border-width:0 0 0 1px}
.wp .spacebook-search .ic{width:18px;height:18px;color:var(--wp-dim)}
.wp .spacebook-res{display:flex;align-items:center;gap:8px;border-bottom:1px dashed var(--wp-faint)}
.wp .spacebook-resopen{flex:1;min-width:0;display:flex;align-items:center;gap:10px;min-height:52px;text-align:left}
.wp .spacebook-res.offline .spacebook-av,.wp .spacebook-res.offline b{opacity:.65}
.wp .spacebook-field{display:flex;flex-direction:column;margin-top:6px;padding:8px 10px 6px;border:1px solid var(--wp-lcd-hi)}
.wp .spacebook-field textarea{resize:none;background:none;border:0;color:var(--wp-lcd-hi);font:inherit;font-size:15px;line-height:1.35;outline:none;padding:0;caret-color:var(--wp-lcd-hi)}
.wp .spacebook-cnt{display:flex;justify-content:space-between;margin-top:4px;padding-top:4px;border-top:1px dashed var(--wp-faint);font-size:12px;color:var(--wp-faint)}
.wp .spacebook-cnt .n{color:var(--wp-dim);font-variant-numeric:tabular-nums}
.wp .spacebook-sw{display:flex;align-items:center;gap:10px;width:100%;min-height:56px;padding:6px 0;border-bottom:1px dashed var(--wp-faint);text-align:left}
.wp .spacebook-sw:disabled{opacity:.6}
.wp .spacebook-tog{width:46px;height:24px;flex:none;display:flex;padding:2px;border:1px solid var(--wp-dim)}
.wp .spacebook-tog i{display:block;width:18px;height:18px;background:var(--wp-faint)}
.wp .spacebook-tog.on{justify-content:flex-end;border-color:var(--wp-lcd-hi)}
.wp .spacebook-tog.on i{background:var(--wp-lcd-hi);box-shadow:0 0 6px var(--wp-lcd-hi)}
.wp .spacebook-stopped{display:flex;flex-direction:column;gap:6px;padding:16px 4px;font-size:13px;text-align:center;align-items:center}
.wp .spacebook-big{font-size:20px;letter-spacing:.2em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .spacebook-cu{font-size:12px;color:var(--wp-dim)}
.wp .spacebook-wide{width:100%}
.wp .spacebook-body .pill .ic,.wp .spacebook-body .txt .ic{width:16px;height:16px}
`;

export const app: AppModule = {
  keys: [KEY],
  title: 'Spacebook',
  supports: ['Spacebook 1'],
  inbound: ['Spacebook.List', 'Spacebook.Contacts', 'Spacebook.Contact', 'Spacebook.Profile', 'Spacebook.Results'],
  actions: [],
  css: CSS,
  restorable: true,
  open(ctx) {
    const s = st(ctx);
    s.missed = '';
    // Fresh data on every open: the first draw of a running program asks (Spacebook.Get + GetContacts) once.
    s.asked = false;
    ctx.push('people');
    return true;
  },
  render: (ctx, kit, view) => draw(ctx, kit, view),
  receive(ctx, pkg, data) {
    const s = st(ctx);
    switch (pkg) {
      case 'Spacebook.List': {
        const l = listOf(data);
        if (!l) return;
        const keys = (x: List | null) => (x ? x.buddies.map((b) => b.key).sort().join('|') : '');
        const changed = !!s.list && keys(s.list) !== keys(l);
        s.list = l;
        clearBusy(s);
        // A buddy came or went: the contacts' buddy flags are stale.
        if (changed && s.contacts) void ctx.sendRaw('Spacebook.GetContacts', {});
        break;
      }
      case 'Spacebook.Contacts': {
        const o = obj(data);
        s.contacts = arr(o.contacts).map(contactOf).filter((x): x is Contact => !!x);
        s.contactsError = str(o.error);
        break;
      }
      case 'Spacebook.Contact': {
        const k = contactOf(data);
        if (!k) return;
        if (s.contacts) { const i = s.contacts.findIndex((x) => x.key === k.key); if (i >= 0) s.contacts[i] = k; else s.contacts.push(k); }
        if (s.profiles.has(k.key)) s.profiles.set(k.key, { ...k, error: '' });
        clearBusy(s);
        break;
      }
      case 'Spacebook.Profile': {
        const k = contactOf(data);
        if (!k) return;
        s.profiles.set(k.key, { ...k, error: str(obj(data).error) });
        break;
      }
      case 'Spacebook.Results': {
        const o = obj(data);
        s.results = { term: str(o.term), results: arr(o.results).map(cardOf).filter((x): x is Card => !!x) };
        break;
      }
      default: return;
    }
    if (ctx.top()) ctx.redraw();
  },
};
