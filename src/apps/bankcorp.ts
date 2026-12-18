/**
 * The BankCorp app on the pad (program key `bankcorp`). It replaces the built-in read-only BankCorp screen.
 *
 * Screens (canvas c_dffeadab, page apps, App-bankcorp.html):
 *  - home: the primary account card, Transfer / Statement / Advances, every account =bank lists (access, Make primary),
 *    the total, the latest three statement rows. Fed by the core `Wristpad.Bank` plus `Wristpad.BankAccess` (what =bank
 *    adds: access words, whether an account may be a transfer source, the TOTAL).
 *  - statement: account tabs, ten rows a page (`Wristpad.BankPage` → `Wristpad.BankStatement`), More up to the newest
 *    40 that =statement shows.
 *  - transfer: from (accounts with transfer access), to #, amount; `Wristpad.BankCheck` asks the game whether
 *    =transfer would go ahead and answers `Wristpad.BankConfirm` with the line the confirm step repeats (accounts as the
 *    game labels them); Confirm sends `Wristpad.BankTransfer`, which types =transfer on the pad (its gates, delay,
 *    emote), and the game answers a Result once it has run.
 *  - advances: open advances as =loan lists them (`Wristpad.BankLoanGet` → `Wristpad.BankAdvances`), pay down or pay
 *    all from the primary account behind a confirm step (`Wristpad.BankLoanPay` types =loan pay).
 *  - stopped: the program is stopped: Run (Wristpad.Run) and what is running.
 * Refusals come back as `Wristpad.Result {action, ok:false, text}` in the game's words and show in place.
 */
import type { WristpadApp, WristpadResult, WristpadStatus } from '../types';
import type { AppCtx, AppKit, AppModule, AppView } from './types';

// ─── copy (drafts for review; the game's own words where it has them) ───
const T = {
  title: 'BankCorp',
  primary: 'Primary',
  transfer: 'Transfer',
  statement: 'Statement',
  advances: 'Advances',
  accounts: 'Accounts',
  total: 'Total',
  latest: 'Latest',
  fullStatement: 'Full statement',
  makePrimary: 'Make primary',
  setting: 'Setting',
  access: (a: string) => (a ? `access: ${a}` : ''),
  loading: 'Loading',
  noAccounts: 'You have access to no accounts. Open one with =open.',
  noStatement: 'No transactions recorded.',
  bankNote: 'Deposits and withdrawals need cash in hand at a BankCorp terminal.',
  latestN: (n: number) => `Latest ${n} ${n === 1 ? 'entry' : 'entries'}.`,
  earlier: (n: number) => `(${n} earlier entries not shown)`,
  more: 'More',
  from: 'From',
  toAcct: 'To account',
  toHint: 'Any BankCorp account number.',
  amount: 'Amount',
  cats: 'cats',
  all: (bal: string) => `All ${bal}`,
  sendLabel: (amt: string) => (amt ? `Transfer ${Number(amt).toLocaleString('en-US')} cats` : 'Transfer'),
  checking: 'Checking',
  confirm: 'Confirm',
  cancel: 'Cancel',
  typing: 'Typing it in',
  typingWhy: 'Your wristpad shows the rest.',
  done: 'Done',
  again: 'Another transfer',
  noTransfer: (n: string) => `You lack 'transfer' access on account #${n}.`,
  noAdvances: "No open advances. Apply at a bank branch's terminal.",
  branchOnly: "Advances are written at a bank branch's own terminal.",
  openAdvances: 'Open advances',
  balance: 'Balance',
  daily: 'Daily',
  nextDraw: 'Next draw',
  inArrears: 'In arrears',
  payDown: 'Pay down',
  pay: 'Pay',
  payAll: (bal: string) => `Pay all ${bal}`,
  payFrom: (num: string, label: string, bal: string) => `From #${num}${label ? ` ${label}` : ''}, your primary account. Balance ${bal}.`,
  payConfirm: (amt: string, ref: string, ticker: string, num: string, label: string) =>
    `Pay ${amt} toward ${ref}${ticker ? ` ${ticker}` : ''} from #${num}${label ? ` "${label}"` : ''}?`,
  stopped: 'Program stopped',
  stoppedWhy: (title: string) => `The ${title} program is stopped.`,
  computeOf: (used: number, total: number) => `${used} of ${total} cu in use`,
  runningNow: 'Running now',
  run: (title: string) => `Run ${title}`,
  stop: 'Stop',
};

// ─── wire shapes, normalized ───
interface Acct { number: string; label: string; balance: string; primary: boolean }
interface Row { date: string; time: string; text: string; amount: string; balance: string }
interface Access { access: string; transfer: boolean; withdraw: boolean }
interface Stmt { number: string; label: string; balance: string; access: string; primary: boolean; offset: number; rows: Row[]; more: boolean; shown: number; earlier: number }
interface Advance { ref: string; house: string; ticker: string; balance: string; daily: string; next: string; arrears: boolean }
interface Advances { advances: Advance[]; primary: { number: string; label: string; balance: string } | null }
interface Confirm { amount: number; from: string; to: string; label: string; text: string }

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
const int = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
const arr = (v: unknown) => (Array.isArray(v) ? v.filter(isObj) : []);
const rowOf = (r: Record<string, unknown>): Row => ({ date: str(r.date), time: str(r.time), text: str(r.text), amount: str(r.amount), balance: str(r.balance) });
/** Digits of a figure as the game prints it ("1,500 cats" → "1500"). */
const digits = (s: string) => s.replace(/[^0-9]/g, '');

export const bankOf = (d: unknown): { accounts: Acct[]; log: Row[] } | null =>
  isObj(d) && Array.isArray(d.accounts)
    ? { accounts: arr(d.accounts).map((a) => ({ number: str(a.number), label: str(a.label), balance: str(a.balance), primary: a.primary === true })), log: arr(d.log).map(rowOf) }
    : null;
export const accessOf = (d: unknown): { by: Map<string, Access>; total: string } | null => {
  if (!isObj(d) || !Array.isArray(d.accounts)) return null;
  const by = new Map<string, Access>();
  for (const a of arr(d.accounts)) by.set(str(a.number), { access: str(a.access), transfer: a.transfer === true, withdraw: a.withdraw === true });
  return { by, total: str(d.total) };
};
export const stmtOf = (d: unknown): Stmt | null =>
  isObj(d) && Array.isArray(d.rows)
    ? { number: str(d.number), label: str(d.label), balance: str(d.balance), access: str(d.access), primary: d.primary === true, offset: int(d.offset), rows: arr(d.rows).map(rowOf), more: d.more === true, shown: int(d.shown), earlier: int(d.earlier) }
    : null;
export const advancesOf = (d: unknown): Advances | null => {
  if (!isObj(d) || !Array.isArray(d.advances)) return null;
  const p = isObj(d.primary) ? { number: str(d.primary.number), label: str(d.primary.label), balance: str(d.primary.balance) } : null;
  return { advances: arr(d.advances).map((a) => ({ ref: str(a.ref), house: str(a.house), ticker: str(a.ticker), balance: str(a.balance), daily: str(a.daily), next: str(a.next), arrears: a.arrears === true })).filter((a) => a.ref), primary: p };
};
export const confirmOf = (d: unknown): Confirm | null =>
  isObj(d) && typeof d.text === 'string' && str(d.to) ? { amount: int(d.amount), from: str(d.from), to: str(d.to), label: str(d.label), text: d.text } : null;

// ─── per-panel state ───
interface S {
  bank: { accounts: Acct[]; log: Row[] } | null;
  access: { by: Map<string, Access>; total: string } | null;
  error: string;
  /** A line under the accounts (a Make primary refusal), in the game's words. */
  note: string;
  /** The account a Make primary is being typed for. */
  primaryPending: string;
  adv: Advances | null;
  advError: string;
  retry: ReturnType<typeof setTimeout> | null;
}
const states = new WeakMap<AppCtx, S>();
const stateOf = (ctx: AppCtx): S => {
  let s = states.get(ctx);
  if (!s) { s = { bank: null, access: null, error: '', note: '', primaryPending: '', adv: null, advError: '', retry: null }; states.set(ctx, s); }
  return s;
};

type Stage = 'form' | 'checking' | 'confirm' | 'sending' | 'done';
interface StmtView extends AppView { account: string; data: Stmt | null; error: string; loading: boolean }
interface XferView extends AppView { from: string; to: string; amount: string; stage: Stage; confirm: Confirm | null; error: string; text: string }
interface AdvView extends AppView { amounts: Record<string, string>; stage: Stage; pick: { ref: string; ticker: string; amount: string; text: string } | null; error: string; text: string }

const KEY = 'bankcorp';
const appOf = (st: WristpadStatus) => st.apps.find((a) => a.key === KEY) ?? null;
const sorted = (s: S) => (s.bank ? [...s.bank.accounts].sort((a, b) => Number(b.primary) - Number(a.primary)) : []);
const primaryOf = (s: S) => s.bank?.accounts.find((a) => a.primary) ?? s.bank?.accounts[0] ?? null;
const accessWord = (s: S, n: string) => s.access?.by.get(n)?.access ?? '';
/** Accounts that may be a transfer's source (all of them until the game has said). */
const sources = (s: S) => sorted(s).filter((a) => !s.access || s.access.by.get(a.number)?.transfer);

const fetchHome = (ctx: AppCtx) => {
  const s = stateOf(ctx);
  void ctx.send('Bank', {});
  void ctx.send('BankGet', {});
  // The game drops a Bank request inside 2 s of the last one: ask once more if nothing came.
  if (s.retry) clearTimeout(s.retry);
  s.retry = setTimeout(() => { s.retry = null; if (!s.bank && !s.error && ctx.views().length) void ctx.send('Bank', {}); }, 2600);
  (s.retry as unknown as { unref?: () => void }).unref?.();
};
const askPage = (ctx: AppCtx, v: StmtView, offset: number) => { v.loading = true; v.error = ''; void ctx.send('BankPage', { account: v.account, offset }); };
const openStatement = (ctx: AppCtx, account: string) => {
  ctx.push('statement', { account, data: null, error: '', loading: true });
  const v = ctx.top() as StmtView | null;
  if (v) askPage(ctx, v, 0);
};
const openTransfer = (ctx: AppCtx) => {
  const s = stateOf(ctx);
  const src = sources(s);
  ctx.push('transfer', { from: src[0]?.number ?? '', to: '', amount: '', stage: 'form', confirm: null, error: '', text: '' });
};
const openAdvances = (ctx: AppCtx) => {
  const s = stateOf(ctx);
  s.advError = '';
  ctx.push('advances', { amounts: {}, stage: 'form', pick: null, error: '', text: '' });
  void ctx.send('BankLoanGet', {});
};

// ─── screens ───
const ledger = (kit: AppKit, rows: Row[], testid = 'wp-ledger') => kit.h('ul', { class: 'ledger bankcorp-ledger', 'data-testid': testid },
  ...rows.map((r) => kit.h('li', { 'data-dir': r.amount.startsWith('-') ? 'dr' : r.amount.startsWith('+') ? 'cr' : '' },
    kit.h('span', { class: 'ld' }, r.date, kit.h('small', {}, r.time)), kit.h('span', { class: 'ln' }, r.text), kit.h('span', { class: 'la' }, r.amount, kit.h('small', {}, r.balance)))));

const errorScreen = (kit: AppKit, title: string, text: string, testid: string) =>
  [kit.statusBar(), kit.head(title, 'bank'), kit.h('div', { class: 'body' }, kit.state('', text, testid))];
const loadingScreen = (kit: AppKit, title: string) =>
  [kit.statusBar(), kit.head(title, 'bank'), kit.h('div', { class: 'body' }, kit.state(T.loading, '', 'wp-app-state', true))];

function renderStopped(ctx: AppCtx, kit: AppKit, app: WristpadApp) {
  const { h } = kit;
  const st = ctx.status();
  const running = st.apps.filter((a) => a.state === 'running' && a.key !== KEY);
  const c = st.compute;
  return [kit.statusBar(), kit.head(app.title || T.title, 'bank'), h('div', { class: 'body bankcorp-body', 'data-testid': 'wp-bank-stopped' },
    h('div', { class: 'bankcorp-blocked', role: 'status' },
      h('span', { class: 'bankcorp-ttl' }, T.stopped),
      h('span', {}, app.why || T.stoppedWhy(app.title || T.title)),
      c ? h('span', { class: 'bankcorp-cu' }, kit.meter(c.total ? c.used / c.total : 0), T.computeOf(c.used, c.total)) : null),
    running.length ? kit.sec(T.runningNow, running.length) : null,
    ...running.map((a) => h('div', { class: 'item', 'data-testid': 'wp-bank-running' }, kit.icon('chip'), h('span', { class: 'grow' }, a.title),
      h('button', { ...kit.key(`bk-stop-${a.key}`), class: 'pill ghost', type: 'button', 'aria-label': `${T.stop} ${a.title}`, onclick: () => ctx.runStop(a.key, false) }, T.stop))),
    h('button', { ...kit.key('bk-run'), class: 'pill bankcorp-go', type: 'button', 'data-testid': 'wp-bank-run', onclick: () => ctx.runStop(KEY, true) }, T.run(app.title || T.title)))];
}

function renderHome(ctx: AppCtx, kit: AppKit) {
  const { h } = kit;
  const s = stateOf(ctx);
  if (s.error) return errorScreen(kit, T.title, s.error, 'wp-bank-error');
  if (!s.bank) return loadingScreen(kit, T.title);
  const accts = sorted(s);
  const p = primaryOf(s);
  if (!accts.length || !p) return [kit.statusBar(), kit.head(T.title, 'bank'), h('div', { class: 'body', 'data-testid': 'wp-bank' }, kit.state('', T.noAccounts, 'wp-bank-none'))];
  const pa = accessWord(s, p.number);
  return [kit.statusBar(), kit.head(T.title, 'bank'), h('div', { class: 'body bankcorp-body', 'data-testid': 'wp-bank' },
    h('section', { class: 'acct bankcorp-card', 'data-testid': 'wp-bank-primary', 'aria-label': `${T.primary}: #${p.number}` },
      h('span', { class: 'al' }, h('span', {}, p.label || T.title), h('span', {}, p.number ? `#${p.number}` : '')),
      h('span', { class: 'bal' }, h('span', { class: 'amt' }, p.balance)),
      h('span', { class: 'bankcorp-plates' }, p.primary ? h('span', { class: 'plate on' }, T.primary) : null, pa ? h('span', { class: 'plate' }, pa) : null)),
    h('div', { class: 'bankcorp-acts' },
      h('button', { ...kit.key('bk-xfer'), class: 'bankcorp-act', type: 'button', 'data-testid': 'wp-bank-transfer', onclick: () => openTransfer(ctx) }, kit.icon('send'), h('span', {}, T.transfer)),
      h('button', { ...kit.key('bk-stmt'), class: 'bankcorp-act', type: 'button', 'data-testid': 'wp-bank-statement', onclick: () => openStatement(ctx, p.number) }, kit.icon('list'), h('span', {}, T.statement)),
      h('button', { ...kit.key('bk-adv'), class: 'bankcorp-act', type: 'button', 'data-testid': 'wp-bank-advances', onclick: () => openAdvances(ctx) }, kit.icon('bank'), h('span', {}, T.advances))),
    kit.sec(T.accounts, accts.length),
    ...accts.map((a) => h('div', { class: 'bankcorp-arow', 'data-testid': 'wp-acct', 'data-n': a.number },
      h('span', { class: 'bankcorp-an' }, h('b', {}, a.number ? `#${a.number}` : ''), a.label), h('span', { class: 'bankcorp-ab' }, a.balance),
      h('small', {}, T.access(accessWord(s, a.number))),
      h('span', { class: 'bankcorp-side' }, a.primary ? h('span', { class: 'plate on' }, T.primary)
        : h('button', { ...kit.key(`bk-pri-${a.number}`), class: 'pill ghost', type: 'button', 'data-testid': 'wp-bank-make-primary', disabled: !!s.primaryPending,
          'aria-label': `${T.makePrimary}: #${a.number}`,
          onclick: () => { s.primaryPending = a.number; s.note = ''; void ctx.send('BankPrimary', { account: a.number }); ctx.redraw(); } }, s.primaryPending === a.number ? T.setting : T.makePrimary)))),
    s.note ? h('p', { class: 'bankcorp-err', role: 'status', 'data-testid': 'wp-bank-note' }, s.note) : null,
    s.access?.total ? h('div', { class: 'bankcorp-tot', 'data-testid': 'wp-bank-total' }, h('span', {}, T.total), h('b', {}, s.access.total)) : null,
    kit.sec(T.latest, p.number ? `#${p.number}` : undefined),
    s.bank.log.length ? ledger(kit, s.bank.log.slice(0, 3)) : h('p', { class: 'fine' }, T.noStatement),
    s.bank.log.length ? h('div', { class: 'bankcorp-more' }, h('button', { ...kit.key('bk-full'), class: 'txt', type: 'button', onclick: () => openStatement(ctx, p.number) }, T.fullStatement)) : null,
    h('p', { class: 'fine' }, T.bankNote))];
}

function renderStatement(ctx: AppCtx, kit: AppKit, v: StmtView) {
  const { h } = kit;
  const s = stateOf(ctx);
  const accts = sorted(s);
  const tabs = accts.length > 1 ? h('div', { class: 'bankcorp-seg', role: 'tablist', 'aria-label': T.accounts },
    ...accts.map((a) => h('button', { ...kit.key(`bk-tab-${a.number}`), type: 'button', role: 'tab', 'data-testid': 'wp-bank-tab', 'aria-selected': String(a.number === v.account),
      class: a.number === v.account ? 'on' : '', onclick: () => { if (a.number === v.account) return; v.account = a.number; v.data = null; askPage(ctx, v, 0); ctx.redraw(); } }, `#${a.number}`))) : null;
  const head = [kit.statusBar(), kit.head(T.statement, 'bank')];
  if (v.error && !v.data) return [...head, tabs, h('div', { class: 'body' }, kit.state('', v.error, 'wp-bank-stmt-error'))].filter(Boolean) as HTMLElement[];
  if (!v.data) return [...head, tabs, h('div', { class: 'body' }, kit.state(T.loading, '', 'wp-app-state', true))].filter(Boolean) as HTMLElement[];
  const d = v.data;
  return [...head, tabs, h('div', { class: 'body bankcorp-body', 'data-testid': 'wp-bank-stmt' },
    h('div', { class: 'bankcorp-sum' }, h('span', {}, [d.label, d.access].filter(Boolean).join(' · ')), h('b', {}, d.balance)),
    d.rows.length ? ledger(kit, d.rows, 'wp-bank-stmt-rows') : h('p', { class: 'fine' }, T.noStatement),
    v.error ? h('p', { class: 'bankcorp-err', role: 'status' }, v.error) : null,
    d.more ? h('div', { class: 'bankcorp-more' }, h('button', { ...kit.key('bk-more'), class: 'pill ghost', type: 'button', 'data-testid': 'wp-bank-more', disabled: v.loading,
      onclick: () => { askPage(ctx, v, d.rows.length); ctx.redraw(); } }, v.loading ? T.loading : T.more)) : null,
    h('p', { class: 'fine' }, [d.rows.length ? T.latestN(d.rows.length) : '', d.earlier && !d.more ? T.earlier(d.earlier) : ''].filter(Boolean).join(' ')),
    h('p', { class: 'fine' }, T.bankNote))].filter(Boolean) as HTMLElement[];
}

function renderTransfer(ctx: AppCtx, kit: AppKit, v: XferView) {
  const { h } = kit;
  const s = stateOf(ctx);
  const head = [kit.statusBar(), kit.head(T.transfer, 'bank')];
  if (!s.bank) return loadingScreen(kit, T.transfer);
  const src = sources(s);
  if (!src.length) { const p = primaryOf(s); return errorScreen(kit, T.transfer, p ? T.noTransfer(p.number) : T.noAccounts, 'wp-bank-xfer-error'); }
  if (!src.some((a) => a.number === v.from)) v.from = src[0]!.number;
  if (v.stage === 'confirm' && v.confirm) {
    const c = v.confirm;
    return [...head, h('div', { class: 'body bankcorp-body', 'data-testid': 'wp-bank-confirm' },
      kit.sec(T.confirm),
      h('p', { class: 'bankcorp-q', 'data-testid': 'wp-bank-confirm-text' }, c.text),
      h('div', { class: 'bankcorp-row2' },
        h('button', { ...kit.key('bk-cancel'), class: 'pill ghost', type: 'button', 'data-testid': 'wp-bank-cancel', onclick: () => { v.stage = 'form'; v.confirm = null; ctx.redraw(); } }, T.cancel),
        h('button', { ...kit.key('bk-confirm'), class: 'pill', type: 'button', 'data-testid': 'wp-bank-confirm-go',
          onclick: () => { v.stage = 'sending'; void ctx.send('BankTransfer', { amount: String(c.amount), from: c.from, to: c.to }); ctx.redraw(); } }, kit.icon('send'), T.confirm)))];
  }
  if (v.stage === 'sending') return [...head, h('div', { class: 'body' }, kit.state(T.typing, T.typingWhy, 'wp-bank-sending', true))];
  if (v.stage === 'done') return [...head, h('div', { class: 'body bankcorp-body', 'data-testid': 'wp-bank-done' },
    kit.state(T.done, v.text, 'wp-bank-done-text'),
    h('div', { class: 'bankcorp-row2' },
      h('button', { ...kit.key('bk-again'), class: 'pill ghost', type: 'button', onclick: () => { v.stage = 'form'; v.to = ''; v.amount = ''; v.text = ''; ctx.redraw(); } }, T.again),
      h('button', { ...kit.key('bk-home'), class: 'pill', type: 'button', onclick: () => ctx.back() }, T.title)))];
  const busy = v.stage === 'checking';
  const go = h('button', { ...kit.key('bk-go'), class: 'pill bankcorp-go', type: 'submit', 'data-testid': 'wp-bank-go', disabled: busy || !v.to || !v.amount }, kit.icon('send'), busy ? T.checking : T.sendLabel(v.amount));
  const sync = () => { go.toggleAttribute('disabled', busy || !v.to || !v.amount); const t = go.lastChild; if (t && !busy) t.textContent = T.sendLabel(v.amount); };
  const field = (id: string, val: string, set: (x: string) => void, pre: string, suf: string, label: string, testid: string) => {
    const inp = h('input', { id, class: 'bankcorp-in', inputmode: 'numeric', autocomplete: 'off', spellcheck: 'false', maxlength: '9', 'data-k': id, 'data-testid': testid, 'aria-label': label, value: val, disabled: busy,
      oninput: (e: Event) => { const el = e.target as HTMLInputElement; const d = digits(el.value); if (d !== el.value) el.value = d; set(d); v.error = ''; sync(); } });
    return h('div', { class: 'bankcorp-fld' }, pre ? h('span', { class: 'bankcorp-pre', 'aria-hidden': 'true' }, pre) : null, inp, suf ? h('span', { class: 'bankcorp-suf' }, suf) : null);
  };
  const from = src.find((a) => a.number === v.from)!;
  const chip = (label: string, amt: string, k: string) => h('button', { ...kit.key(k), class: 'pill ghost', type: 'button', disabled: busy, onclick: () => { v.amount = amt; v.error = ''; ctx.redraw(); } }, label);
  const fromId = `bkfrom-${Math.random().toString(36).slice(2, 7)}`;
  return [...head, h('form', { class: 'body bankcorp-body', 'data-testid': 'wp-bank-xfer', novalidate: true,
    onsubmit: (e: Event) => { e.preventDefault(); if (busy || !v.to || !v.amount) return; v.stage = 'checking'; v.error = ''; void ctx.send('BankCheck', { amount: v.amount, from: v.from, to: v.to }); ctx.redraw(); } },
    h('fieldset', { class: 'bankcorp-fs' }, h('legend', { class: 'sec' }, T.from),
      ...src.map((a) => h('label', { class: 'bankcorp-opt' },
        h('input', { type: 'radio', name: fromId, value: a.number, 'data-k': `bkfrom-${a.number}`, 'data-testid': 'wp-bank-from', checked: a.number === v.from, disabled: busy, onchange: () => { v.from = a.number; v.error = ''; ctx.redraw(); } }),
        h('span', { class: 'bankcorp-on' }, `#${a.number} ${a.label}`, h('small', {}, T.access(accessWord(s, a.number)))), h('span', { class: 'bankcorp-ob' }, a.balance)))),
    h('label', { class: 'sec', for: 'bkto' }, T.toAcct),
    field('bkto', v.to, (x) => { v.to = x; }, '#', '', T.toAcct, 'wp-bank-to'),
    h('p', { class: 'bankcorp-hint' }, T.toHint),
    h('label', { class: 'sec', for: 'bkamt' }, T.amount),
    field('bkamt', v.amount, (x) => { v.amount = x; }, '', T.cats, T.amount, 'wp-bank-amount'),
    h('div', { class: 'bankcorp-chips' }, chip('100', '100', 'bk-c100'), chip('500', '500', 'bk-c500'), digits(from.balance) && digits(from.balance) !== '0' ? chip(T.all(from.balance), digits(from.balance), 'bk-call') : null),
    v.error ? h('p', { class: 'bankcorp-err', role: 'alert', 'data-testid': 'wp-bank-xfer-error' }, v.error) : null,
    go,
    h('p', { class: 'fine' }, T.bankNote))];
}

function renderAdvances(ctx: AppCtx, kit: AppKit, v: AdvView) {
  const { h } = kit;
  const s = stateOf(ctx);
  const head = [kit.statusBar(), kit.head(T.advances, 'bank')];
  if (s.advError && !s.adv) return errorScreen(kit, T.advances, s.advError, 'wp-bank-adv-error');
  if (!s.adv) return loadingScreen(kit, T.advances);
  const a = s.adv;
  const p = a.primary;
  if (v.stage === 'confirm' && v.pick) {
    const pk = v.pick;
    return [...head, h('div', { class: 'body bankcorp-body', 'data-testid': 'wp-bank-confirm' },
      kit.sec(T.confirm),
      h('p', { class: 'bankcorp-q', 'data-testid': 'wp-bank-confirm-text' }, pk.text),
      h('div', { class: 'bankcorp-row2' },
        h('button', { ...kit.key('bk-cancel'), class: 'pill ghost', type: 'button', 'data-testid': 'wp-bank-cancel', onclick: () => { v.stage = 'form'; v.pick = null; ctx.redraw(); } }, T.cancel),
        h('button', { ...kit.key('bk-confirm'), class: 'pill', type: 'button', 'data-testid': 'wp-bank-confirm-go',
          onclick: () => { v.stage = 'sending'; void ctx.send('BankLoanPay', { amount: pk.amount, house: pk.ticker }); ctx.redraw(); } }, T.confirm)))];
  }
  if (v.stage === 'sending') return [...head, h('div', { class: 'body' }, kit.state(T.typing, T.typingWhy, 'wp-bank-sending', true))];
  const pick = (adv: Advance, amount: string) => {
    if (!p) return;
    const shown = amount === 'all' ? adv.balance : `${Number(amount).toLocaleString('en-US')} cats`;
    v.pick = { ref: adv.ref, ticker: adv.ticker, amount, text: T.payConfirm(shown, adv.ref, adv.ticker, p.number, p.label) };
    v.stage = 'confirm'; v.error = ''; ctx.redraw();
  };
  return [...head, h('div', { class: 'body bankcorp-body', 'data-testid': 'wp-bank-adv' },
    v.text ? h('p', { class: 'bankcorp-ok', role: 'status', 'data-testid': 'wp-bank-done-text' }, v.text) : null,
    a.advances.length ? kit.sec(T.openAdvances, a.advances.length) : null,
    a.advances.length ? null : h('p', { class: 'fine', 'data-testid': 'wp-bank-adv-none' }, T.noAdvances),
    ...a.advances.flatMap((adv) => {
      const amt = v.amounts[adv.ref] ?? '';
      const btn = h('button', { ...kit.key(`bk-pay-${adv.ref}`), class: 'pill', type: 'button', 'data-testid': 'wp-bank-pay', disabled: !amt || !p, onclick: () => pick(adv, v.amounts[adv.ref] ?? '') }, T.pay);
      return [
        h('section', { class: 'bankcorp-adv', 'data-testid': 'wp-bank-advance' },
          h('div', { class: 'bankcorp-ah' }, h('b', {}, adv.ref), h('span', {}, adv.ticker)),
          adv.house ? h('div', { class: 'bankcorp-hs' }, adv.house) : null,
          h('dl', {}, h('div', {}, h('dt', {}, T.balance), h('dd', { class: 'hi' }, adv.balance)), h('div', {}, h('dt', {}, T.daily), h('dd', {}, adv.daily)),
            h('div', {}, h('dt', {}, T.nextDraw), h('dd', {}, adv.arrears ? T.inArrears : adv.next)))),
        h('label', { class: 'sec', for: `bkpay-${adv.ref}` }, T.payDown),
        h('div', { class: 'bankcorp-pay' },
          h('div', { class: 'bankcorp-fld' }, h('input', { id: `bkpay-${adv.ref}`, class: 'bankcorp-in', inputmode: 'numeric', autocomplete: 'off', maxlength: '9', 'data-k': `bkpay-${adv.ref}`, 'data-testid': 'wp-bank-pay-amount', value: amt,
            oninput: (e: Event) => { const el = e.target as HTMLInputElement; const d = digits(el.value); if (d !== el.value) el.value = d; v.amounts[adv.ref] = d; btn.toggleAttribute('disabled', !d || !p); } }),
          h('span', { class: 'bankcorp-suf' }, T.cats)), btn),
        h('div', { class: 'bankcorp-chips' }, h('button', { ...kit.key(`bk-payall-${adv.ref}`), class: 'pill ghost', type: 'button', 'data-testid': 'wp-bank-pay-all', disabled: !p, onclick: () => pick(adv, 'all') }, T.payAll(adv.balance))),
      ];
    }),
    a.advances.length && p ? h('p', { class: 'bankcorp-hint' }, T.payFrom(p.number, p.label, p.balance)) : null,
    v.error ? h('p', { class: 'bankcorp-err', role: 'alert', 'data-testid': 'wp-bank-adv-error' }, v.error) : null,
    h('p', { class: 'fine' }, T.branchOnly))].filter(Boolean) as HTMLElement[];
}

// ─── the module ───
const CSS = `
.wp .bankcorp-body .bankcorp-card{gap:2px;padding:12px 14px}
.wp .bankcorp-card .al span:last-child{color:var(--wp-lcd-hi)}
.wp .bankcorp-plates{display:flex;gap:6px;align-items:center;margin-top:2px;flex-wrap:wrap}
.wp .bankcorp-acts{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}
.wp .bankcorp-act{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:58px;border:1px solid var(--wp-lcd);font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--wp-lcd)}
.wp .bankcorp-act:focus-visible,.wp .bankcorp-opt:focus-within,.wp .bankcorp-seg button:focus-visible{outline:1px solid var(--wp-lcd-hi);outline-offset:2px}
.wp .bankcorp-arow{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:center;min-height:56px;padding:6px 0;border-bottom:1px dashed var(--wp-faint)}
.wp .bankcorp-an{font-size:14px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .bankcorp-an b{font-weight:400;color:var(--wp-lcd-hi);margin-right:6px}
.wp .bankcorp-ab{text-align:right;font-variant-numeric:tabular-nums;font-size:15px}
.wp .bankcorp-arow small{font-size:12px;color:var(--wp-dim)}
.wp .bankcorp-side{grid-row:2;grid-column:2;justify-self:end}
.wp .bankcorp-tot{display:flex;justify-content:space-between;padding:8px 0 0;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .bankcorp-tot b{font-weight:400;color:var(--wp-lcd-hi);letter-spacing:0;font-variant-numeric:tabular-nums}
.wp .bankcorp-more{display:flex;justify-content:flex-end;margin-top:6px}
.wp .bankcorp-ledger li[data-dir=cr] .la{color:var(--wp-lcd-hi)}
.wp .bankcorp-sum{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:8px 0 4px;font-size:13px;color:var(--wp-dim)}
.wp .bankcorp-sum span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wp .bankcorp-sum b{font-weight:400;font-size:22px;color:var(--wp-lcd-hi);font-variant-numeric:tabular-nums;white-space:nowrap}
.wp .bankcorp-seg{display:flex;gap:4px;padding:8px 12px 4px;flex:none;overflow-x:auto}
.wp .bankcorp-seg button{flex:1;min-height:44px;min-width:64px;border:1px solid var(--wp-faint);color:var(--wp-dim);font-size:13px;font-variant-numeric:tabular-nums;text-align:center}
.wp .bankcorp-seg button.on{border-color:var(--wp-lcd-hi);color:var(--wp-lcd-hi)}
.wp .bankcorp-fs{border:0;margin:0;padding:0;min-width:0}
.wp .bankcorp-fs legend{padding:0;width:100%}
.wp .bankcorp-opt{display:grid;grid-template-columns:22px 1fr auto;gap:10px;align-items:center;min-height:52px;padding:4px 10px;margin-top:6px;cursor:pointer;border:1px solid var(--wp-faint)}
.wp .bankcorp-opt:has(input:checked){border-color:var(--wp-lcd-hi)}
.wp .bankcorp-opt input{appearance:none;-webkit-appearance:none;margin:0;width:18px;height:18px;border:1px solid var(--wp-lcd);display:grid;place-items:center;background:none}
.wp .bankcorp-opt input:checked::after{content:"";width:10px;height:10px;background:var(--wp-lcd-hi)}
.wp .bankcorp-on{font-size:14px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wp .bankcorp-on small{display:block;font-size:12px;color:var(--wp-dim)}
.wp .bankcorp-ob{font-variant-numeric:tabular-nums;font-size:14px;white-space:nowrap}
.wp .bankcorp-fld{display:flex;align-items:center;gap:8px;min-height:52px;padding:0 12px;margin-top:6px;border:1px solid var(--wp-lcd);min-width:0}
.wp .bankcorp-fld:focus-within{border-color:var(--wp-lcd-hi)}
.wp .bankcorp-pre{color:var(--wp-faint);font-size:20px}
.wp .bankcorp-in{flex:1;min-width:0;background:none;border:0;outline:0;padding:0;color:var(--wp-lcd-hi);font:inherit;font-size:22px;font-variant-numeric:tabular-nums}
.wp .bankcorp-suf{font-size:13px;text-transform:uppercase;color:var(--wp-dim)}
.wp .bankcorp-hint{font-size:12px;color:var(--wp-faint);margin:4px 0 0}
.wp .bankcorp-chips{display:flex;gap:6px;margin-top:6px}
.wp .bankcorp-chips .pill{flex:1}
.wp .bankcorp-go{width:100%;min-height:52px;font-size:15px;margin-top:14px;letter-spacing:.08em}
.wp .bankcorp-go[disabled],.wp .bankcorp-body .pill[disabled]{opacity:.5;cursor:default}
.wp .bankcorp-err{font-size:13px;color:var(--wp-lcd-hi);margin:10px 0 0;overflow-wrap:anywhere}
.wp .bankcorp-ok{font-size:13px;color:var(--wp-lcd);margin:8px 0 0;overflow-wrap:anywhere}
.wp .bankcorp-q{font-size:16px;line-height:1.35;color:var(--wp-lcd-hi);margin:8px 0 0;overflow-wrap:anywhere}
.wp .bankcorp-row2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}
.wp .bankcorp-adv{padding:10px 12px;margin-top:6px;border:2px solid var(--wp-lcd)}
.wp .bankcorp-ah{display:flex;justify-content:space-between;align-items:baseline;font-size:13px;letter-spacing:.1em;text-transform:uppercase}
.wp .bankcorp-ah b{font-weight:400;color:var(--wp-lcd-hi)}
.wp .bankcorp-hs{font-size:14px;margin-top:2px}
.wp .bankcorp-adv dl{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:10px 0 0}
.wp .bankcorp-adv dt{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .bankcorp-adv dd{margin:2px 0 0;font-size:15px;font-variant-numeric:tabular-nums}
.wp .bankcorp-adv dd.hi{color:var(--wp-lcd-hi);font-size:20px}
.wp .bankcorp-pay{display:grid;grid-template-columns:1fr auto;gap:6px;margin-top:6px}
.wp .bankcorp-pay .bankcorp-fld{margin-top:0}
.wp .bankcorp-pay .pill{min-height:52px;padding:0 18px}
.wp .bankcorp-blocked{display:flex;flex-direction:column;gap:8px;padding:14px;margin-top:8px;border:2px solid var(--wp-lcd);font-size:13px;color:var(--wp-lcd)}
.wp .bankcorp-ttl{font-size:17px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .bankcorp-cu{color:var(--wp-dim);font-variant-numeric:tabular-nums}
`;

const RESULT_ACTIONS = ['bank', 'bankget', 'bankpage', 'bankcheck', 'banktransfer', 'bankprimary', 'bankloanget', 'bankloanpay'];

export const app: AppModule = {
  keys: [KEY],
  title: T.title,
  inbound: ['Wristpad.Bank', 'Wristpad.BankAccess', 'Wristpad.BankStatement', 'Wristpad.BankConfirm', 'Wristpad.BankAdvances'],
  actions: RESULT_ACTIONS,
  restorable: true,
  css: CSS,

  open(ctx, a) {
    const s = stateOf(ctx);
    s.error = ''; s.note = '';
    const top = ctx.top();
    if (top && top.screen === 'home') ctx.redraw(); else ctx.push('home', {});
    if (a.state !== 'stopped') fetchHome(ctx);
    return true;
  },

  render(ctx, kit, view) {
    const st = ctx.status();
    const a = appOf(st);
    // A stopped program shows the stopped screen on every screen of the app; once it runs again, ask for the data.
    if (a?.state === 'stopped') { (view as AppView & { wasStopped?: boolean }).wasStopped = true; return renderStopped(ctx, kit, a); }
    if ((view as AppView & { wasStopped?: boolean }).wasStopped) {
      (view as AppView & { wasStopped?: boolean }).wasStopped = false;
      queueMicrotask(() => fetchHome(ctx));
    }
    switch (view.screen) {
      case 'statement': return renderStatement(ctx, kit, view as StmtView);
      case 'transfer': return renderTransfer(ctx, kit, view as XferView);
      case 'advances': return renderAdvances(ctx, kit, view as AdvView);
      default: return renderHome(ctx, kit);
    }
  },

  receive(ctx, pkg, data) {
    const s = stateOf(ctx);
    const p = pkg.toLowerCase();
    if (p === 'wristpad.bank') {
      const b = bankOf(data);
      if (!b) return;
      s.bank = b; s.error = ''; s.primaryPending = '';
      if (s.retry) { clearTimeout(s.retry); s.retry = null; }
    } else if (p === 'wristpad.bankaccess') {
      const x = accessOf(data);
      if (!x) return;
      s.access = x;
    } else if (p === 'wristpad.bankstatement') {
      const d = stmtOf(data);
      if (!d) return;
      for (const v of ctx.views() as StmtView[]) {
        if (v.screen !== 'statement' || (v.account && v.account !== d.number)) continue;
        if (!v.account) v.account = d.number;
        v.loading = false; v.error = '';
        if (d.offset === 0 || !v.data) v.data = d;
        else if (d.offset === v.data.rows.length) v.data = { ...d, rows: [...v.data.rows, ...d.rows], offset: 0 };
      }
    } else if (p === 'wristpad.bankconfirm') {
      const c = confirmOf(data);
      if (!c) return;
      for (const v of ctx.views() as XferView[]) if (v.screen === 'transfer' && v.stage === 'checking') { v.confirm = c; v.stage = 'confirm'; }
    } else if (p === 'wristpad.bankadvances') {
      const a = advancesOf(data);
      if (!a) return;
      s.adv = a; s.advError = '';
    } else return;
    if (ctx.top()) ctx.redraw();
  },

  result(ctx, r: WristpadResult & Record<string, unknown>) {
    const s = stateOf(ctx);
    const views = ctx.views();
    const mine = !!ctx.top();
    switch (r.action) {
      case 'bank':
        if (r.ok) return true;
        s.error = r.text;
        break;
      case 'bankget':
        // The Bank refusal says the same; the access words are extra.
        return true;
      case 'bankpage':
        if (r.ok) return true;
        for (const v of views as StmtView[]) if (v.screen === 'statement' && v.loading) { v.loading = false; v.error = r.text; }
        break;
      case 'bankcheck':
        if (r.ok) return true;
        for (const v of views as XferView[]) if (v.screen === 'transfer' && v.stage === 'checking') { v.stage = 'form'; v.error = r.text; }
        break;
      case 'banktransfer':
        for (const v of views as XferView[]) if (v.screen === 'transfer' && (v.stage === 'sending' || v.stage === 'confirm')) {
          if (r.ok) { v.stage = 'done'; v.text = r.text; } else { v.stage = 'form'; v.error = r.text; v.confirm = null; }
        }
        if (!mine && r.text) ctx.toast(T.title, r.text);
        // The game sends a fresh Wristpad.Bank after it; the total comes with the access words.
        if (r.ok) void ctx.send('BankGet', {});
        break;
      case 'bankprimary':
        s.primaryPending = '';
        if (r.ok) { s.note = ''; if (r.text) ctx.toast(T.title, r.text); } else s.note = r.text;
        break;
      case 'bankloanget':
        if (r.ok) return true;
        s.advError = r.text;
        break;
      case 'bankloanpay':
        for (const v of views as AdvView[]) if (v.screen === 'advances' && (v.stage === 'sending' || v.stage === 'confirm')) {
          v.stage = 'form'; v.pick = null;
          if (r.ok) { v.text = r.text; v.error = ''; v.amounts = {}; } else { v.error = r.text; v.text = ''; }
        }
        if (!mine && r.text) ctx.toast(T.title, r.text);
        if (r.ok) void ctx.send('BankGet', {});
        break;
      default: return false;
    }
    if (mine) ctx.redraw();
    else if (!r.ok && r.text && r.action !== 'banktransfer' && r.action !== 'bankloanpay') ctx.toast(T.title, r.text);
    return true;
  },
};
