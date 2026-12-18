/**
 * VidEd on the pad (program key `vid`): the recording VidEd has open (its frames as `=vid list` shows them, paged), one
 * frame as `=vid show` prints it (the still, the line, the names held as {1}, {2}), Retype behind a confirm, Delete frame
 * behind a confirm, the Cut / Splice / Add line / Save as tools, the recordings on the pad's drives, and the stopped screen.
 *
 * Wire (out → game; every edit is TYPED on the pad as `=vid …`, so the typing delay, the emote, the command's own gates
 * and its forgery roll all happen as if the player typed it; the command's own words go to the main window):
 *   Wristpad.VidGet {from?}                      → Wristpad.VidState, and Wristpad.VidClip (12 frames from `from`) when a recording is open
 *   Wristpad.VidShow {n}                         → Wristpad.VidFrame (frame n, counted as seen)
 *   Wristpad.VidOpen {path}                      → `=vid open <path>`
 *   Wristpad.VidClose {path}                     → `=vid close`
 *   Wristpad.VidSet {path, n, text}              → `=vid set <n> <text>` (the retype)
 *   Wristpad.VidAdd {path, n, text}              → `=vid add <n> <text>`
 *   Wristpad.VidDel {path, a, b?}                → `=vid del <a>[-<b>]`
 *   Wristpad.VidCut {path, a, b, as?}            → `=vid cut <a>-<b> [as <file>]` (Save as is a cut of every frame as a new file)
 *   Wristpad.VidSplice {path, file, at?, as?}    → `=vid splice <file> [at <n>] [as <file>]`
 * An edit answers `Wristpad.Result {action, ok:true}` once it is typed, or `ok:false` with the game's refusal. When the
 * typing is over and nothing changed, a second `Result {ok:false}` says the answer is in the main window; then fresh
 * VidState / VidClip (and VidFrame after a retype) follow. `path` is the recording the panel shows: the game refuses when
 * VidEd has another one open.
 * Design: ~/work/wristpad-mock/App-vid.html + assets/app-vid.js; notes in canvas-vid.md.
 */
import type { WristpadApp } from '../types';
import type { AppCtx, AppKit, AppModule, AppView } from './types';

const KEY = 'vid';
const PAGE = 12;
const MAX_LINE = 1000;
const PENDING_MS = 30_000;

/** Every word this app shows that is not the game's own payload. Lines marked (game) are the game's own words. */
const T = {
  title: 'VidEd',
  open: 'Open',
  noOpen: 'No recording open.', // (game) =vid status
  recordings: 'Recordings',
  noRecordings: 'No finished recordings on the drives this pad can see.',
  openOne: 'Open a recording',
  frames: (n: number) => `${n} frame${n === 1 ? '' : 's'}`,
  size: (u: number) => `${u}u`,
  known: (n: number) => `${n} edit${n === 1 ? '' : 's'} you know of`, // (game) "K edit(s) you know of"
  span: (a: number, b: number, of: number) => `Frames ${a}-${b} of ${of}`,
  earlier: 'Earlier',
  later: 'Later',
  edited: 'edited',
  seam: 'a seam in the timecode', // (game) =vid list, a mark you just spotted
  close: 'Close',
  cut: 'Cut',
  splice: 'Splice',
  addLine: 'Add line',
  saveAs: 'Save as',
  frameOf: (n: number, of: number) => `Frame ${n} of ${of}`,
  stillLabel: (n: number) => `Frame ${n} as a still`,
  namesHeld: 'The line, names held',
  prev: (n: number) => `Frame ${n}`,
  next: (n: number) => `Frame ${n}`,
  delFrame: 'Delete frame',
  delAsk: (n: number) => `Take frame ${n} out? The frame after it carries the seam, and a careful eye may spot it.`,
  retype: 'Retype line',
  retypeTitle: (n: number) => `Retype frame ${n}`,
  now: 'Now',
  newLine: 'New line ({1}, {2} keep the names)',
  retypeFine: 'A small touch-up leaves no trace. Anything bigger takes forgery, and a careful eye scrubbing frame by frame may spot the seam. It is saved at once; copies made before stay as they were.',
  retypeAsk: (n: number, path: string) => `Retype frame ${n} of ${path}? It is saved at once.`,
  writeIt: 'Write it',
  doRetype: 'Retype',
  cancel: 'Cancel',
  sending: 'Typing',
  typing: 'Typing it on your pad. It shows here once it is in.',
  loading: 'Loading',
  addTitle: 'Add a line',
  before: 'Before frame',
  beforeHint: (last: number) => `1 to ${last}; ${last} puts it last`,
  lineText: 'The line',
  addFine: 'A new line is always an edit: it takes forgery, and a careful eye may spot it.',
  addAsk: (n: number) => `Put a new line in before frame ${n}?`,
  cutTitle: 'Cut',
  from: 'From frame',
  to: 'To frame',
  asName: 'Save as (empty: cut this recording)',
  asHint: 'A new file name, e.g. clip-2.vid',
  cutFine: 'Keeps only the frames between. A trimmed end is a seam a careful eye may spot.',
  cutAsk: (a: number, b: number) => `Keep frames ${a} to ${b} and drop the rest?`,
  spliceTitle: 'Splice',
  spliceFile: 'Recording to put in',
  spliceAt: 'Before frame (empty: on the end)',
  spliceFine: 'The picture cuts to the other recording and back. Each cut is a seam a careful eye may spot.',
  spliceAsk: (file: string) => `Splice ${file} into this recording?`,
  noOther: 'No other recording on this pad to splice in.',
  saveTitle: 'Save as',
  saveName: 'New file name',
  saveFine: 'A copy of every frame as a new file, which VidEd then opens. A whole copy leaves no seam.',
  go: { add: 'Add line', cut: 'Cut', splice: 'Splice', saveas: 'Save' } as Record<string, string>,
  stopped: 'Program stopped',
  splash: 'VIDED',
  splashTag: '0.9b · cracked',
  runningNow: 'Running now',
  nothingRunning: 'Nothing else is running.',
  cu: (n: number) => `${n} cu`,
  computeLabel: (used: number, total: number) => `Compute: ${used} of ${total} cu in use`,
  stop: 'Stop',
  run: (t: string) => `Run ${t}`,
};

// ─── wire shapes (the game's payloads, read defensively) ───

interface Prog { key: string; title: string; cu: number }
interface ClipFile { path: string; frames: number; length: string; size: number; open: boolean }
interface OpenFile { path: string; frames: number; length: string; size: number; known: number }
interface VStopped { running: false; why: string; runWhy: string; need: number; used: number; total: number; programs: Prog[] }
interface VRunning { running: true; title: string; tag: string; open: OpenFile | null; files: ClipFile[] }
type VState = VStopped | VRunning;
interface Row { n: number; tc: string; kind: string; text: string; edited: number }
interface Clip { path: string; frames: number; length: string; size: number; known: number; from: number; to: number; rows: Row[] }
interface Frame { path: string; n: number; of: number; tc: string; kind: string; text: string; edited: number; still: string[]; extra: string[]; edit: string; names: Array<{ n: number; name: string }> }

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const str = (x: unknown) => (typeof x === 'string' ? x : '');
const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : 0);
const strs = (x: unknown) => (Array.isArray(x) ? x.filter((y): y is string => typeof y === 'string') : []);
const objs = (x: unknown) => (Array.isArray(x) ? x.filter(isObj) : []);

function stateOfWire(d: unknown): VState | null {
  if (!isObj(d)) return null;
  if (d.running === false) {
    return { running: false, why: str(d.why), runWhy: str(d.run_why), need: num(d.need), used: num(d.used), total: num(d.total),
      programs: objs(d.programs).map((p) => ({ key: str(p.key), title: str(p.title), cu: num(p.cu) })).filter((p) => p.key) };
  }
  if (d.running !== true) return null;
  const o = isObj(d.open) && str(d.open.path) ? { path: str(d.open.path), frames: num(d.open.frames), length: str(d.open.length), size: num(d.open.size), known: num(d.open.known) } : null;
  return { running: true, title: str(d.title), tag: str(d.tag), open: o,
    files: objs(d.files).map((f) => ({ path: str(f.path), frames: num(f.frames), length: str(f.length), size: num(f.size), open: f.open === true })).filter((f) => f.path) };
}
function clipOf(d: unknown): Clip | null {
  if (!isObj(d) || !str(d.path)) return null;
  return { path: str(d.path), frames: num(d.frames), length: str(d.length), size: num(d.size), known: num(d.known), from: num(d.from) || 1, to: num(d.to),
    rows: objs(d.rows).map((r) => ({ n: num(r.n), tc: str(r.tc), kind: str(r.kind), text: str(r.text), edited: num(r.edited) })).filter((r) => r.n > 0) };
}
function frameOf(d: unknown): Frame | null {
  if (!isObj(d) || !num(d.n)) return null;
  return { path: str(d.path), n: num(d.n), of: num(d.of), tc: str(d.tc), kind: str(d.kind), text: str(d.text), edited: num(d.edited), still: strs(d.still), extra: strs(d.extra), edit: str(d.edit),
    names: objs(d.names).map((x) => ({ n: num(x.n), name: str(x.name) })).filter((x) => x.n > 0) };
}

// ─── per-panel state (one AppCtx per mounted panel) ───

interface VidS { st: VState | null; clip: Clip | null; asked: boolean; err: string; note: string; pending: boolean; pendingAt: number; mark: string; from: number; busy: boolean; askedAt: number }
const states = new WeakMap<AppCtx, VidS>();
const stateOf = (ctx: AppCtx): VidS => states.get(ctx) ?? states.set(ctx, { st: null, clip: null, asked: false, err: '', note: '', pending: false, pendingAt: 0, mark: '', from: 1, busy: false, askedAt: 0 }).get(ctx)!;

interface Busy { busy: boolean; err: string }
interface FrameView extends AppView, Busy { n: number; data: Frame | null; confirm: boolean }
interface SetView extends AppView, Busy { n: number; text: string; now: string; confirm: boolean }
type Mode = 'add' | 'cut' | 'splice' | 'saveas';
interface ToolView extends AppView, Busy { mode: Mode; a: string; b: string; at: string; file: string; as: string; text: string; confirm: boolean }
interface FilesView extends AppView, Busy { path: string }

const appOf = (ctx: AppCtx): WristpadApp | null => ctx.status()?.apps.find((a) => a.key === KEY) ?? null;
const openOf = (s: VidS) => (s.st?.running ? s.st.open : null);

/** What the pad's Status says about this program; a change re-asks the game once (Run, Stop of another program). */
const markOf = (ctx: AppCtx) => `${appOf(ctx)?.state ?? ''}|${ctx.status()?.compute?.used ?? ''}`;

/** An ask still out (one that got no answer in 5 s no longer holds the next one back). */
const asking = (s: VidS) => s.asked && Date.now() - s.askedAt < 5000;

function ask(ctx: AppCtx, from = stateOf(ctx).from) {
  const s = stateOf(ctx);
  s.asked = true; s.askedAt = Date.now(); s.from = Math.max(1, from); s.mark = markOf(ctx);
  void ctx.send('VidGet', from > 1 ? { from } : {});
}

function setPending(ctx: AppCtx) {
  const s = stateOf(ctx);
  s.pending = true; s.pendingAt = Date.now(); s.note = '';
  const t = setTimeout(() => { if (s.pending && Date.now() - s.pendingAt >= PENDING_MS) { s.pending = false; ctx.redraw(); } }, PENDING_MS);
  (t as unknown as { unref?: () => void }).unref?.();
}

/** Back to the main screen: pop down to it, or replace the top with it. */
function toMain(ctx: AppCtx) {
  let guard = 12;
  while (guard-- > 0 && ctx.top() && ctx.top()!.screen !== 'main' && ctx.views().length > 1) ctx.back();
  if (ctx.top()?.screen !== 'main') ctx.replace('main');
}

/** Send one edit from a screen: busy until the game answers (or the send fails). */
function edit(ctx: AppCtx, v: Busy, name: string, data: Record<string, unknown>) {
  if (v.busy) return;
  v.busy = true; v.err = '';
  void ctx.send(name, data).then((ok) => { if (!ok && v.busy) { v.busy = false; ctx.redraw(); } });
  ctx.redraw();
}

/** Inputs of a form screen, made once per view so typing keeps its caret through redraws. */
const inputs = new WeakMap<AppView, Map<string, HTMLInputElement | HTMLTextAreaElement>>();
function field(kit: AppKit, v: AppView, name: string, attrs: Record<string, string>, value: string, onInput: (val: string) => void, area = false) {
  let m = inputs.get(v);
  if (!m) inputs.set(v, (m = new Map()));
  let el = m.get(name);
  if (!el) {
    el = kit.h(area ? 'textarea' : 'input', { ...kit.key(`vid-${name}`), id: `vid-${name}`, class: area ? 'vid-in ta' : 'vid-in', autocomplete: 'off', spellcheck: 'false', ...attrs }) as HTMLInputElement | HTMLTextAreaElement;
    el.value = value;
    const e = el;
    e.addEventListener('input', () => onInput(e.value));
    m.set(name, el);
  }
  return el;
}
const label = (kit: AppKit, name: string, text: string) => kit.h('label', { for: `vid-${name}` }, text);

// ─── pieces ───

function tag(kit: AppKit, edited: number) {
  if (!edited) return null;
  return kit.h('span', { class: `vid-tag${edited > 1 ? ' seam' : ''}`, 'data-testid': 'vid-edited' }, edited > 1 ? `${T.edited} -- ${T.seam}` : T.edited);
}

function notes(kit: AppKit, s: VidS) {
  const { h } = kit;
  return [
    s.pending ? h('p', { class: 'vid-pending', role: 'status', 'data-testid': 'vid-pending' }, T.typing) : null,
    s.note ? h('p', { class: 'vid-err', role: 'alert', 'data-testid': 'vid-note' }, s.note) : null,
  ];
}

const errLine = (kit: AppKit, text: string, testid: string) => (text ? kit.h('p', { class: 'vid-err', role: 'alert', 'data-testid': testid }, text) : null);

function ackBox(kit: AppKit, text: string, yes: string, busy: boolean, onNo: () => void, onYes: () => void, id: string) {
  const { h } = kit;
  return h('div', { class: 'vid-ask', role: 'group', 'data-testid': `vid-${id}-ask` }, h('p', {}, text),
    h('div', { class: 'vid-acts' },
      h('button', { ...kit.key(`vid-${id}-no`), class: 'pill ghost', type: 'button', 'data-testid': `vid-${id}-no`, onclick: onNo }, T.cancel),
      h('button', { ...kit.key(`vid-${id}-yes`), class: 'pill', type: 'button', 'data-testid': `vid-${id}-yes`, disabled: busy, onclick: onYes }, busy ? T.sending : yes)));
}

function head(ctx: AppCtx, kit: AppKit, title?: string) {
  const s = stateOf(ctx);
  return kit.head(title ?? ((s.st?.running && s.st.title) || appOf(ctx)?.title || T.title), 'vid');
}

// ─── screens ───

function renderMain(ctx: AppCtx, kit: AppKit): HTMLElement[] {
  const { h } = kit;
  const s = stateOf(ctx);
  if (s.mark !== markOf(ctx) && !asking(s)) ask(ctx);
  if (!s.st || !s.st.running) {
    if (!asking(s) && !s.st) ask(ctx);
    if (s.err) return [kit.statusBar(), head(ctx, kit), h('div', { class: 'body' }, kit.state('', s.err, 'vid-error'))];
    return [kit.statusBar(), head(ctx, kit), h('div', { class: 'body' }, kit.state(T.loading, '', 'vid-loading', true))];
  }
  const st = s.st;
  const o = st.open;
  if (!o) return renderNoFile(ctx, kit, st);
  const clip = s.clip && s.clip.path === o.path ? s.clip : null;
  if (!clip && !asking(s)) ask(ctx, 1);
  const body = h('div', { class: 'body', 'data-testid': 'vid-main' },
    ...notes(kit, s),
    errLine(kit, s.err, 'vid-error'),
    h('section', { class: 'vid-file', 'data-testid': 'vid-file' },
      h('span', { class: 'ey' }, h('span', {}, T.open), h('span', {}, st.tag)),
      h('span', { class: 'pth', 'data-testid': 'vid-path' }, o.path),
      h('span', { class: 'meta' }, h('span', {}, T.frames(o.frames)), h('span', {}, o.length), h('span', {}, T.size(o.size)),
        o.known ? h('span', { class: 'ed', 'data-testid': 'vid-known' }, T.known(o.known)) : null)),
    h('div', { class: 'vid-tools' },
      tool(ctx, kit, 'cut', T.cut, 'list'), tool(ctx, kit, 'splice', T.splice, 'send'),
      tool(ctx, kit, 'add', T.addLine, 'vid'), tool(ctx, kit, 'saveas', T.saveAs, 'chip')),
    ...(clip ? frameList(ctx, kit, clip) : [kit.state(T.loading, '', 'vid-clip-loading', true)]));
  return [kit.statusBar(), head(ctx, kit), body,
    h('div', { class: 'vid-foot' },
      h('button', { ...kit.key('vid-close'), class: 'pill ghost', type: 'button', 'data-testid': 'vid-close', disabled: s.busy, onclick: () => edit(ctx, s, 'VidClose', { path: o.path }) }, T.close),
      h('button', { ...kit.key('vid-files'), class: 'pill', type: 'button', 'data-testid': 'vid-files', onclick: () => ctx.push('files', { busy: false, err: '', path: '' }) }, T.recordings))];
}

function tool(ctx: AppCtx, kit: AppKit, mode: Mode, text: string, glyph: string) {
  return kit.h('button', { ...kit.key(`vid-tool-${mode}`), type: 'button', 'data-testid': `vid-tool-${mode}`, onclick: () => openTool(ctx, mode) }, kit.icon(glyph), kit.h('span', {}, text));
}

function frameList(ctx: AppCtx, kit: AppKit, c: Clip) {
  const { h } = kit;
  const s = stateOf(ctx);
  const sel = (ctx.views().find((x) => x.screen === 'frame') as FrameView | undefined)?.n ?? 0;
  return [
    h('div', { class: 'vid-tchd' }, h('span', { 'data-testid': 'vid-span' }, T.span(c.from, c.to, c.frames))),
    h('ul', { class: 'vid-frames', 'data-testid': 'vid-frames' }, ...c.rows.map((r) => h('li', { class: r.n === sel ? 'sel' : '' },
      h('button', { ...kit.key(`vid-f${r.n}`), type: 'button', 'data-testid': 'vid-row', 'data-n': String(r.n), onclick: () => openFrame(ctx, r.n) },
        h('span', { class: 'fn' }, String(r.n)), h('span', { class: 'tc' }, r.tc),
        h('span', { class: r.kind === 'scene' ? 'sc' : '' }, r.text, tag(kit, r.edited)))))),
    c.frames > PAGE ? h('div', { class: 'vid-pager' },
      h('button', { ...kit.key('vid-earlier'), class: 'pill ghost', type: 'button', 'data-testid': 'vid-earlier', disabled: c.from <= 1, onclick: () => { ask(ctx, Math.max(1, c.from - PAGE)); s.clip = null; ctx.redraw(); } }, T.earlier),
      h('button', { ...kit.key('vid-later'), class: 'pill ghost', type: 'button', 'data-testid': 'vid-later', disabled: c.to >= c.frames, onclick: () => { ask(ctx, c.to + 1); s.clip = null; ctx.redraw(); } }, T.later)) : null,
  ];
}

function renderNoFile(ctx: AppCtx, kit: AppKit, st: VRunning): HTMLElement[] {
  const { h } = kit;
  const s = stateOf(ctx);
  return [kit.statusBar(), head(ctx, kit),
    h('div', { class: 'body', 'data-testid': 'vid-nofile' },
      ...notes(kit, s),
      errLine(kit, s.err, 'vid-error'),
      h('div', { class: 'vid-splash' }, h('span', { class: 'big' }, T.splash), h('span', {}, st.tag), h('span', { class: 'gl' }, T.noOpen)),
      ...fileRows(ctx, kit, st, null))];
}

function fileRows(ctx: AppCtx, kit: AppKit, st: VRunning, v: FilesView | null) {
  const { h } = kit;
  return [kit.sec(T.recordings, st.files.length || undefined),
    ...(st.files.length ? st.files.map((f) => h('button', {
      ...kit.key(`vid-open-${f.path}`), class: `vid-clip${f.open ? ' on' : ''}`, type: 'button', 'data-testid': 'vid-clip', 'data-path': f.path,
      disabled: (v ?? stateOf(ctx)).busy, 'aria-label': `${T.openOne}: ${f.path}`,
      onclick: () => { if (v) v.path = f.path; edit(ctx, v ?? stateOf(ctx), 'VidOpen', { path: f.path }); },
    }, kit.icon('vid'), h('span', { class: 'g' }, h('b', {}, f.path), h('small', {}, [T.frames(f.frames), f.length].join(' · '))), h('span', { class: 'r' }, T.size(f.size))))
      : [h('p', { class: 'fine' }, T.noRecordings)])];
}

function renderFiles(ctx: AppCtx, kit: AppKit, v: FilesView): HTMLElement[] {
  const s = stateOf(ctx);
  if (!s.st?.running) return renderMain(ctx, kit);
  return [kit.statusBar(), head(ctx, kit, T.recordings),
    kit.h('div', { class: 'body', 'data-testid': 'vid-files-screen' }, errLine(kit, v.err, 'vid-files-error'), ...fileRows(ctx, kit, s.st, v))];
}

function openFrame(ctx: AppCtx, n: number) {
  const top = ctx.top();
  const st = { n, data: null, err: '', confirm: false, busy: false };
  if (top?.screen === 'frame') ctx.replace('frame', st); else ctx.push('frame', st);
  void ctx.send('VidShow', { n });
}

function renderFrame(ctx: AppCtx, kit: AppKit, v: FrameView): HTMLElement[] {
  const { h } = kit;
  const s = stateOf(ctx);
  const o = openOf(s);
  const of = v.data?.of || o?.frames || 0;
  const hd = head(ctx, kit, of ? T.frameOf(v.n, of) : T.prev(v.n));
  if (!v.data) return [kit.statusBar(), hd, h('div', { class: 'body' }, v.err ? kit.state('', v.err, 'vid-frame-error') : kit.state(T.loading, '', 'vid-frame-loading', true))];
  const d = v.data;
  const [rn, rd, ...rest] = d.still;
  const still = h('div', { class: 'vid-still', role: 'img', 'aria-label': T.stillLabel(d.n), 'data-testid': 'vid-still' },
    h('span', { class: 'tcov' }, d.tc),
    rn ? h('p', { class: 'rn' }, rn) : null, rd ? h('p', { class: 'rd' }, rd) : null, ...rest.map((l) => h('p', {}, l)));
  const tok = d.kind === 'line' && d.edit ? h('div', { class: 'vid-tok', 'data-testid': 'vid-tok' },
    h('span', { class: 'k' }, T.namesHeld), h('code', {}, d.edit),
    d.names.length ? h('span', { class: 'fine' }, d.names.map((x) => `{${x.n}} ${x.name}`).join(', ')) : null) : null;
  const acts = v.confirm
    ? ackBox(kit, T.delAsk(d.n), T.delFrame, v.busy, () => { v.confirm = false; ctx.redraw(); }, () => edit(ctx, v, 'VidDel', { path: d.path, a: d.n }), 'del')
    : h('div', { class: 'vid-foot' },
      h('button', { ...kit.key('vid-del'), class: 'pill ghost', type: 'button', 'data-testid': 'vid-del', onclick: () => { v.confirm = true; v.err = ''; ctx.redraw(); } }, T.delFrame),
      d.kind === 'line' ? h('button', { ...kit.key('vid-retype'), class: 'pill', type: 'button', 'data-testid': 'vid-retype', onclick: () => ctx.push('set', { n: d.n, text: d.edit, now: d.text, confirm: false, busy: false, err: '' }) }, T.retype) : null);
  return [kit.statusBar(), hd,
    h('div', { class: 'body', 'data-testid': 'vid-frame' },
      ...notes(kit, s),
      still,
      h('p', { class: 'vid-fline', 'data-testid': 'vid-fline' }, d.text, tag(kit, d.edited)),
      ...d.extra.map((l) => h('p', { class: 'fine' }, l)),
      tok,
      errLine(kit, v.err, 'vid-frame-err'),
      h('div', { class: 'vid-fnav' },
        h('button', { ...kit.key('vid-prev'), class: 'pill ghost', type: 'button', 'data-testid': 'vid-prev', disabled: d.n <= 1, onclick: () => openFrame(ctx, d.n - 1) }, T.prev(d.n - 1)),
        h('button', { ...kit.key('vid-next'), class: 'pill ghost', type: 'button', 'data-testid': 'vid-next', disabled: d.n >= d.of, onclick: () => openFrame(ctx, d.n + 1) }, T.next(d.n + 1)))),
    acts];
}

function renderSet(ctx: AppCtx, kit: AppKit, v: SetView): HTMLElement[] {
  const { h } = kit;
  const o = openOf(stateOf(ctx));
  const frame = [...ctx.views()].reverse().find((x) => x.screen === 'frame' && (x as FrameView).n === v.n) as FrameView | undefined;
  const names = frame?.data?.names ?? [];
  const box = field(kit, v, 'set', { 'data-testid': 'vid-set-text', rows: '4', maxlength: String(MAX_LINE) }, v.text, (val) => { v.text = val; }, true);
  const path = o?.path ?? frame?.data?.path ?? '';
  const can = () => !!v.text.trim() && !!path;
  const acts = v.confirm
    ? ackBox(kit, T.retypeAsk(v.n, path), T.doRetype, v.busy, () => { v.confirm = false; ctx.redraw(); }, () => edit(ctx, v, 'VidSet', { path, n: v.n, text: v.text.trim() }), 'set')
    : h('div', { class: 'vid-foot' },
      h('button', { ...kit.key('vid-set-cancel'), class: 'pill ghost', type: 'button', 'data-testid': 'vid-set-cancel', onclick: () => ctx.back() }, T.cancel),
      h('button', { ...kit.key('vid-set-go'), class: 'pill', type: 'button', 'data-testid': 'vid-set-go', onclick: () => { if (can()) { v.confirm = true; v.err = ''; ctx.redraw(); } } }, T.writeIt));
  return [kit.statusBar(), head(ctx, kit, T.retypeTitle(v.n)),
    h('div', { class: 'body', 'data-testid': 'vid-set' },
      h('p', { class: 'vid-orig' }, h('span', { class: 'k' }, T.now), v.now),
      h('div', { class: 'vid-f' }, label(kit, 'set', T.newLine), box,
        names.length ? h('span', { class: 'hint' }, names.map((x) => `{${x.n}} ${x.name}`).join(', ')) : null),
      h('p', { class: 'fine' }, T.retypeFine),
      errLine(kit, v.err, 'vid-set-err')),
    acts];
}

function openTool(ctx: AppCtx, mode: Mode) {
  const o = openOf(stateOf(ctx));
  const n = o?.frames ?? 0;
  ctx.push('tool', { mode, a: mode === 'add' ? String(n + 1) : '1', b: String(n), at: '', file: '', as: '', text: '', confirm: false, busy: false, err: '' });
}

const int = (x: string) => (/^\s*\d+\s*$/.test(x) ? Number(x) : 0);
const word = (x: string) => x.trim();

/** What a tool screen's key would type now, and the question asked first (none for Save as: a whole copy). */
function toolPlan(ctx: AppCtx, v: ToolView, path: string, N: number): { question: string; send: (() => void) | null } {
  if (v.mode === 'add') {
    const n = int(v.a);
    return n >= 1 && n <= N + 1 && v.text.trim() ? { question: T.addAsk(n), send: () => edit(ctx, v, 'VidAdd', { path, n, text: v.text.trim() }) } : { question: '', send: null };
  }
  if (v.mode === 'cut') {
    const a = int(v.a), b = int(v.b), as = word(v.as);
    return a >= 1 && b >= a && b <= N && !/\s/.test(as) ? { question: T.cutAsk(a, b), send: () => edit(ctx, v, 'VidCut', { path, a, b, ...(as ? { as } : {}) }) } : { question: '', send: null };
  }
  if (v.mode === 'splice') {
    const at = int(v.at), as = word(v.as);
    return v.file && (!v.at.trim() || (at >= 1 && at <= N + 1)) && !/\s/.test(as)
      ? { question: T.spliceAsk(v.file), send: () => edit(ctx, v, 'VidSplice', { path, file: v.file, ...(at ? { at } : {}), ...(as ? { as } : {}) }) } : { question: '', send: null };
  }
  const as = word(v.as);
  return { question: '', send: as && !/\s/.test(as) ? () => edit(ctx, v, 'VidCut', { path, a: 1, b: N, as }) : null };
}

function renderTool(ctx: AppCtx, kit: AppKit, v: ToolView): HTMLElement[] {
  const { h } = kit;
  const s = stateOf(ctx);
  const st = s.st?.running ? s.st : null;
  const o = st?.open;
  if (!st || !o) return renderMain(ctx, kit);
  const N = o.frames;
  const numField = (name: 'a' | 'b' | 'at', hint?: string) => field(kit, v, name, { 'data-testid': `vid-${name}`, inputmode: 'numeric', ...(hint ? { placeholder: hint } : {}) }, v[name], (val) => { v[name] = val; });
  const asField = () => field(kit, v, 'as', { 'data-testid': 'vid-as', placeholder: T.asHint, maxlength: '120' }, v.as, (val) => { v.as = val; });
  const rows: Array<HTMLElement | null> = [];
  let fine = '', title = '';
  if (v.mode === 'add') {
    title = T.addTitle; fine = T.addFine;
    rows.push(h('div', { class: 'vid-f' }, label(kit, 'a', T.before), numField('a'), h('span', { class: 'hint' }, T.beforeHint(N + 1))),
      h('div', { class: 'vid-f' }, label(kit, 'text', T.lineText), field(kit, v, 'text', { 'data-testid': 'vid-text', rows: '3', maxlength: String(MAX_LINE) }, v.text, (val) => { v.text = val; }, true)));
  } else if (v.mode === 'cut') {
    title = T.cutTitle; fine = T.cutFine;
    rows.push(h('div', { class: 'vid-f2' }, h('div', { class: 'vid-f' }, label(kit, 'a', T.from), numField('a')), h('div', { class: 'vid-f' }, label(kit, 'b', T.to), numField('b'))),
      h('div', { class: 'vid-f' }, label(kit, 'as', T.asName), asField()));
  } else if (v.mode === 'splice') {
    title = T.spliceTitle; fine = T.spliceFine;
    const others = st.files.filter((f) => f.path !== o.path);
    rows.push(kit.sec(T.spliceFile),
      ...(others.length ? others.map((f) => h('button', {
        ...kit.key(`vid-sp-${f.path}`), class: `vid-clip${v.file === f.path ? ' on' : ''}`, type: 'button', role: 'radio', 'aria-checked': String(v.file === f.path), 'data-testid': 'vid-splice-file', 'data-path': f.path,
        onclick: () => { v.file = f.path; ctx.redraw(); },
      }, kit.icon('vid'), h('span', { class: 'g' }, h('b', {}, f.path), h('small', {}, [T.frames(f.frames), f.length].join(' · '))), h('span', { class: 'r' }, T.size(f.size))))
        : [h('p', { class: 'fine' }, T.noOther)]),
      h('div', { class: 'vid-f' }, label(kit, 'at', T.spliceAt), numField('at')),
      h('div', { class: 'vid-f' }, label(kit, 'as', T.asName), asField()));
  } else {
    title = T.saveTitle; fine = T.saveFine;
    rows.push(h('div', { class: 'vid-f' }, label(kit, 'as', T.saveName), asField()));
  }
  // Typing does not redraw (the caret stays), so the plan is read again when a key is pressed.
  const { question, send } = toolPlan(ctx, v, o.path, N);
  const go = h('button', { ...kit.key('vid-tool-go'), class: 'pill', type: 'button', 'data-testid': 'vid-tool-go',
    onclick: () => { const pl = toolPlan(ctx, v, o.path, N); if (!pl.send) return; if (pl.question) { v.confirm = true; v.err = ''; ctx.redraw(); } else pl.send(); } }, v.busy && !question ? T.sending : T.go[v.mode] ?? T.writeIt);
  const acts = v.confirm && question && send
    ? ackBox(kit, question, T.go[v.mode] ?? T.writeIt, v.busy, () => { v.confirm = false; ctx.redraw(); }, () => toolPlan(ctx, v, o.path, N).send?.(), 'tool')
    : h('div', { class: 'vid-foot' }, h('button', { ...kit.key('vid-tool-cancel'), class: 'pill ghost', type: 'button', 'data-testid': 'vid-tool-cancel', onclick: () => ctx.back() }, T.cancel), go);
  return [kit.statusBar(), head(ctx, kit, title),
    h('div', { class: 'body', 'data-testid': `vid-tool-${v.mode}-screen` },
      h('p', { class: 'vid-sub' }, o.path, ' · ', T.frames(N)),
      ...rows, h('p', { class: 'fine' }, fine), errLine(kit, v.err, 'vid-tool-err')),
    acts];
}

function renderStopped(ctx: AppCtx, kit: AppKit, a: WristpadApp): HTMLElement[] {
  const { h } = kit;
  const s = stateOf(ctx);
  const status = ctx.status();
  if (s.mark !== markOf(ctx) && !asking(s)) ask(ctx);
  const gs = s.st && !s.st.running ? s.st : null;
  const progs: Array<{ key: string; title: string; cu?: number }> = gs ? gs.programs.filter((p) => p.key !== KEY)
    : status.apps.filter((x) => x.state === 'running' && x.key !== KEY).map((x) => ({ key: x.key, title: x.title }));
  const used = gs?.total ? gs.used : status.compute?.used ?? 0;
  const total = gs?.total || status.compute?.total || 0;
  const why = (gs?.why || '').replace(/\s*\(=run [^)]*\)\s*$/, '');
  return [kit.statusBar(), kit.head(a.title || T.title, 'vid'),
    h('div', { class: 'body', 'data-testid': 'vid-stopped' },
      h('div', { class: 'vid-splash' }, h('span', { class: 'big' }, T.splash), h('span', {}, T.splashTag)),
      h('div', { class: 'vid-blocked', role: 'status', 'data-testid': 'vid-stopped-state' },
        h('span', { class: 'ttl' }, T.stopped),
        why ? h('span', { 'data-testid': 'vid-stopped-why' }, why) : null,
        gs?.runWhy ? h('span', { 'data-testid': 'vid-run-why' }, gs.runWhy) : null,
        total ? h('span', { class: 'vid-cu', 'aria-label': T.computeLabel(used, total), 'data-testid': 'vid-cu' },
          ...Array.from({ length: Math.min(total, 24) }, (_, i) => h('i', { class: i < used ? 'on' : '' }))) : null),
      kit.sec(T.runningNow, progs.length || undefined),
      ...(progs.length ? progs.map((p) => h('div', { class: 'item', 'data-testid': 'vid-running', 'data-app': p.key },
        h('span', { class: 'grow' }, p.title, p.cu !== undefined ? h('small', {}, ` ${T.cu(p.cu)}`) : null),
        h('button', { ...kit.key(`vid-stop-${p.key}`), class: 'pill ghost', type: 'button', 'data-testid': 'vid-stop', 'aria-label': `${T.stop} ${p.title}`, onclick: () => ctx.runStop(p.key, false) }, T.stop)))
        : [h('p', { class: 'fine' }, T.nothingRunning)])),
    h('div', { class: 'vid-foot' }, h('button', { ...kit.key('vid-run'), class: 'pill', type: 'button', 'data-testid': 'vid-run', onclick: () => ctx.runStop(KEY, true) }, T.run(a.title || T.title)))];
}

const CSS = `
.wp .vid-file{border:2px solid var(--wp-lcd);margin-top:8px;padding:10px 12px;display:grid;grid-template-columns:1fr auto;gap:4px 10px}
.wp .vid-file .ey{grid-column:1 / -1;display:flex;justify-content:space-between;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .vid-file .pth{grid-column:1 / -1;font-size:16px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .vid-file .meta{grid-column:1 / -1;display:flex;gap:12px;font-size:13px;font-variant-numeric:tabular-nums;flex-wrap:wrap}
.wp .vid-file .meta .ed{color:var(--wp-lcd-hi)}
.wp .vid-tools{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}
.wp .vid-tools button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:54px;border:1px solid var(--wp-faint);font-size:12px;text-transform:uppercase}
.wp .vid-tools .ic{width:18px;height:18px}
.wp .vid-tchd{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--wp-dim);letter-spacing:.1em;text-transform:uppercase;margin-top:10px}
.wp .vid-frames{list-style:none;margin:0;padding:0}
.wp .vid-frames li button{display:grid;grid-template-columns:24px 42px 1fr;gap:6px;align-items:start;width:100%;min-height:44px;padding:6px 0 6px 4px;border-bottom:1px dashed var(--wp-faint);font-size:13px;text-align:left}
.wp .vid-frames .fn,.wp .vid-frames .tc{color:var(--wp-dim);font-variant-numeric:tabular-nums}
.wp .vid-frames .sc{color:var(--wp-dim)}
.wp .vid-frames li.sel button{box-shadow:inset 3px 0 0 var(--wp-lcd-hi)}
.wp .vid-tag{display:inline-block;margin-left:6px;padding:0 4px;border:1px solid var(--wp-lcd-hi);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--wp-lcd-hi);vertical-align:1px}
.wp .vid-tag.seam{background:var(--wp-lcd-hi);color:var(--wp-lcd-bg);text-shadow:none}
.wp .vid-pager{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}
.wp .vid-pager .pill,.wp .vid-fnav .pill{min-height:44px;justify-content:center}
.wp .vid-pager .pill:disabled,.wp .vid-fnav .pill:disabled{opacity:.45}
.wp .vid-splash{margin-top:8px;text-align:center;padding:18px 10px;border:1px solid var(--wp-faint);display:flex;flex-direction:column;gap:6px;font-size:13px}
.wp .vid-splash .big{font-size:30px;letter-spacing:.12em;color:var(--wp-lcd-hi)}
.wp .vid-splash .gl{font-size:12px;color:var(--wp-dim);letter-spacing:.14em;text-transform:uppercase}
.wp .vid-clip{display:grid;grid-template-columns:22px 1fr auto;gap:8px;align-items:center;width:100%;min-height:52px;border-bottom:1px dashed var(--wp-faint);text-align:left}
.wp .vid-clip .ic{width:18px;height:18px;color:var(--wp-dim)}
.wp .vid-clip .g{display:flex;flex-direction:column;min-width:0}
.wp .vid-clip .g b{font-weight:400;font-size:14px;overflow-wrap:anywhere}
.wp .vid-clip .g small,.wp .vid-clip .r{font-size:12px;color:var(--wp-dim);font-variant-numeric:tabular-nums}
.wp .vid-clip.on{box-shadow:inset 3px 0 0 var(--wp-lcd-hi);padding-left:6px}
.wp .vid-clip.on .g b,.wp .vid-clip.on .ic{color:var(--wp-lcd-hi)}
.wp .vid-still{position:relative;border:1px solid var(--wp-dim);margin-top:10px;padding:10px 10px 8px;font-size:13px;display:flex;flex-direction:column;gap:6px;
  background:var(--wp-lcd-bg2) repeating-linear-gradient(0deg,color-mix(in srgb,var(--wp-lcd) 7%,transparent) 0 1px,transparent 1px 3px)}
.wp .vid-still .tcov{position:absolute;top:-4px;right:-4px;padding:2px 6px;font-size:12px;background:var(--wp-lcd-hi);color:var(--wp-lcd-bg);text-shadow:none;font-variant-numeric:tabular-nums}
.wp .vid-still p{margin:0;overflow-wrap:anywhere}
.wp .vid-still .rn{color:var(--wp-lcd-hi);padding-right:48px}
.wp .vid-still .rd{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;color:var(--wp-dim)}
.wp .vid-fline{margin:10px 0 0;font-size:14px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .vid-tok{margin-top:8px;border:1px dashed var(--wp-faint);padding:8px 10px;font-size:13px;display:flex;flex-direction:column;gap:4px}
.wp .vid-tok .k,.wp .vid-orig .k{color:var(--wp-dim);font-size:12px;letter-spacing:.1em;text-transform:uppercase}
.wp .vid-tok code{font:inherit;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .vid-fnav{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px}
.wp .vid-foot{display:flex;gap:8px;padding:8px 12px;border-top:1px solid var(--wp-dim);flex:none}
.wp .vid-foot .pill{flex:1;min-height:44px;justify-content:center}
.wp .vid-foot .pill:disabled{opacity:.5}
.wp .vid-orig{display:flex;flex-direction:column;gap:2px;margin:10px 0 0;font-size:13px;color:var(--wp-dim);overflow-wrap:anywhere}
.wp .vid-sub{margin:8px 0 0;font-size:12px;color:var(--wp-dim);overflow-wrap:anywhere}
.wp .vid-f{display:flex;flex-direction:column;gap:4px;margin-top:10px;min-width:0}
.wp .vid-f2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.wp .vid-f label{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .vid-f .hint{font-size:12px;color:var(--wp-faint);overflow-wrap:anywhere}
.wp .vid-in{font:inherit;font-size:14px;color:var(--wp-lcd-hi);background:var(--wp-lcd-bg2);border:1px solid var(--wp-dim);border-radius:0;padding:10px;min-height:44px;width:100%;box-sizing:border-box;text-shadow:inherit;outline:none;caret-color:var(--wp-lcd-hi)}
.wp .vid-in.ta{min-height:88px;resize:none;line-height:1.4}
.wp .vid-in:focus{border-color:var(--wp-lcd-hi);box-shadow:0 0 0 1px var(--wp-lcd-hi)}
.wp .vid-ask{flex:none;border-top:1px solid var(--wp-dim)}
.wp .vid-ask p{margin:0;padding:10px 12px 0;font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .vid-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 12px}
.wp .vid-acts .pill{min-height:44px;justify-content:center}
.wp .vid-pending{margin:8px 0 0;font-size:12px;color:var(--wp-lcd-hi)}
.wp .vid-err{margin:10px 0 0;padding:8px 10px;border:1px dashed var(--wp-lcd-hi);font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .vid-blocked{margin-top:14px;border:2px dashed var(--wp-dim);padding:14px;display:flex;flex-direction:column;gap:10px;font-size:14px;overflow-wrap:anywhere}
.wp .vid-blocked .ttl{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .vid-cu{display:grid;grid-template-columns:repeat(auto-fill,minmax(18px,1fr));gap:4px}
.wp .vid-cu i{display:block;height:14px;border:1px solid var(--wp-dim)}
.wp .vid-cu i.on{background:var(--wp-lcd);border-color:var(--wp-lcd)}
.wp .body .item small{color:var(--wp-dim);font-size:12px}
`;

export const app: AppModule = {
  keys: [KEY],
  title: T.title,
  inbound: ['Wristpad.VidState', 'Wristpad.VidClip', 'Wristpad.VidFrame'],
  actions: ['vidget', 'vidshow', 'vidopen', 'vidclose', 'vidset', 'vidadd', 'viddel', 'vidcut', 'vidsplice'],
  css: CSS,
  restorable: true,

  open(ctx) {
    const s = stateOf(ctx);
    s.err = ''; s.note = '';
    // Ask before the push: the push draws the screen, which would ask again.
    ask(ctx, 1);
    ctx.push('main');
    return true;
  },

  render(ctx, kit, view) {
    const a = appOf(ctx);
    if (a && a.state !== 'running') return renderStopped(ctx, kit, a);
    if (view.screen === 'frame') return renderFrame(ctx, kit, view as FrameView);
    if (view.screen === 'set') return renderSet(ctx, kit, view as SetView);
    if (view.screen === 'tool') return renderTool(ctx, kit, view as ToolView);
    if (view.screen === 'files') return renderFiles(ctx, kit, view as FilesView);
    return renderMain(ctx, kit);
  },

  receive(ctx, pkg, data) {
    const s = stateOf(ctx);
    const p = pkg.toLowerCase();
    if (p === 'wristpad.vidstate') {
      const st = stateOfWire(data);
      if (!st) return;
      const was = openOf(s)?.path ?? '';
      s.st = st; s.err = ''; s.pending = false; s.mark = markOf(ctx);
      const now = openOf(s)?.path ?? '';
      if (now !== was) { s.clip = null; s.from = 1; }
      // The game sends VidClip right after VidState when a recording is open: wait for it rather than ask again.
      s.asked = !!now && !(s.clip && s.clip.path === now);
      // VidEd closed or opened another recording: frame and tool screens of the old one go.
      if (was && now !== was && ctx.top() && ctx.top()!.screen !== 'main' && ctx.top()!.screen !== 'files') toMain(ctx);
      if (ctx.top()) ctx.redraw();
      return;
    }
    if (p === 'wristpad.vidclip') {
      const c = clipOf(data);
      if (!c) return;
      s.clip = c; s.from = c.from; s.asked = false;
      if (ctx.top()) ctx.redraw();
      return;
    }
    if (p === 'wristpad.vidframe') {
      const f = frameOf(data);
      if (!f) return;
      const v = [...ctx.views()].reverse().find((x) => x.screen === 'frame' && (x as FrameView).n === f.n) as FrameView | undefined;
      if (!v) return;
      v.data = f; v.err = '';
      if (ctx.top() === v) ctx.redraw();
    }
  },

  result(ctx, r) {
    const s = stateOf(ctx);
    const top = ctx.top();
    if (r.action === 'vidget') {
      if (r.ok) return false;
      s.asked = false; s.err = r.text;
      if (top) ctx.redraw();
      return !!top;
    }
    if (r.action === 'vidshow') {
      if (r.ok) return false;
      const v = [...ctx.views()].reverse().find((x) => x.screen === 'frame') as FrameView | undefined;
      if (!v) return false;
      v.err = r.text;
      if (top === v) ctx.redraw();
      return top === v;
    }
    const busy = [...ctx.views()].reverse().find((x) => (x as unknown as Busy).busy) as (AppView & Busy) | undefined;
    const mainBusy = s.busy ? s : null;
    if (r.ok) {
      if (mainBusy) mainBusy.busy = false;
      if (busy) {
        busy.busy = false;
        inputs.delete(busy);
        if (r.action === 'vidset') { while (ctx.top() && ctx.top()!.screen === 'set') ctx.back(); }
        else toMain(ctx);
      }
      if (r.action === 'vidopen' || r.action === 'vidclose') s.clip = null;
      setPending(ctx);
      if (top) ctx.redraw();
      return !!top;
    }
    s.pending = false;
    if (mainBusy) { mainBusy.busy = false; mainBusy.err = ''; }
    if (busy) {
      busy.busy = false; busy.err = r.text;
      if ('confirm' in busy) busy.confirm = false;
      if (top) ctx.redraw();
      return top === busy;
    }
    // The second answer of an edit that was typed but changed nothing, or a refusal of Close: shown on the screen.
    s.note = r.text;
    if (top) ctx.redraw();
    return !!top;
  },
};
