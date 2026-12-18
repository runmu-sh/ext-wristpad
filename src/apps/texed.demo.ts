/** DEV ONLY (`?wpdemo`): the game's side of the TexEd app's messages, on synthetic data. Never in the published bundle. */
import type { AppDemo } from './demo-types';

/** Invented text only. */
interface DFile { path: string; lines: string[]; stock: boolean }
let files: DFile[] | null = null;
let openAt = -1;
const seed = (): DFile[] => [
  { path: 'PDA:/welcome.txt', stock: true, lines: [
    'Welcome aboard. The short version:',
    '',
    'Sleep first. The racks past the canteen cost nothing.',
    'Work is at the gig board under the gantries.',
    'Set your radio name before you talk on the open channel.',
    '',
    '-- the night clerk',
  ] },
  { path: 'PDA:/notes/shopping.txt', stock: false, lines: ['filters x2', 'gloves (the good ones)', 'noodles'] },
];
const all = () => files ?? (files = seed());
const cur = () => (openAt >= 0 ? all()[openAt] ?? null : null);
const size = (f: DFile) => (f.stock ? 0 : Math.max(1, f.lines.join('\n').length));
const used = () => all().reduce((n, f) => n + size(f), 0);
const FREE = 400;

const list = () => {
  const c = cur();
  return {
    running: true, title: 'TexEd 2.1', tag: 'unregistered',
    open: c ? { path: c.path, lines: c.lines.length, size: size(c) } : 0,
    drives: [{ root: 'PDA:/', free: Math.max(0, FREE - used()), locked: false,
      files: all().map((f, i) => ({ path: f.path, name: f.path.split('/').pop(), lines: f.lines.length, size: size(f), open: i === openAt })) }],
  };
};
const doc = () => { const c = cur()!; return { path: c.path, lines: c.lines, size: size(c), stock: c.stock, max: { chars: 240, lines: 400 } }; };
const NO_OPEN = 'TexEd has no file open. =tex new <file> or =tex edit <file>.';

export const demo: AppDemo = {
  answer(pkg, data, reply) {
    const c = cur();
    const res = (action: string, ok: boolean, text = '') => reply('Wristpad.Result', { action, ok, text });
    const fresh = (delay: number) => { reply('Wristpad.TexFiles', list(), delay); if (cur()) reply('Wristpad.TexFile', doc(), delay + 50); };
    const need = (action: string) => { if (!c) { res(action, false, NO_OPEN); return false; } if (data?.path && String(data.path).toLowerCase() !== c.path.toLowerCase()) { res(action, false, `TexEd has ${c.path} open now.`); return false; } return true; };
    const text = String(data?.text ?? '');
    const write = (action: string, body: string[], delay = 1600) => {
      if (body.some((l) => l.length > 240)) { res(action, false, 'Lines are limited to 240 characters.'); return; }
      if (body.length > 400) { res(action, false, "TexEd can't hold more than 400 lines in one file."); return; }
      res(action, true); c!.lines = body; c!.stock = false; fresh(delay);
    };
    switch (pkg) {
      case 'Wristpad.TexGet': fresh(0); return true;
      case 'Wristpad.TexOpen': {
        const p = String(data?.path ?? '').toLowerCase();
        const i = all().findIndex((f) => f.path.toLowerCase() === p || f.path.split('/').pop()!.toLowerCase() === p);
        if (i < 0) { res('texopen', false, `No such file or directory: '${String(data?.path ?? '').split('/').pop()}'.`); return true; }
        res('texopen', true); openAt = i; fresh(1400); return true;
      }
      case 'Wristpad.TexNew': {
        let p = String(data?.path ?? '').trim();
        if (!/\.[^./:]+$/.test(p)) p += '.txt';
        if (!/\.(txt|log|cfg|md|note)$/i.test(p)) { res('texnew', false, 'TexEd writes text: .txt, .log, .cfg, .md or .note.'); return true; }
        const path = p.includes(':/') ? p : `PDA:/${p.replace(/^\/+/, '')}`;
        if (all().some((f) => f.path.toLowerCase() === path.toLowerCase())) { res('texnew', false, `'${p}' already exists. =tex edit ${p} to open it.`); return true; }
        res('texnew', true); all().push({ path, lines: [], stock: false }); openAt = all().length - 1; fresh(1600); return true;
      }
      case 'Wristpad.TexClose': if (!need('texclose')) return true; res('texclose', true); openAt = -1; fresh(1000); return true;
      case 'Wristpad.TexSet': {
        if (!need('texset')) return true;
        const n = Number(data?.n) || 0;
        if (n < 1 || n > c!.lines.length) { res('texset', false, c!.lines.length ? `Usage: =tex set <line 1-${c!.lines.length}> <text>` : 'The file is empty. =tex add <text> first.'); return true; }
        const b = [...c!.lines]; b[n - 1] = text; write('texset', b); return true;
      }
      case 'Wristpad.TexIns': {
        if (!need('texins')) return true;
        const n = Number(data?.n) || 0;
        if (n < 1 || n > c!.lines.length + 1) { res('texins', false, `Usage: =tex ins <line 1-${c!.lines.length + 1}> <text>`); return true; }
        const b = [...c!.lines]; b.splice(n - 1, 0, text); write('texins', b); return true;
      }
      case 'Wristpad.TexAdd': if (!need('texadd')) return true; write('texadd', [...c!.lines, text]); return true;
      case 'Wristpad.TexDel': {
        if (!need('texdel')) return true;
        const a = Number(data?.a) || 0, b = Number(data?.b) || a;
        if (!c!.lines.length) { res('texdel', false, 'The file is already empty.'); return true; }
        if (a < 1 || b < a || b > c!.lines.length) { res('texdel', false, `Usage: =tex del <n> or <n>-<m>, lines 1-${c!.lines.length}.`); return true; }
        const body = [...c!.lines]; body.splice(a - 1, b - a + 1); write('texdel', body); return true;
      }
      default: return false;
    }
  },
};
