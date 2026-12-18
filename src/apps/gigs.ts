/**
 * The Gigs app on the pad (program key `gigs`): what `=gigs` / `=jobs` shows, drawn on the wristpad's screen as the
 * canvas design (wristpad-mock App-gigs.html) has it: the claims you hold, each with its detail rows and a tally for the
 * multi-step ones, and the introductions still being judged, as journal notes. Browsing and claiming stay on gig
 * terminals, as in the game. Dropping a claim is offered only where the game allows it: at a gig terminal in the room,
 * where the pad types the terminal's own `=abandon <ref> confirm` after showing what it costs.
 *
 *   out  Wristpad.GigsGet {}        ask for the list (the pad's gates as =gigs; at most one every 2 s)
 *   in   Wristpad.GigsList {mine, terminal, claims, intros}
 *          mine      the pad's account is yours (a pad set to someone else shows THEIR gigs, as =gigs does)
 *          terminal  a gig terminal in the room takes =abandon (only when mine)
 *          claims    [{ref, name, state: claimed|carrying, rows: [{label, value}], urgent, warning, tally?: {label, done, total}}]
 *                    rows: the =show rows, in the game's words; warning: what walking out costs ('' = nothing)
 *          intros    [{title, kind: introduction|word, name, paras: [..]}]  the journal notes =gigs prints
 *   out  Wristpad.GigsAbandon {ref} after the confirm step: the game types =abandon <ref> confirm on the terminal
 *        Wristpad.Result {action: 'gigsget' | 'gigsabandon', ok, text}  a refusal in the game's words ('' when the main
 *          window already said why); gigsabandon ok: "Abandoned <ref>.", and a fresh GigsList follows.
 *
 * Screens (AppView.screen): `list` (claims + introductions, or Nothing outstanding), `claim` (one claim's rows),
 * `intro` (one introduction), `drop` (the confirm step before walking out), and the stopped state drawn over any of them.
 *
 * Game text is only ever set as text, never as markup.
 */
import { clean, glyphOf } from '../model';
import type { WristpadApp } from '../types';
import type { AppCtx, AppKit, AppModule, AppView } from './types';

// ─── the Wristpad.GigsList shape, normalized ───
export interface GigRow { label: string; value: string }
export interface GigTally { label: string; done: number; total: number }
export interface GigClaim { ref: string; name: string; state: 'claimed' | 'carrying'; rows: GigRow[]; urgent: boolean; warning: string; tally: GigTally | null }
export interface GigIntro { title: string; kind: 'introduction' | 'word'; name: string; paras: string[] }
export interface GigsList { mine: boolean; terminal: boolean; claims: GigClaim[]; intros: GigIntro[] }

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const txt = (v: unknown) => clean(typeof v === 'string' || typeof v === 'number' ? String(v) : '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim();
const int = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);

export function rowOf(v: unknown): GigRow | null {
  if (!isObj(v)) return null;
  const label = txt(v.label), value = txt(v.value);
  return label || value ? { label, value } : null;
}

export function tallyOf(v: unknown, rows: GigRow[] = []): GigTally | null {
  if (isObj(v) && int(v.total) > 0) return { label: txt(v.label), done: Math.min(int(v.done), int(v.total)), total: int(v.total) };
  // An older game without the tally key: the first row that reads "N / M".
  for (const r of rows) {
    const m = /^(\d+) \/ (\d+)$/.exec(r.value);
    if (m && Number(m[2]) > 0) return { label: r.label, done: Math.min(Number(m[1]), Number(m[2])), total: Number(m[2]) };
  }
  return null;
}

export function claimOf(v: unknown): GigClaim | null {
  if (!isObj(v)) return null;
  const ref = txt(v.ref).toUpperCase();
  if (!ref) return null;
  const rows = (Array.isArray(v.rows) ? v.rows : []).map(rowOf).filter((r): r is GigRow => !!r);
  return { ref, name: txt(v.name) || ref, state: txt(v.state) === 'carrying' ? 'carrying' : 'claimed', rows, urgent: v.urgent === true, warning: txt(v.warning), tally: tallyOf(v.tally, rows) };
}

export function introOf(v: unknown): GigIntro | null {
  if (!isObj(v)) return null;
  const title = txt(v.title);
  const paras = (Array.isArray(v.paras) ? v.paras : []).map(txt).filter(Boolean);
  if (!title && !paras.length) return null;
  const kind = txt(v.kind) === 'word' || /^My word: /.test(title) ? 'word' : 'introduction';
  const name = txt(v.name) || title.replace(/^[^:]*: /, '');
  return { title: title || name, kind, name, paras };
}

export function listOf(data: unknown): GigsList | null {
  if (!isObj(data) || !Array.isArray(data.claims)) return null;
  const mine = data.mine !== false;
  return {
    mine,
    terminal: mine && data.terminal === true,
    claims: data.claims.map(claimOf).filter((c): c is GigClaim => !!c),
    intros: (Array.isArray(data.intros) ? data.intros : []).map(introOf).filter((i): i is GigIntro => !!i),
  };
}

/** "a handsome man @ Eminescu Library [V-6T15]" -> who + "Eminescu Library · V-6T15"; anything else stays whole. */
export function placeOf(value: string): { who: string; where: string } {
  const m = /^(.*?) @ (.*?)(?: \[([^\]]+)\])?$/.exec(value);
  if (!m) return { who: value, where: '' };
  return { who: m[1]!, where: [m[2], m[3]].filter(Boolean).join(' · ') };
}

const WHERE_CLAIMED = ['Pick up from', 'Reports to', 'Report to', 'Site', 'Where', 'Deliver to'];
/** The card's one line of where: carrying, who it goes to; else where the work starts. */
export function whereOf(c: GigClaim): string {
  const find = (labels: string[]) => { for (const l of labels) { const r = c.rows.find((x) => x.label.toLowerCase() === l.toLowerCase()); if (r) return r; } return null; };
  if (c.state === 'carrying') {
    const r = find(['Deliver to', 'Return to', 'Bring to']);
    if (r) return `${r.label} ${placeOf(r.value).who}`;
  }
  const r = find(WHERE_CLAIMED);
  if (!r) return '';
  const p = placeOf(r.value);
  return p.where ? p.where.split(' · ')[0]! : p.who;
}
const rowVal = (c: GigClaim, label: string) => c.rows.find((r) => r.label.toLowerCase() === label.toLowerCase())?.value ?? '';

/** The introduction's one-line summary: the sentence with the days left, as the journal words it. */
export function introLine(i: GigIntro): string {
  const last = i.paras.at(-1) ?? '';
  return /^[^.]*\./.exec(last)?.[0] ?? last;
}

// ─── copy (sentence case; the game's own words where it has them; the rest is DRAFT) ───
const C = {
  title: 'Gigs',
  claims: 'Claims',
  intros: 'Introductions',
  none: 'Nothing outstanding',
  noneWhy: 'You hold no claims right now. Gig terminals list open work.',
  footList: 'New work is listed on gig terminals, or comes from people who ask. Drop a claim at a terminal.',
  footEmpty: 'Claims you take at a terminal show up here, with who wants it done and how far along you are.',
  footTerminal: 'You are at a gig terminal: open a claim to drop it here.',
  footClaim: 'To walk out on it, go to a gig terminal. It tells you what dropping it costs first.',
  footOthers: "This pad is set to someone else's account: these are their gigs.",
  footOthersClaim: 'Only they can walk out on it.',
  loading: 'Loading',
  refusedFoot: "Your pad didn't answer",
  noAnswer: "Your pad didn't answer. Your main window says why.",
  retry: 'Try again',
  plate: { claimed: 'claimed', carrying: 'carrying' } as Record<string, string>,
  introKind: { introduction: 'Introduction', word: 'My word' } as Record<string, string>,
  judged: 'being judged',
  abandon: 'Abandon',
  abandonHead: (ref: string) => `Abandon ${ref}`,
  freeDrop: 'Dropping this one costs you nothing.',
  goAnyway: 'Walk away anyway',
  keep: 'Keep it',
  dropping: 'Typing at the terminal',
  dropFailed: "It didn't go through. Your main window says why.",
  gone: 'That claim is no longer yours.',
  stopped: 'Program stopped',
  stoppedWhy: (t: string) => `The ${t} program is stopped.`,
  run: (t: string) => `Run ${t}`,
  runningNow: 'Running now',
  stop: 'Stop',
  nothingRunning: 'Nothing else is running.',
  tallyLabel: (t: GigTally) => `${t.label}: ${t.done} of ${t.total}`,
};

// ─── state per session ───
type ListV = AppView & { screen: 'list' };
type ClaimV = AppView & { screen: 'claim'; ref: string };
type IntroV = AppView & { screen: 'intro'; i: number };
type DropV = AppView & { screen: 'drop'; ref: string; pending: boolean; err: string };
type GigsView = ListV | ClaimV | IntroV | DropV;

interface Sess { list: GigsList | null; pending: boolean; err: string; refused: boolean; asked: boolean; badge: number }
const sessions = new Map<string, Sess>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();
const dropTimers = new Map<string, ReturnType<typeof setTimeout>>();
const lastSent = new Map<string, number>();
/** Gaps: the game takes one Get every 2 s; a list that never comes stops looking busy after giveUp. */
export const WAIT = { gap: 2100, giveUp: 15000, dropGiveUp: 30000 };
const timer = (fn: () => void, ms: number) => { const t = setTimeout(fn, ms); (t as unknown as { unref?: () => void }).unref?.(); return t; };

const sessOf = (sid: string): Sess => sessions.get(sid) ?? sessions.set(sid, { list: null, pending: false, err: '', refused: false, asked: false, badge: -1 }).get(sid)!;

/** Forget every session's list and timers (tests). */
export function resetGigs() {
  for (const t of [...timers.values(), ...dropTimers.values()]) clearTimeout(t);
  timers.clear(); dropTimers.clear(); sessions.clear(); lastSent.clear();
}

const appOf = (ctx: AppCtx): WristpadApp | null => { try { return ctx.status().apps.find((a) => a.key === 'gigs') ?? null; } catch { return null; } };

/** Ask the game for the list: never inside its 2 s window (the send waits out the rest). */
function ask(ctx: AppCtx) {
  const sid = ctx.sid;
  if (!sid) return;
  const s = sessOf(sid);
  if (s.pending) return;
  s.pending = true; s.asked = true;
  const was = timers.get(sid);
  if (was) clearTimeout(was);
  const go = () => {
    lastSent.set(sid, Date.now());
    void ctx.send('GigsGet', {});
    timers.set(sid, timer(() => { timers.delete(sid); s.pending = false; ctx.redraw(); }, WAIT.giveUp));
  };
  const wait = WAIT.gap - (Date.now() - (lastSent.get(sid) ?? 0));
  if (wait > 0) timers.set(sid, timer(go, wait)); else go();
}

/** The game sends a fresh list by itself (after a drop): look busy until it comes, without asking again. */
function expect(ctx: AppCtx) {
  const sid = ctx.sid;
  if (!sid) return;
  const s = sessOf(sid);
  s.pending = true; s.asked = true;
  const was = timers.get(sid);
  if (was) clearTimeout(was);
  timers.set(sid, timer(() => { timers.delete(sid); s.pending = false; ctx.redraw(); }, WAIT.giveUp));
}

function settle(sid: string) {
  const t = timers.get(sid);
  if (t) { clearTimeout(t); timers.delete(sid); }
}

// ─── drawing ───
const SVG = 'http://www.w3.org/2000/svg';
const GLYPH: Record<string, string> = {
  pin: 'M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z M14.2 10a2.2 2.2 0 1 1-4.4 0a2.2 2.2 0 1 1 4.4 0',
  hand: 'M4 12h4l3-3h4l-2 3h3l3 3-4 4H8l-4-3z',
  book: 'M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4z M20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z',
  term: 'M3 4h18v13H3z M7 9l3 2-3 2 M12 13h4 M9 21h6',
};
/** The design's own small glyphs (pin, hand, book, terminal), drawn here: the pad's icon set lacks them. */
function glyph(k: string): Element {
  const s = document.createElementNS(SVG, 'svg');
  s.setAttribute('class', 'ic'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(SVG, 'path');
  p.setAttribute('d', GLYPH[k] ?? '');
  s.append(p);
  return s;
}

function tallyBar(kit: AppKit, t: GigTally): HTMLElement {
  const { h } = kit;
  const segs = t.total <= 12;
  return h('span', { class: 'gigs-tally', 'data-testid': 'gigs-tally', role: 'img', 'aria-label': C.tallyLabel(t) },
    segs ? h('span', { class: 'bar', 'aria-hidden': 'true' }, ...Array.from({ length: t.total }, (_, i) => h('i', { class: i < t.done ? 'on' : '' }))) : kit.meter(t.done / t.total),
    h('span', { 'aria-hidden': 'true' }, `${t.done} / ${t.total} ${t.label.toLowerCase()}`));
}

function card(ctx: AppCtx, kit: AppKit, c: GigClaim): HTMLElement {
  const { h } = kit;
  const where = whereOf(c), pay = rowVal(c, 'Pay'), left = rowVal(c, 'Status');
  return h('button', { ...kit.key(`gig-${c.ref}`), class: `gigs-card${c.state === 'carrying' ? ' carry' : ''}`, type: 'button', 'data-testid': 'gigs-card', 'data-ref': c.ref,
    onclick: () => ctx.push('claim', { ref: c.ref }) },
  h('span', { class: 't' }, h('b', {}, c.name), h('span', { class: 'ref' }, c.ref), h('span', { class: `plate${c.state === 'carrying' ? ' on' : ''}` }, C.plate[c.state])),
  where ? h('span', { class: 'l' }, glyph(c.state === 'carrying' ? 'hand' : 'pin'), h('span', {}, where)) : null,
  c.tally ? tallyBar(kit, c.tally) : null,
  pay || left ? h('span', { class: 'm' }, pay ? h('span', { class: 'pay' }, pay) : null, left ? h('span', { class: `left${c.urgent ? ' hot' : ''}`, 'data-testid': 'gigs-left' }, left) : null) : null);
}

const foot = (kit: AppKit, text: string, ...extra: Array<HTMLElement | null>) =>
  kit.h('div', { class: 'gigs-foot', 'data-testid': 'gigs-foot' }, glyph('term'), kit.h('span', {}, text), ...extra);

function renderList(ctx: AppCtx, kit: AppKit): HTMLElement[] {
  const { h } = kit;
  const s = ctx.sid ? sessOf(ctx.sid) : null;
  const L = s?.list ?? null;
  const bar = [kit.statusBar(), kit.head(C.title, 'gigs')];
  const retry = h('button', { ...kit.key('gigsretry'), class: 'pill', type: 'button', 'data-testid': 'gigs-retry', disabled: !!s?.pending, onclick: () => { ask(ctx); ctx.redraw(); } }, C.retry);
  if (s?.refused) return [...bar, h('div', { class: 'body', 'data-testid': 'gigs-refused' }, kit.state('', s.err, 'gigs-refusal')), foot(kit, C.refusedFoot, retry)];
  if (!L && s?.pending) return [...bar, h('div', { class: 'body', 'data-testid': 'gigs-list' }, kit.state(C.loading, '', 'gigs-wait', !ctx.steady()))];
  if (!L) return [...bar, h('div', { class: 'body', 'data-testid': 'gigs-list' }, kit.state('', C.noAnswer, 'gigs-noanswer')), foot(kit, '', retry)];
  const intros = L.intros.length ? [kit.sec(C.intros, L.intros.length), ...L.intros.map((i, n) =>
    h('button', { ...kit.key(`intro-${n}`), class: 'gigs-intro', type: 'button', 'data-testid': 'gigs-intro', onclick: () => ctx.push('intro', { i: n }) },
      glyph('book'), h('span', {}, h('b', {}, i.title), h('small', {}, introLine(i)))))] : [];
  const footText = !L.mine ? C.footOthers : L.terminal && L.claims.length ? C.footTerminal : L.claims.length ? C.footList : C.footEmpty;
  if (!L.claims.length) {
    return [...bar, h('div', { class: 'body gigs-body', 'data-testid': 'gigs-list' },
      h('div', { class: 'gigs-none', 'data-testid': 'gigs-empty' }, kit.icon('gigs'), h('span', { class: 'big' }, C.none), h('p', {}, C.noneWhy)),
      ...intros), foot(kit, footText)];
  }
  return [...bar, h('div', { class: 'body', 'data-testid': 'gigs-list' },
    kit.sec(C.claims, L.claims.length),
    ...L.claims.map((c) => card(ctx, kit, c)),
    ...intros), foot(kit, footText)];
}

function rowsOf(kit: AppKit, c: GigClaim): HTMLElement {
  const { h } = kit;
  return h('dl', { class: 'gigs-rows', 'data-testid': 'gigs-rows' }, ...c.rows.map((r) => {
    const p = placeOf(r.value);
    const hi = r.label.toLowerCase() === 'pay' || (!!c.tally && r.label === c.tally.label);
    return h('div', {}, h('dt', {}, r.label), h('dd', { class: hi ? 'hi' : '' }, p.where ? [p.who, h('small', {}, p.where)] : r.value));
  }));
}

function claimHead(kit: AppKit, c: GigClaim, kind: string) {
  const { h } = kit;
  return h('div', { class: 'gigs-h' }, h('span', { class: 'kd' }, h('span', {}, kind), h('span', { class: `plate${c.state === 'carrying' ? ' on' : ''}` }, C.plate[c.state])), h('b', {}, c.name));
}

function renderClaim(ctx: AppCtx, kit: AppKit, v: ClaimV): HTMLElement[] {
  const { h } = kit;
  const L = ctx.sid ? sessOf(ctx.sid).list : null;
  const c = L?.claims.find((x) => x.ref === v.ref) ?? null;
  const bar = [kit.statusBar(), kit.head(C.title, 'gigs')];
  if (!c) return [...bar, h('div', { class: 'body', 'data-testid': 'gigs-claim' }, kit.state('', C.gone, 'gigs-gone'))];
  const drop = L!.terminal ? h('button', { ...kit.key('gigsdrop'), class: 'pill ghost', type: 'button', 'data-testid': 'gigs-abandon', 'aria-label': `${C.abandon} ${c.ref}`, onclick: () => ctx.push('drop', { ref: c.ref, pending: false, err: '' }) }, C.abandon) : null;
  return [...bar, h('div', { class: 'body', 'data-testid': 'gigs-claim' }, claimHead(kit, c, c.ref), c.tally ? tallyBar(kit, c.tally) : null, rowsOf(kit, c)),
    L!.mine ? (drop ? foot(kit, C.footTerminal, drop) : foot(kit, C.footClaim)) : foot(kit, C.footOthersClaim)];
}

function renderDrop(ctx: AppCtx, kit: AppKit, v: DropV): HTMLElement[] {
  const { h } = kit;
  const L = ctx.sid ? sessOf(ctx.sid).list : null;
  const c = L?.claims.find((x) => x.ref === v.ref) ?? null;
  const bar = [kit.statusBar(), kit.head(C.title, 'gigs')];
  if (!c && !v.pending) return [...bar, h('div', { class: 'body', 'data-testid': 'gigs-drop' }, kit.state('', v.err || C.gone, 'gigs-gone'))];
  const go = () => {
    if (v.pending || !ctx.sid) return;
    v.pending = true; v.err = '';
    const sid = ctx.sid;
    void ctx.send('GigsAbandon', { ref: v.ref });
    const was = dropTimers.get(sid);
    if (was) clearTimeout(was);
    dropTimers.set(sid, timer(() => { dropTimers.delete(sid); if (v.pending) { v.pending = false; v.err = C.dropFailed; ctx.redraw(); } }, WAIT.dropGiveUp));
    ctx.redraw();
  };
  return [...bar, h('div', { class: 'body', 'data-testid': 'gigs-drop' },
    h('div', { class: 'gigs-h' }, h('span', { class: 'kd' }, h('span', {}, C.abandonHead(v.ref))), h('b', {}, c?.name ?? v.ref)),
    h('p', { class: 'gigs-warn', 'data-testid': 'gigs-warning' }, c?.warning || C.freeDrop),
    v.err ? h('p', { class: 'gigs-err', role: 'alert', 'data-testid': 'gigs-drop-err' }, v.err) : null,
    v.pending ? kit.state(C.dropping, '', 'gigs-dropping', !ctx.steady()) : null,
    h('div', { class: 'gigs-keys' },
      h('button', { ...kit.key('gigskeep'), class: 'pill ghost', type: 'button', 'data-testid': 'gigs-keep', disabled: v.pending, onclick: () => ctx.back() }, C.keep),
      h('button', { ...kit.key('gigsgo'), class: 'pill', type: 'button', 'data-testid': 'gigs-confirm', disabled: v.pending || !c, 'aria-busy': v.pending ? 'true' : undefined, onclick: go }, C.goAnyway)))];
}

function renderIntro(ctx: AppCtx, kit: AppKit, v: IntroV): HTMLElement[] {
  const { h } = kit;
  const L = ctx.sid ? sessOf(ctx.sid).list : null;
  const i = L?.intros[v.i] ?? null;
  const bar = [kit.statusBar(), kit.head(C.title, 'gigs')];
  if (!i) return [...bar, h('div', { class: 'body', 'data-testid': 'gigs-intro-screen' }, kit.state('', '', 'gigs-gone'))];
  return [...bar, h('div', { class: 'body', 'data-testid': 'gigs-intro-screen' },
    h('div', { class: 'gigs-h' }, h('span', { class: 'kd' }, h('span', {}, C.introKind[i.kind]), h('span', { class: 'plate dim' }, C.judged)), h('b', {}, i.name)),
    h('div', { class: 'gigs-j' }, ...i.paras.map((p, n) => h('p', { class: n === i.paras.length - 1 ? 'due' : '' }, p))))];
}

function stoppedScreen(ctx: AppCtx, kit: AppKit, a: WristpadApp): HTMLElement[] {
  const { h } = kit;
  let others: WristpadApp[] = [];
  try { others = ctx.status().apps.filter((x) => x.state === 'running' && x.key !== a.key); } catch { /* */ }
  return [kit.statusBar(), kit.head(C.title, 'gigs'), h('div', { class: 'body', 'data-testid': 'gigs-stopped' },
    kit.state(C.stopped, C.stoppedWhy(a.title || C.title), 'gigs-stopped-state'),
    kit.sec(C.runningNow, others.length || undefined),
    ...(others.length ? others.map((o) => h('div', { class: 'item' }, kit.icon(glyphOf(o.key)), h('span', { class: 'grow' }, o.title),
      h('button', { ...kit.key(`gigsstop-${o.key}`), class: 'pill ghost', type: 'button', 'data-testid': 'gigs-stop', 'aria-label': `${C.stop} ${o.title}`, onclick: () => ctx.runStop(o.key, false) }, C.stop)))
      : [h('p', { class: 'fine' }, C.nothingRunning)])),
  h('div', { class: 'gigs-foot' }, h('span', {}), h('button', { ...kit.key('gigsrun'), class: 'pill', type: 'button', 'data-testid': 'gigs-run', onclick: () => ctx.runStop(a.key, true) }, C.run(a.title || C.title)))];
}

const CSS = `
.wp .gigs-card{display:flex;flex-direction:column;gap:4px;width:100%;padding:10px 2px 10px 10px;border-bottom:1px dashed var(--wp-faint);text-align:left;min-height:44px;box-shadow:inset 2px 0 0 var(--wp-faint)}
.wp .gigs-card:hover,.wp .gigs-intro:hover{background:color-mix(in srgb,var(--wp-lcd) 12%,transparent)}
.wp .gigs-card.carry{box-shadow:inset 3px 0 0 var(--wp-lcd-hi)}
.wp .gigs-card .t{display:flex;align-items:center;gap:8px}
.wp .gigs-card .t b{font-weight:400;font-size:15px;color:var(--wp-lcd-hi);flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .gigs-card .ref{font-size:12px;letter-spacing:.12em;color:var(--wp-faint);font-variant-numeric:tabular-nums}
.wp .gigs-card .l{display:flex;gap:7px;align-items:center;font-size:13px;color:var(--wp-dim);min-width:0}
.wp .gigs-card .l .ic{width:14px;height:14px}
.wp .gigs-card .l span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .gigs-card .m{display:flex;flex-direction:column;gap:1px;font-size:13px;font-variant-numeric:tabular-nums}
.wp .gigs-card .m .pay{color:var(--wp-lcd)}
.wp .gigs-card .m .left{color:var(--wp-dim)}
.wp .gigs-card .m .left.hot{color:var(--wp-lcd-hi)}
.wp .gigs-tally{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--wp-dim)}
.wp .gigs-tally .bar{display:flex;gap:2px;flex-wrap:wrap}
.wp .gigs-tally .bar i{display:block;width:14px;height:7px;border:1px solid var(--wp-dim)}
.wp .gigs-tally .bar i.on{background:var(--wp-lcd-hi);border-color:var(--wp-lcd-hi)}
.wp .gigs-tally .meter{flex:0 0 96px}
.wp .gigs-h + .gigs-tally{padding:8px 0 0}
.wp .gigs-intro{display:flex;gap:10px;align-items:flex-start;width:100%;padding:10px 2px;border-bottom:1px dashed var(--wp-faint);text-align:left;min-height:44px}
.wp .gigs-intro .ic{width:18px;height:18px;color:var(--wp-lcd-hi);margin-top:2px}
.wp .gigs-intro b{display:block;font-weight:400;font-size:14px;color:var(--wp-lcd-hi)}
.wp .gigs-intro small{display:block;font-size:12px;color:var(--wp-dim);margin-top:2px}
.wp .gigs-h{padding:12px 0 10px;border-bottom:1px dashed var(--wp-faint);display:flex;flex-direction:column;gap:4px}
.wp .gigs-h .kd{display:flex;gap:8px;align-items:center;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-dim)}
.wp .gigs-h .kd .plate{margin-left:auto}
.wp .gigs-h .kd .plate.dim{color:var(--wp-faint)}
.wp .gigs-h b{font-weight:400;font-size:21px;color:var(--wp-lcd-hi);letter-spacing:.04em;overflow-wrap:anywhere}
.wp .gigs-rows{margin:0;padding:0}
.wp .gigs-rows div{display:grid;grid-template-columns:96px 1fr;gap:10px;padding:9px 0;border-bottom:1px dashed var(--wp-faint);align-items:start}
.wp .gigs-rows dt{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim);padding-top:2px}
.wp .gigs-rows dd{margin:0;font-size:14px;overflow-wrap:anywhere}
.wp .gigs-rows dd small{display:block;font-size:12px;color:var(--wp-dim);margin-top:1px}
.wp .gigs-rows dd.hi{color:var(--wp-lcd-hi)}
.wp .gigs-foot{display:flex;align-items:center;gap:10px;padding:8px 12px;min-height:44px;flex:none;border-top:1px solid var(--wp-dim);font-size:12px;color:var(--wp-dim)}
.wp .gigs-foot > span{flex:1;min-width:0}
.wp .gigs-foot .ic{width:18px;height:18px;color:var(--wp-dim)}
.wp .gigs-foot .pill{flex:none}
.wp .gigs-j{margin:14px 0 0;display:flex;flex-direction:column;gap:12px}
.wp .gigs-j p{margin:0;font-size:15px;line-height:1.5;text-wrap:pretty}
.wp .gigs-j p.due{color:var(--wp-lcd-hi)}
.wp .gigs-body{display:flex;flex-direction:column}
.wp .gigs-none{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;flex:1}
.wp .gigs-none .ic{width:44px;height:44px;color:var(--wp-faint);stroke-width:1.4}
.wp .gigs-none .big{font-size:20px;letter-spacing:.2em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .gigs-none p{margin:0;font-size:14px;color:var(--wp-dim);max-width:30ch}
.wp .gigs-warn{margin:14px 0 0;font-size:15px;line-height:1.5;color:var(--wp-lcd)}
.wp .gigs-err{margin:12px 0 0;font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .gigs-keys{display:flex;gap:8px;justify-content:flex-end;margin-top:18px}
.wp .gigs-keys .pill:disabled,.wp .gigs-foot .pill:disabled{opacity:.55}
`;

export const app: AppModule = {
  keys: ['gigs'],
  title: C.title,
  inbound: ['Wristpad.GigsList'],
  actions: ['gigsget', 'gigsabandon'],
  css: CSS,
  restorable: true,
  open(ctx, a) {
    // Stopped: render draws the stopped screen (Run key, what else is running) and asks for the list once it runs.
    ctx.push('list', {});
    if (a.state !== 'stopped') ask(ctx);
    return true;
  },
  render(ctx, kit, view) {
    const v = view as GigsView;
    const a = appOf(ctx);
    if (a?.state === 'stopped') return stoppedScreen(ctx, kit, a);
    const s = ctx.sid ? sessOf(ctx.sid) : null;
    // Run from the stopped screen, or the claim count changed under us (a claim taken, done or lapsed): ask again.
    if (s && a && !s.pending) {
      if (!s.asked) ask(ctx);
      else if (s.badge >= 0 && a.badge !== s.badge && s.list) ask(ctx);
    }
    if (s && a) s.badge = a.badge;
    if (v.screen === 'claim') return renderClaim(ctx, kit, v);
    if (v.screen === 'intro') return renderIntro(ctx, kit, v);
    if (v.screen === 'drop') return renderDrop(ctx, kit, v);
    return renderList(ctx, kit);
  },
  receive(ctx, pkg, data) {
    const sid = ctx.sid;
    if (!sid || pkg.toLowerCase() !== 'wristpad.gigslist') return;
    const L = listOf(data);
    if (!L) return;
    settle(sid);
    const s = sessOf(sid);
    s.list = L; s.pending = false; s.err = ''; s.refused = false; s.asked = true;
    ctx.redraw();
  },
  result(ctx, r) {
    const sid = ctx.sid;
    if (!sid) return false;
    const views = ctx.views() as GigsView[];
    if (r.action === 'gigsget') {
      settle(sid);
      const s = sessOf(sid);
      s.pending = false; s.asked = true;
      if (!r.ok) { s.refused = !!r.text; s.err = r.text; }
      if (!views.length) return !r.text;
      ctx.redraw();
      return true;
    }
    if (r.action !== 'gigsabandon') return false;
    const t = dropTimers.get(sid);
    if (t) { clearTimeout(t); dropTimers.delete(sid); }
    const drop = [...views].reverse().find((x): x is DropV => x.screen === 'drop') ?? null;
    if (r.ok) {
      // Gone: back to the list (a fresh one follows) and say it as the terminal did.
      if (drop) drop.pending = false;
      if (r.text) ctx.toast(C.title, r.text);
      while (ctx.top() && ctx.top()!.screen !== 'list') ctx.back();
      const s = sessOf(sid);
      if (s.list && drop) s.list = { ...s.list, claims: s.list.claims.filter((c) => c.ref !== drop.ref) };
      expect(ctx);
      ctx.redraw();
      return true;
    }
    if (!drop) return !r.text;
    drop.pending = false;
    drop.err = r.text || C.dropFailed;
    ctx.redraw();
    return true;
  },
};
