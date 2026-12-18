/**
 * The Outfit app on the pad (program key `outfit`): what the pad's Outfit program offers (=outfit, =roster, =invite,
 * =uninvite, =kick, =invites, =accept, =decline) drawn on the wristpad's screen, as the canvas design has it
 * (wristpad-mock App-outfit.html). Founding, charter filings, roles and leaving stay at an outfit terminal.
 *
 *   out  Wristpad.OutfitGet {} · Wristpad.OutfitInvite {name, role} · Wristpad.OutfitUninvite {name, n}
 *        Wristpad.OutfitKick {name, n} · Wristpad.OutfitAccept {ticker} · Wristpad.OutfitDecline {ticker}
 *   in   Wristpad.OutfitState {member, invites, outfit?, can?, roster?, out?, roles?}
 *        Wristpad.OutfitMoney {member, purse, accounts, total, money, fleet} (=outfit's FINANCES and FLEET, sent after the state)
 *        Wristpad.Result {action: outfitget|outfitinvite|outfituninvite|outfitkick|outfitaccept|outfitdecline, ok, text}
 *
 * Every action is typed on the pad by the game as the player would type it (the typing pause, the room emote, the
 * command's own checks); a refusal comes straight back as a Result in the game's words, a change that went through comes
 * back as an ok Result (the command's own confirmation) once the typing is done, then a fresh OutfitState. `n` is the
 * row of the list the game sent (roster or invitations out), so two people of the same name are told apart.
 *
 * Screens (AppView.screen): `outfit` (the outfit, or "No outfit" with the invitations you've been sent), `roster`,
 * `invite`, `confirm` (remove, withdraw, accept, decline), and the stopped state drawn over any of them.
 * Rows the player can't act on are left out (no Remove without the kick permission, no Invite without invite).
 *
 * Game text is only ever set as text, never as markup.
 */
import { glyphOf } from '../model';
import type { WristpadApp } from '../types';
import type { AppCtx, AppKit, AppModule, AppView } from './types';

// ─── the wire shapes, normalized ───
export interface OfRow { label: string; value: string }
export interface OfInvite { outfit: string; ticker: string; by: string; role: string; sent: string; when: number }
export interface OfMember { name: string; role: string; founder: boolean; me: boolean }
export interface OfOut { name: string; role: string; by: string; when: number }
export interface OfOutfit { name: string; ticker: string; founder: string; role: string; registered: string; formed: boolean; members: number; cap: number; full: boolean; ladder: OfRow[]; invitesOut: number; operations: string }
export interface OfState { member: boolean; invites: OfInvite[]; outfit: OfOutfit | null; can: { invite: boolean; kick: boolean }; roster: OfMember[]; out: OfOut[]; roles: string[] }
export interface OfAccount { number: string; label: string; balance: string; access: boolean }
export interface OfHull { name: string; where: string; rows: OfRow[] }
export interface OfMoney { member: boolean; purse: string; accounts: OfAccount[]; total: string; money: OfRow[]; fleet: OfHull[] }

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const str = (x: unknown) => (typeof x === 'string' ? x : typeof x === 'number' ? String(x) : '');
const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : Number(x) || 0);
const bool = (x: unknown) => x === true || x === 1;
const arr = <T,>(x: unknown, f: (o: Record<string, unknown>) => T): T[] => (Array.isArray(x) ? x.filter(isObj).map(f) : []);
const rowOf = (o: Record<string, unknown>): OfRow => ({ label: str(o.label), value: str(o.value) });

export function stateOf(d: unknown): OfState | null {
  if (!isObj(d)) return null;
  const o = isObj(d.outfit) ? d.outfit : null;
  const can = isObj(d.can) ? d.can : {};
  return {
    member: bool(d.member) && !!o,
    invites: arr(d.invites, (i) => ({ outfit: str(i.outfit), ticker: str(i.ticker), by: str(i.by), role: str(i.role), sent: str(i.sent), when: num(i.when) })),
    outfit: o ? {
      name: str(o.name), ticker: str(o.ticker), founder: str(o.founder), role: str(o.role), registered: str(o.registered), formed: o.formed === undefined ? true : bool(o.formed),
      members: num(o.members), cap: num(o.cap), full: bool(o.full), ladder: arr(o.ladder, rowOf), invitesOut: num(o.invites_out), operations: str(o.operations),
    } : null,
    can: { invite: bool(can.invite), kick: bool(can.kick) },
    roster: arr(d.roster, (m) => ({ name: str(m.name), role: str(m.role), founder: bool(m.founder), me: bool(m.me) })),
    out: arr(d.out, (v) => ({ name: str(v.name), role: str(v.role), by: str(v.by), when: num(v.when) })),
    roles: Array.isArray(d.roles) ? d.roles.map(str).filter(Boolean) : [],
  };
}
export function moneyOf(d: unknown): OfMoney | null {
  if (!isObj(d)) return null;
  return {
    member: bool(d.member), purse: str(d.purse), total: str(d.total),
    accounts: arr(d.accounts, (a) => ({ number: str(a.number), label: str(a.label), balance: str(a.balance), access: bool(a.access) })),
    money: arr(d.money, rowOf),
    fleet: arr(d.fleet, (f) => ({ name: str(f.name), where: str(f.where), rows: arr(f.rows, rowOf) })),
  };
}

// ─── copy: the game's own words where it has them (#7573-#7580, #5404-#5411); the rest is new (DRAFT) ───
export const C = {
  title: 'Outfit',
  loading: 'Loading',
  noAnswer: "Your wristpad doesn't answer.",
  noApp: 'Your wristpad has no Outfit app installed.',
  // =outfit
  founded: (who: string, reg: string) => [who ? `Founded by ${who}` : '', reg === 'charter in review' ? reg : reg ? `registered ${reg}` : ''].filter(Boolean).join(' · '),
  members: 'Members',
  charter: 'Charter',
  operations: 'Operations',
  invitesOut: 'Invitations out',
  finances: 'Finances',
  purse: 'Purse',
  noAccess: 'no access',
  total: 'Accounts total',
  fleet: 'Fleet',
  noHulls: "No hulls on the outfit's title.",
  ofCap: (n: number, cap: number) => (cap > 0 ? `${n} of ${cap}` : String(n)),
  // =roster
  roster: 'Roster',
  rosterOf: (t: string) => `${t} roster`,
  seats: (n: number, cap: number) => (cap > 0 ? `${n} of ${cap} members` : `${n} ${n === 1 ? 'member' : 'members'}`),
  seatsLeft: (k: number) => (k > 0 ? `${k} ${k === 1 ? 'seat' : 'seats'} left` : 'FULL'),
  you: 'you',
  remove: 'Remove',
  withdraw: 'Withdraw',
  outLine: (role: string, by: string, ago: string) => [role || 'member', [by ? `from ${by}` : '', ago === 'now' ? 'just now' : ago ? `${ago} ago` : ''].filter(Boolean).join(', ')].filter(Boolean).join(' · '),
  noOut: 'No invitations out.',
  rosterFine: "★ founder. The founder can't be removed. To leave the outfit, use an outfit terminal.",
  // =invite
  invite: 'Invite',
  inviteSomeone: 'Invite someone',
  who: 'Who',
  whoHint: "Someone who doesn't already belong to an outfit.",
  as: 'As',
  send: 'Send invitation',
  sending: 'Sending',
  needWho: 'Who do you want to invite?',
  oneWord: 'Their given name, one word.',
  inviteFine: 'They answer from their own pad or at an outfit terminal. New roles are set up at an outfit terminal.',
  notYet: 'Your outfit is still being registered; you cannot invite members yet.',
  // =invites, =accept, =decline
  none: 'No outfit',
  noneWhy: "You don't belong to an outfit. Outfits are founded at an outfit terminal.",
  invitations: 'Invitations',
  noInvites: 'You have no pending invitations.',
  invitedBy: (who: string) => `Invited by ${who}`,
  role: 'Role',
  sent: 'Sent',
  ticker: 'Ticker',
  accept: 'Accept',
  decline: 'Decline',
  noneFine: 'You can belong to only one outfit at a time. Joining takes a free seat on its charter.',
  // confirm steps (DRAFT)
  cancel: 'Cancel',
  kickQ: (who: string) => `Remove ${who} from the outfit?`,
  kickWhy: 'They lose their role and their seat on the charter. Only a new invitation brings them back.',
  withdrawQ: (who: string) => `Withdraw ${who}'s invitation?`,
  withdrawWhy: "They can't accept it after this. They're told it was withdrawn.",
  acceptQ: (o: string) => `Join ${o}?`,
  acceptWhy: 'You can belong to only one outfit at a time. Joining takes a free seat on its charter, and your other invitations are dropped.',
  declineQ: (o: string) => `Decline the invitation to join ${o}?`,
  declineWhy: "It can't be taken back; they would have to invite you again.",
  // stopped
  stopped: 'Program stopped',
  stoppedWhy: (t: string) => `The ${t} program is stopped.`,
  run: (t: string) => `Run ${t}`,
  runningNow: 'Running now',
  stop: 'Stop',
  nothingRunning: 'Nothing else is running.',
};

// ─── per-session data (the game's last answer), shared by every mounted panel of a session ───
const states = new Map<string, OfState>();
const moneys = new Map<string, OfMoney>();
const errors = new Map<string, string>();
const asked = new Map<string, number>();
const later = new Map<string, ReturnType<typeof setTimeout>>();
const timer = (f: () => void, ms: number) => { const t = setTimeout(f, ms); (t as unknown as { unref?: () => void }).unref?.(); return t; };
/** The game answers OutfitGet at most every 2 s; a faster ask is dropped there, so ask again once the window is past. */
const WINDOW = 2100;
/** An action is answered once the typing has finished (the game waits up to 30 s); after this the panel stops waiting. */
export const ACTION_WAIT = 45000;

function ask(ctx: AppCtx) {
  const sid = ctx.sid;
  if (!sid) return;
  const was = later.get(sid);
  if (was) { clearTimeout(was); later.delete(sid); }
  const wait = WINDOW - (Date.now() - (asked.get(sid) ?? 0));
  if (wait > 0) { later.set(sid, timer(() => { later.delete(sid); if (ctx.views().length) ask(ctx); }, wait)); return; }
  asked.set(sid, Date.now());
  void ctx.send('OutfitGet', {});
}

type Kind = 'kick' | 'withdraw' | 'accept' | 'decline';
interface MainV extends AppView { screen: 'outfit' }
interface RosterV extends AppView { screen: 'roster' }
interface InviteV extends AppView { screen: 'invite'; who: string; role: string; sending: boolean; err: string }
interface ConfirmV extends AppView { screen: 'confirm'; what: Kind; name: string; n: number; ticker: string; outfit: string; sending: boolean; err: string }
type OfView = MainV | RosterV | InviteV | ConfirmV;

const ACTION: Record<Kind | 'invite', string> = { kick: 'outfitkick', withdraw: 'outfituninvite', accept: 'outfitaccept', decline: 'outfitdecline', invite: 'outfitinvite' };
const waits = new WeakMap<OfView, ReturnType<typeof setTimeout>>();
const wait = (ctx: AppCtx, v: InviteV | ConfirmV) => {
  const t0 = waits.get(v);
  if (t0) clearTimeout(t0);
  waits.set(v, timer(() => { if (v.sending) { v.sending = false; v.err = C.noAnswer; if (ctx.top() === v) ctx.redraw(); } }, ACTION_WAIT));
};

const appOf = (ctx: AppCtx): WristpadApp | null => { try { return ctx.status().apps.find((a) => a.key === 'outfit') ?? null; } catch { return null; } };
const initials = (name: string) => name.split(/\s+/).filter(Boolean).map((w) => w[0]!.toUpperCase()).join('').slice(0, 2) || '?';

// ─── drawing ───
function header(ctx: AppCtx, kit: AppKit, s: OfState | null, title = C.title, actions: Array<'roster' | 'invite'> = []) {
  const head = kit.head(title, glyphOf('outfit'));
  for (const a of actions) {
    if (a === 'invite' && !(s?.can.invite && s.outfit?.formed)) continue;
    head.append(kit.h('button', {
      ...kit.key(`of-h-${a}`), class: 'of-hb', type: 'button', 'data-testid': `of-${a}-key`, 'aria-label': a === 'roster' ? C.roster : C.inviteSomeone, title: a === 'roster' ? C.roster : C.inviteSomeone,
      onclick: () => (a === 'roster' ? ctx.push('roster', {}) : openInvite(ctx, s)),
    }, a === 'roster' ? kit.icon('list') : kit.h('span', { class: 'of-plus', 'aria-hidden': 'true' }, '+')));
  }
  return head;
}
const openInvite = (ctx: AppCtx, s: OfState | null) => ctx.push('invite', { who: '', role: s?.roles[0] ?? 'member', sending: false, err: '' });

function seatsLine(kit: AppKit, o: OfOutfit, text: string) {
  return kit.h('div', { class: 'of-seats', 'data-testid': 'of-seats' }, o.cap > 0 ? kit.meter(Math.min(1, o.members / o.cap)) : null, kit.h('span', {}, text));
}
const tickerBox = (kit: AppKit, t: string) => kit.h('span', { class: 'of-tick', 'aria-hidden': 'true' }, t);

function renderMain(ctx: AppCtx, kit: AppKit, s: OfState, m: OfMoney | null): HTMLElement[] {
  const { h } = kit;
  const o = s.outfit!;
  const charter = o.ladder.find((r) => r.label === 'Charter');
  const rest = o.ladder.filter((r) => r !== charter);
  const tiles: Array<[string, HTMLElement | string]> = [
    [C.members, h('span', {}, o.cap > 0 ? kit.meter(Math.min(1, o.members / o.cap)) : null, C.ofCap(o.members, o.cap))],
  ];
  if (charter) tiles.push([C.charter, charter.value]);
  if (o.operations) tiles.push([C.operations, o.operations]);
  const finances: HTMLElement[] = [];
  if (!m) finances.push(kit.h('p', { class: 'fine of-wait', 'data-testid': 'of-money-wait' }, `${C.loading}…`));
  else {
    const pairs: Array<[string, string]> = [[C.purse, m.purse]];
    for (const a of m.accounts) pairs.push([[a.number, a.label].filter(Boolean).join(' '), a.access ? a.balance : C.noAccess]);
    if (m.total) pairs.push([C.total, m.total]);
    for (const r of m.money) pairs.push([r.label, r.value]);
    finances.push(rows(kit, pairs, 'of-finances'));
  }
  const fleet: HTMLElement[] = !m ? [] : m.fleet.length
    ? m.fleet.flatMap((f) => [h('div', { class: 'of-hull', 'data-testid': 'of-hull' }, h('b', {}, f.name), h('span', {}, f.where)), rows(kit, f.rows.map((r) => [r.label, r.value]), '', true)])
    : [h('p', { class: 'fine' }, C.noHulls)];
  return [kit.statusBar(), header(ctx, kit, s, C.title, ['roster', 'invite']), h('div', { class: 'body of-body', 'data-testid': 'of-main' },
    h('section', { class: 'of-card' }, tickerBox(kit, o.ticker), h('span', { class: 'of-ob' },
      h('b', { 'data-testid': 'of-name' }, o.name), h('small', {}, C.founded(o.founder, o.registered)),
      o.role ? h('span', { class: 'of-rl' }, h('span', { class: 'plate on', 'data-testid': 'of-role' }, o.role)) : null)),
    h('dl', { class: 'of-stats' }, ...tiles.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))),
    rows(kit, [...rest.map((r): [string, string] => [r.label, r.value]), [C.invitesOut, String(o.invitesOut)]], 'of-ladder'),
    kit.sec(C.finances), ...finances,
    m ? kit.sec(C.fleet, m.fleet.length || undefined) : null,
    ...fleet)].filter((x): x is HTMLElement => !!x);
}
function rows(kit: AppKit, pairs: Array<[string, string]>, testid = '', sub = false) {
  return kit.h('ul', { class: `of-kv${sub ? ' sub' : ''}`, ...(testid ? { 'data-testid': testid } : {}) },
    ...pairs.filter(([, v]) => v !== '').map(([k, v]) => kit.h('li', {}, kit.h('span', {}, k), kit.h('b', {}, v))));
}

function renderNone(ctx: AppCtx, kit: AppKit, s: OfState): HTMLElement[] {
  const { h } = kit;
  return [kit.statusBar(), header(ctx, kit, s), h('div', { class: 'body of-body', 'data-testid': 'of-none' },
    h('div', { class: 'of-none' }, kit.icon('outfit'), h('span', { class: 'big' }, C.none), h('span', { class: 'why' }, C.noneWhy)),
    kit.sec(C.invitations, s.invites.length || undefined),
    ...(s.invites.length ? s.invites.map((v, i) => h('section', { class: 'of-inv', 'data-testid': 'of-invite', 'data-ticker': v.ticker },
      h('div', { class: 'of-ih' }, tickerBox(kit, v.ticker), h('span', { class: 'of-ob' }, h('b', {}, v.outfit), h('small', {}, C.invitedBy(v.by)))),
      h('dl', {}, h('div', {}, h('dt', {}, C.role), h('dd', {}, v.role || 'member')), h('div', {}, h('dt', {}, C.sent), h('dd', {}, v.sent || kit.ago(v.when))), h('div', {}, h('dt', {}, C.ticker), h('dd', {}, v.ticker))),
      h('div', { class: 'of-two' },
        h('button', { ...kit.key(`of-acc${i}`), class: 'pill', type: 'button', 'data-testid': 'of-accept', onclick: () => confirm(ctx, 'accept', { ticker: v.ticker, outfit: v.outfit }) }, C.accept),
        h('button', { ...kit.key(`of-dec${i}`), class: 'pill ghost', type: 'button', 'data-testid': 'of-decline', onclick: () => confirm(ctx, 'decline', { ticker: v.ticker, outfit: v.outfit }) }, C.decline))))
      : [h('p', { class: 'fine', 'data-testid': 'of-no-invites' }, C.noInvites)]),
    h('p', { class: 'fine' }, C.noneFine))];
}

function renderRoster(ctx: AppCtx, kit: AppKit, s: OfState): HTMLElement[] {
  const { h } = kit;
  const o = s.outfit!;
  const left = o.cap > 0 ? o.cap - o.members : -1;
  return [kit.statusBar(), header(ctx, kit, s, C.rosterOf(o.ticker), ['invite']), h('div', { class: 'body of-body', 'data-testid': 'of-roster' },
    seatsLine(kit, o, [C.seats(o.members, o.cap), left >= 0 ? C.seatsLeft(left) : ''].filter(Boolean).join(' · ')),
    kit.sec(C.members, s.roster.length),
    ...s.roster.map((p, i) => h('div', { class: 'item of-mem', 'data-testid': 'of-member' },
      h('span', { class: 'of-av', 'aria-hidden': 'true' }, initials(p.name)),
      h('span', { class: 'grow' }, h('b', {}, p.name, p.founder ? h('span', { class: 'of-star', 'aria-label': 'founder' }, ' ★') : null, p.me ? h('span', { class: 'of-me' }, C.you) : null), h('small', {}, p.role || 'member')),
      s.can.kick && !p.founder && !p.me
        ? h('button', { ...kit.key(`of-kick${i}`), class: 'pill ghost', type: 'button', 'data-testid': 'of-remove', 'aria-label': `${C.remove} ${p.name}`, onclick: () => confirm(ctx, 'kick', { name: p.name, n: i + 1 }) }, C.remove)
        : null)),
    kit.sec(C.invitesOut, s.out.length || undefined),
    ...(s.out.length ? s.out.map((v, i) => h('div', { class: 'item of-mem', 'data-testid': 'of-out' },
      h('span', { class: 'of-av', 'aria-hidden': 'true' }, initials(v.name)),
      h('span', { class: 'grow' }, h('b', {}, v.name), h('small', { class: 'of-wrap' }, C.outLine(v.role, v.by, kit.ago(v.when)))),
      s.can.invite
        ? h('button', { ...kit.key(`of-wd${i}`), class: 'pill ghost', type: 'button', 'data-testid': 'of-withdraw', 'aria-label': `${C.withdraw} ${v.name}`, onclick: () => confirm(ctx, 'withdraw', { name: v.name, n: i + 1 }) }, C.withdraw)
        : null))
      : [h('p', { class: 'fine' }, C.noOut)]),
    h('p', { class: 'fine' }, C.rosterFine))];
}

/** The caret of the name field, so a redraw (a fresh state) does not throw it to the start. */
let caret: number | null = null;
function renderInvite(ctx: AppCtx, kit: AppKit, v: InviteV, s: OfState): HTMLElement[] {
  const { h } = kit;
  const o = s.outfit!;
  const left = o.cap > 0 ? o.cap - o.members : -1;
  const roles = s.roles.length ? s.roles : ['member'];
  if (!roles.includes(v.role)) v.role = roles[0]!;
  const go = () => {
    if (v.sending) return;
    const who = v.who.trim();
    if (!who) { v.err = C.needWho; ctx.redraw(); return; }
    if (/\s/.test(who)) { v.err = C.oneWord; ctx.redraw(); return; }
    v.sending = true; v.err = '';
    void ctx.send('OutfitInvite', { name: who, role: v.role });
    wait(ctx, v);
    ctx.redraw();
  };
  const input = h('input', { ...kit.key('of-who'), id: 'of-who', class: 'of-input', type: 'text', autocomplete: 'off', spellcheck: 'false', maxlength: '40', 'data-testid': 'of-who', 'aria-describedby': 'of-who-hint' }) as HTMLInputElement;
  input.value = v.who;
  input.addEventListener('input', () => { v.who = input.value; caret = input.selectionStart; });
  input.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') { e.preventDefault(); go(); } });
  if (caret !== null) { const at = caret; queueMicrotask(() => { if (input.ownerDocument.activeElement === input) try { input.setSelectionRange(at, at); } catch { /* */ } }); }
  const blocked = !o.formed ? C.notYet : '';
  return [kit.statusBar(), header(ctx, kit, s, C.invite), h('div', { class: 'body of-body', 'data-testid': 'of-invite-form' },
    left >= 0 ? seatsLine(kit, o, left > 0 ? `${C.seatsLeft(left)} on the charter` : C.seatsLeft(0)) : null,
    h('label', { class: 'sec', for: 'of-who' }, C.who),
    h('div', { class: 'of-fld' }, input),
    h('p', { class: 'of-hint', id: 'of-who-hint' }, C.whoHint),
    h('fieldset', { class: 'of-fs' }, h('legend', { class: 'sec' }, C.as),
      h('div', { class: 'of-roles', role: 'radiogroup' }, ...roles.map((r, i) => {
        const radio = h('input', { type: 'radio', name: 'of-role', value: r, 'data-testid': 'of-role-opt', ...kit.key(`of-role${i}`) }) as HTMLInputElement;
        radio.checked = r === v.role;
        radio.addEventListener('change', () => { if (radio.checked) { v.role = r; } });
        return h('label', { class: 'of-ropt' }, radio, h('span', {}, r));
      }))),
    v.err || blocked ? h('p', { class: 'of-err', role: 'alert', 'data-testid': 'of-error' }, v.err || blocked) : null,
    h('button', { ...kit.key('of-send'), class: 'pill of-go', type: 'button', 'data-testid': 'of-send', disabled: v.sending || !!blocked ? true : undefined, onclick: go }, v.sending ? `${C.sending}…` : C.send),
    h('p', { class: 'fine' }, C.inviteFine))];
}

function confirm(ctx: AppCtx, what: Kind, p: { name?: string; n?: number; ticker?: string; outfit?: string }) {
  ctx.push('confirm', { what, name: p.name ?? '', n: p.n ?? 0, ticker: p.ticker ?? '', outfit: p.outfit ?? '', sending: false, err: '' });
}
function renderConfirm(ctx: AppCtx, kit: AppKit, v: ConfirmV, s: OfState | null): HTMLElement[] {
  const { h } = kit;
  const q = v.what === 'kick' ? C.kickQ(v.name) : v.what === 'withdraw' ? C.withdrawQ(v.name) : v.what === 'accept' ? C.acceptQ(v.outfit) : C.declineQ(v.outfit);
  const why = v.what === 'kick' ? C.kickWhy : v.what === 'withdraw' ? C.withdrawWhy : v.what === 'accept' ? C.acceptWhy : C.declineWhy;
  const word = v.what === 'kick' ? C.remove : v.what === 'withdraw' ? C.withdraw : v.what === 'accept' ? C.accept : C.decline;
  const go = () => {
    if (v.sending) return;
    v.sending = true; v.err = '';
    if (v.what === 'kick') void ctx.send('OutfitKick', { name: v.name, n: v.n });
    else if (v.what === 'withdraw') void ctx.send('OutfitUninvite', { name: v.name, n: v.n });
    else void ctx.send(v.what === 'accept' ? 'OutfitAccept' : 'OutfitDecline', { ticker: v.ticker });
    wait(ctx, v);
    ctx.redraw();
  };
  return [kit.statusBar(), header(ctx, kit, s), h('div', { class: 'body of-body', 'data-testid': 'of-confirm', 'data-what': v.what },
    h('p', { class: 'of-q' }, q),
    h('p', { class: 'of-why' }, why),
    v.err ? h('p', { class: 'of-err', role: 'alert', 'data-testid': 'of-error' }, v.err) : null,
    h('div', { class: 'of-two' },
      h('button', { ...kit.key('of-cancel'), class: 'pill ghost', type: 'button', 'data-testid': 'of-cancel', onclick: () => ctx.back() }, C.cancel),
      h('button', { ...kit.key('of-go'), class: 'pill', type: 'button', 'data-testid': 'of-go', disabled: v.sending ? true : undefined, onclick: go }, v.sending ? `${C.sending}…` : word)))];
}

function stoppedScreen(ctx: AppCtx, kit: AppKit, a: WristpadApp): HTMLElement[] {
  const { h } = kit;
  let others: WristpadApp[] = [];
  try { others = ctx.status().apps.filter((x) => x.state === 'running' && x.key !== a.key); } catch { /* */ }
  return [kit.statusBar(), kit.head(C.title, glyphOf('outfit')), h('div', { class: 'body of-body', 'data-testid': 'of-stopped' },
    kit.state(C.stopped, C.stoppedWhy(a.title || C.title), 'of-stopped-state'),
    kit.sec(C.runningNow, others.length || undefined),
    ...(others.length ? others.map((o) => h('div', { class: 'item' }, kit.icon(glyphOf(o.key)), h('span', { class: 'grow' }, o.title),
      h('button', { ...kit.key(`of-stop-${o.key}`), class: 'pill ghost', type: 'button', 'data-testid': 'of-stop', 'aria-label': `${C.stop} ${o.title}`, onclick: () => ctx.runStop(o.key, false) }, C.stop)))
      : [h('p', { class: 'fine' }, C.nothingRunning)])),
  h('div', { class: 'of-foot' }, h('button', { ...kit.key('of-run'), class: 'pill', type: 'button', 'data-testid': 'of-run', onclick: () => ctx.runStop(a.key, true) }, C.run(a.title || C.title)))];
}

const CSS = `
.wp .of-hb{width:44px;height:44px;display:grid;place-items:center;flex:none}
.wp .of-hb .ic{width:18px;height:18px}
.wp .of-plus{font-size:24px;line-height:1;color:var(--wp-lcd-hi)}
.wp .of-card{display:flex;gap:12px;align-items:center;padding:12px 0 8px}
.wp .of-tick{display:grid;place-items:center;flex:none;width:52px;height:52px;border:2px solid var(--wp-lcd);font-size:15px;letter-spacing:.08em;color:var(--wp-lcd-hi)}
.wp .of-ob{display:flex;flex-direction:column;min-width:0;gap:2px}
.wp .of-ob b{font-weight:400;font-size:15px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .of-ob small{font-size:12px;color:var(--wp-dim)}
.wp .of-rl{display:flex;gap:6px;margin-top:4px;flex-wrap:wrap}
.wp .of-stats{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0 0}
.wp .of-stats div{padding:6px 8px;border:1px solid var(--wp-faint);min-width:0}
.wp .of-stats dt{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .of-stats dd{margin:2px 0 0;font-size:14px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .of-kv{list-style:none;margin:6px 0 0;padding:0}
.wp .of-kv li{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:baseline;min-height:30px;padding:5px 0;font-size:13px;border-bottom:1px dashed var(--wp-faint)}
.wp .of-kv li span{min-width:0;overflow-wrap:anywhere}
.wp .of-kv li b{font-weight:400;font-variant-numeric:tabular-nums;text-align:right;color:var(--wp-lcd-hi)}
.wp .of-kv.sub li{padding-left:12px;color:var(--wp-dim)}
.wp .of-hull{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:8px 0 2px;font-size:14px}
.wp .of-hull b{font-weight:400;color:var(--wp-lcd-hi)}
.wp .of-hull span{font-size:12px;color:var(--wp-dim)}
.wp .of-seats{display:flex;align-items:center;gap:8px;font-size:13px;padding:8px 0;color:var(--wp-dim)}
.wp .of-av{display:grid;place-items:center;flex:none;width:36px;height:36px;border:1px solid var(--wp-faint);font-size:13px;letter-spacing:.06em;color:var(--wp-dim)}
.wp .of-mem .grow b{font-weight:400;display:flex;align-items:center;gap:6px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .of-star{color:var(--wp-lcd-hi)}
.wp .of-me{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim);border:1px solid var(--wp-faint);padding:0 5px}
.wp .of-wrap{white-space:normal}
.wp .of-fld{display:flex;align-items:center;min-height:52px;padding:0 12px;margin-top:6px;border:1px solid var(--wp-lcd)}
.wp .of-input{flex:1;min-width:0;background:none;border:0;outline:0;padding:0;color:var(--wp-lcd-hi);font:inherit;font-size:18px}
.wp .of-hint{font-size:12px;color:var(--wp-faint);margin:4px 0 0}
.wp .of-fs{border:0;margin:0;padding:0;min-width:0}
.wp .of-fs legend{padding:0;width:100%}
.wp .of-roles{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px}
.wp .of-ropt{display:flex;align-items:center;gap:10px;min-height:48px;padding:0 10px;cursor:pointer;font-size:14px;border:1px solid var(--wp-faint);min-width:0}
.wp .of-ropt span{overflow-wrap:anywhere}
.wp .of-ropt:has(input:checked){border-color:var(--wp-lcd-hi);color:var(--wp-lcd-hi)}
.wp .of-ropt input{appearance:none;margin:0;width:16px;height:16px;border:1px solid var(--wp-lcd);display:grid;place-items:center;flex:none}
.wp .of-ropt input:checked::after{content:"";width:8px;height:8px;background:var(--wp-lcd-hi)}
.wp .of-ropt input:focus-visible{outline:1px solid var(--wp-lcd-hi);outline-offset:2px}
.wp .of-go{width:100%;min-height:52px;margin-top:14px;font-size:15px;letter-spacing:.08em}
.wp .of-err{margin:10px 0 0;font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .of-none{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:18px 12px 8px}
.wp .of-none .big{font-size:18px;letter-spacing:.18em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .of-none .why{font-size:13px;color:var(--wp-dim);max-width:30ch}
.wp .of-none .ic{width:44px;height:44px;opacity:.6}
.wp .of-inv{padding:10px 12px;margin-top:6px;border:2px solid var(--wp-lcd)}
.wp .of-ih{display:flex;gap:10px;align-items:center}
.wp .of-inv .of-tick{width:48px;height:48px}
.wp .of-inv dl{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:10px 0 0}
.wp .of-inv dt{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .of-inv dd{margin:2px 0 0;font-size:14px;overflow-wrap:anywhere}
.wp .of-two{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px}
.wp .of-q{font-size:16px;color:var(--wp-lcd-hi);margin:16px 0 6px;overflow-wrap:anywhere}
.wp .of-why{font-size:13px;color:var(--wp-dim);margin:0}
.wp .of-foot{display:flex;justify-content:flex-end;padding:6px 12px 10px;flex:none}
`;

// ─── answers ───
function onResult(ctx: AppCtx, action: string, ok: boolean, text: string): boolean {
  const sid = ctx.sid ?? '';
  if (action === 'outfitget') {
    if (ok) return true;
    states.delete(sid); moneys.delete(sid);
    errors.set(sid, text || C.noAnswer);
    ctx.redraw();
    return true;
  }
  const vs = [...(ctx.views() as OfView[])].reverse();
  const v = vs.find((x): x is InviteV | ConfirmV => (x.screen === 'invite' || x.screen === 'confirm') && x.sending && ACTION[x.screen === 'invite' ? 'invite' : x.what] === action);
  if (!v) { if (text) ctx.toast(C.title, text); return true; }
  const t = waits.get(v);
  if (t) { clearTimeout(t); waits.delete(v); }
  v.sending = false;
  if (!ok) { v.err = text || C.noAnswer; if (ctx.top() === v) ctx.redraw(); return true; }
  v.err = '';
  if (text) ctx.toast(C.title, text);
  if (ctx.top() === v) ctx.back();
  else ctx.redraw();
  return true;
}

export const app: AppModule = {
  keys: ['outfit'],
  title: C.title,
  inbound: ['Wristpad.OutfitState', 'Wristpad.OutfitMoney'],
  actions: ['outfitget', 'outfitinvite', 'outfituninvite', 'outfitkick', 'outfitaccept', 'outfitdecline'],
  css: CSS,
  restorable: true,
  open(ctx) {
    if (ctx.sid) errors.delete(ctx.sid);
    ctx.push('outfit', {});
    ask(ctx);
    return true;
  },
  render(ctx, kit, view) {
    const v = view as OfView;
    const a = appOf(ctx);
    if (!a) return [kit.statusBar(), kit.head(C.title, glyphOf('outfit')), kit.h('div', { class: 'body of-body', 'data-testid': 'of-missing' }, kit.state(C.noApp, '', 'of-reason'))];
    if (a.state === 'stopped') return stoppedScreen(ctx, kit, a);
    const sid = ctx.sid ?? '';
    const s = states.get(sid) ?? null;
    const err = errors.get(sid) ?? '';
    if (!s) {
      // A program just started, a signal back: ask again (never inside the game's 2 s window).
      if (err && Date.now() - (asked.get(sid) ?? 0) > 10000) { errors.delete(sid); ask(ctx); }
      return [kit.statusBar(), kit.head(C.title, glyphOf('outfit')), kit.h('div', { class: 'body of-body', 'data-testid': 'of-wait' },
        err ? kit.state(err, '', 'of-reason') : kit.state(C.loading, '', 'of-waiting', true))];
    }
    if (v.screen === 'confirm') return renderConfirm(ctx, kit, v, s);
    if (!s.member || !s.outfit) return renderNone(ctx, kit, s);
    if (v.screen === 'roster') return renderRoster(ctx, kit, s);
    if (v.screen === 'invite') return renderInvite(ctx, kit, v, s);
    return renderMain(ctx, kit, s, moneys.get(sid) ?? null);
  },
  receive(ctx, pkg, data) {
    const sid = ctx.sid;
    if (!sid) return;
    const p = pkg.toLowerCase();
    if (p === 'wristpad.outfitstate') {
      const s = stateOf(data);
      if (!s) return;
      const was = states.get(sid);
      states.set(sid, s);
      errors.delete(sid);
      if (!s.member) moneys.delete(sid);
      else if (was?.outfit?.ticker !== s.outfit?.ticker) moneys.delete(sid);
      // Back on the main screen when the outfit is gone (removed, or it was joined from the invitations).
      if (was && was.member !== s.member) {
        let t = ctx.top() as OfView | null;
        while (t && (t.screen === 'roster' || (t.screen === 'invite' && !t.sending))) { ctx.back(); t = ctx.top() as OfView | null; }
      }
    } else if (p === 'wristpad.outfitmoney') {
      const m = moneyOf(data);
      if (!m) return;
      if (m.member) moneys.set(sid, m); else moneys.delete(sid);
    } else return;
    if (ctx.views().length) ctx.redraw();
  },
  result(ctx, r) {
    return onResult(ctx, r.action, r.ok, typeof r.text === 'string' ? r.text : '');
  },
};

/** For tests: forget every session's data and timers. */
export function resetOutfit() {
  states.clear(); moneys.clear(); errors.clear(); asked.clear(); caret = null;
  for (const t of later.values()) clearTimeout(t);
  later.clear();
}

