/**
 * The Radio app on the pad (program key `radio`): what the pad's Radio program offers (=freq, =chat, =pm, =newfreq,
 * =name, =share, =forget) drawn on the wristpad's screen, as the canvas design has it (wristpad-mock App-radio.html).
 *
 *   out  Wristpad.RadioGet {} · Wristpad.RadioTune {freq, mode: tune|listen|drop} · Wristpad.RadioSay {text}
 *        Wristpad.RadioCommand {line}  (a Radio command typed from the command field: pm, newfreq, name, share, forget)
 *   in   Wristpad.RadioState {handle, module, channels, encryption, tuned, listen, common, keys, linked, name_cost}
 *        Wristpad.RadioLine {freq, from, text, how, me, when}  (one live line as this character heard it)
 *        Wristpad.Result {action: radioget|radiotune|radiosay|radiocommand, ok, text}
 *
 * Every action is typed on the pad by the game as the player would type it (the typing pause, the room emote, the
 * command's own checks); the command's reply is in the main window as always. A refusal before typing comes back as a
 * Result in the game's words and shows on the screen; a typed one comes back ok once the typing is done, then a fresh
 * RadioState.
 *
 * Chatter is a stream, never an alert: RadioLine is kept in memory per session (the last LOG_MAX lines, never stored)
 * and shown on the Radio screen only. Radio PMs are Wristpad.Notes (they toast as the pad's own notes do) and are
 * listed in the Heard log as well.
 *
 * Screens (AppView.screen): `radio` (on air as, channel strip, keys, heard, transmit bar), `radio-tune` (the frequency
 * list: tune, listen, drop; the keys), `radio-key` (one encrypted key: tune, share, forget), `radio-cmd` (a field
 * that types a Radio command), and the stopped screen drawn over any of them.
 *
 * Game text is only ever set as text, never as markup.
 */
import { glyphOf, noteBody } from '../model';
import type { WristpadApp } from '../types';
import type { AppCtx, AppKit, AppModule, AppView } from './types';

// ─── the wire shapes, normalized ───
export type Cipher = 'none' | 'standard' | 'advanced' | 'military';
export interface RdKey { key: string; label: string; cipher: Cipher; heard: 'clear' | 'garbled' | 'static'; send: boolean }
export interface RdState {
  handle: string; module: string; channels: number; encryption: Cipher; tuned: string;
  listen: Array<{ freq: string; live: boolean }>; common: string[]; keys: RdKey[]; linked: boolean; nameCost: string;
}
export interface RdLine { freq: string; from: string; text: string; how: 'clear' | 'faint' | 'garbled' | 'static'; me: boolean; when: number }

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const str = (x: unknown) => (typeof x === 'string' ? x : typeof x === 'number' ? String(x) : '');
const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : Number(x) || 0);
const bool = (x: unknown) => x === true || x === 1;
const CIPHERS: Cipher[] = ['none', 'standard', 'advanced', 'military'];
const cipherOf = (x: unknown): Cipher => (CIPHERS.includes(x as Cipher) ? (x as Cipher) : 'none');

export function stateOf(d: unknown): RdState | null {
  if (!isObj(d) || typeof d.tuned !== 'string') return null;
  return {
    handle: str(d.handle), module: str(d.module), channels: Math.max(1, Math.floor(num(d.channels)) || 1), encryption: cipherOf(d.encryption),
    tuned: str(d.tuned),
    listen: Array.isArray(d.listen) ? d.listen.filter(isObj).map((l) => ({ freq: str(l.freq), live: bool(l.live) })).filter((l) => l.freq) : [],
    common: Array.isArray(d.common) ? d.common.map(str).filter(Boolean) : [],
    keys: Array.isArray(d.keys) ? d.keys.filter(isObj).map((k) => ({
      key: str(k.key), label: str(k.label), cipher: cipherOf(k.cipher),
      heard: k.heard === 'garbled' || k.heard === 'static' ? k.heard : 'clear', send: k.send === undefined ? true : bool(k.send),
    } as RdKey)).filter((k) => k.key) : [],
    linked: d.linked === undefined ? true : bool(d.linked), nameCost: str(d.name_cost),
  };
}
export function lineOf(d: unknown): RdLine | null {
  if (!isObj(d)) return null;
  const text = str(d.text).replace(/[\u0000-\u001f]+/g, ' ');
  if (!text.trim() || !str(d.freq)) return null;
  const how = d.how === 'faint' || d.how === 'garbled' || d.how === 'static' ? d.how : 'clear';
  return { freq: str(d.freq), from: str(d.from).replace(/[\u0000-\u001f]+/g, ' '), text, how, me: bool(d.me), when: num(d.when) || Math.floor(Date.now() / 1000) };
}

// ─── copy: the game's own words where it has them ($radio_fo, #6021-#6030, help `wristpad`); the rest is new (DRAFT) ───
export const C = {
  title: 'Radio',
  loading: 'Loading',
  noAnswer: "Your wristpad doesn't answer.",
  noApp: 'Your wristpad has no radio module fitted.',
  // main
  onAir: 'On air as',
  noLink: 'No NetSat link',
  shortRange: 'short range only',
  enc: (c: Cipher) => (c === 'none' ? 'No encryption' : `${c[0]!.toUpperCase()}${c.slice(1)} encryption`),
  chan: (i: number) => `Ch ${i}`,
  tx: 'TX', rx: 'RX', free: 'free',
  channelsLabel: (used: number, total: number) => `Channels ${used} of ${total} in use. Open the frequency list`,
  keysHeard: 'Keys, always heard:',
  heard: 'Heard',
  nothingHeard: 'Nothing heard yet. Live radio is never stored: lines show here as your pad picks them up.',
  pm: 'PM',
  you: 'you',
  how: { faint: 'breaking up', garbled: 'partly garbled', static: 'static' } as Record<string, string>,
  transmitOn: (f: string) => `Transmit on ${f}`,
  say: 'Say something',
  send: 'Send',
  sending: 'Sending',
  cantEncode: (k: string) => `Your pad can't encode ${k}. Tune to another frequency to transmit.`,
  frequencies: 'Frequencies',
  command: 'Radio command',
  offFine: 'Live radio is never stored. Off NetSat a signal only carries so far, and it breaks up with distance.',
  // tune
  channels: 'Channels',
  common: 'Common',
  tuned: 'Tuned',
  listening: 'Listening',
  saved: 'Saved',
  savedWhy: 'Saved, no free channel',
  tune: 'Tune',
  listen: 'Listen',
  drop: 'Drop',
  encrypted: 'Encrypted',
  noKeys: 'No encrypted frequencies. Make one with newfreq, or have someone share theirs.',
  open: 'Open',
  heardWord: { clear: 'Clear', garbled: 'Partly garbled', static: 'Static' } as Record<string, string>,
  tuneFine: 'You transmit only on the tuned frequency. A multi-channel module listens to several common frequencies at once; your encrypted keys are always heard and never take up a channel.',
  // key
  encFreq: 'Encrypted frequency',
  cipher: 'Cipher',
  yourPad: 'Your pad',
  hearsAs: 'You hear it',
  noEncode: (k: string, heard: string) => `Your pad can't encode ${k}, and you hear it ${heard === 'static' ? 'as static' : 'partly garbled'}. A better encryption module clears it.`,
  lastHeard: 'Last heard',
  nothingOnKey: 'Nothing heard on it yet.',
  share: 'Share',
  forget: 'Forget',
  shareTo: (k: string) => `Share ${k} to`,
  shareHint: 'Their on-air name or radio id. The key goes to them as mail.',
  needWho: 'Who do you want to share it with?',
  keyFine: 'Sharing gives someone the key; they still need the hardware to hear it clearly.',
  forgetQ: (k: string) => `Forget the ${k} key?`,
  forgetWhy: 'Your pad stops hearing it. Only someone sharing it again brings it back.',
  cancel: 'Cancel',
  gone: 'You no longer hold this key.',
  // command field
  commandHint: 'Typed on your pad as a Radio command. Its reply shows in the main window.',
  commandEx: [
    ['pm <name> = <words>', 'A private line to one person, live only.'],
    ['newfreq <name>', 'An encrypted frequency of your own, at your pad\'s encryption.'],
    ['name <new name>', 'Change the name you go on air as.'],
  ] as Array<[string, string]>,
  nameFree: 'Your first change of on-air name is free.',
  nameCost: (c: string) => `Changing your on-air name costs ${c}; the game asks you to confirm.`,
  typed: 'Typed on your pad. Its reply is in the main window.',
  needLine: 'Type a Radio command.',
  type: 'Type it',
  // stopped
  stopped: 'Program stopped',
  stoppedWhy: (t: string) => `The ${t} program is stopped.`,
  run: (t: string) => `Run ${t}`,
  runningNow: 'Running now',
  stop: 'Stop',
  nothingRunning: 'Nothing else is running.',
};

// ─── per-session data, shared by every mounted panel of a session ───
const states = new Map<string, RdState>();
const errors = new Map<string, string>();
const logs = new Map<string, RdLine[]>();
const asked = new Map<string, number>();
/** Whether the Heard log follows its newest line (false once the reader scrolls up). */
const follow = new Map<string, boolean>();
/** The program's state at the last draw, to ask again when it is started. */
const runs = new Map<string, string>();
const later = new Map<string, ReturnType<typeof setTimeout>>();
const timer = (f: () => void, ms: number) => { const t = setTimeout(f, ms); (t as unknown as { unref?: () => void }).unref?.(); return t; };
/** Lines kept per session (memory only; live radio is never stored). */
export const LOG_MAX = 60;
/** The game answers RadioGet at most every 2 s; a faster ask is held there, so ask again once the window is past. */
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
  void ctx.send('RadioGet', {});
}

interface MainV extends AppView { screen: 'radio'; draft: string; sending: boolean; err: string }
interface TuneV extends AppView { screen: 'radio-tune'; sending: string; err: string }
interface KeyV extends AppView { screen: 'radio-key'; key: string; who: string; sharing: boolean; forgetting: boolean; sending: string; err: string; done: string }
interface CmdV extends AppView { screen: 'radio-cmd'; line: string; sending: boolean; err: string; done: string }
type RdView = MainV | TuneV | KeyV | CmdV;

/** What each view is waiting on: the Result action it sent. */
const pending = new WeakMap<RdView, string>();
const waits = new WeakMap<RdView, ReturnType<typeof setTimeout>>();
function sent(ctx: AppCtx, v: RdView, action: string) {
  pending.set(v, action);
  const t0 = waits.get(v);
  if (t0) clearTimeout(t0);
  waits.set(v, timer(() => { if (pending.get(v)) { pending.delete(v); clear(v); v.err = C.noAnswer; if (ctx.top() === v) ctx.redraw(); } }, ACTION_WAIT));
}
function clear(v: RdView) {
  if (v.screen === 'radio' || v.screen === 'radio-cmd') v.sending = false;
  else v.sending = '';
}

const appOf = (ctx: AppCtx): WristpadApp | null => { try { return ctx.status().apps.find((a) => a.key === 'radio') ?? null; } catch { return null; } };
const liveListen = (s: RdState) => s.listen.filter((l) => l.live).map((l) => l.freq);
const keyOf = (s: RdState, k: string) => s.keys.find((x) => x.key.toLowerCase() === k.toLowerCase()) ?? null;

/** Keep the caret of a text field across redraws (a line arriving redraws the screen). */
const carets = new Map<string, number>();
function field(kit: AppKit, id: string, value: string, set: (s: string) => void, go: () => void, attrs: Record<string, string> = {}) {
  const input = kit.h('input', { ...kit.key(id), id, class: 'rd-input', type: 'text', autocomplete: 'off', spellcheck: 'false', 'data-testid': id, ...attrs }) as HTMLInputElement;
  input.value = value;
  input.addEventListener('input', () => { set(input.value); carets.set(id, input.selectionStart ?? input.value.length); });
  input.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') { e.preventDefault(); go(); } });
  const at = carets.get(id);
  if (at !== undefined) queueMicrotask(() => { if (input.ownerDocument.activeElement === input) try { input.setSelectionRange(at, at); } catch { /* */ } });
  return input;
}

// ─── drawing ───
function header(ctx: AppCtx, kit: AppKit, title = C.title, keys: Array<'tune' | 'cmd'> = ['tune', 'cmd']) {
  const head = kit.head(title, glyphOf('radio'));
  for (const k of keys) {
    const label = k === 'tune' ? C.frequencies : C.command;
    head.append(kit.h('button', {
      ...kit.key(`rd-h-${k}`), class: 'rd-hb', type: 'button', 'data-testid': `rd-${k}-key`, 'aria-label': label, title: label,
      onclick: () => (k === 'tune' ? ctx.push('radio-tune', { sending: '', err: '' }) : openCmd(ctx, '')),
    }, k === 'tune' ? kit.icon('list') : kit.h('span', { class: 'rd-plus', 'aria-hidden': 'true' }, '+')));
  }
  return head;
}
const openCmd = (ctx: AppCtx, line: string) => ctx.push('radio-cmd', { line, sending: false, err: '', done: '' });

function summary(kit: AppKit, s: RdState) {
  const { h } = kit;
  return s.linked
    ? h('div', { class: 'rd-sum', 'data-testid': 'rd-sum' }, h('span', { class: 'rd-lamp', 'aria-hidden': 'true' }), h('span', {}, C.onAir), h('b', { 'data-testid': 'rd-handle' }, s.handle), h('span', { class: 'rd-r', 'data-testid': 'rd-enc' }, C.enc(s.encryption)))
    : h('div', { class: 'rd-sum', 'data-testid': 'rd-sum' }, h('span', { class: 'rd-lamp off', 'aria-hidden': 'true' }), h('span', { 'data-testid': 'rd-nolink' }, C.noLink), h('span', { class: 'rd-r' }, C.shortRange));
}

function strip(ctx: AppCtx, kit: AppKit, s: RdState) {
  const { h } = kit;
  const slots = [s.tuned, ...liveListen(s)].slice(0, s.channels);
  while (slots.length < s.channels) slots.push('');
  const used = slots.filter(Boolean).length;
  return h('div', { class: 'rd-chan', role: 'group', 'aria-label': C.channelsLabel(used, s.channels), 'data-testid': 'rd-chan', style: `--rd-n:${Math.min(4, s.channels)}` },
    ...slots.map((f, i) => h('button', {
      ...kit.key(`rd-ch${i}`), type: 'button', class: `rd-slot${i === 0 ? ' tx' : ''}${f ? '' : ' free'}`, 'data-testid': 'rd-slot',
      onclick: () => ctx.push('radio-tune', { sending: '', err: '' }),
    }, h('span', { class: 'rd-c' }, C.chan(i + 1), h('i', {}, i === 0 ? C.tx : f ? C.rx : '')), h('b', {}, f || C.free))));
}

/** The Heard log: live lines and the radio PMs among the pad's notes, oldest first. */
function heardItems(ctx: AppCtx, sid: string, only = '') {
  const lines = (logs.get(sid) ?? []).filter((l) => !only || l.freq.toLowerCase() === only.toLowerCase());
  let pms: RdLine[] = [];
  if (!only) {
    try { pms = ctx.notes().filter((n) => n.kind === 'pm').map((n) => ({ freq: C.pm, from: '', text: noteBody({ kind: 'pm', text: n.text }), how: 'clear', me: false, when: n.when } as RdLine)); } catch { /* */ }
  }
  return [...lines, ...pms].sort((a, b) => a.when - b.when);
}
function logList(kit: AppKit, items: RdLine[], testid = 'rd-log') {
  const { h } = kit;
  return h('ul', { class: 'rd-log', 'data-testid': testid, 'aria-live': 'off' }, ...items.map((l) => h('li', {
    class: `rd-li${l.me ? ' me' : ''}${l.how !== 'clear' ? ' lost' : ''}${l.freq === C.pm ? ' pm' : ''}`, 'data-testid': 'rd-line', 'data-how': l.how,
  },
  h('span', { class: `rd-f${l.freq.startsWith('$') ? ' e' : ''}` }, `[${l.freq}]`),
  h('span', { class: 'rd-m' }, l.from ? h('b', {}, l.from) : null, l.from ? ': ' : '', l.text),
  h('span', { class: 'rd-ago' }, [l.me ? C.you : '', C.how[l.how] ?? '', l.when ? kit.ago(l.when) : ''].filter(Boolean).join(' · ')))));
}

function renderMain(ctx: AppCtx, kit: AppKit, v: MainV, s: RdState): HTMLElement[] {
  const { h } = kit;
  const sid = ctx.sid ?? '';
  const items = heardItems(ctx, sid).slice(-LOG_MAX);
  const k = s.tuned.startsWith('$') ? keyOf(s, s.tuned) : null;
  const blocked = k && !k.send ? C.cantEncode(k.key) : '';
  const go = () => {
    if (v.sending || blocked) return;
    const t = v.draft.trim();
    if (!t) return;
    v.sending = true; v.err = '';
    void ctx.send('RadioSay', { text: t });
    sent(ctx, v, 'radiosay');
    ctx.redraw();
  };
  const input = field(kit, 'rd-say', v.draft, (x) => { v.draft = x; }, go, { maxlength: '1000', placeholder: C.say, 'aria-label': C.transmitOn(s.tuned) });
  const body = h('div', { class: 'body rd-body', 'data-testid': 'rd-main' },
    kit.sec(C.heard, items.length || undefined),
    items.length ? logList(kit, items) : h('p', { class: 'rd-fine', 'data-testid': 'rd-quiet' }, C.nothingHeard),
    !s.linked ? h('p', { class: 'rd-fine' }, C.offFine) : null);
  // Newest at the bottom: follow the end of the log unless the reader scrolled up (the pad restores scroll after a
  // redraw, so this runs after it).
  body.addEventListener('scroll', () => { follow.set(sid, body.scrollTop + body.clientHeight >= body.scrollHeight - 12); });
  queueMicrotask(() => { if (follow.get(sid) !== false) body.scrollTop = body.scrollHeight; });
  return [kit.statusBar(), header(ctx, kit), summary(kit, s), strip(ctx, kit, s),
    s.keys.length ? h('div', { class: 'rd-keys', 'data-testid': 'rd-keys' }, h('span', {}, C.keysHeard), ...s.keys.map((x) => h('button', {
      ...kit.key(`rd-k-${x.key}`), type: 'button', class: 'rd-k', 'data-testid': 'rd-key-chip', onclick: () => openKey(ctx, x.key),
    }, x.key))) : null,
    body,
    v.err || blocked ? h('p', { class: 'rd-err', role: 'alert', 'data-testid': 'rd-error' }, v.err || blocked) : null,
    h('div', { class: 'rd-tx' }, h('label', { class: 'rd-field', for: 'rd-say' }, h('small', {}, C.transmitOn(s.tuned)), input),
      h('button', { ...kit.key('rd-send'), class: 'pill rd-send', type: 'button', 'data-testid': 'rd-send', disabled: v.sending || !!blocked ? true : undefined, onclick: go }, v.sending ? `${C.sending}…` : C.send)),
  ].filter((x): x is HTMLElement => !!x);
}

function renderTune(ctx: AppCtx, kit: AppKit, v: TuneV, s: RdState): HTMLElement[] {
  const { h } = kit;
  const live = liveListen(s);
  const idle = s.listen.filter((l) => !l.live).map((l) => l.freq);
  const used = 1 + live.length;
  const free = s.channels - used;
  const tune = (freq: string, mode: 'tune' | 'listen' | 'drop') => {
    if (v.sending) return;
    v.sending = `${mode}:${freq}`; v.err = '';
    void ctx.send('RadioTune', { freq, mode });
    sent(ctx, v, 'radiotune');
    ctx.redraw();
  };
  const busy = !!v.sending;
  const pill = (label: string, freq: string, mode: 'tune' | 'listen' | 'drop', ghost = true) => h('button', {
    ...kit.key(`rd-${mode}-${freq}`), class: `pill${ghost ? ' ghost' : ''} rd-p`, type: 'button', 'data-testid': `rd-${mode}`, 'data-freq': freq,
    'aria-label': `${label} ${freq}`, disabled: busy ? true : undefined, onclick: () => tune(freq, mode),
  }, v.sending === `${mode}:${freq}` ? `${label}…` : label);
  const rows = s.common.map((f) => {
    const tx = f === s.tuned, rx = live.includes(f), saved = idle.includes(f);
    const badge = tx ? h('span', { class: 'rd-st tx' }, C.tuned) : rx ? h('span', { class: 'rd-st' }, C.listening) : saved ? h('span', { class: 'rd-st warn', title: C.savedWhy }, C.saved) : null;
    const acts: HTMLElement[] = [];
    if (!tx) {
      if (rx || saved) acts.push(pill(C.drop, f, 'drop'));
      else if (s.channels > 1 && free > 0) acts.push(pill(C.listen, f, 'listen'));
      acts.push(pill(C.tune, f, 'tune'));
    }
    return h('div', { class: `rd-freq${tx ? ' cur' : ''}`, 'data-testid': 'rd-freq', 'data-freq': f, 'data-state': tx ? 'tuned' : rx ? 'listening' : saved ? 'saved' : 'off' },
      h('span', { class: 'rd-nm' }, h('span', {}, f), badge), h('span', { class: 'rd-acts' }, ...acts));
  });
  return [kit.statusBar(), header(ctx, kit, C.frequencies, ['cmd']),
    h('div', { class: 'rd-sum' }, h('span', {}, s.module || C.title), h('span', { class: 'rd-r' }, `${C.channels} `, h('b', { 'data-testid': 'rd-used' }, `${used} / ${s.channels}`))),
    h('div', { class: 'body rd-body', 'data-testid': 'rd-tune' },
      v.err ? h('p', { class: 'rd-err', role: 'alert', 'data-testid': 'rd-error' }, v.err) : null,
      kit.sec(C.common, s.common.length),
      h('div', { class: 'rd-list' }, ...rows),
      kit.sec(C.encrypted, s.keys.length || undefined),
      ...(s.keys.length ? s.keys.map((k) => h('div', { class: `rd-freq${k.key === s.tuned ? ' cur' : ''}`, 'data-testid': 'rd-keyrow', 'data-freq': k.key },
        h('span', { class: 'rd-nm' }, h('span', {}, k.key), k.label ? h('small', {}, k.label) : null,
          k.key === s.tuned ? h('span', { class: 'rd-st tx' }, C.tuned) : null,
          h('span', { class: `rd-st${k.heard === 'clear' ? '' : ' warn'}` }, C.heardWord[k.heard])),
        h('span', { class: 'rd-acts' }, h('button', { ...kit.key(`rd-open-${k.key}`), class: 'pill ghost rd-p', type: 'button', 'data-testid': 'rd-open', 'aria-label': `${C.open} ${k.key}`, onclick: () => openKey(ctx, k.key) }, C.open))))
        : [h('p', { class: 'rd-fine', 'data-testid': 'rd-nokeys' }, C.noKeys)]),
      h('p', { class: 'rd-fine' }, C.tuneFine)),
  ].filter((x): x is HTMLElement => !!x);
}

const openKey = (ctx: AppCtx, key: string) => ctx.push('radio-key', { key, who: '', sharing: false, forgetting: false, sending: '', err: '', done: '' });
function renderKey(ctx: AppCtx, kit: AppKit, v: KeyV, s: RdState): HTMLElement[] {
  const { h } = kit;
  const k = keyOf(s, v.key);
  if (!k) return [kit.statusBar(), header(ctx, kit, C.encFreq, []), h('div', { class: 'body rd-body', 'data-testid': 'rd-key' }, kit.state(C.gone, '', 'rd-gone'))];
  const busy = !!v.sending;
  const cmd = (line: string, what: string) => {
    if (busy) return;
    v.sending = what; v.err = ''; v.done = '';
    void ctx.send('RadioCommand', { line });
    sent(ctx, v, 'radiocommand');
    ctx.redraw();
  };
  const share = () => {
    const who = v.who.trim();
    if (!who) { v.err = C.needWho; ctx.redraw(); return; }
    cmd(`share ${k.key} to ${who}`, 'share');
  };
  const tune = () => {
    if (busy) return;
    v.sending = 'tune'; v.err = ''; v.done = '';
    void ctx.send('RadioTune', { freq: k.key, mode: 'tune' });
    sent(ctx, v, 'radiotune');
    ctx.redraw();
  };
  const last = heardItems(ctx, ctx.sid ?? '', k.key).slice(-3);
  const act = (id: string, label: string, icon: string, on: boolean, f: () => void, dis = false) => h('button', {
    ...kit.key(`rd-a-${id}`), type: 'button', class: `rd-act${on ? ' on' : ''}`, 'data-testid': `rd-${id}`, disabled: busy || dis ? true : undefined, onclick: f,
  }, kit.icon(icon), v.sending === id ? `${label}…` : label);
  const out: Array<HTMLElement | null> = [kit.statusBar(), header(ctx, kit, C.encFreq, []), h('div', { class: 'body rd-body', 'data-testid': 'rd-key' },
    h('section', { class: 'rd-kc' }, h('span', { class: 'rd-s' }, C.encFreq), h('span', { class: 'rd-kk', 'data-testid': 'rd-key-name' }, k.key), k.label ? h('span', { class: 'rd-s' }, k.label) : null),
    h('dl', { class: 'rd-kv' },
      h('div', {}, h('dt', {}, C.cipher), h('dd', { 'data-testid': 'rd-cipher' }, C.enc(k.cipher))),
      h('div', {}, h('dt', {}, C.yourPad), h('dd', { class: k.send ? '' : 'bad', 'data-testid': 'rd-pad' }, C.enc(s.encryption))),
      h('div', {}, h('dt', {}, C.hearsAs), h('dd', { 'data-testid': 'rd-heard' }, C.heardWord[k.heard]))),
    !k.send ? h('div', { class: 'rd-warn', 'data-testid': 'rd-warn' }, kit.icon('lock'), h('span', {}, C.noEncode(k.key, k.heard))) : null,
    kit.sec(C.lastHeard),
    last.length ? logList(kit, last, 'rd-keylog') : h('p', { class: 'rd-fine' }, C.nothingOnKey),
    v.err ? h('p', { class: 'rd-err', role: 'alert', 'data-testid': 'rd-error' }, v.err) : null,
    v.done ? h('p', { class: 'rd-done', role: 'status', 'data-testid': 'rd-done' }, v.done) : null,
    v.forgetting
      ? h('div', { class: 'rd-confirm', 'data-testid': 'rd-forget-confirm' }, h('p', { class: 'rd-q' }, C.forgetQ(k.key)), h('p', { class: 'rd-fine' }, C.forgetWhy),
        h('div', { class: 'rd-two' },
          h('button', { ...kit.key('rd-fcancel'), class: 'pill ghost', type: 'button', 'data-testid': 'rd-forget-cancel', onclick: () => { v.forgetting = false; ctx.redraw(); } }, C.cancel),
          h('button', { ...kit.key('rd-fgo'), class: 'pill', type: 'button', 'data-testid': 'rd-forget-go', disabled: busy ? true : undefined, onclick: () => cmd(`forget ${k.key}`, 'forget') }, v.sending === 'forget' ? `${C.forget}…` : C.forget)))
      : h('div', { class: 'rd-acts3' },
        act('tune-key', C.tune, 'radio', k.key === s.tuned, tune, k.key === s.tuned),
        act('share', C.share, 'send', v.sharing, () => { v.sharing = !v.sharing; v.err = ''; ctx.redraw(); }),
        act('forget', C.forget, 'back', false, () => { v.forgetting = true; v.sharing = false; ctx.redraw(); })),
    h('p', { class: 'rd-fine' }, C.keyFine))];
  if (v.sharing && !v.forgetting) {
    const input = field(kit, 'rd-who', v.who, (x) => { v.who = x; }, share, { maxlength: '40', 'aria-describedby': 'rd-who-hint' });
    out.push(h('div', { class: 'rd-tx' },
      h('label', { class: 'rd-field', for: 'rd-who' }, h('small', {}, C.shareTo(k.key)), input),
      h('button', { ...kit.key('rd-share-go'), class: 'pill rd-send', type: 'button', 'data-testid': 'rd-share-go', disabled: busy ? true : undefined, onclick: share }, v.sending === 'share' ? `${C.sending}…` : C.share)));
    out.push(h('p', { class: 'rd-hint', id: 'rd-who-hint' }, C.shareHint));
  }
  return out.filter((x): x is HTMLElement => !!x);
}

function renderCmd(ctx: AppCtx, kit: AppKit, v: CmdV, s: RdState): HTMLElement[] {
  const { h } = kit;
  const go = () => {
    if (v.sending) return;
    const line = v.line.trim();
    if (!line) { v.err = C.needLine; ctx.redraw(); return; }
    v.sending = true; v.err = ''; v.done = '';
    void ctx.send('RadioCommand', { line });
    sent(ctx, v, 'radiocommand');
    ctx.redraw();
  };
  const input = field(kit, 'rd-cmd', v.line, (x) => { v.line = x; }, go, { maxlength: '1000', 'aria-describedby': 'rd-cmd-hint' });
  return [kit.statusBar(), header(ctx, kit, C.command, ['tune']), h('div', { class: 'body rd-body', 'data-testid': 'rd-cmdform' },
    h('label', { class: 'sec', for: 'rd-cmd' }, C.command),
    h('div', { class: 'rd-fld' }, h('span', { class: 'rd-eq', 'aria-hidden': 'true' }, '='), input),
    h('p', { class: 'rd-hint', id: 'rd-cmd-hint' }, C.commandHint),
    v.err ? h('p', { class: 'rd-err', role: 'alert', 'data-testid': 'rd-error' }, v.err) : null,
    v.done ? h('p', { class: 'rd-done', role: 'status', 'data-testid': 'rd-done' }, v.done) : null,
    h('button', { ...kit.key('rd-cmd-go'), class: 'pill rd-go', type: 'button', 'data-testid': 'rd-cmd-go', disabled: v.sending ? true : undefined, onclick: go }, v.sending ? `${C.sending}…` : C.type),
    h('ul', { class: 'rd-ex' }, ...C.commandEx.map(([ex, why], i) => h('li', {},
      h('button', { ...kit.key(`rd-ex${i}`), type: 'button', class: 'rd-exb', 'data-testid': 'rd-example', onclick: () => { v.line = ex.replace(/<[^>]*>.*$/, ''); carets.delete('rd-cmd'); ctx.redraw(); } }, ex),
      h('span', {}, why)))),
    h('p', { class: 'rd-fine', 'data-testid': 'rd-namecost' }, s.nameCost ? C.nameCost(s.nameCost) : C.nameFree))];
}

function stoppedScreen(ctx: AppCtx, kit: AppKit, a: WristpadApp): HTMLElement[] {
  const { h } = kit;
  let others: WristpadApp[] = [];
  try { others = ctx.status().apps.filter((x) => x.state === 'running' && x.key !== a.key); } catch { /* */ }
  return [kit.statusBar(), kit.head(C.title, glyphOf('radio')), h('div', { class: 'body rd-body', 'data-testid': 'rd-stopped' },
    kit.state(C.stopped, C.stoppedWhy(a.title || C.title), 'rd-stopped-state'),
    kit.sec(C.runningNow, others.length || undefined),
    ...(others.length ? others.map((o) => h('div', { class: 'item' }, kit.icon(glyphOf(o.key)), h('span', { class: 'grow' }, o.title),
      h('button', { ...kit.key(`rd-stop-${o.key}`), class: 'pill ghost', type: 'button', 'data-testid': 'rd-stop', 'aria-label': `${C.stop} ${o.title}`, onclick: () => ctx.runStop(o.key, false) }, C.stop)))
      : [h('p', { class: 'rd-fine' }, C.nothingRunning)])),
  h('div', { class: 'rd-foot' }, h('button', { ...kit.key('rd-run'), class: 'pill', type: 'button', 'data-testid': 'rd-run', onclick: () => ctx.runStop(a.key, true) }, C.run(a.title || C.title)))];
}

const CSS = `
.wp .rd-hb{width:44px;height:44px;display:grid;place-items:center;flex:none}
.wp .rd-hb .ic{width:18px;height:18px}
.wp .rd-plus{font-size:24px;line-height:1;color:var(--wp-lcd-hi)}
.wp .rd-sum{display:flex;align-items:center;gap:8px;min-height:30px;padding:0 12px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim);border-bottom:1px dashed var(--wp-faint);flex:none;min-width:0}
.wp .rd-sum b{font-weight:400;color:var(--wp-lcd-hi);letter-spacing:.06em;text-transform:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.wp .rd-r{margin-left:auto;white-space:nowrap}
.wp .rd-lamp{width:8px;height:8px;flex:none;background:var(--wp-lcd-hi);box-shadow:0 0 6px var(--wp-lcd-hi)}
.wp .rd-lamp.off{background:none;border:1px solid var(--wp-dim);box-shadow:none}
.wp .rd-chan{display:grid;grid-template-columns:repeat(var(--rd-n,4),1fr);gap:5px;padding:8px 12px 6px;flex:none}
.wp .rd-slot{min-height:52px;border:1px solid var(--wp-faint);display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:4px 6px;gap:1px;text-align:left;min-width:0}
.wp .rd-c{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-dim);display:flex;gap:4px;width:100%}
.wp .rd-c i{font-style:normal;margin-left:auto}
.wp .rd-slot b{font-weight:400;font-size:14px;color:var(--wp-lcd-hi);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.wp .rd-slot.tx{border:2px solid var(--wp-lcd-hi)}
.wp .rd-slot.tx .rd-c i{color:var(--wp-lcd-hi)}
.wp .rd-slot.free b{color:var(--wp-faint)}
.wp .rd-keys{display:flex;align-items:center;gap:6px;padding:0 12px 6px;font-size:12px;color:var(--wp-dim);flex:none;flex-wrap:wrap}
.wp .rd-k{min-height:44px;color:var(--wp-lcd-hi);border:1px dashed var(--wp-lcd-hi);padding:0 8px;font-size:12px}
.wp .rd-body{min-height:0}
.wp .rd-log{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.wp .rd-li{display:grid;grid-template-columns:auto 1fr;gap:2px 8px;padding:6px 0;border-bottom:1px dashed var(--wp-faint);font-size:13px;line-height:1.35}
.wp .rd-f{font-size:12px;color:var(--wp-dim);letter-spacing:.04em;padding-top:1px;min-width:64px}
.wp .rd-f.e{color:var(--wp-lcd-hi)}
.wp .rd-m{min-width:0;overflow-wrap:anywhere}
.wp .rd-m b{font-weight:400;color:var(--wp-lcd-hi)}
.wp .rd-li.me .rd-m b{color:var(--wp-lcd);text-decoration:underline;text-underline-offset:3px}
.wp .rd-li.lost .rd-m{color:var(--wp-faint);letter-spacing:.02em;word-break:break-all}
.wp .rd-li.pm .rd-f{color:var(--wp-lcd-hi)}
.wp .rd-ago{grid-column:2;font-size:11px;color:var(--wp-faint)}
.wp .rd-ago:empty{display:none}
.wp .rd-tx{flex:none;display:flex;gap:8px;align-items:stretch;padding:8px 12px;border-top:1px solid var(--wp-dim)}
.wp .rd-field{flex:1;min-height:44px;border:1px solid var(--wp-lcd);padding:4px 8px;display:flex;flex-direction:column;justify-content:center;min-width:0;cursor:text}
.wp .rd-field small{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-dim)}
.wp .rd-input{width:100%;min-width:0;background:none;border:0;outline:0;padding:0;color:var(--wp-lcd-hi);font:inherit;font-size:14px}
.wp .rd-input::placeholder{color:var(--wp-faint)}
.wp .rd-send{min-width:64px}
.wp .rd-err{margin:6px 12px 0;font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere;flex:none}
.wp .rd-body .rd-err{margin:6px 0}
.wp .rd-done{margin:6px 0;font-size:13px;color:var(--wp-dim);overflow-wrap:anywhere}
.wp .rd-fine{font-size:12px;color:var(--wp-dim);margin:10px 0 0;line-height:1.4}
.wp .rd-hint{font-size:12px;color:var(--wp-faint);margin:4px 12px 6px;flex:none}
.wp .rd-body .rd-hint{margin:4px 0 0}
.wp .rd-list{display:flex;flex-direction:column}
.wp .rd-freq{display:flex;gap:6px;align-items:center;justify-content:space-between;min-height:48px;border-bottom:1px dashed var(--wp-faint);font-size:14px}
.wp .rd-nm{display:flex;gap:8px;align-items:center;min-width:0;flex-wrap:wrap}
.wp .rd-nm small{font-size:12px;color:var(--wp-dim)}
.wp .rd-freq.cur .rd-nm>span:first-child{color:var(--wp-lcd-hi)}
.wp .rd-st{font-size:11px;letter-spacing:.12em;text-transform:uppercase;padding:1px 5px;border:1px solid currentColor}
.wp .rd-st.tx{background:var(--wp-lcd-hi);color:var(--wp-lcd-bg);border-color:var(--wp-lcd-hi)}
.wp .rd-st.warn{border-style:dashed;color:var(--wp-dim)}
.wp .rd-acts{display:flex;gap:6px;flex:none}
.wp .rd-p{min-height:44px;padding:0 10px;font-size:12px}
.wp .rd-kc{border:2px solid var(--wp-lcd);padding:12px;margin-top:8px;display:flex;flex-direction:column;gap:4px}
.wp .rd-kk{font-size:28px;color:var(--wp-lcd-hi);line-height:1;overflow-wrap:anywhere}
.wp .rd-s{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .rd-kv{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0 0}
.wp .rd-kv div{border:1px dashed var(--wp-faint);padding:6px 8px;min-width:0}
.wp .rd-kv dt{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-dim)}
.wp .rd-kv dd{margin:2px 0 0;font-size:14px}
.wp .rd-kv dd.bad{color:var(--wp-lcd-hi)}
.wp .rd-warn{display:flex;gap:8px;align-items:flex-start;margin:8px 0 4px;padding:8px 10px;border:1px solid var(--wp-lcd-hi);font-size:13px}
.wp .rd-warn .ic{width:16px;height:16px;color:var(--wp-lcd-hi);margin-top:1px}
.wp .rd-acts3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:10px}
.wp .rd-act{min-height:52px;border:1px solid var(--wp-faint);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:12px;text-transform:uppercase;letter-spacing:.06em}
.wp .rd-act.on{border-color:var(--wp-lcd-hi);color:var(--wp-lcd-hi)}
.wp .rd-act:disabled{opacity:.55}
.wp .rd-confirm{margin-top:10px;padding:10px;border:1px solid var(--wp-lcd-hi)}
.wp .rd-q{font-size:15px;color:var(--wp-lcd-hi);margin:0 0 4px;overflow-wrap:anywhere}
.wp .rd-two{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px}
.wp .rd-fld{display:flex;align-items:center;gap:6px;min-height:52px;padding:0 12px;margin-top:6px;border:1px solid var(--wp-lcd)}
.wp .rd-fld .rd-input{font-size:16px}
.wp .rd-eq{color:var(--wp-dim);font-size:16px}
.wp .rd-go{width:100%;min-height:52px;margin-top:12px;font-size:15px;letter-spacing:.08em}
.wp .rd-ex{list-style:none;margin:12px 0 0;padding:0}
.wp .rd-ex li{display:flex;flex-direction:column;gap:2px;padding:4px 0;border-bottom:1px dashed var(--wp-faint);font-size:12px;color:var(--wp-dim)}
.wp .rd-exb{min-height:44px;text-align:left;font-size:14px;color:var(--wp-lcd-hi);font-family:var(--wp-mono)}
.wp .rd-foot{display:flex;justify-content:flex-end;padding:6px 12px 10px;flex:none}
`;

// ─── answers ───
function onResult(ctx: AppCtx, action: string, ok: boolean, text: string): boolean {
  const sid = ctx.sid ?? '';
  if (action === 'radioget') {
    if (ok) return true;
    states.delete(sid);
    errors.set(sid, text || C.noAnswer);
    ctx.redraw();
    return true;
  }
  const vs = [...(ctx.views() as RdView[])].reverse();
  const v = vs.find((x) => pending.get(x) === action);
  if (!v) { if (!ok && text) ctx.toast(C.title, text); return true; }
  pending.delete(v);
  const t = waits.get(v);
  if (t) { clearTimeout(t); waits.delete(v); }
  const what = v.screen === 'radio-key' ? v.sending : '';
  clear(v);
  if (!ok) { v.err = text || C.noAnswer; if (ctx.top() === v) ctx.redraw(); return true; }
  v.err = '';
  if (v.screen === 'radio') { v.draft = ''; carets.delete('rd-say'); }
  else if (v.screen === 'radio-cmd') { v.line = ''; carets.delete('rd-cmd'); v.done = text || C.typed; }
  else if (v.screen === 'radio-key') {
    if (what === 'share') { v.who = ''; v.sharing = false; carets.delete('rd-who'); }
    if (what === 'forget') v.forgetting = false;
    if (what !== 'tune') v.done = text || C.typed;
  }
  if (ctx.views().length) ctx.redraw();
  return true;
}

export const app: AppModule = {
  keys: ['radio'],
  title: C.title,
  inbound: ['Wristpad.RadioState', 'Wristpad.RadioLine'],
  actions: ['radioget', 'radiotune', 'radiosay', 'radiocommand'],
  css: CSS,
  restorable: true,
  open(ctx) {
    if (ctx.sid) { errors.delete(ctx.sid); follow.delete(ctx.sid); }
    ctx.push('radio', { draft: '', sending: false, err: '' });
    ask(ctx);
    return true;
  },
  render(ctx, kit, view) {
    const v = view as RdView;
    const a = appOf(ctx);
    if (!a || a.state === 'nomodule') return [kit.statusBar(), kit.head(C.title, glyphOf('radio')), kit.h('div', { class: 'body rd-body', 'data-testid': 'rd-missing' }, kit.state(a?.why || C.noApp, '', 'rd-reason'))];
    const sid = ctx.sid ?? '';
    const was = runs.get(sid);
    runs.set(sid, a.state);
    if (a.state === 'stopped') return stoppedScreen(ctx, kit, a);
    // Just started (Run on the stopped screen): the last answer was the stopped refusal, so ask again now.
    if (was === 'stopped') { errors.delete(sid); ask(ctx); }
    const s = states.get(sid) ?? null;
    const err = errors.get(sid) ?? '';
    if (!s) {
      // A program just started, a signal back: ask again (never inside the game's 2 s window).
      if (err && Date.now() - (asked.get(sid) ?? 0) > 10000) { errors.delete(sid); ask(ctx); }
      else if (!err && Date.now() - (asked.get(sid) ?? 0) > 10000) ask(ctx);
      return [kit.statusBar(), kit.head(C.title, glyphOf('radio')), kit.h('div', { class: 'body rd-body', 'data-testid': 'rd-wait' },
        err ? kit.state(err, '', 'rd-reason') : kit.state(C.loading, '', 'rd-waiting', !ctx.steady()))];
    }
    if (v.screen === 'radio-tune') return renderTune(ctx, kit, v, s);
    if (v.screen === 'radio-key') return renderKey(ctx, kit, v, s);
    if (v.screen === 'radio-cmd') return renderCmd(ctx, kit, v, s);
    return renderMain(ctx, kit, v as MainV, s);
  },
  receive(ctx, pkg, data) {
    const sid = ctx.sid;
    if (!sid) return;
    const p = pkg.toLowerCase();
    if (p === 'wristpad.radiostate') {
      const s = stateOf(data);
      if (!s) return;
      states.set(sid, s);
      errors.delete(sid);
    } else if (p === 'wristpad.radioline') {
      const l = lineOf(data);
      if (!l) return;
      const log = logs.get(sid) ?? [];
      log.push(l);
      if (log.length > LOG_MAX) log.splice(0, log.length - LOG_MAX);
      logs.set(sid, log);
      // Chatter is a stream: the Radio screen shows it, nothing else does (no toast, no alert, no badge).
      const t = ctx.top() as RdView | null;
      if (!t || (t.screen !== 'radio' && t.screen !== 'radio-key')) return;
    } else return;
    if (ctx.views().length) ctx.redraw();
  },
  result(ctx, r) {
    return onResult(ctx, r.action, r.ok, typeof r.text === 'string' ? r.text : '');
  },
};

/** For tests: forget every session's data, lines and timers. */
export function resetRadio() {
  states.clear(); errors.clear(); logs.clear(); asked.clear(); carets.clear(); follow.clear(); runs.clear();
  for (const t of later.values()) clearTimeout(t);
  later.clear();
}
