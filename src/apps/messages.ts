/**
 * The Messages app on the pad (program key `messages`): the inbox, one message, compose (a text or a mail, or a reply)
 * and the stopped screen. It replaces the built-in Messages screens of index.ts and keeps their wire: the list is
 * `Wristpad.Mail` (asked with `Wristpad.Mail {}`), one message is `Wristpad.Message` (asked with `Wristpad.Read {n}`,
 * which marks it read as `=msg read` does). Its own actions go through the game's `=msg` command, typed on the pad:
 *   Wristpad.MailSend {kind: 'text'|'mail', to, text, reply?, when?}  → `=msg text|send <to> = <words>`
 *   Wristpad.MailDelete {n, when} | {which: 'read'}                  → `=msg del <n>` / `=msg del read`
 * Each answers `Wristpad.Result {action: 'mailsend'|'maildelete', ok, text}` at once (a refusal in the game's words) and,
 * once the typing is over, a fresh `Wristpad.Mail`. `n` is the game's own numbering (oldest first); `when` is the
 * message's time, so the game refuses rather than delete a message that moved in the list.
 * Design: ~/work/wristpad-mock/App-messages.html + assets/app-messages.js; notes in canvas-messages.md.
 */
import type { WristpadMail, WristpadMailRow, WristpadMessage, WristpadStatus } from '../types';
import { mailOf, messageOf } from '../model';
import type { AppCtx, AppKit, AppModule, AppView } from './types';

const KEY = 'messages';
const LIMIT = { text: 280, mail: 2000 } as const;
const PENDING_MS = 30_000;

/** Every word this app shows that is not the game's own payload. The game's own lines are marked (game). */
const T = {
  title: 'Messages',
  mailbox: 'Mailbox',
  storedUnread: (stored: number, unread: number) => `${stored} stored · ${unread} unread`,
  noMessages: 'No messages.', // (game) "No messages. Send one with =msg text <name> = <message>."
  carrier: { linked: 'NetSat carrier', black: 'In the black', nosignal: 'No signal' } as Record<string, string>,
  synced: (ago: string) => (!ago ? 'Not synced' : ago === 'now' ? 'Synced just now' : `Synced ${ago} ago`),
  held: (n: number) => `${n} held`,
  free: (u: number) => `${u.toLocaleString('en-US')}u free`,
  status: { held: 'Held', sent: 'Sent', delivered: 'Delivered', bounced: 'Bounced' } as Record<string, string>,
  newPlate: 'New',
  kindTag: (k: string) => (k === 'mail' ? 'MAIL' : 'TEXT'),
  kindWord: (k: string) => (k === 'mail' ? 'Mail' : 'Text'),
  toWho: (who: string) => (who ? `To ${who}` : ''),
  fromWho: (who: string) => `From ${who}`,
  nOf: (n: number, of: number) => `${n} of ${of}`,
  ago: (a: string) => (a === 'now' ? 'Just now' : a ? `${a} ago` : ''),
  heldNote: "Held messages go out the next time a ship's computer syncs with a NetSat relay. Nothing arrives faster than light can carry it.",
  newMsg: 'New',
  newMsgLabel: 'New message',
  reply: 'Reply',
  del: 'Delete',
  delLabel: 'Delete this message',
  delAsk: 'Delete this message? It frees space on this pad only.',
  delRead: 'Delete read',
  delReadAsk: 'Delete every message you have read? It frees space on this pad only.',
  cancel: 'Cancel',
  loading: 'Loading',
  kind: 'Kind',
  to: 'To',
  toHint: 'Their on-air name in full, or a radio id',
  body: 'Message',
  bodyHint: (k: string) => (k === 'mail' ? 'A mail holds 2000 characters' : 'A text holds 280 characters'),
  count: (n: number, max: number) => `${n} / ${max}`,
  replyingTo: 'Replying to',
  routeLinked: 'On NetSat: it goes out as soon as you send it.',
  routeBlack: 'Held: no NetSat carrier -- goes out on your next =sync.', // (game) cmd_text's held line
  send: (k: string) => (k === 'mail' ? 'Send mail' : 'Send text'),
  sending: 'Sending',
  pendingSend: 'Typing it on your pad. It shows here once it is in.',
  pendingDelete: 'Deleting it on your pad.',
  stopped: 'Stopped',
  stoppedWhy: 'The Messages program is stopped.', // (game) why_cant_run_program
  runIt: 'Run Messages',
  runningNow: 'Running now',
  nothingRunning: 'Nothing else is running.',
  compute: (used: number, total: number) => `Compute: ${used} of ${total} cu in use`,
  stop: 'Stop',
};

// ─── per-panel state (one AppCtx per mounted panel) ───

interface MailState { mail: WristpadMail | null; asked: boolean; error: string; pending: '' | 'send' | 'delete'; pendingAt: number; confirmRead: boolean; mark: string }
const states = new WeakMap<AppCtx, MailState>();
const stateOf = (ctx: AppCtx): MailState => states.get(ctx) ?? states.set(ctx, { mail: null, asked: false, error: '', pending: '', pendingAt: 0, confirmRead: false, mark: '' }).get(ctx)!;

interface ReadView extends AppView { n: number; data: WristpadMessage | null; error: string; confirm: boolean; busy: boolean }
interface ComposeView extends AppView { mk: 'text' | 'mail'; to: string; text: string; reply: number; when: number; quote: string; error: string; busy: boolean }

/** The inputs of a compose screen, kept across redraws so typing keeps its caret. */
const fields = new WeakMap<AppView, { to: HTMLInputElement; body: HTMLTextAreaElement; count: HTMLElement; send: HTMLButtonElement }>();

const appOf = (ctx: AppCtx) => ctx.status()?.apps.find((a) => a.key === KEY) ?? null;
const running = (ctx: AppCtx) => appOf(ctx)?.state === 'running';

const askMail = (ctx: AppCtx) => {
  const s = stateOf(ctx);
  s.asked = true;
  void ctx.send('Mail', {});
};

/** Back to the inbox: pop down to it, or replace the top with it. */
const toList = (ctx: AppCtx) => {
  let guard = 12;
  while (guard-- > 0 && ctx.top() && ctx.top()!.screen !== 'list' && ctx.views().length > 1) ctx.back();
  if (ctx.top()?.screen !== 'list') ctx.replace('list');
};

const setPending = (ctx: AppCtx, what: 'send' | 'delete') => {
  const s = stateOf(ctx);
  s.pending = what; s.pendingAt = Date.now();
  const t = setTimeout(() => { if (s.pending === what && Date.now() - s.pendingAt >= PENDING_MS) { s.pending = ''; ctx.redraw(); } }, PENDING_MS);
  (t as unknown as { unref?: () => void }).unref?.();
};

// ─── screens ───

function linkLine(kit: AppKit, st: WristpadStatus) {
  const { h } = kit;
  const c = st.carrier;
  const right = [c.held ? T.held(c.held) : '', T.synced(kit.ago(c.synced))].filter(Boolean).join(' · ');
  return h('div', { class: `messages-link${c.state === 'linked' ? '' : ' blk'}`, 'data-testid': 'wp-mail-link' },
    h('i', { class: `lamp${c.state === 'linked' ? '' : ' off'}`, 'aria-hidden': 'true' }), h('span', {}, T.carrier[c.state] ?? ''), h('span', { class: 'sp' }), h('span', {}, right));
}

function plateOf(kit: AppKit, r: { dir: string; status: string; unread?: boolean }) {
  const { h } = kit;
  if (r.unread) return h('span', { class: 'plate on', 'data-testid': 'wp-mail-plate' }, T.newPlate);
  const w = r.dir === 'out' ? T.status[r.status] : '';
  if (!w) return null;
  return h('span', { class: `plate${r.status === 'held' || r.status === 'bounced' ? ' messages-warn' : r.status === 'delivered' ? ' messages-dim' : ''}`, 'data-testid': 'wp-mail-plate' }, w);
}

function renderList(ctx: AppCtx, kit: AppKit): HTMLElement[] {
  const { h } = kit;
  const st = ctx.status();
  const s = stateOf(ctx);
  const head = kit.head(T.title, 'messages');
  if (s.error && !s.mail) return [kit.statusBar(), head, h('div', { class: 'body' }, kit.state('', s.error, 'wp-mail-error'))];
  if (!s.mail) {
    if (!s.asked) askMail(ctx);
    return [kit.statusBar(), head, h('div', { class: 'body' }, kit.state(T.loading, '', 'wp-mail-loading', true))];
  }
  // A Status that says the mailbox moved (the badge, the held count, a sync) while the list is open: ask for it again, once.
  const mark = `${appOf(ctx)?.badge ?? 0}|${st.carrier.held}|${st.carrier.synced}`;
  if (s.mark && s.mark !== mark && !s.asked) askMail(ctx);
  s.mark = mark;
  const m = s.mail;
  const rows = [...m.rows].sort((a, b) => b.n - a.n);
  const anyRead = m.rows.some((r) => !r.unread);
  const anyHeld = m.rows.some((r) => r.dir === 'out' && r.status === 'held');
  const row = (r: WristpadMailRow) => h('button', {
    ...kit.key(`mail${r.n}`), class: 'messages-row', type: 'button', 'data-testid': 'wp-mail-row', 'data-n': String(r.n), ...(r.unread ? { 'data-unread': '' } : {}),
    'aria-label': [r.dir === 'out' ? T.toWho(r.to) : r.from, T.kindWord(r.kind), r.unread ? T.newPlate : T.status[r.status] ?? '', r.subject].filter(Boolean).join('. '),
    onclick: () => openMessage(ctx, r.n),
  },
    kit.icon(r.dir === 'out' ? 'send' : 'messages'),
    h('span', { class: 'g' }, h('b', {}, r.subject || (r.dir === 'out' ? r.to : r.from)), h('small', {}, r.dir === 'out' ? T.toWho(r.to) : r.from)),
    h('span', { class: 'r' }, h('span', { class: 'kd' }, T.kindTag(r.kind)), plateOf(kit, r) ?? h('span', {}, kit.ago(r.when))));
  const confirm = s.confirmRead
    ? h('div', { class: 'messages-ask', role: 'group', 'data-testid': 'wp-mail-ask' }, h('p', {}, T.delReadAsk),
      h('div', { class: 'messages-acts' },
        h('button', { ...kit.key('mreadno'), class: 'pill ghost', type: 'button', 'data-testid': 'wp-mail-ask-no', onclick: () => { s.confirmRead = false; ctx.redraw(); } }, T.cancel),
        h('button', { ...kit.key('mreadyes'), class: 'pill', type: 'button', 'data-testid': 'wp-mail-ask-yes', onclick: () => { s.confirmRead = false; s.error = ''; void ctx.send('MailDelete', { which: 'read' }); setPending(ctx, 'delete'); ctx.redraw(); } }, T.delRead)))
    : null;
  return [kit.statusBar(), head,
    h('div', { class: 'body', 'data-testid': 'wp-mail' },
      linkLine(kit, st),
      s.pending ? h('p', { class: 'messages-pending', role: 'status', 'data-testid': 'wp-mail-pending' }, s.pending === 'send' ? T.pendingSend : T.pendingDelete) : null,
      s.error ? h('p', { class: 'messages-err', role: 'alert', 'data-testid': 'wp-mail-error' }, s.error) : null,
      kit.sec(T.mailbox, T.storedUnread(m.stored, m.unread)),
      ...(rows.length ? rows.map(row) : [h('p', { class: 'fine' }, T.noMessages)]),
      st.carrier.state !== 'linked' && anyHeld ? h('p', { class: 'fine' }, T.heldNote) : null,
      anyRead && !confirm ? h('button', { ...kit.key('mdelread'), class: 'txt messages-delread', type: 'button', 'data-testid': 'wp-mail-delread', onclick: () => { s.confirmRead = true; ctx.redraw(); } }, T.delRead) : null,
      confirm),
    h('div', { class: 'messages-foot' },
      h('span', { 'data-testid': 'wp-mail-free' }, st.storage ? T.free(st.storage.free) : ''),
      h('button', { ...kit.key('mnew'), class: 'pill', type: 'button', 'data-testid': 'wp-mail-new', 'aria-label': T.newMsgLabel, onclick: () => compose(ctx, {}) }, kit.icon('send'), T.newMsg)),
  ];
}

function openMessage(ctx: AppCtx, n: number) {
  ctx.push('read', { n, data: null, error: '', confirm: false, busy: false });
  void ctx.send('Read', { n });
}

function renderRead(ctx: AppCtx, kit: AppKit, v: ReadView): HTMLElement[] {
  const { h } = kit;
  const head = kit.head(T.title, 'messages');
  if (v.error && !v.data) return [kit.statusBar(), head, h('div', { class: 'body' }, kit.state('', v.error, 'wp-msg-error'))];
  if (!v.data) return [kit.statusBar(), head, h('div', { class: 'body' }, kit.state(T.loading, '', 'wp-msg-loading', true))];
  const d = v.data;
  const of = stateOf(ctx).mail?.stored ?? 0;
  const out = d.dir === 'out';
  const who = out ? [T.toWho(d.to), T.status[d.status] ?? ''].filter(Boolean).join(' · ') : T.fromWho(d.from);
  const acts = v.confirm
    ? h('div', { class: 'messages-ask', role: 'group', 'data-testid': 'wp-msg-ask' }, h('p', {}, T.delAsk),
      h('div', { class: 'messages-acts' },
        h('button', { ...kit.key('mdelno'), class: 'pill ghost', type: 'button', 'data-testid': 'wp-msg-ask-no', onclick: () => { v.confirm = false; ctx.redraw(); } }, T.cancel),
        h('button', { ...kit.key('mdelyes'), class: 'pill', type: 'button', 'data-testid': 'wp-msg-ask-yes', disabled: v.busy, onclick: () => { v.busy = true; v.error = ''; void ctx.send('MailDelete', { n: d.n, when: d.when }); ctx.redraw(); } }, v.busy ? T.sending : T.del)))
    : h('div', { class: 'messages-acts' },
      h('button', { ...kit.key('mdel'), class: 'pill ghost', type: 'button', 'data-testid': 'wp-msg-delete', 'aria-label': T.delLabel, onclick: () => { v.confirm = true; v.error = ''; ctx.redraw(); } }, T.del),
      out ? null : h('button', { ...kit.key('mreply'), class: 'pill', type: 'button', 'data-testid': 'wp-msg-reply', onclick: () => compose(ctx, { mk: d.kind === 'mail' ? 'mail' : 'text', to: d.from, reply: d.n, when: d.when, quote: d.body }) }, T.reply));
  return [kit.statusBar(), head,
    h('div', { class: 'body', 'data-testid': 'wp-message' },
      h('div', { class: 'messages-h' },
        h('span', { class: 'kd' }, h('span', {}, T.kindWord(d.kind)), of ? h('span', { class: 'n' }, T.nOf(d.n, of)) : null),
        h('b', { 'data-testid': 'wp-msg-subject' }, out ? d.to : d.from),
        h('small', { 'data-testid': 'wp-msg-who' }, who),
        h('small', {}, T.ago(kit.ago(d.when)))),
      h('p', { class: 'messages-b', 'data-testid': 'wp-msg-body' }, d.body),
      v.error ? h('p', { class: 'messages-err', role: 'alert', 'data-testid': 'wp-msg-error' }, v.error) : null),
    acts];
}

function compose(ctx: AppCtx, o: Partial<Pick<ComposeView, 'mk' | 'to' | 'reply' | 'when' | 'quote'>>) {
  ctx.push('compose', { mk: o.mk ?? 'text', to: o.to ?? '', text: '', reply: o.reply ?? 0, when: o.when ?? 0, quote: (o.quote ?? '').slice(0, 160), error: '', busy: false });
}

function renderCompose(ctx: AppCtx, kit: AppKit, v: ComposeView): HTMLElement[] {
  const { h } = kit;
  const st = ctx.status();
  const max = LIMIT[v.mk];
  let f = fields.get(v);
  const canSend = () => !v.busy && !!v.to.trim() && !!v.text.trim() && v.text.length <= max;
  const sync = () => {
    if (!f) return;
    f.count.textContent = T.count(v.text.length, LIMIT[v.mk]);
    if (v.text.length > LIMIT[v.mk]) f.count.setAttribute('data-over', ''); else f.count.removeAttribute('data-over');
    f.send.disabled = !canSend();
  };
  if (!f) {
    const to = h('input', { ...kit.key('mto'), id: 'messages-to', class: 'messages-in', 'data-testid': 'wp-mail-to', autocomplete: 'off', spellcheck: 'false', maxlength: '120' }) as HTMLInputElement;
    const body = h('textarea', { ...kit.key('mbody'), id: 'messages-body', class: 'messages-in', 'data-testid': 'wp-mail-body', rows: '6' }) as HTMLTextAreaElement;
    const count = h('span', { 'data-testid': 'wp-mail-count' });
    const send = h('button', { ...kit.key('msend'), class: 'pill', type: 'button', 'data-testid': 'wp-mail-send', onclick: () => doSend(ctx, v) }) as HTMLButtonElement;
    to.value = v.to; body.value = v.text;
    // A redraw (a Status push) moves the fields; the caret goes back where it was when focus returns.
    const keep = (el: HTMLInputElement | HTMLTextAreaElement) => {
      let sel: [number, number] | null = null;
      const save = () => { sel = [el.selectionStart ?? el.value.length, el.selectionEnd ?? el.value.length]; };
      el.addEventListener('keyup', save); el.addEventListener('click', save); el.addEventListener('blur', save);
      el.addEventListener('focus', () => { if (sel) { try { el.setSelectionRange(sel[0], sel[1]); } catch { /* old engine */ } } });
      return save;
    };
    const saveTo = keep(to), saveBody = keep(body);
    to.addEventListener('input', () => { v.to = to.value; saveTo(); sync(); });
    body.addEventListener('input', () => { v.text = body.value; saveBody(); sync(); });
    f = { to, body, count, send };
    fields.set(v, f);
  }
  f.send.replaceChildren(kit.icon('send'), v.busy ? T.sending : T.send(v.mk));
  sync();
  const tab = (k: 'text' | 'mail') => h('button', {
    ...kit.key(`mkind-${k}`), class: v.mk === k ? 'on' : '', type: 'button', role: 'tab', 'aria-selected': String(v.mk === k), 'data-testid': `wp-mail-kind-${k}`,
    onclick: () => { if (v.mk !== k) { v.mk = k; v.error = ''; ctx.redraw(); } },
  }, T.kindWord(k));
  return [kit.statusBar(), kit.head(T.title, 'messages'),
    h('div', { class: 'body', 'data-testid': 'wp-mail-compose' },
      h('div', { class: 'messages-seg', role: 'tablist', 'aria-label': T.kind }, tab('text'), tab('mail')),
      h('div', { class: 'messages-f' }, h('label', { for: 'messages-to' }, T.to), f.to, h('span', { class: 'hint' }, h('span', {}, T.toHint))),
      h('div', { class: 'messages-f' }, h('label', { for: 'messages-body' }, T.body), f.body, h('span', { class: 'hint' }, h('span', {}, T.bodyHint(v.mk)), f.count)),
      v.quote ? h('div', { class: 'messages-quote' }, h('b', {}, T.replyingTo), v.quote) : null,
      h('div', { class: 'messages-route' }, h('i', { class: `lamp${st.carrier.state === 'linked' ? '' : ' off'}`, 'aria-hidden': 'true' }), h('span', {}, st.carrier.state === 'linked' ? T.routeLinked : T.routeBlack)),
      v.error ? h('p', { class: 'messages-err', role: 'alert', 'data-testid': 'wp-mail-send-error' }, v.error) : null),
    h('div', { class: 'messages-send' },
      h('button', { ...kit.key('mcancel'), class: 'pill ghost', type: 'button', 'data-testid': 'wp-mail-cancel', onclick: () => ctx.back() }, T.cancel),
      f.send)];
}

function doSend(ctx: AppCtx, v: ComposeView) {
  if (v.busy || !v.to.trim() || !v.text.trim() || v.text.length > LIMIT[v.mk]) return;
  v.busy = true; v.error = '';
  const data: Record<string, unknown> = { kind: v.mk, to: v.to.trim(), text: v.text.trim() };
  if (v.reply) { data.reply = v.reply; data.when = v.when; }
  void ctx.send('MailSend', data).then((ok) => { if (!ok && v.busy) { v.busy = false; ctx.redraw(); } });
  ctx.redraw();
}

function renderStopped(ctx: AppCtx, kit: AppKit): HTMLElement[] {
  const { h } = kit;
  const st = ctx.status();
  const others = st.apps.filter((a) => a.state === 'running' && a.key !== KEY);
  return [kit.statusBar(), kit.head(appOf(ctx)?.title || T.title, 'messages'),
    h('div', { class: 'body', 'data-testid': 'wp-mail-stopped' },
      kit.state(T.stopped, T.stoppedWhy, 'wp-mail-stopped-state'),
      st.compute ? h('p', { class: 'fine messages-cu' }, kit.meter(st.compute.total ? st.compute.used / st.compute.total : 0), T.compute(st.compute.used, st.compute.total)) : null,
      kit.sec(T.runningNow, others.length || undefined),
      ...(others.length ? others.map((a) => h('div', { class: 'item', 'data-testid': 'wp-mail-running', 'data-app': a.key },
        h('span', { class: 'grow' }, a.title),
        h('button', { ...kit.key(`mstop-${a.key}`), class: 'pill ghost', type: 'button', 'aria-label': `${T.stop} ${a.title}`, onclick: () => ctx.runStop(a.key, false) }, T.stop)))
        : [h('p', { class: 'fine' }, T.nothingRunning)])),
    h('div', { class: 'messages-foot' }, h('span', {}),
      h('button', { ...kit.key('mrun'), class: 'pill', type: 'button', 'data-testid': 'wp-mail-run', onclick: () => ctx.runStop(KEY, true) }, T.runIt))];
}

const CSS = `
.wp .messages-link{display:flex;align-items:center;gap:8px;min-height:32px;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--wp-dim);border-bottom:1px dashed var(--wp-faint)}
.wp .messages-link .sp{flex:1}
.wp .messages-link.blk{color:var(--wp-lcd-hi)}
.wp .messages-row{display:grid;grid-template-columns:22px 1fr auto;gap:8px;align-items:center;width:100%;min-height:56px;padding:6px 2px;border-bottom:1px dashed var(--wp-faint);text-align:left}
.wp .messages-row .ic{width:16px;height:16px;color:var(--wp-dim)}
.wp .messages-row .g{display:flex;flex-direction:column;min-width:0;gap:1px}
.wp .messages-row .g b{font-weight:400;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .messages-row .g small{font-size:12px;color:var(--wp-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .messages-row .r{display:flex;flex-direction:column;align-items:flex-end;gap:3px;font-size:12px;color:var(--wp-faint);font-variant-numeric:tabular-nums}
.wp .messages-row .kd{font-size:12px;letter-spacing:.1em;color:var(--wp-faint)}
.wp .messages-row[data-unread]{box-shadow:inset 3px 0 0 var(--wp-lcd-hi);padding-left:8px}
.wp .messages-row[data-unread] .g b,.wp .messages-row[data-unread] .ic{color:var(--wp-lcd-hi)}
.wp .messages-row .plate.messages-warn{color:var(--wp-lcd-hi);border-style:dashed}
.wp .messages-row .plate.messages-dim{color:var(--wp-dim)}
.wp .messages-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;flex:none;font-size:12px;border-top:1px solid var(--wp-dim);color:var(--wp-dim);font-variant-numeric:tabular-nums}
.wp .messages-foot .ic{width:16px;height:16px}
.wp .messages-pending{margin:8px 0 0;font-size:12px;color:var(--wp-lcd-hi)}
.wp .messages-err{margin:10px 0 0;padding:8px 10px;border:1px dashed var(--wp-lcd-hi);font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .messages-delread{margin-top:6px}
.wp .messages-h{padding:12px 0 10px;border-bottom:1px dashed var(--wp-faint);display:flex;flex-direction:column;gap:3px}
.wp .messages-h .kd{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-dim);display:flex;gap:8px}
.wp .messages-h .kd .n{margin-left:auto;font-variant-numeric:tabular-nums}
.wp .messages-h b{font-weight:400;font-size:20px;color:var(--wp-lcd-hi);letter-spacing:.04em;overflow-wrap:anywhere}
.wp .messages-h small{font-size:12px;color:var(--wp-dim)}
.wp .messages-b{white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;line-height:1.5;margin:14px 0 0}
.wp .messages-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 12px;flex:none;border-top:1px solid var(--wp-dim)}
.wp .messages-acts .pill{min-height:44px;justify-content:center}
.wp .messages-ask{flex:none;border-top:1px solid var(--wp-dim)}
.wp .messages-ask p{margin:0;padding:10px 12px 0;font-size:13px;color:var(--wp-lcd-hi)}
.wp .messages-ask .messages-acts{border-top:0}
.wp .body .messages-ask{border:1px dashed var(--wp-faint);margin-top:10px}
.wp .messages-seg{display:grid;grid-template-columns:1fr 1fr;gap:0;padding:8px 0 0}
.wp .messages-seg button{min-height:44px;border:1px solid var(--wp-faint);font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--wp-dim)}
.wp .messages-seg button.on{border-color:var(--wp-lcd-hi);color:var(--wp-lcd-bg);background:var(--wp-lcd-hi);text-shadow:none}
.wp .messages-f{display:flex;flex-direction:column;gap:4px;margin-top:12px}
.wp .messages-f label{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .messages-in{font:inherit;font-size:15px;color:var(--wp-lcd-hi);background:var(--wp-lcd-bg2);border:1px solid var(--wp-dim);border-radius:0;padding:10px;min-height:44px;width:100%;box-sizing:border-box;text-shadow:inherit;outline:none;caret-color:var(--wp-lcd-hi)}
.wp textarea.messages-in{min-height:150px;resize:none;line-height:1.45}
.wp .messages-in:focus{border-color:var(--wp-lcd-hi);box-shadow:0 0 0 1px var(--wp-lcd-hi)}
.wp .messages-f .hint{font-size:12px;color:var(--wp-faint);display:flex;justify-content:space-between;gap:8px;font-variant-numeric:tabular-nums}
.wp .messages-f .hint [data-over]{color:var(--wp-lcd-hi);text-decoration:underline}
.wp .messages-quote{margin:14px 0 0;padding:8px 10px;border:1px dashed var(--wp-faint);font-size:13px;color:var(--wp-dim);overflow-wrap:anywhere}
.wp .messages-quote b{display:block;font-weight:400;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--wp-faint);margin-bottom:2px}
.wp .messages-route{display:flex;gap:8px;align-items:center;margin-top:12px;font-size:12px;color:var(--wp-dim)}
.wp .messages-send{display:flex;gap:8px;padding:10px 12px;flex:none;border-top:1px solid var(--wp-dim)}
.wp .messages-send .pill{min-height:44px;justify-content:center}
.wp .messages-send .pill:first-child{flex:1}.wp .messages-send .pill:last-child{flex:2}
.wp .messages-send .pill:disabled{opacity:.5}
.wp .messages-cu{display:flex;align-items:center}
`;

export const app: AppModule = {
  keys: [KEY],
  title: T.title,
  inbound: ['Wristpad.Mail', 'Wristpad.Message'],
  actions: ['mail', 'read', 'mailsend', 'maildelete'],
  css: CSS,
  restorable: true,

  open(ctx, a) {
    const s = stateOf(ctx);
    s.error = ''; s.confirmRead = false;
    // Ask before the push: the push draws the list, which would ask again.
    if (a.state === 'running') askMail(ctx); else s.asked = false;
    ctx.push('list');
    return true;
  },

  render(ctx, kit, view) {
    if (!running(ctx)) return renderStopped(ctx, kit);
    if (view.screen === 'read') return renderRead(ctx, kit, view as ReadView);
    if (view.screen === 'compose') return renderCompose(ctx, kit, view as ComposeView);
    return renderList(ctx, kit);
  },

  receive(ctx, pkg, data) {
    const s = stateOf(ctx);
    if (pkg.toLowerCase() === 'wristpad.mail') {
      const m = mailOf(data);
      if (!m) return;
      s.mail = m; s.asked = false; s.error = ''; s.pending = '';
      // A read screen whose message is gone (deleted elsewhere) or moved keeps what it shows; the list is fresh.
      if (ctx.top()) ctx.redraw();
      return;
    }
    const msg = messageOf(data);
    if (!msg) return;
    const v = [...ctx.views()].reverse().find((x) => x.screen === 'read' && (x as ReadView).n === msg.n) as ReadView | undefined;
    if (!v) return;
    v.data = msg; v.error = '';
    if (ctx.top() === v) ctx.redraw();
  },

  result(ctx, r) {
    const s = stateOf(ctx);
    const top = ctx.top();
    if (r.action === 'mail') {
      if (r.ok) return false;
      s.asked = false; s.error = r.text;
      if (top) ctx.redraw();
      return !!top;
    }
    if (r.action === 'read') {
      if (r.ok) return false;
      const v = [...ctx.views()].reverse().find((x) => x.screen === 'read') as ReadView | undefined;
      if (!v) return false;
      v.error = r.text;
      if (top === v) ctx.redraw();
      return top === v;
    }
    if (r.action === 'mailsend') {
      const v = [...ctx.views()].reverse().find((x) => x.screen === 'compose' && (x as ComposeView).busy) as ComposeView | undefined;
      if (r.ok) {
        if (v) { fields.delete(v); toList(ctx); }
        setPending(ctx, 'send');
        ctx.redraw();
        return true;
      }
      if (!v) return false;
      v.busy = false; v.error = r.text;
      if (top === v) ctx.redraw();
      return top === v;
    }
    if (r.action === 'maildelete') {
      const v = [...ctx.views()].reverse().find((x) => x.screen === 'read' && (x as ReadView).busy) as ReadView | undefined;
      if (r.ok) {
        if (v) toList(ctx);
        setPending(ctx, 'delete');
        ctx.redraw();
        return true;
      }
      s.pending = '';
      if (v) { v.busy = false; v.confirm = false; v.error = r.text; if (top === v) ctx.redraw(); return top === v; }
      if (top?.screen === 'list') { s.error = r.text; ctx.redraw(); return true; }
      return false;
    }
    return false;
  },
};
