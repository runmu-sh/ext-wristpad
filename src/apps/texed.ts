/**
 * TexEd on the pad (program key `texed`): the text files on every drive the pad sees (and what TexEd has open), one file
 * as `=tex show` prints it, a line editor (replace, insert before, delete behind a confirm), add a line at the end, a new
 * file, close, and the stopped screen.
 *
 * Wire (out → game; every edit is TYPED on the pad as `=tex …`, so the typing delay, the emote and the command's own
 * limits apply; its own words go to the main window):
 *   Wristpad.TexGet {}                 → Wristpad.TexFiles, then Wristpad.TexFile for the open file
 *   Wristpad.TexOpen {path}            → `=tex edit <path>`
 *   Wristpad.TexNew {path}             → `=tex new <path>`
 *   Wristpad.TexClose {path}           → `=tex close`
 *   Wristpad.TexSet {path, n, text}    → `=tex set <n> <text>`
 *   Wristpad.TexIns {path, n, text}    → `=tex ins <n> <text>`
 *   Wristpad.TexAdd {path, text}       → `=tex add <text>`
 *   Wristpad.TexDel {path, a, b?}      → `=tex del <a>[-<b>]`
 * An edit answers `Wristpad.Result {action, ok:true}` once typed, or `ok:false` with the game's refusal; when the typing
 * is over and nothing changed, a second `Result {ok:false}` says the answer is in the main window; then fresh
 * TexFiles / TexFile follow. `path` is the file the panel shows: the game refuses when TexEd has another one open.
 * Design: ~/work/wristpad-mock/App-texed.html + assets/app-texed.js; notes in canvas-texed.md.
 */
import type { WristpadApp } from '../types';
import type { AppCtx, AppKit, AppModule, AppView } from './types';

const KEY = 'texed';
const PENDING_MS = 30_000;
const EXTS = ['txt', 'log', 'cfg', 'md', 'note'];

/** Every word this app shows that is not the game's own payload. Lines marked (game) are the game's own words. */
const T = {
  title: 'TexEd',
  noOpen: 'No file open.', // (game) =tex status
  splash: 'TEXED 2.1',
  register: 'Shareware. Please register.',
  newFile: 'New file',
  newHint: 'New file, e.g. notes.txt',
  create: 'Create',
  exts: 'Plain text only: .txt, .log, .cfg, .md, .note. Every character takes storage.',
  badExt: 'TexEd writes text: .txt, .log, .cfg, .md or .note.', // (game) =tex new
  free: (u: number) => (u < 0 ? '' : `${u}u free`),
  locked: 'Filesystem is currently encrypted; access denied.', // (game) .locked_msg
  noText: 'No text files here.',
  lines: (n: number) => `${n} line${n === 1 ? '' : 's'}`,
  size: (u: number) => `${u}u`,
  openNow: 'Open',
  openLabel: (p: string) => `Open ${p}`,
  close: 'Close',
  addLine: 'Add a line',
  empty: '(empty) =tex add <text>', // (game) =tex show
  editLine: (n: number) => `Line ${n}`,
  replace: (n: number) => `Replace line ${n}`,
  count: (n: number, max: number) => `${n} / ${max}`,
  tooLong: (max: number) => `Lines are limited to ${max} characters.`, // (game) write_body
  full: (max: number) => `TexEd can't hold more than ${max} lines in one file.`, // (game) write_body
  insBefore: 'Insert before',
  insTitle: (n: number) => `Insert before line ${n}`,
  delLine: 'Delete line',
  delAsk: (n: number) => `Delete line ${n}?`,
  writeLine: 'Write line',
  insertIt: 'Insert',
  addIt: 'Add',
  newLine: 'New line',
  stock: 'This letter came with the pad and costs no storage. Change a line and it becomes an ordinary file that does.',
  cancel: 'Cancel',
  sending: 'Typing',
  typing: 'Typing it on your pad. It shows here once it is in.',
  loading: 'Loading',
  stopped: 'Program stopped',
  nag: 'TexEd 2.1 · unregistered copy. Please register.',
  runningNow: 'Running now',
  nothingRunning: 'Nothing else is running.',
  cu: (n: number) => `${n} cu`,
  computeLabel: (used: number, total: number) => `Compute: ${used} of ${total} cu in use`,
  stop: 'Stop',
  run: (t: string) => `Run ${t}`,
};

// ─── wire shapes ───

interface Prog { key: string; title: string; cu: number }
interface TFile { path: string; name: string; lines: number; size: number; open: boolean }
interface Drive { root: string; free: number; locked: boolean; files: TFile[] }
interface TStopped { running: false; why: string; runWhy: string; need: number; used: number; total: number; programs: Prog[] }
interface TRunning { running: true; title: string; tag: string; open: { path: string; lines: number; size: number } | null; drives: Drive[] }
type TState = TStopped | TRunning;
interface Doc { path: string; lines: string[]; size: number; stock: boolean; maxChars: number; maxLines: number }

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const str = (x: unknown) => (typeof x === 'string' ? x : '');
const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : 0);
const objs = (x: unknown) => (Array.isArray(x) ? x.filter(isObj) : []);

function stateOfWire(d: unknown): TState | null {
  if (!isObj(d)) return null;
  if (d.running === false) {
    return { running: false, why: str(d.why), runWhy: str(d.run_why), need: num(d.need), used: num(d.used), total: num(d.total),
      programs: objs(d.programs).map((p) => ({ key: str(p.key), title: str(p.title), cu: num(p.cu) })).filter((p) => p.key) };
  }
  if (d.running !== true) return null;
  const o = isObj(d.open) && str(d.open.path) ? { path: str(d.open.path), lines: num(d.open.lines), size: num(d.open.size) } : null;
  return { running: true, title: str(d.title), tag: str(d.tag), open: o,
    drives: objs(d.drives).map((v) => ({ root: str(v.root), free: typeof v.free === 'number' ? v.free : -1, locked: v.locked === true,
      files: objs(v.files).map((f) => ({ path: str(f.path), name: str(f.name), lines: num(f.lines), size: num(f.size), open: f.open === true })).filter((f) => f.path) })).filter((v) => v.root) };
}
function docOf(d: unknown): Doc | null {
  if (!isObj(d) || !str(d.path) || !Array.isArray(d.lines)) return null;
  const mx = isObj(d.max) ? d.max : {};
  return { path: str(d.path), lines: d.lines.map((l) => (typeof l === 'string' ? l : '')), size: num(d.size), stock: d.stock === true,
    maxChars: num(mx.chars) || 240, maxLines: num(mx.lines) || 400 };
}

// ─── per-panel state ───

interface TexS { st: TState | null; doc: Doc | null; asked: boolean; err: string; note: string; pending: boolean; pendingAt: number; mark: string; busy: boolean; newName: string }
const states = new WeakMap<AppCtx, TexS>();
const stateOf = (ctx: AppCtx): TexS => states.get(ctx) ?? states.set(ctx, { st: null, doc: null, asked: false, err: '', note: '', pending: false, pendingAt: 0, mark: '', busy: false, newName: '' }).get(ctx)!;

interface Busy { busy: boolean; err: string }
interface FileView extends AppView, Busy { path: string; sel: number }
interface LineView extends AppView, Busy { mode: 'set' | 'ins' | 'add'; n: number; text: string; confirm: boolean }

const appOf = (ctx: AppCtx): WristpadApp | null => ctx.status()?.apps.find((a) => a.key === KEY) ?? null;
const openOf = (s: TexS) => (s.st?.running ? s.st.open : null);
const markOf = (ctx: AppCtx) => `${appOf(ctx)?.state ?? ''}|${ctx.status()?.compute?.used ?? ''}`;
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

function ask(ctx: AppCtx) {
  const s = stateOf(ctx);
  s.asked = true; s.mark = markOf(ctx);
  void ctx.send('TexGet', {});
}

function setPending(ctx: AppCtx) {
  const s = stateOf(ctx);
  s.pending = true; s.pendingAt = Date.now(); s.note = '';
  const t = setTimeout(() => { if (s.pending && Date.now() - s.pendingAt >= PENDING_MS) { s.pending = false; ctx.redraw(); } }, PENDING_MS);
  (t as unknown as { unref?: () => void }).unref?.();
}

function toScreen(ctx: AppCtx, screen: string) {
  let guard = 12;
  while (guard-- > 0 && ctx.top() && ctx.top()!.screen !== screen && ctx.views().length > 1) ctx.back();
}

function edit(ctx: AppCtx, v: Busy, name: string, data: Record<string, unknown>) {
  if (v.busy) return;
  v.busy = true; v.err = '';
  void ctx.send(name, data).then((ok) => { if (!ok && v.busy) { v.busy = false; ctx.redraw(); } });
  ctx.redraw();
}

const inputs = new WeakMap<object, HTMLInputElement | HTMLTextAreaElement>();
function field(kit: AppKit, owner: object, name: string, attrs: Record<string, string>, value: string, onInput: (val: string) => void, area = false) {
  let el = inputs.get(owner);
  if (!el) {
    el = kit.h(area ? 'textarea' : 'input', { ...kit.key(`tex-${name}`), id: `tex-${name}`, class: 'tex-in', autocomplete: 'off', spellcheck: 'false', ...attrs }) as HTMLInputElement | HTMLTextAreaElement;
    el.value = value;
    const e = el;
    e.addEventListener('input', () => onInput(e.value));
    inputs.set(owner, el);
  }
  return el;
}

function notes(kit: AppKit, s: TexS) {
  const { h } = kit;
  return [
    s.pending ? h('p', { class: 'tex-pending', role: 'status', 'data-testid': 'tex-pending' }, T.typing) : null,
    s.note ? h('p', { class: 'tex-err', role: 'alert', 'data-testid': 'tex-note' }, s.note) : null,
  ];
}
const errLine = (kit: AppKit, text: string, testid: string) => (text ? kit.h('p', { class: 'tex-err', role: 'alert', 'data-testid': testid }, text) : null);

function head(ctx: AppCtx, kit: AppKit, title?: string) {
  const s = stateOf(ctx);
  return kit.head(title ?? ((s.st?.running && s.st.title) || appOf(ctx)?.title || T.title), 'texed');
}

// ─── screens ───

function renderList(ctx: AppCtx, kit: AppKit): HTMLElement[] {
  const { h } = kit;
  const s = stateOf(ctx);
  if (s.mark !== markOf(ctx) && !s.asked) ask(ctx);
  if (!s.st?.running) {
    if (!s.asked && !s.st) ask(ctx);
    if (s.err) return [kit.statusBar(), head(ctx, kit), h('div', { class: 'body' }, kit.state('', s.err, 'tex-error'))];
    return [kit.statusBar(), head(ctx, kit), h('div', { class: 'body' }, kit.state(T.loading, '', 'tex-loading', true))];
  }
  const st = s.st;
  const o = st.open;
  const name = field(kit, s, 'new', { 'data-testid': 'tex-new-name', placeholder: T.newHint, maxlength: '120', 'aria-label': T.newFile }, s.newName, (val) => { s.newName = val; });
  const create = () => {
    const p = s.newName.trim();
    if (!p || s.busy) return;
    const ext = /\.([^./:]+)$/.exec(p)?.[1]?.toLowerCase();
    if (ext && !EXTS.includes(ext)) { s.err = T.badExt; ctx.redraw(); return; }
    edit(ctx, s, 'TexNew', { path: p });
  };
  return [kit.statusBar(), head(ctx, kit),
    h('div', { class: 'body', 'data-testid': 'tex-list' },
      ...notes(kit, s),
      h('section', { class: 'tex-splash' },
        h('span', { class: 'ey' }, h('span', { 'data-testid': 'tex-open-line' }, o ? `${T.openNow}: ${o.path}` : T.noOpen), h('span', {}, st.tag)),
        h('span', { class: 'nm' }, T.splash), h('span', { class: 'reg' }, T.register),
        o ? h('button', { ...kit.key('tex-resume'), class: 'pill', type: 'button', 'data-testid': 'tex-resume', onclick: () => openFile(ctx, o.path) }, `${o.path} · ${T.lines(o.lines)}`) : null),
      h('form', { class: 'tex-new', onsubmit: (e: Event) => { e.preventDefault(); create(); } },
        name,
        h('button', { ...kit.key('tex-create'), class: 'pill', type: 'submit', 'data-testid': 'tex-create', disabled: s.busy }, s.busy ? T.sending : T.create)),
      errLine(kit, s.err, 'tex-error'),
      ...st.drives.flatMap((d) => [
        h('div', { class: 'tex-drive', 'data-testid': 'tex-drive' }, h('span', {}, d.root), h('span', {}, T.free(d.free))),
        ...(d.locked ? [h('p', { class: 'fine' }, T.locked)]
          : d.files.length ? d.files.map((f) => h('button', {
            ...kit.key(`tex-f-${f.path}`), class: `tex-file${f.open ? ' on' : ''}`, type: 'button', 'data-testid': 'tex-file', 'data-path': f.path, 'aria-label': T.openLabel(f.path),
            onclick: () => openFile(ctx, f.path),
          }, kit.icon('texed'), h('span', { class: 'g' }, h('b', {}, f.path.slice(d.root.length) || f.name), h('small', {}, T.lines(f.lines))), h('span', { class: 'r' }, T.size(f.size))))
            : [h('p', { class: 'fine' }, T.noText)]),
      ]),
      h('p', { class: 'fine' }, T.exts))];
}

function openFile(ctx: AppCtx, path: string) {
  const s = stateOf(ctx);
  const v: FileView = { kind: 'app', app: KEY, screen: 'file', path, sel: 0, busy: false, err: '' };
  ctx.push('file', { path, sel: 0, busy: false, err: '' });
  const top = ctx.top() as FileView | null;
  const o = openOf(s);
  if (o && same(o.path, path) && s.doc && same(s.doc.path, path)) { ask(ctx); return; }
  edit(ctx, top ?? v, 'TexOpen', { path });
}

function lineRow(kit: AppKit, n: number, t: string, sel: boolean, onclick: (() => void) | null) {
  const { h } = kit;
  return h(onclick ? 'button' : 'div', { ...(onclick ? { ...kit.key(`tex-l${n}`), type: 'button', onclick } : {}), class: `tex-l${sel ? ' sel' : ''}`, 'data-testid': 'tex-line', 'data-n': String(n) },
    h('span', { class: 'n' }, String(n)), h('span', { class: 't' }, t || ' '));
}

function renderFile(ctx: AppCtx, kit: AppKit, v: FileView): HTMLElement[] {
  const { h } = kit;
  const s = stateOf(ctx);
  const d = s.doc && same(s.doc.path, v.path) && openOf(s) && same(openOf(s)!.path, v.path) ? s.doc : null;
  if (!d) {
    return [kit.statusBar(), head(ctx, kit, T.title),
      h('div', { class: 'body' }, v.err ? kit.state('', v.err, 'tex-file-error') : kit.state(T.loading, '', 'tex-file-loading', true))];
  }
  return [kit.statusBar(), head(ctx, kit, T.title),
    h('div', { class: 'tex-bar' }, h('b', { 'data-testid': 'tex-path' }, d.path), h('span', { 'data-testid': 'tex-meta' }, `${T.lines(d.lines.length)} · ${T.size(d.size)}`)),
    h('div', { class: 'body tex-body', 'data-testid': 'tex-doc' },
      ...notes(kit, s),
      errLine(kit, v.err, 'tex-file-err'),
      ...(d.lines.length ? d.lines.map((t, i) => lineRow(kit, i + 1, t, v.sel === i + 1, () => { v.sel = i + 1; ctx.push('line', { mode: 'set', n: i + 1, text: t, confirm: false, busy: false, err: '' }); }))
        : [h('p', { class: 'fine', 'data-testid': 'tex-empty' }, T.empty)])),
    h('div', { class: 'tex-foot' },
      h('button', { ...kit.key('tex-close'), class: 'pill ghost', type: 'button', 'data-testid': 'tex-close', disabled: v.busy, onclick: () => edit(ctx, v, 'TexClose', { path: d.path }) }, T.close),
      h('button', { ...kit.key('tex-add'), class: 'pill', type: 'button', 'data-testid': 'tex-add', disabled: d.lines.length >= d.maxLines,
        onclick: () => ctx.push('line', { mode: 'add', n: d.lines.length + 1, text: '', confirm: false, busy: false, err: '' }) }, kit.icon('send'), T.addLine))];
}

function renderLine(ctx: AppCtx, kit: AppKit, v: LineView): HTMLElement[] {
  const { h } = kit;
  const s = stateOf(ctx);
  const d = s.doc;
  if (!d) return [kit.statusBar(), head(ctx, kit, T.title), h('div', { class: 'body' }, kit.state(T.loading, '', 'tex-line-loading', true))];
  const max = d.maxChars;
  const count = h('span', { 'data-testid': 'tex-count' }, T.count(v.text.length, max));
  const box = field(kit, v, 'line', { 'data-testid': 'tex-line-text', rows: '3' }, v.text, (val) => {
    const was = v.text.length > max;
    v.text = val;
    count.textContent = T.count(val.length, max);
    if (val.length > max) count.setAttribute('data-over', ''); else count.removeAttribute('data-over');
    if (was !== val.length > max) ctx.redraw(); // the limit note and the write key follow; the box keeps its caret
  }, true);
  if (v.text.length > max) count.setAttribute('data-over', '');
  const ctxLines = v.mode === 'add'
    ? d.lines.slice(-2).map((t, i) => lineRow(kit, d.lines.length - Math.min(2, d.lines.length) + i + 1, t, false, null))
    : [v.n - 1, v.n, v.n + 1].filter((n) => n >= 1 && n <= d.lines.length).map((n) => lineRow(kit, n, d.lines[n - 1] ?? '', n === v.n && v.mode === 'set', null));
  const tooLong = v.text.length > max;
  const full = v.mode !== 'set' && d.lines.length >= d.maxLines;
  const write = () => {
    if (v.busy || v.text.length > max || full) return;
    const text = v.text.replace(/[\r\n]+/g, ' ');
    if (v.mode === 'set') edit(ctx, v, 'TexSet', { path: d.path, n: v.n, text });
    else if (v.mode === 'ins') edit(ctx, v, 'TexIns', { path: d.path, n: v.n, text });
    else edit(ctx, v, 'TexAdd', { path: d.path, text });
  };
  const lbl = v.mode === 'set' ? T.replace(v.n) : v.mode === 'ins' ? T.insTitle(v.n) : T.newLine;
  const title = v.mode === 'add' ? T.addLine : v.mode === 'ins' ? T.insTitle(v.n) : T.editLine(v.n);
  const acts = v.confirm
    ? h('div', { class: 'tex-ask', role: 'group', 'data-testid': 'tex-del-ask' }, h('p', {}, T.delAsk(v.n)),
      h('div', { class: 'tex-acts' },
        h('button', { ...kit.key('tex-del-no'), class: 'pill ghost', type: 'button', 'data-testid': 'tex-del-no', onclick: () => { v.confirm = false; ctx.redraw(); } }, T.cancel),
        h('button', { ...kit.key('tex-del-yes'), class: 'pill', type: 'button', 'data-testid': 'tex-del-yes', disabled: v.busy, onclick: () => edit(ctx, v, 'TexDel', { path: d.path, a: v.n }) }, v.busy ? T.sending : T.delLine)))
    : h('div', { class: 'tex-foot' },
      h('button', { ...kit.key('tex-line-cancel'), class: 'pill ghost', type: 'button', 'data-testid': 'tex-line-cancel', onclick: () => ctx.back() }, T.cancel),
      h('button', { ...kit.key('tex-write'), class: 'pill', type: 'button', 'data-testid': 'tex-write', disabled: v.busy || tooLong || full, onclick: write },
        v.busy ? T.sending : v.mode === 'set' ? T.writeLine : v.mode === 'ins' ? T.insertIt : T.addIt));
  return [kit.statusBar(), head(ctx, kit, title),
    h('div', { class: 'tex-bar' }, h('b', {}, d.path), h('span', {}, `${T.lines(d.lines.length)} · ${T.size(d.size)}`)),
    h('div', { class: 'body', 'data-testid': `tex-line-${v.mode}` },
      ctxLines.length ? h('div', { class: 'tex-ctx' }, ...ctxLines) : null,
      h('div', { class: 'tex-f' }, h('label', { for: 'tex-line' }, h('span', {}, lbl), count), box),
      tooLong ? h('p', { class: 'tex-err', role: 'alert', 'data-testid': 'tex-too-long' }, T.tooLong(max)) : null,
      full ? h('p', { class: 'tex-err', role: 'alert', 'data-testid': 'tex-full' }, T.full(d.maxLines)) : null,
      v.mode === 'set' ? h('div', { class: 'tex-lnacts' },
        h('button', { ...kit.key('tex-ins'), type: 'button', 'data-testid': 'tex-ins', disabled: d.lines.length >= d.maxLines,
          onclick: () => ctx.replace('line', { mode: 'ins', n: v.n, text: '', confirm: false, busy: false, err: '' }) }, T.insBefore),
        h('button', { ...kit.key('tex-del'), type: 'button', 'data-testid': 'tex-del', onclick: () => { v.confirm = true; v.err = ''; ctx.redraw(); } }, T.delLine)) : null,
      d.stock ? h('p', { class: 'fine', 'data-testid': 'tex-stock' }, T.stock) : null,
      errLine(kit, v.err, 'tex-line-err')),
    acts];
}

function renderStopped(ctx: AppCtx, kit: AppKit, a: WristpadApp): HTMLElement[] {
  const { h } = kit;
  const s = stateOf(ctx);
  const status = ctx.status();
  if (s.mark !== markOf(ctx) && !s.asked) ask(ctx);
  const gs = s.st && !s.st.running ? s.st : null;
  const progs: Array<{ key: string; title: string; cu?: number }> = gs ? gs.programs.filter((p) => p.key !== KEY)
    : status.apps.filter((x) => x.state === 'running' && x.key !== KEY).map((x) => ({ key: x.key, title: x.title }));
  const used = gs?.total ? gs.used : status.compute?.used ?? 0;
  const total = gs?.total || status.compute?.total || 0;
  const why = (gs?.why || '').replace(/\s*\(=run [^)]*\)\s*$/, '');
  return [kit.statusBar(), kit.head(a.title || T.title, 'texed'),
    h('div', { class: 'body', 'data-testid': 'tex-stopped' },
      h('div', { class: 'tex-blocked', role: 'status', 'data-testid': 'tex-stopped-state' },
        h('span', { class: 'ttl' }, T.stopped),
        why ? h('span', { 'data-testid': 'tex-stopped-why' }, why) : null,
        gs?.runWhy ? h('span', { 'data-testid': 'tex-run-why' }, gs.runWhy) : null,
        total ? h('span', { class: 'tex-cu', 'aria-label': T.computeLabel(used, total), 'data-testid': 'tex-cu' },
          ...Array.from({ length: Math.min(total, 24) }, (_, i) => h('i', { class: i < used ? 'on' : '' }))) : null),
      kit.sec(T.runningNow, progs.length || undefined),
      ...(progs.length ? progs.map((p) => h('div', { class: 'item', 'data-testid': 'tex-running', 'data-app': p.key },
        h('span', { class: 'grow' }, p.title, p.cu !== undefined ? h('small', {}, ` ${T.cu(p.cu)}`) : null),
        h('button', { ...kit.key(`tex-stop-${p.key}`), class: 'pill ghost', type: 'button', 'data-testid': 'tex-stop', 'aria-label': `${T.stop} ${p.title}`, onclick: () => ctx.runStop(p.key, false) }, T.stop)))
        : [h('p', { class: 'fine' }, T.nothingRunning)]),
      h('div', { class: 'tex-nag' }, T.nag)),
    h('div', { class: 'tex-foot' }, h('button', { ...kit.key('tex-run'), class: 'pill', type: 'button', 'data-testid': 'tex-run', onclick: () => ctx.runStop(KEY, true) }, T.run(a.title || T.title)))];
}

const CSS = `
.wp .tex-splash{border:2px solid var(--wp-lcd);margin-top:8px;padding:10px 12px;display:flex;flex-direction:column;gap:4px}
.wp .tex-splash .ey{display:flex;justify-content:space-between;gap:8px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim);overflow-wrap:anywhere}
.wp .tex-splash .nm{font-size:24px;letter-spacing:.1em;color:var(--wp-lcd-hi)}
.wp .tex-splash .reg{font-size:12px;color:var(--wp-dim)}
.wp .tex-splash .pill{margin-top:6px;min-height:44px;justify-content:center;overflow-wrap:anywhere}
.wp .tex-new{display:flex;gap:6px;margin-top:10px}
.wp .tex-new .tex-in{flex:1;min-width:0}
.wp .tex-new .pill{min-height:44px;flex:none}
.wp .tex-drive{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim);margin:14px 0 2px;display:flex;justify-content:space-between}
.wp .tex-file{display:grid;grid-template-columns:22px 1fr auto;gap:8px;align-items:center;width:100%;min-height:48px;border-bottom:1px dashed var(--wp-faint);text-align:left;font-size:14px}
.wp .tex-file .ic{width:18px;height:18px;color:var(--wp-dim)}
.wp .tex-file .g{display:flex;flex-direction:column;min-width:0}
.wp .tex-file .g b{font-weight:400;overflow-wrap:anywhere}
.wp .tex-file small,.wp .tex-file .r{font-size:12px;color:var(--wp-dim);font-variant-numeric:tabular-nums}
.wp .tex-file.on{box-shadow:inset 3px 0 0 var(--wp-lcd-hi);padding-left:6px}
.wp .tex-file.on b,.wp .tex-file.on .ic{color:var(--wp-lcd-hi)}
.wp .tex-bar{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:6px 12px;border-bottom:1px dashed var(--wp-faint);flex:none;font-size:12px}
.wp .tex-bar b{font-weight:400;color:var(--wp-lcd-hi);font-size:14px;overflow-wrap:anywhere;min-width:0}
.wp .tex-bar span{color:var(--wp-dim);font-variant-numeric:tabular-nums;white-space:nowrap}
.wp .tex-body{padding-left:4px}
.wp .tex-l{display:grid;grid-template-columns:32px 1fr;gap:6px;font-size:13px;line-height:1.3;width:100%;text-align:left;min-height:28px;padding:2px 0}
.wp .tex-l .n{color:var(--wp-faint);text-align:right;font-variant-numeric:tabular-nums}
.wp .tex-l .t{white-space:pre-wrap;overflow-wrap:anywhere}
.wp .tex-l.sel{box-shadow:inset 3px 0 0 var(--wp-lcd-hi)}
.wp button.tex-l{min-height:28px}
.wp .tex-ctx{border:1px dashed var(--wp-faint);padding:6px 8px 6px 0;margin-top:10px}
.wp .tex-f{display:flex;flex-direction:column;gap:4px;margin-top:10px}
.wp .tex-f label{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--wp-lcd-hi);display:flex;justify-content:space-between;gap:8px;font-variant-numeric:tabular-nums}
.wp .tex-f label [data-over]{text-decoration:underline}
.wp .tex-in{font:inherit;font-size:14px;color:var(--wp-lcd-hi);background:var(--wp-lcd-bg2);border:1px solid var(--wp-dim);border-radius:0;padding:10px;min-height:44px;width:100%;box-sizing:border-box;text-shadow:inherit;outline:none;caret-color:var(--wp-lcd-hi)}
.wp textarea.tex-in{min-height:76px;resize:none;line-height:1.4}
.wp .tex-in:focus{border-color:var(--wp-lcd-hi);box-shadow:0 0 0 1px var(--wp-lcd-hi)}
.wp .tex-lnacts{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}
.wp .tex-lnacts button{min-height:44px;border:1px solid var(--wp-faint);text-transform:uppercase;font-size:12px;text-align:center}
.wp .tex-lnacts button:disabled{opacity:.45}
.wp .tex-foot{display:flex;gap:8px;padding:8px 12px;border-top:1px solid var(--wp-dim);flex:none}
.wp .tex-foot .pill{flex:1;min-height:44px;justify-content:center}
.wp .tex-foot .pill .ic{width:14px;height:14px}
.wp .tex-foot .pill:disabled{opacity:.5}
.wp .tex-ask{flex:none;border-top:1px solid var(--wp-dim)}
.wp .tex-ask p{margin:0;padding:10px 12px 0;font-size:13px;color:var(--wp-lcd-hi)}
.wp .tex-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 12px}
.wp .tex-acts .pill{min-height:44px;justify-content:center}
.wp .tex-pending{margin:8px 0 0;font-size:12px;color:var(--wp-lcd-hi)}
.wp .tex-err{margin:10px 0 0;padding:8px 10px;border:1px dashed var(--wp-lcd-hi);font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .tex-blocked{margin-top:14px;border:2px dashed var(--wp-dim);padding:14px;display:flex;flex-direction:column;gap:10px;font-size:14px;overflow-wrap:anywhere}
.wp .tex-blocked .ttl{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .tex-cu{display:grid;grid-template-columns:repeat(auto-fill,minmax(18px,1fr));gap:4px}
.wp .tex-cu i{display:block;height:14px;border:1px solid var(--wp-dim)}
.wp .tex-cu i.on{background:var(--wp-lcd);border-color:var(--wp-lcd)}
.wp .tex-nag{margin-top:12px;border:1px solid var(--wp-faint);padding:10px;font-size:13px;text-align:center;color:var(--wp-dim)}
.wp .tex-stopped .item small,.wp [data-testid=tex-stopped] .item small{color:var(--wp-dim);font-size:12px}
`;

export const app: AppModule = {
  keys: [KEY],
  title: T.title,
  inbound: ['Wristpad.TexFiles', 'Wristpad.TexFile'],
  actions: ['texget', 'texopen', 'texnew', 'texclose', 'texset', 'texins', 'texadd', 'texdel'],
  css: CSS,
  restorable: true,

  open(ctx) {
    const s = stateOf(ctx);
    s.err = ''; s.note = '';
    ask(ctx);
    ctx.push('list');
    return true;
  },

  render(ctx, kit, view) {
    const a = appOf(ctx);
    if (a && a.state !== 'running') return renderStopped(ctx, kit, a);
    if (view.screen === 'file') return renderFile(ctx, kit, view as FileView);
    if (view.screen === 'line') return renderLine(ctx, kit, view as LineView);
    return renderList(ctx, kit);
  },

  receive(ctx, pkg, data) {
    const s = stateOf(ctx);
    const p = pkg.toLowerCase();
    if (p === 'wristpad.texfiles') {
      const st = stateOfWire(data);
      if (!st) return;
      s.st = st; s.asked = false; s.err = ''; s.pending = false; s.mark = markOf(ctx);
      const o = openOf(s);
      if (!o) s.doc = null;
      // TexEd closed the file (or opened another): its screens go.
      const fv = [...ctx.views()].reverse().find((x) => x.screen === 'file') as FileView | undefined;
      if (fv && !fv.path && o) fv.path = o.path; // a new file: its screen waited for the name the game gave it
      else if (fv && !fv.busy && !fv.err && (!o || !same(o.path, fv.path))) {
        if (o) fv.path = o.path; else toScreen(ctx, 'list');
      }
      if (ctx.top()) ctx.redraw();
      return;
    }
    if (p === 'wristpad.texfile') {
      const d = docOf(data);
      if (!d) return;
      s.doc = d; s.pending = false;
      for (const v of ctx.views()) if (v.screen === 'file' && same((v as FileView).path, d.path)) { (v as FileView).busy = false; (v as FileView).err = ''; }
      if (ctx.top()) ctx.redraw();
    }
  },

  result(ctx, r) {
    const s = stateOf(ctx);
    const top = ctx.top();
    if (r.action === 'texget') {
      if (r.ok) return false;
      s.asked = false; s.err = r.text;
      if (top) ctx.redraw();
      return !!top;
    }
    const busy = [...ctx.views()].reverse().find((x) => (x as unknown as Busy).busy) as (AppView & Busy) | undefined;
    const listBusy = s.busy ? s : null;
    if (r.ok) {
      if (listBusy) { listBusy.busy = false; inputs.delete(s); s.newName = ''; }
      if (r.action === 'texnew' && top?.screen === 'list') ctx.push('file', { path: '', sel: 0, busy: true, err: '' });
      if (busy) {
        if (busy.screen === 'line') { busy.busy = false; inputs.delete(busy); toScreen(ctx, 'file'); }
        else if (busy.screen === 'file' && r.action === 'texclose') { busy.busy = false; toScreen(ctx, 'list'); }
        // An open stays busy (Loading) until its TexFile lands.
      }
      setPending(ctx);
      if (ctx.top()) ctx.redraw();
      return !!ctx.top();
    }
    s.pending = false;
    if (listBusy) { listBusy.busy = false; listBusy.err = r.text; if (top) ctx.redraw(); return top?.screen === 'list'; }
    if (busy) {
      busy.busy = false; busy.err = r.text;
      if ('confirm' in busy) busy.confirm = false;
      if (top) ctx.redraw();
      return top === busy;
    }
    s.note = r.text;
    if (top) ctx.redraw();
    return !!top;
  },
};
