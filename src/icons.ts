/**
 * The pad's glyphs, as SVG built with DOM calls (no markup strings). Paths are the B1·B mock's (wristpad-mock
 * assets/shared.js ICONS), plus a few for programs the mock did not draw.
 */
const NS = 'http://www.w3.org/2000/svg';

/** Each glyph: a list of [element, attributes]. */
type Shape = [string, Record<string, string>];
const P = (d: string): Shape => ['path', { d }];
const ICONS: Record<string, Shape[]> = {
  spacebook: [['circle', { cx: '9', cy: '8', r: '3' }], P('M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6'), ['circle', { cx: '17', cy: '9', r: '2.4' }], P('M15.6 14.1c3 .3 5.4 2.7 5.4 5.9')],
  mesh: [['rect', { x: '3', y: '4', width: '18', height: '13' }], P('M7 8.5h10M7 12.5h6M8 17l-2 4M16 17l2 4')],
  bank: [P('M3 9.5 12 4l9 5.5M5 10v8M9.7 10v8M14.3 10v8M19 10v8M3 20h18')],
  outfit: [P('M12 3 20 6v6c0 4.8-3.4 7.9-8 9-4.6-1.1-8-4.2-8-9V6z'), P('m8.8 12 2.2 2.2 4.2-4.4')],
  messages: [['rect', { x: '3', y: '6', width: '18', height: '12' }], P('m3 7 9 6 9-6')],
  send: [P('M3 11 21 4l-7 17-3-7z'), P('m11 14 10-10')],
  radio: [['circle', { cx: '12', cy: '12', r: '1.8' }], P('M8 8a5.7 5.7 0 0 0 0 8M16 8a5.7 5.7 0 0 1 0 8M5.2 5.2a9.6 9.6 0 0 0 0 13.6M18.8 5.2a9.6 9.6 0 0 1 0 13.6')],
  map: [P('M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z'), P('M9 4v14M15 6v14')],
  gigs: [['rect', { x: '3', y: '7.5', width: '18', height: '12.5' }], P('M9 7.5V5h6v2.5M3 12.5h18')],
  status: [['rect', { x: '7', y: '7', width: '10', height: '10' }], P('M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4')],
  nya: [P('M5 20V9l3-5 3 4h2l3-4 3 5v11z'), P('M9 13h.01M15 13h.01M10 17h4')],
  vid: [['rect', { x: '3', y: '6', width: '13', height: '12' }], P('m16 10 5-3v10l-5-3')],
  texed: [P('M5 3h10l4 4v14H5z'), P('M15 3v4h4M8 11h8M8 15h8M8 19h5')],
  chip: [['rect', { x: '5', y: '5', width: '14', height: '14' }], P('M9 9h6v6H9z')],
  back: [P('M15 5l-7 7 7 7')],
  home: [P('M4 11 12 4l8 7M6 10v10h12V10')],
  bell: [P('M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4')],
  light: [P('M9 3h6l-1 6h-4zM10 9h4v12h-4z')],
  list: [P('M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01')],
  camera: [P('M4 8h3l2-3h6l2 3h3v11H4z'), ['circle', { cx: '12', cy: '13', r: '3.5' }]],
  lock: [['rect', { x: '5', y: '11', width: '14', height: '10' }], P('M8 11V7a4 4 0 0 1 8 0v4')],
};

const svg = (viewBox: string, cls: string, shapes: Shape[]) => {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', viewBox);
  s.setAttribute('class', cls);
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('focusable', 'false');
  for (const [tag, attrs] of shapes) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    s.append(e);
  }
  return s as unknown as HTMLElement;
};

export const icon = (id: string, cls = '') => svg('0 0 24 24', `ic ${cls}`.trim(), ICONS[id] ?? ICONS.chip!);
/** The latch chevron (filled). */
export const chevron = () => svg('0 0 10 12', 'chev', [P('M8 0 0 6l8 6z')]);
/** The head-and-shoulders placeholder for the portrait slot. */
export function silhouette() {
  const s = svg('0 0 100 100', 'sil', [['circle', { cx: '50', cy: '38', r: '17' }], P('M14 100c2-22 17-34 36-34s34 12 36 34z')]);
  s.setAttribute('preserveAspectRatio', 'xMidYMax slice');
  return s;
}

/** The signal bars: linked full, black empty, nosignal crossed. */
export function signal(state: 'linked' | 'black' | 'nosignal') {
  const shapes: Shape[] = [1, 2, 3, 4, 5].map((i) => ['rect', { x: String((i - 1) * 4), y: String(12 - i * 2.4), width: '3', height: String(i * 2.4), class: state === 'linked' ? 'on' : '' }]);
  if (state === 'nosignal') shapes.push(P('M1 1 18 12M18 1 1 12'));
  return svg('0 0 19 12', `sig ${state}`, shapes);
}

// ─── seven-segment digits (wear.js W.seg7) ───
const SEG: Record<string, string> = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g' };
const hz = (x1: number, x2: number, y: number, t: number) => `${x1},${y + t / 2} ${x1 + t / 2},${y} ${x2 - t / 2},${y} ${x2},${y + t / 2} ${x2 - t / 2},${y + t} ${x1 + t / 2},${y + t}`;
const vt = (x: number, y1: number, y2: number, t: number) => `${x + t / 2},${y1} ${x + t},${y1 + t / 2} ${x + t},${y2 - t / 2} ${x + t / 2},${y2} ${x},${y2 - t / 2} ${x},${y1 + t / 2}`;
const T = 3.4;
const SEGS: Record<string, string> = { a: hz(2, 18, 0, T), b: vt(16.6, 1.6, 18.4, T), c: vt(16.6, 19.6, 36.4, T), d: hz(2, 18, 34.6, T), e: vt(0, 19.6, 36.4, T), f: vt(0, 1.6, 18.4, T), g: hz(2, 18, 17.3, T) };

/** "02:48" as a seven-segment readout; unlit segments stay faintly drawn, as on a real LCD. */
export function seg7(text: string, height = 44) {
  const s = document.createElementNS(NS, 'svg');
  let x = 0;
  for (const ch of text) {
    const g = document.createElementNS(NS, 'g');
    if (ch === ':') {
      g.setAttribute('transform', `translate(${x},0)`);
      for (const y of [10, 24]) { const r = document.createElementNS(NS, 'rect'); r.setAttribute('class', 'on colon'); r.setAttribute('x', '1'); r.setAttribute('y', String(y)); r.setAttribute('width', '3.4'); r.setAttribute('height', '3.4'); g.append(r); }
      s.append(g); x += 7; continue;
    }
    g.setAttribute('transform', `translate(${x},0) skewX(-6)`);
    const lit = SEG[ch] ?? '';
    for (const [k, pts] of Object.entries(SEGS)) { const p = document.createElementNS(NS, 'polygon'); p.setAttribute('class', lit.includes(k) ? 'on' : 'off'); p.setAttribute('points', pts); g.append(p); }
    s.append(g); x += 24;
  }
  s.setAttribute('class', 'seg7');
  s.setAttribute('viewBox', `-2 -1 ${x} 39`);
  s.setAttribute('height', String(height));
  s.setAttribute('width', String(Math.round((height * x) / 39)));
  s.setAttribute('aria-hidden', 'true');
  return s as unknown as HTMLElement;
}

/** A scratch on the case: a dark groove and a bright lip. */
export function scuff(style: string, d: string) {
  const s = svg('0 0 100 100', 'scuff', [['path', { d, class: 'g' }], ['path', { d, class: 'l', transform: 'translate(-.6,-.6)' }]]);
  s.removeAttribute('viewBox');
  s.setAttribute('overflow', 'visible');
  s.setAttribute('style', style);
  return s;
}

/** The lens crack (salvaged pads). */
export function crack() {
  return svg('0 0 70 84', 'crack', [
    ['path', { d: 'M0 40 L14 50 L24 64 L36 84 M14 50 L30 46 L44 50 M24 64 L18 84', class: 'k1' }],
    ['path', { d: 'M.6 39.4 L14.6 49.4 L24.6 63.4 L36.6 83.4 M14.6 49.4 L30.6 45.4 L44.6 49.4 M24.6 63.4 L18.6 83.4', class: 'k2' }],
    ['circle', { cx: '14', cy: '50', r: '2.2', class: 'k3' }],
  ]);
}
