/**
 * The Map app on the pad (program key `map`): the deck scan `=map` draws, drawn on the wristpad's screen as the canvas
 * design (wristpad-mock App-map.html) has it: a 9 by 9 window of the deck around you on your own level, the rooms' own
 * two-character icons, open and door links, you as (), job marks and coworker markers, and a legend.
 *
 *   out  Wristpad.MapScan {}   the game types `=map` on the pad for you (the typing pause, the scan's own 2 s pause,
 *                              its output in the main window, every refusal the command has); at most one every 2 s.
 *   in   Wristpad.MapGrid {state?, text?, area, rooms, links, legend, job}
 *          rooms  [{x, y, icon, name, kind, here?, mark?, n?}]  x/y: cells from you (-4..4, y grows south);
 *                 kind room | street | outdoor | dark (icon ??, no name) | edge (the next area over, its name)
 *          links  [{x, y, dir, door}]  dir e | s | se | sw from that cell (the four the scan draws)
 *          legend [{icon, name, kind} | {mark: 'crew', n, name}]  the scan's order; the pad adds You are here / Your job
 *          state  absent: a scan · 'static': the scan drew nothing, `text` is its line (static, too dark, no fix) ·
 *                 'waiting': the typed scan is still queued behind something long · 'elsewhere': the room draws its
 *                 own map in the main window
 *        Wristpad.Result {action: 'mapscan', ok: false, text}  a refusal before the scan ran (stopped, no pad,
 *                 restrained, busy typing), in the game's words; '' when the game already said why in the main window.
 *
 * Screens (AppView.screen): `scan` (the grid, summary and legend), `cell` (one cell picked off the grid or the legend:
 * name, kind, where it is from you, ways out), and the stopped state drawn over either while the program is stopped.
 * No route finding: the Mapper extension does that.
 *
 * Game text is only ever set as text, never as markup.
 */
import { glyphOf, hhmm, icNow } from '../model';
import type { WristpadApp } from '../types';
import type { AppCtx, AppKit, AppModule, AppView } from './types';

// ─── the Wristpad.MapGrid shape, normalized ───
export type CellKind = 'room' | 'street' | 'outdoor' | 'dark' | 'edge';
export interface MapCell { x: number; y: number; icon: string; name: string; kind: CellKind; here: boolean; mark: '' | 'job' | 'crew'; n: number }
export interface MapLink { x: number; y: number; dir: 'e' | 's' | 'se' | 'sw'; door: boolean }
export interface MapLegend { icon: string; name: string; kind: CellKind | 'crew'; n: number }
export interface MapGrid { state: '' | 'static' | 'waiting' | 'elsewhere'; text: string; area: string; rooms: MapCell[]; links: MapLink[]; legend: MapLegend[]; job: boolean; at: number }

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
// eslint-disable-next-line no-control-regex
const ANSI = /\u001b\[[0-9;?]*[ -\/]*[@-~]|\u001b[@-_]|[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;
const txt = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '').replace(ANSI, '');
const int = (v: unknown, lo: number, hi: number) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : 0; };
const KINDS: readonly CellKind[] = ['room', 'street', 'outdoor', 'dark', 'edge'];
const kindOf = (v: unknown): CellKind => (KINDS.includes(v as CellKind) ? (v as CellKind) : 'room');
/** A room's icon is two characters, spaces kept (' )' is an icon); longer is cut, shorter padded. */
const iconOf = (v: unknown, d = '  ') => { const s = txt(v); return s ? (s + '  ').slice(0, 2) : d; };
const DIRS = ['e', 's', 'se', 'sw'] as const;

export function gridOf(data: unknown): MapGrid | null {
  if (!isObj(data)) return null;
  const st = txt(data.state).toLowerCase();
  const state = (['static', 'waiting', 'elsewhere'] as const).find((s) => s === st) ?? '';
  const rooms: MapCell[] = [];
  const seen = new Set<string>();
  for (const r of Array.isArray(data.rooms) ? data.rooms : []) {
    if (!isObj(r)) continue;
    const x = int(r.x, -4, 4), y = int(r.y, -4, 4);
    if (seen.has(`${x},${y}`)) continue;
    seen.add(`${x},${y}`);
    const kind = kindOf(r.kind);
    const here = r.here === true;
    const mark = r.mark === 'job' || r.mark === 'crew' ? r.mark : '';
    rooms.push({ x, y, icon: here ? '()' : iconOf(r.icon, kind === 'dark' ? '??' : '  '), name: txt(r.name), kind, here, mark, n: mark === 'crew' ? int(r.n, 1, 9) : 0 });
  }
  const links: MapLink[] = [];
  for (const l of Array.isArray(data.links) ? data.links : []) {
    if (!isObj(l) || !DIRS.includes(l.dir as MapLink['dir'])) continue;
    links.push({ x: int(l.x, -4, 4), y: int(l.y, -4, 4), dir: l.dir as MapLink['dir'], door: l.door === true });
  }
  const legend: MapLegend[] = [];
  for (const g of Array.isArray(data.legend) ? data.legend : []) {
    if (!isObj(g)) continue;
    if (g.mark === 'crew') legend.push({ icon: `*${int(g.n, 1, 9)}`, name: txt(g.name), kind: 'crew', n: int(g.n, 1, 9) });
    else legend.push({ icon: iconOf(g.icon), name: txt(g.name), kind: kindOf(g.kind), n: 0 });
  }
  return { state, text: txt(data.text), area: txt(data.area), rooms, links, legend, job: data.job === true, at: Date.now() };
}

// ─── copy (DRAFT player text: see the progress note) ───
const C = {
  title: 'Map',
  scan: 'Scan',
  scanAgain: 'Scan again',
  scanning: 'Scanning',
  scanned: (t: string) => `Scanned ${t}`,
  noFix: 'No fix',
  legend: 'Legend',
  thisDeck: 'this deck',
  youAreHere: 'You are here',
  yourJob: 'Your job',
  gridLabel: 'Scan of the deck around you',
  staticLabel: 'The scan shows only static',
  staticWhy: "Some places jam the station's nav beacons, and the scan can't draw what you can't see. Try again somewhere else, or with a light.",
  staticFoot: 'Static or darkness blocks the scan',
  waiting: "Your scan is still waiting behind whatever you're doing. It shows in your main window when it runs.",
  elsewhere: 'This place draws its own map in your main window.',
  refusedFoot: "The scan didn't run",
  noScan: "The scan didn't run. Your main window says why.",
  waysOut: 'Ways out',
  door: '+ door',
  open: '- open',
  offScan: 'off the scan',
  you: '(you)',
  kind: { room: 'Indoors', street: 'Street', outdoor: 'Outdoors', dark: 'Too dark to make out', edge: 'The next area over' } as Record<CellKind, string>,
  jobHere: 'Your job is here',
  crewHere: (names: string) => `Coworker here: ${names}`,
  rooms: (n: number) => `${WORD[n] ?? n} room${n === 1 ? '' : 's'}`,
  stopped: 'Program stopped',
  stoppedWhy: (t: string) => `The ${t} program is stopped.`,
  run: (t: string) => `Run ${t}`,
  runningNow: 'Running now',
  stop: 'Stop',
  nothingRunning: 'Nothing else is running.',
};
const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const DIR_NAME: Record<string, string> = { '0,-1': 'north', '1,-1': 'northeast', '1,0': 'east', '1,1': 'southeast', '0,1': 'south', '-1,1': 'southwest', '-1,0': 'west', '-1,-1': 'northwest' };
const DIR_ORDER = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
const DVEC: Record<MapLink['dir'], [number, number]> = { e: [1, 0], s: [0, 1], se: [1, 1], sw: [-1, 1] };

/** "Two rooms north, one room east of you"; '' for your own cell. */
export function whereOf(x: number, y: number): string {
  const parts: string[] = [];
  if (y) parts.push(`${C.rooms(Math.abs(y))} ${y < 0 ? 'north' : 'south'}`);
  if (x) parts.push(`${C.rooms(Math.abs(x))} ${x < 0 ? 'west' : 'east'}`);
  if (!parts.length) return '';
  const s = `${parts.join(', ')} of you`;
  return s[0].toUpperCase() + s.slice(1);
}

/** The ways out of one cell the scan drew: its own e/s/se/sw links and its neighbors' links into it. */
export function exitsOf(g: MapGrid, x: number, y: number): Array<{ dir: string; door: boolean; to: MapCell | null }> {
  const at = (cx: number, cy: number) => g.rooms.find((r) => r.x === cx && r.y === cy) ?? null;
  const out: Array<{ dir: string; door: boolean; to: MapCell | null }> = [];
  for (const l of g.links) {
    const [dx, dy] = DVEC[l.dir];
    if (l.x === x && l.y === y) out.push({ dir: DIR_NAME[`${dx},${dy}`], door: l.door, to: at(x + dx, y + dy) });
    else if (l.x + dx === x && l.y + dy === y) out.push({ dir: DIR_NAME[`${-dx},${-dy}`], door: l.door, to: at(l.x, l.y) });
  }
  const once = new Map(out.map((e) => [e.dir, e]));
  return [...once.values()].sort((a, b) => DIR_ORDER.indexOf(a.dir) - DIR_ORDER.indexOf(b.dir));
}

// ─── per-session state ───
const grids = new Map<string, MapGrid>();
const lastSent = new Map<string, number>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();
/** The game drops a second MapScan inside 2 s; a scan that never answers (an old server) frees the key after this. */
const WAIT = { gap: 2100, giveUp: 75_000 } as const;
const timer = (f: () => void, ms: number) => { const t = setTimeout(f, ms); (t as unknown as { unref?: () => void }).unref?.(); return t; };

type ScanV = AppView & { screen: 'scan'; pending: boolean; err: string; refused: boolean; asked: boolean };
type CellV = AppView & { screen: 'cell'; x: number; y: number; g: MapGrid };
type MapView = ScanV | CellV;

const appOf = (ctx: AppCtx): WristpadApp | null => { try { return ctx.status().apps.find((a) => a.key === 'map') ?? null; } catch { return null; } };
const scanViews = (ctx: AppCtx) => (ctx.views() as MapView[]).filter((v): v is ScanV => v.screen === 'scan');
const clearWait = (sid: string) => { const t = timers.get(sid); if (t) { clearTimeout(t); timers.delete(sid); } };

/** Ask the game to scan: never inside its 2 s window (the send waits out the rest); the Scan key is off till it answers. */
function scan(ctx: AppCtx, v: ScanV) {
  const sid = ctx.sid;
  if (!sid || v.pending) return;
  v.pending = true; v.asked = true; v.err = ''; v.refused = false;
  clearWait(sid);
  const go = () => {
    lastSent.set(sid, Date.now());
    void ctx.send('MapScan', {});
    timers.set(sid, timer(() => { timers.delete(sid); for (const s of scanViews(ctx)) s.pending = false; ctx.redraw(); }, WAIT.giveUp));
  };
  const wait = WAIT.gap - (Date.now() - (lastSent.get(sid) ?? 0));
  if (wait > 0) timers.set(sid, timer(go, wait)); else go();
}

// ─── drawing ───
const NS = 'http://www.w3.org/2000/svg';
const svg = (tag: string, attrs: Record<string, string | number> = {}, ...kids: Array<Element | string>) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  for (const k of kids) el.append(k);
  return el;
};
const PX = 39, PY = 30, W = 30, H = 22, N = 4;
const cx = (x: number) => (x + N) * PX + PX / 2;
const cy = (y: number) => (y + N) * PY + PY / 2;

function cellClass(r: MapCell, sel?: { x: number; y: number }) {
  return ['cell', r.here ? 'you' : '', r.mark, r.kind === 'outdoor' || r.kind === 'edge' ? 'out' : '', r.kind === 'dark' ? 'dark' : '', sel && sel.x === r.x && sel.y === r.y ? 'sel' : ''].filter(Boolean).join(' ');
}
const cellText = (r: MapCell) => (r.here ? '()' : r.mark === 'job' ? 'XX' : r.mark === 'crew' ? `*${r.n}` : r.icon);

/** The scan as SVG: links under the cells, doors as + on the link, dots in the empty cells. `crop` keeps the rows with rooms. */
function gridSvg(ctx: AppCtx, g: MapGrid, opts: { sel?: { x: number; y: number }; crop?: boolean } = {}): HTMLElement {
  const taken = new Set(g.rooms.map((r) => `${r.x},${r.y}`));
  const root = svg('svg', { class: 'map-grid', role: 'group', 'aria-label': C.gridLabel, 'data-testid': 'map-grid' });
  for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) {
    if (taken.has(`${x},${y}`)) continue;
    root.append(svg('rect', { class: 'dot', x: cx(x) - 6, y: cy(y), width: 2, height: 2 }), svg('rect', { class: 'dot', x: cx(x) + 4, y: cy(y), width: 2, height: 2 }));
  }
  for (const l of g.links) {
    const [dx, dy] = DVEC[l.dir];
    const x1 = cx(l.x), y1 = cy(l.y), x2 = cx(l.x + dx), y2 = cy(l.y + dy);
    root.append(svg('line', { class: 'ln', x1, y1, x2, y2, 'data-testid': 'map-link' }));
    if (l.door) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; root.append(svg('path', { class: 'dr', d: `M${mx - 4} ${my}h8M${mx} ${my - 4}v8`, 'data-testid': 'map-door' })); }
  }
  for (const r of g.rooms) {
    const label = r.here ? C.youAreHere : r.kind === 'dark' ? C.kind.dark : r.name || C.kind[r.kind];
    const cell = svg('g', { class: cellClass(r, opts.sel), role: 'button', tabindex: 0, 'aria-label': label, 'data-testid': 'map-cell', 'data-x': r.x, 'data-y': r.y, 'data-k': `mapc${r.x},${r.y}` },
      svg('title', {}, label),
      svg('rect', { class: 'hit', x: cx(r.x) - PX / 2, y: cy(r.y) - PY / 2, width: PX, height: PY }),
      svg('rect', { class: 'box', x: cx(r.x) - W / 2, y: cy(r.y) - H / 2, width: W, height: H }),
      svg('text', { x: cx(r.x), y: cy(r.y) + 1 }, cellText(r)));
    const pick = () => openCell(ctx, g, r.x, r.y);
    cell.addEventListener('click', pick);
    cell.addEventListener('keydown', (e) => { const k = (e as KeyboardEvent).key; if (k === 'Enter' || k === ' ') { e.preventDefault(); pick(); } });
    root.append(cell);
  }
  if (opts.sel) root.append(svg('rect', { class: 'halo', x: cx(opts.sel.x) - W / 2 - 4, y: cy(opts.sel.y) - H / 2 - 4, width: W + 8, height: H + 8 }));
  let y0 = 0, rows = 2 * N + 1;
  if (opts.crop && g.rooms.length) { const ys = g.rooms.map((r) => r.y + N); y0 = Math.min(...ys); rows = Math.max(...ys) - y0 + 1; }
  root.setAttribute('viewBox', `0 ${y0 * PY - 2} ${PX * (2 * N + 1)} ${PY * rows + 4}`);
  root.setAttribute('preserveAspectRatio', 'xMidYMin meet');
  root.style.aspectRatio = `${PX * (2 * N + 1)} / ${PY * rows + 4}`;
  return root as unknown as HTMLElement;
}

function openCell(ctx: AppCtx, g: MapGrid, x: number, y: number) {
  const t = ctx.top() as MapView | null;
  if (t?.screen === 'cell') ctx.replace('cell', { x, y, g });
  else ctx.push('cell', { x, y, g });
}
/** The nearest cell matching a legend row. */
function nearest(g: MapGrid, f: (r: MapCell) => boolean) {
  return g.rooms.filter(f).sort((a, b) => Math.max(Math.abs(a.x), Math.abs(a.y)) - Math.max(Math.abs(b.x), Math.abs(b.y)) || Math.abs(a.y) - Math.abs(b.y))[0] ?? null;
}

const tile = (kit: AppKit, t: string, cls = '') => kit.h('span', { class: `map-tile ${cls}`.trim(), 'aria-hidden': 'true' }, t);

function scanKey(ctx: AppCtx, kit: AppKit, v: ScanV | null, label = C.scan) {
  const busy = !!v?.pending;
  return kit.h('button', { ...kit.key('mapscan'), class: 'pill map-scan', type: 'button', 'data-testid': 'map-scan', disabled: busy, 'aria-busy': busy ? 'true' : undefined,
    onclick: () => { const s = v ?? scanViews(ctx).at(-1); if (s) { scan(ctx, s); ctx.redraw(); } } }, label);
}

function head(ctx: AppCtx, kit: AppKit, v: ScanV | null) {
  const el = kit.head(C.title, 'map');
  el.append(scanKey(ctx, kit, v));
  return el;
}

function summary(ctx: AppCtx, kit: AppKit, g: MapGrid | null, v: ScanV | null) {
  let right = '';
  const fix = !!g && !g.state;
  if (v?.pending) right = `${C.scanning}…`;
  else if (g?.state === 'static') right = C.noFix;
  else if (g && fix) {
    let clock: ReturnType<AppCtx['status']>['clock'] = null;
    try { clock = ctx.status().clock; } catch { /* */ }
    right = clock ? C.scanned(hhmm(icNow(clock, g.at))) : '';
  }
  return kit.h('div', { class: 'map-sum', 'data-testid': 'map-sum' },
    kit.h('span', { class: `lamp${fix ? '' : ' off'}`, 'aria-hidden': 'true' }),
    kit.h('b', { 'data-testid': 'map-area' }, fix ? g!.area : ''),
    kit.h('span', { class: 'r', role: 'status' }, right));
}

function legendRows(ctx: AppCtx, kit: AppKit, g: MapGrid) {
  const { h } = kit;
  const row = (k: string, t: HTMLElement, name: string, cls: string, pick: MapCell | null) => h('button', { ...kit.key(`mapl${k}`), type: 'button', class: cls, 'data-testid': 'map-leg', disabled: !pick, onclick: () => { if (pick) openCell(ctx, g, pick.x, pick.y); } }, t, h('span', { class: 'nm' }, name));
  const here = g.rooms.find((r) => r.here) ?? null;
  const rows: HTMLElement[] = [row('you', tile(kit, '()', 'you'), C.youAreHere, 'you', here)];
  g.legend.forEach((l, i) => {
    if (l.kind === 'crew') rows.push(row(`c${i}`, tile(kit, l.icon, 'crew'), l.name, 'crew', nearest(g, (r) => r.mark === 'crew' && r.n === l.n)));
    else rows.push(row(`r${i}`, tile(kit, l.icon, l.kind === 'outdoor' || l.kind === 'edge' ? 'out' : ''), l.name, l.kind, nearest(g, (r) => !r.here && r.name === l.name && (r.icon === l.icon || !!r.mark))));
  });
  if (g.job) rows.push(row('job', tile(kit, 'XX', 'job'), C.yourJob, 'job', nearest(g, (r) => r.mark === 'job')));
  return h('div', { class: 'map-leg', 'data-testid': 'map-legend' }, ...rows);
}

function renderScan(ctx: AppCtx, kit: AppKit, v: ScanV): HTMLElement[] {
  const { h } = kit;
  const g = ctx.sid ? grids.get(ctx.sid) ?? null : null;
  const bar = [kit.statusBar(), head(ctx, kit, v), summary(ctx, kit, g, v)];
  const foot = (why: string) => h('div', { class: 'map-foot' }, h('span', {}, why), scanKey(ctx, kit, v, C.scanAgain));
  if (v.refused) {
    return [...bar, h('div', { class: 'body', 'data-testid': 'map-refused' }, kit.state('', v.err, 'map-refusal')), foot(C.refusedFoot)];
  }
  if (!g && v.pending) return [...bar, h('div', { class: 'body', 'data-testid': 'map-scan-screen' }, kit.state(C.scanning, '', 'map-wait', !ctx.steady()))];
  // Refused with no words (the game said why in the main window, e.g. busy with something else).
  if (!g) return [...bar, h('div', { class: 'body', 'data-testid': 'map-scan-screen' }, kit.state('', C.noScan, 'map-noscan')), foot('')];
  if (g.state === 'static') {
    return [...bar, h('div', { class: 'body map-body', 'data-testid': 'map-static' },
      h('div', { class: `map-static${ctx.steady() ? '' : ' snow'}`, role: 'img', 'aria-label': C.staticLabel }, h('span', { class: 'say', 'data-testid': 'map-static-text' }, g.text)),
      h('p', { class: 'fine' }, C.staticWhy)), foot(C.staticFoot)];
  }
  if (g.state === 'waiting' || g.state === 'elsewhere') {
    return [...bar, h('div', { class: 'body', 'data-testid': `map-${g.state}` }, kit.state('', g.state === 'waiting' ? C.waiting : C.elsewhere, `map-${g.state}-state`)), foot('')];
  }
  return [...bar, h('div', { class: 'body map-body', 'data-testid': 'map-scan-screen' },
    gridSvg(ctx, g),
    kit.sec(C.legend, C.thisDeck),
    legendRows(ctx, kit, g))];
}

function renderCell(ctx: AppCtx, kit: AppKit, v: CellV): HTMLElement[] {
  const { h } = kit;
  const g = v.g;
  const r = g.rooms.find((c) => c.x === v.x && c.y === v.y);
  const sv = scanViews(ctx).at(-1) ?? null;
  if (!r) return [kit.statusBar(), head(ctx, kit, sv), h('div', { class: 'body' }, kit.state('', C.offScan))];
  const crew = r.mark === 'crew' ? g.legend.filter((l) => l.kind === 'crew' && l.n === r.n).map((l) => l.name).filter(Boolean) : [];
  const facts = [r.here ? C.youAreHere : whereOf(r.x, r.y), r.kind !== 'room' || r.here ? C.kind[r.kind] : C.kind.room,
    r.mark === 'job' ? C.jobHere : '', crew.length ? C.crewHere(crew.join(', ')) : ''].filter(Boolean);
  const exits = exitsOf(g, r.x, r.y);
  const name = r.kind === 'dark' ? C.kind.dark : r.name || C.kind[r.kind];
  return [kit.statusBar(), head(ctx, kit, sv), summary(ctx, kit, g, null),
    h('div', { class: 'body map-body', 'data-testid': 'map-cell-screen' },
      gridSvg(ctx, g, { sel: { x: r.x, y: r.y }, crop: true }),
      h('div', { class: 'map-sel' }, tile(kit, cellText(r), `big ${cellClass(r).replace('cell', '').trim()}`),
        h('span', { class: 't' }, h('b', { 'data-testid': 'map-cell-name' }, name), ...facts.map((f) => h('small', { 'data-testid': 'map-cell-fact' }, f)))),
      kit.sec(C.waysOut, exits.length),
      ...exits.map((e) => h('button', { ...kit.key(`mapx${e.dir}`), class: 'map-exit', type: 'button', 'data-testid': 'map-exit', disabled: !e.to, onclick: () => { if (e.to) openCell(ctx, g, e.to.x, e.to.y); } },
        h('span', { class: 'd' }, e.dir),
        h('span', { class: `k${e.door ? ' door' : ''}` }, e.door ? C.door : C.open),
        h('span', { class: 'to' }, !e.to ? h('i', {}, C.offScan) : e.to.here ? h('i', {}, C.you) : e.to.kind === 'dark' ? C.kind.dark : e.to.name || C.kind[e.to.kind]))))];
}

function stoppedScreen(ctx: AppCtx, kit: AppKit, a: WristpadApp): HTMLElement[] {
  const { h } = kit;
  let st: ReturnType<AppCtx['status']> | null = null;
  try { st = ctx.status(); } catch { /* */ }
  const others = (st?.apps ?? []).filter((x) => x.state === 'running' && x.key !== a.key);
  return [kit.statusBar(), kit.head(C.title, 'map'), h('div', { class: 'body', 'data-testid': 'map-stopped' },
    kit.state(C.stopped, C.stoppedWhy(a.title || C.title), 'map-stopped-state'),
    kit.sec(C.runningNow, others.length || undefined),
    ...(others.length ? others.map((o) => h('div', { class: 'item' }, kit.icon(glyphOf(o.key)), h('span', { class: 'grow' }, o.title),
      h('button', { ...kit.key(`mapstop-${o.key}`), class: 'pill ghost', type: 'button', 'data-testid': 'map-stop', 'aria-label': `${C.stop} ${o.title}`, onclick: () => ctx.runStop(o.key, false) }, C.stop)))
      : [h('p', { class: 'fine' }, C.nothingRunning)])),
  h('div', { class: 'map-foot' }, h('span', {}), h('button', { ...kit.key('maprun'), class: 'pill', type: 'button', 'data-testid': 'map-run', onclick: () => ctx.runStop(a.key, true) }, C.run(a.title || C.title)))];
}

const CSS = `
.wp .map-scan{margin-left:auto;flex:none}
.wp .map-scan:disabled{opacity:.55}
.wp .map-sum{display:flex;align-items:center;gap:8px;min-height:30px;padding:0 12px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim);border-bottom:1px dashed var(--wp-faint);flex:none}
.wp .map-sum b{font-weight:400;color:var(--wp-lcd-hi);letter-spacing:.06em;text-transform:none;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.wp .map-sum .r{margin-left:auto;white-space:nowrap}
.wp .map-sum .lamp{width:8px;height:8px;flex:none;background:var(--wp-lcd-hi);box-shadow:0 0 6px var(--wp-lcd-hi)}
.wp .map-sum .lamp.off{background:none;border:1px solid var(--wp-dim);box-shadow:none}
.wp .map-body{padding-top:6px}
.wp .map-grid{display:block;width:100%;max-width:352px;height:auto;margin:0 auto;font-family:var(--wp-mono)}
.wp .map-grid .ln{stroke:var(--wp-dim);stroke-width:1.6;fill:none}
.wp .map-grid .dr{stroke:var(--wp-lcd-hi);stroke-width:1.8}
.wp .map-grid .dot{fill:var(--wp-faint);opacity:.45}
.wp .map-grid .cell{cursor:pointer;outline:none}
.wp .map-grid .cell .hit{fill:transparent;stroke:none}
.wp .map-grid .cell .box{fill:var(--wp-lcd-bg2);stroke:var(--wp-dim);stroke-width:1}
.wp .map-grid .cell text{fill:var(--wp-lcd-hi);font-size:14px;white-space:pre;text-anchor:middle;dominant-baseline:central;pointer-events:none}
.wp .map-grid .cell.out .box{stroke-dasharray:2 2}
.wp .map-grid .cell.dark text{fill:var(--wp-faint)}
.wp .map-grid .cell.you .box{fill:var(--wp-lcd-hi);stroke:var(--wp-lcd-hi)}
.wp .map-grid .cell.you text{fill:var(--wp-lcd-bg)}
.wp .map-grid .cell.job .box{fill:var(--wp-lcd);stroke:var(--wp-lcd-hi)}
.wp .map-grid .cell.job text{fill:var(--wp-lcd-bg)}
.wp .map-grid .cell.crew .box{stroke:var(--wp-lcd-hi);stroke-width:2;stroke-dasharray:3 2}
.wp .map-grid .cell.sel .box{stroke:var(--wp-lcd-hi);stroke-width:2.4}
.wp .map-grid .cell:hover .box,.wp .map-grid .cell:focus-visible .box{stroke:var(--wp-lcd-hi);stroke-width:2.4}
.wp .map-grid .halo{fill:none;stroke:var(--wp-lcd-hi);stroke-width:1;stroke-dasharray:2 3;pointer-events:none}
.wp .map-leg{display:grid;grid-template-columns:1fr 1fr;column-gap:10px}
.wp .map-leg button{display:flex;align-items:center;gap:8px;min-height:44px;border-bottom:1px dashed var(--wp-faint);min-width:0;font-size:13px;text-align:left}
.wp .map-leg .nm{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.wp .map-leg .you .nm,.wp .map-leg .job .nm{color:var(--wp-lcd-hi);letter-spacing:.08em;text-transform:uppercase;font-size:12px}
.wp .map-tile{flex:none;width:30px;height:22px;display:grid;place-items:center;border:1px solid var(--wp-dim);background:var(--wp-lcd-bg2);color:var(--wp-lcd-hi);font-family:var(--wp-mono);font-size:14px;white-space:pre;line-height:1}
.wp .map-tile.you{background:var(--wp-lcd-hi);color:var(--wp-lcd-bg);border-color:var(--wp-lcd-hi)}
.wp .map-tile.job{background:var(--wp-lcd);color:var(--wp-lcd-bg);border-color:var(--wp-lcd-hi)}
.wp .map-tile.crew{border:2px dashed var(--wp-lcd-hi)}
.wp .map-tile.out{border-style:dashed}
.wp .map-tile.dark{color:var(--wp-faint)}
.wp .map-tile.big{width:52px;height:38px;font-size:22px}
.wp .map-sel{display:flex;align-items:center;gap:12px;padding:10px 0 4px}
.wp .map-sel .t{display:flex;flex-direction:column;min-width:0}
.wp .map-sel b{font-weight:400;font-size:18px;color:var(--wp-lcd-hi);letter-spacing:.04em;overflow-wrap:anywhere}
.wp .map-sel small{font-size:13px;color:var(--wp-dim)}
.wp .map-exit{display:grid;grid-template-columns:92px 54px 1fr;gap:6px;align-items:center;min-height:44px;border-bottom:1px dashed var(--wp-faint);font-size:13px;text-align:left;width:100%}
.wp .map-exit .d{color:var(--wp-lcd-hi);text-transform:uppercase;letter-spacing:.08em;font-size:12px}
.wp .map-exit .k{font-size:12px;color:var(--wp-dim)}
.wp .map-exit .k.door{color:var(--wp-lcd-hi)}
.wp .map-exit .to{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .map-exit .to i{font-style:normal;color:var(--wp-faint)}
.wp .map-foot{flex:none;display:flex;gap:8px;align-items:center;justify-content:space-between;padding:8px 12px;border-top:1px solid var(--wp-dim);font-size:12px;color:var(--wp-dim)}
.wp .map-static{position:relative;width:100%;max-width:352px;aspect-ratio:352/274;margin:0 auto;border:1px solid var(--wp-faint);overflow:hidden;
  background:repeating-linear-gradient(0deg,color-mix(in srgb,var(--wp-lcd) 16%,transparent) 0 1px,transparent 1px 3px),
    repeating-linear-gradient(90deg,color-mix(in srgb,var(--wp-lcd) 9%,transparent) 0 2px,transparent 2px 5px,color-mix(in srgb,var(--wp-lcd) 6%,transparent) 5px 6px,transparent 6px 11px)}
.wp .map-static::before{content:"";position:absolute;inset:-40px;background:
    radial-gradient(1px 1px at 20% 30%,var(--wp-lcd-hi),transparent),radial-gradient(1px 1px at 70% 60%,var(--wp-lcd),transparent),
    radial-gradient(1.5px 1px at 40% 80%,var(--wp-lcd-hi),transparent),radial-gradient(1px 1.5px at 85% 20%,var(--wp-lcd),transparent),
    radial-gradient(1px 1px at 55% 45%,var(--wp-lcd-hi),transparent);background-size:23px 19px,31px 27px,17px 29px,29px 13px,13px 17px;opacity:.55}
.wp .map-static.snow::before{animation:wpmapsnow .35s steps(4) infinite}
@keyframes wpmapsnow{0%{transform:translate(0,0)}25%{transform:translate(-7px,5px)}50%{transform:translate(4px,-9px)}75%{transform:translate(-11px,-3px)}}
@media (prefers-reduced-motion:reduce){.wp .map-static.snow::before{animation:none}}
.wp .map-static .say{position:absolute;left:24px;right:24px;top:50%;transform:translateY(-50%);padding:12px 14px;background:var(--wp-lcd-bg2);border:1px solid var(--wp-lcd-hi);font-size:16px;color:var(--wp-lcd-hi);text-align:center;white-space:pre-wrap}
`;

export const app: AppModule = {
  keys: ['map'],
  title: C.title,
  inbound: ['Wristpad.MapGrid'],
  actions: ['mapscan'],
  css: CSS,
  restorable: true,
  open(ctx, a) {
    const v = { pending: false, err: '', refused: false, asked: false };
    ctx.push('scan', v);
    const top = ctx.top() as ScanV | null;
    if (a.state !== 'stopped' && top?.screen === 'scan') scan(ctx, top);
    return true;
  },
  render(ctx, kit, view) {
    const v = view as MapView;
    const a = appOf(ctx);
    if (a?.state === 'stopped') return stoppedScreen(ctx, kit, a);
    if (v.screen === 'cell') return renderCell(ctx, kit, v);
    // Run from the stopped screen: the program now runs, so ask for the scan the tile could not.
    if (!v.asked && !v.pending) scan(ctx, v);
    return renderScan(ctx, kit, v);
  },
  receive(ctx, pkg, data) {
    const sid = ctx.sid;
    if (!sid || pkg.toLowerCase() !== 'wristpad.mapgrid') return;
    const g = gridOf(data);
    if (!g) return;
    clearWait(sid);
    grids.set(sid, g);
    for (const s of scanViews(ctx)) { s.pending = false; s.asked = true; s.refused = false; s.err = ''; }
    ctx.redraw();
  },
  result(ctx, r) {
    if (r.action !== 'mapscan') return false;
    const sid = ctx.sid;
    if (sid) clearWait(sid);
    const vs = scanViews(ctx);
    for (const s of vs) { s.pending = false; s.asked = true; s.refused = !!r.text; s.err = r.text; }
    if (!vs.length) return !r.text;
    ctx.redraw();
    return true;
  },
};

/** For tests: forget every session's grid and timers. */
export function resetMap() {
  grids.clear(); lastSent.clear();
  for (const t of timers.values()) clearTimeout(t);
  timers.clear();
}
