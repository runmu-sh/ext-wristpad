/** DEV ONLY (`?wpdemo`): the game's side of the VidEd app's messages, on synthetic data. Never in the published bundle. */
import type { AppDemo } from './demo-types';

/** Invented people and places only. */
interface DFrame { tc: string; kind: 'line' | 'scene'; text: string; edit?: string; edited?: number }
interface DClip { path: string; length: string; size: number; frames: DFrame[] }
const STILL = [
  'Cargo Ring - Cold Store (lower decks)',
  'Frost furs the ribbed walls of a long, low hold where pallets of sealed crates stand in rows under work lamps. A loader sits idle by the hatch, its forks lowered, and a manifest board by the door still shows yesterday\'s count. Breath hangs in the air.',
  'You see a hand truck and a coil of strapping on the floor.',
  'Halley (you) and Corwin are standing here.',
  '[ Exits:  north, aft ]',
];
let clips: DClip[] | null = null;
let openAt = -1;
const seed = (): DClip[] => [
  { path: 'PDA:/vid/dock.vid', length: '01:24', size: 88, frames: [
    { tc: '00:00', kind: 'line', text: 'Halley (you) raises her camcorder and starts recording; a red light glows on it.', edit: '{1} raises her camcorder and starts recording; a red light glows on it.' },
    { tc: '00:04', kind: 'line', text: 'Corwin says, "Is that thing on?"', edit: '{2} says, "Is that thing on?"' },
    { tc: '00:09', kind: 'line', text: 'Corwin hands Halley (you) a sealed crate tag.', edit: '{2} hands {1} a sealed crate tag.', edited: 1 },
    { tc: '00:12', kind: 'scene', text: '[ the picture cuts to Cargo Ring - Cold Store ]' },
    { tc: '00:30', kind: 'line', text: 'Corwin leaves to the north.', edit: '{2} leaves to the north.' },
    { tc: '00:31', kind: 'scene', text: '[ Corwin leaves the picture ]' },
    { tc: '01:02', kind: 'scene', text: '[ Corwin comes into the picture ]' },
    { tc: '01:24', kind: 'line', text: 'Corwin says, "We never had this talk."', edit: '{2} says, "We never had this talk."' },
  ] },
  { path: 'PDA:/vid/short.vid', length: '00:20', size: 40, frames: [
    { tc: '00:00', kind: 'line', text: 'Halley (you) raises her camcorder and starts recording; a red light glows on it.', edit: '{1} raises her camcorder and starts recording; a red light glows on it.' },
    { tc: '00:20', kind: 'line', text: 'Halley (you) waves at the lens.', edit: '{1} waves at the lens.' },
  ] },
];
const all = () => clips ?? (clips = seed());
const cur = () => (openAt >= 0 ? all()[openAt] ?? null : null);
const known = (c: DClip) => c.frames.filter((f) => f.edited).length;
const names = () => [{ n: 1, name: 'Halley (you)' }, { n: 2, name: 'Corwin' }];
const fill = (t: string) => t.replace(/\{1\}/g, 'Halley (you)').replace(/\{2\}/g, 'Corwin');

const state = () => {
  const c = cur();
  return {
    running: true, title: 'VidEd 0.9b', tag: 'cracked',
    open: c ? { path: c.path, frames: c.frames.length, length: c.length, size: c.size, known: known(c) } : 0,
    files: all().map((x, i) => ({ path: x.path, frames: x.frames.length, length: x.length, size: x.size, open: i === openAt })),
  };
};
const page = (from: number) => {
  const c = cur()!;
  const a = Math.max(1, Math.min(from, c.frames.length)), b = Math.min(c.frames.length, a + 11);
  return { path: c.path, frames: c.frames.length, length: c.length, size: c.size, known: known(c), from: a, to: b,
    rows: c.frames.slice(a - 1, b).map((f, i) => ({ n: a + i, tc: f.tc, kind: f.kind, text: f.text, edited: f.edited ?? 0 })) };
};
const frame = (n: number) => {
  const c = cur()!;
  const f = c.frames[n - 1]!;
  return { path: c.path, n, of: c.frames.length, tc: f.tc, kind: f.kind, text: f.text, edited: f.edited ?? 0, still: STILL, extra: [],
    edit: f.edit ?? '', names: f.kind === 'line' ? names() : [] };
};
const NO_OPEN = 'VidEd has no recording open. =vid open <file>.';

export const demo: AppDemo = {
  answer(pkg, data, reply) {
    const c = cur();
    const res = (action: string, ok: boolean, text = '') => reply('Wristpad.Result', { action, ok, text });
    const fresh = (delay: number, n = 0) => {
      reply('Wristpad.VidState', state(), delay);
      if (cur()) reply('Wristpad.VidClip', page(1), delay + 50);
      if (n && cur()) reply('Wristpad.VidFrame', frame(Math.min(n, cur()!.frames.length)), delay + 100);
    };
    const need = (action: string) => { if (!c) { res(action, false, NO_OPEN); return false; } if (data?.path && data.path !== c.path) { res(action, false, `VidEd has ${c.path} open now.`); return false; } return true; };
    switch (pkg) {
      case 'Wristpad.VidGet': reply('Wristpad.VidState', state()); if (c) reply('Wristpad.VidClip', page(Number(data?.from) || 1)); return true;
      case 'Wristpad.VidShow': {
        const n = Number(data?.n) || 0;
        if (!c) { res('vidshow', false, NO_OPEN); return true; }
        if (n < 1 || n > c.frames.length) { res('vidshow', false, `Usage: =vid show <n>  (frames 1-${c.frames.length})`); return true; }
        reply('Wristpad.VidFrame', frame(n)); return true;
      }
      case 'Wristpad.VidOpen': {
        const i = all().findIndex((x) => x.path.toLowerCase() === String(data?.path ?? '').toLowerCase());
        if (i < 0) { res('vidopen', false, `No such file or directory: '${String(data?.path ?? '').split('/').pop()}'.`); return true; }
        res('vidopen', true); openAt = i; fresh(1600); return true;
      }
      case 'Wristpad.VidClose': if (!need('vidclose')) return true; res('vidclose', true); openAt = -1; fresh(1200); return true;
      case 'Wristpad.VidSet': {
        if (!need('vidset')) return true;
        const n = Number(data?.n) || 0, f = c!.frames[n - 1];
        if (!f) { res('vidset', false, `Usage: =vid set <n> <text>  (frames 1-${c!.frames.length})`); return true; }
        if (f.kind !== 'line') { res('vidset', false, `Frame ${n} isn't a line; only lines can be retyped. =vid del it instead.`); return true; }
        res('vidset', true);
        const t = String(data?.text ?? '');
        const big = Math.abs(t.length - (f.edit ?? '').length) >= 4 || t.replace(/[^{}0-9]/g, '') !== (f.edit ?? '').replace(/[^{}0-9]/g, '');
        f.edit = t; f.text = fill(t); if (big) f.edited = 1;
        fresh(2200, n); return true;
      }
      case 'Wristpad.VidAdd': {
        if (!need('vidadd')) return true;
        const n = Number(data?.n) || 0, t = String(data?.text ?? '');
        if (n < 1 || n > c!.frames.length + 1) { res('vidadd', false, `Usage: =vid add <n> <text>  (frames 1-${c!.frames.length + 1})`); return true; }
        res('vidadd', true);
        c!.frames.splice(n - 1, 0, { tc: c!.frames[n - 1]?.tc ?? c!.length, kind: 'line', text: fill(t), edit: t, edited: 1 });
        fresh(2200); return true;
      }
      case 'Wristpad.VidDel': {
        if (!need('viddel')) return true;
        const a = Number(data?.a) || 0, b = Number(data?.b) || a;
        if (a < 1 || b < a || b > c!.frames.length) { res('viddel', false, `Usage: =vid del <n>[-<m>]  (frames 1-${c!.frames.length})`); return true; }
        if (c!.frames.length - (b - a + 1) < 1) { res('viddel', false, "That would leave nothing; =rm the file instead."); return true; }
        res('viddel', true);
        c!.frames.splice(a - 1, b - a + 1);
        const nx = c!.frames[Math.min(a, c!.frames.length) - 1];
        if (nx) nx.edited = 1;
        fresh(2000); return true;
      }
      case 'Wristpad.VidCut': {
        if (!need('vidcut')) return true;
        const a = Number(data?.a) || 0, b = Number(data?.b) || 0, as = String(data?.as ?? '');
        if (a < 1 || b < a || b > c!.frames.length) { res('vidcut', false, `Usage: =vid cut <a>-<b> [as <file>]  (frames 1-${c!.frames.length})`); return true; }
        res('vidcut', true);
        const out = c!.frames.slice(a - 1, b).map((f) => ({ ...f }));
        if (a > 1 && out[0]) out[0].edited = 1;
        if (b < c!.frames.length && out.at(-1)) out.at(-1)!.edited = 1;
        if (as) { all().push({ path: `PDA:/vid/${as.replace(/^.*\//, '')}`, length: c!.length, size: c!.size, frames: out }); openAt = all().length - 1; }
        else c!.frames = out;
        fresh(2000); return true;
      }
      case 'Wristpad.VidSplice': {
        if (!need('vidsplice')) return true;
        const o = all().find((x) => x.path === data?.file);
        if (!o || o === c) { res('vidsplice', false, `No such file or directory: '${String(data?.file ?? '')}'.`); return true; }
        res('vidsplice', true);
        const at = Number(data?.at) || c!.frames.length + 1;
        const ins = o.frames.map((f) => ({ ...f }));
        if (ins[0]) ins[0].edited = 1;
        c!.frames.splice(at - 1, 0, ...ins);
        fresh(2400); return true;
      }
      default: return false;
    }
  },
};
