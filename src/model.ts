/**
 * Pure functions: the normalizers for every `Wristpad 1` message, the pad's look (shell, wear) from its family and
 * condition, the IC clock, and small formatters. No DOM, no `mu`; unit-tested on their own.
 */
import type {
  AppState, Backlight, CarrierState, PadCondition, PadFamily, PadKind, Shell, Wear, WristpadApp, WristpadBank, WristpadLatest,
  WristpadMail, WristpadMailRow, WristpadMessage, WristpadNote, WristpadPad, WristpadResult, WristpadStatus,
} from './types';

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, d = '') => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : d);
const num = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : d);
const int = (v: unknown, d = 0) => Math.max(0, Math.round(num(v, d)));
const bool = (v: unknown, d = false) => (typeof v === 'boolean' ? v : typeof v === 'number' ? v !== 0 : d);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
/** Game text: the contract strips ANSI on the server; a stray escape sequence is dropped here too, never shown raw. */
// eslint-disable-next-line no-control-regex
const ANSI = /\u001b\[[0-9;?]*[ -\/]*[@-~]|\u001b[@-_]|[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;
export const clean = (v: unknown, d = '') => str(v, d).replace(ANSI, '');
const dirOf = (v: unknown): 'in' | 'out' => (v === 'out' ? 'out' : 'in');
const oneOf = <T extends string>(v: unknown, all: readonly T[], d: T): T => (all.includes(String(v ?? '').toLowerCase() as T) ? (String(v).toLowerCase() as T) : d);

export const FAMILIES: readonly PadFamily[] = ['standard', 'refurbished', 'pro', 'slimline', 'rugged', 'courier', 'milspec', 'cyberpad'];
const KINDS: readonly PadKind[] = ['worn', 'implant', 'carried', 'held'];
const CONDITIONS: readonly PadCondition[] = ['good', 'worn', 'damaged', 'critical', 'wrecked'];
const CARRIERS: readonly CarrierState[] = ['linked', 'black', 'nosignal'];
const APP_STATES: readonly AppState[] = ['running', 'stopped', 'blocked', 'nomodule'];

/** The family word, also from a model label when the game sends an unknown family ("Mil-Spec Wristpad" → milspec). */
export function familyOf(family: unknown, label = ''): PadFamily {
  const f = String(family ?? '').toLowerCase().replace(/[^a-z]/g, '');
  if ((FAMILIES as readonly string[]).includes(f)) return f as PadFamily;
  const l = label.toLowerCase().replace(/[^a-z ]/g, '');
  return FAMILIES.find((x) => l.includes(x)) ?? 'standard';
}

export function padOf(v: unknown): WristpadPad | null {
  if (!isObj(v)) return null;
  const label = str(v.label).trim();
  const ports = int(v.ports);
  return {
    label, family: familyOf(v.family, label), kind: oneOf(v.kind, KINDS, 'worn'), condition: oneOf(v.condition, CONDITIONS, 'good'),
    ports, ports_used: Math.min(int(v.ports_used), ports), ports_sealed: Math.min(int(v.ports_sealed), 8), encryption: int(v.encryption),
    console: v.console === 'open' || v.console === 'booting' || v.console === 'closed' ? v.console : '',
  };
}

export function appOf(v: unknown): WristpadApp | null {
  if (!isObj(v)) return null;
  const key = str(v.key).trim().toLowerCase();
  if (!key) return null;
  return { key, title: str(v.title).trim() || key, state: oneOf(v.state, APP_STATES, 'stopped'), why: str(v.why), badge: int(v.badge) };
}

export function latestOf(v: unknown): WristpadLatest | null {
  if (!isObj(v)) return null;
  const text = clean(v.text);
  if (!text && !str(v.from)) return null;
  return { app: str(v.app).toLowerCase(), from: clean(v.from), kind: str(v.kind), text, when: num(v.when), read: bool(v.read) };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** `ctime` text ("Sun May 09 02:48:56 2365") as seconds of that wall time read as UTC, or null. */
export function ctimeSeconds(text: string): number | null {
  const m = /^\s*\w{3}\s+(\w{3})\s+(\d{1,2})\s+(\d{1,2}):(\d{2}):(\d{2})\s+(\d{1,6})\s*$/.exec(text);
  if (!m) return null;
  const mon = MONTHS.indexOf(m[1]!);
  if (mon < 0) return null;
  const ms = Date.UTC(Number(m[6]), mon, Number(m[2]), Number(m[3]), Number(m[4]), Number(m[5]));
  return Number.isFinite(ms) ? Math.floor(ms / 1000) : null;
}

/**
 * The clock block. `offset` lines the game's own `text` up with `ic`: the game formats in its own zone, so the
 * client draws `ic + offset` as UTC and shows what the game would print.
 */
export function clockOf(v: unknown): WristpadStatus['clock'] {
  if (!isObj(v)) return null;
  const ic = num(v.ic, NaN), real = num(v.real, NaN);
  if (!Number.isFinite(ic) || !Number.isFinite(real)) return null;
  const rate = num(v.rate, 1) > 0 ? num(v.rate, 1) : 1;
  const text = str(v.text);
  const wall = ctimeSeconds(text);
  return { ic, real, rate, text, offset: wall === null ? 0 : wall - Math.floor(ic) };
}

/** The IC wall time now, as seconds to format in UTC. `nowMs` is the real clock. */
export function icNow(clock: NonNullable<WristpadStatus['clock']>, nowMs = Date.now()): number {
  return clock.ic + clock.offset + (nowMs / 1000 - clock.real) * clock.rate;
}
/** "02:48" */
export function hhmm(icSeconds: number): string {
  const d = new Date(Math.floor(icSeconds) * 1000);
  if (Number.isNaN(d.getTime())) return '--:--';
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}
/** "Sun May 09 2365" */
export function dateLine(icSeconds: number): string {
  const d = new Date(Math.floor(icSeconds) * 1000);
  if (Number.isNaN(d.getTime())) return '';
  return `${DAYS[d.getUTCDay()]} ${MONTHS[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2, '0')} ${d.getUTCFullYear()}`;
}

/** `Wristpad.Status` → the normalized status, or null when it is not one. */
export function statusOf(data: unknown): WristpadStatus | null {
  if (!isObj(data) || typeof data.available !== 'boolean') return null;
  const acc = isObj(data.account) ? data.account : {};
  const car = isObj(data.carrier) ? data.carrier : {};
  const sto = isObj(data.storage) ? data.storage : null;
  const cmp = isObj(data.compute) ? data.compute : null;
  const li = isObj(data.light) ? data.light : {};
  const pad = padOf(data.pad);
  return {
    available: data.available,
    error: str(data.error),
    pad: data.available ? pad : pad && pad.label ? pad : null,
    account: { handle: str(acc.handle), id: str(acc.id), mine: bool(acc.mine, true), photo: str(acc.photo).trim() },
    carrier: { state: oneOf(car.state, CARRIERS, 'nosignal'), where: str(car.where), synced: num(car.synced), held: int(car.held) },
    storage: sto ? { free: int(sto.free), total: int(sto.total) } : null,
    compute: cmp ? { used: int(cmp.used), total: int(cmp.total) } : null,
    light: { fitted: bool(li.fitted), on: bool(li.fitted) && bool(li.on) },
    modules: list(data.modules).filter(isObj).map((m) => ({ kind: str(m.kind), name: str(m.name) })).filter((m) => m.name || m.kind),
    apps: list(data.apps).map(appOf).filter((a): a is WristpadApp => !!a),
    bank: isObj(data.bank) && str(data.bank.balance) ? { balance: str(data.bank.balance) } : null,
    latest: list(data.latest).map(latestOf).filter((x): x is WristpadLatest => !!x).slice(0, 3),
    pads: list(data.pads).filter(isObj).map((p) => ({ label: str(p.label), kind: str(p.kind), current: bool(p.current) })).filter((p) => p.label),
    clock: clockOf(data.clock),
  };
}

export function noteOf(data: unknown): WristpadNote | null {
  if (!isObj(data)) return null;
  const text = clean(data.text).trim();
  if (!text) return null;
  return { app: str(data.app).toLowerCase(), kind: str(data.kind).toLowerCase(), text, when: num(data.when) };
}

/**
 * A note's text for a toast or shade row whose label already names the kind: the game's own leading tag
 * ("[TEXT] ", "[MAIL] ") is left off when it says the same as the label.
 */
export function noteBody(n: { kind: string; text: string }): string {
  const m = /^\[([A-Za-z]+)\]\s+/.exec(n.text);
  if (!m) return n.text;
  const label = (NOTE_KIND[n.kind] ?? '').toLowerCase();
  return m[1]!.toLowerCase() === n.kind || m[1]!.toLowerCase() === label ? n.text.slice(m[0].length) : n.text;
}

/**
 * Whether a live note and a row of the Status's `latest` list are the same event: the game sends a Note when a text
 * or mail lands and then lists it in `latest`, so the feed and shade would show it twice. Same app, within a few
 * seconds, and the note's body ends with the row's text (or starts with it, when the row is a trimmed preview).
 */
export function sameEvent(n: WristpadNote, l: WristpadLatest): boolean {
  if (n.app !== l.app || Math.abs(n.when - l.when) > 5) return false;
  const body = noteBody(n), t = l.text.replace(/\.{3}$|…$/, '');
  return !!t && (body.endsWith(l.text) || body.includes(t));
}

export function resultOf(data: unknown): WristpadResult | null {
  if (!isObj(data) || typeof data.ok !== 'boolean') return null;
  const out: WristpadResult = { action: str(data.action).toLowerCase(), ok: data.ok, text: clean(data.text), app: str(data.app).trim().toLowerCase() };
  if (typeof data.on === 'boolean') out.on = data.on;
  if (typeof data.photo === 'string') out.photo = data.photo.trim();
  return out;
}

export function bankOf(data: unknown): WristpadBank | null {
  if (!isObj(data) || !Array.isArray(data.accounts)) return null;
  return {
    accounts: data.accounts.filter(isObj).map((a) => ({ number: str(a.number), label: str(a.label), balance: str(a.balance), primary: bool(a.primary) })),
    log: list(data.log).filter(isObj).map((r) => ({ date: str(r.date), time: str(r.time), text: str(r.text), amount: str(r.amount), balance: str(r.balance) })),
  };
}

export function mailRowOf(v: unknown): WristpadMailRow | null {
  if (!isObj(v)) return null;
  const n = int(v.n);
  if (!n) return null;
  const dir = dirOf(v.dir);
  return { n, kind: str(v.kind), dir, from: clean(v.from), to: dir === 'out' ? clean(v.to) : '', status: dir === 'out' ? str(v.status).toLowerCase() : '', when: num(v.when), subject: clean(v.subject), unread: dir === 'in' && bool(v.unread) };
}

export function mailOf(data: unknown): WristpadMail | null {
  if (!isObj(data) || !Array.isArray(data.rows)) return null;
  const rows = data.rows.map(mailRowOf).filter((r): r is WristpadMailRow => !!r);
  return { stored: int(data.stored, rows.length), unread: int(data.unread, rows.filter((r) => r.unread).length), rows };
}

export function messageOf(data: unknown): WristpadMessage | null {
  if (!isObj(data)) return null;
  const n = int(data.n);
  if (!n) return null;
  const dir = dirOf(data.dir);
  return { n, kind: str(data.kind), dir, from: clean(data.from), to: dir === 'out' ? clean(data.to) : '', status: dir === 'out' ? str(data.status).toLowerCase() : '', when: num(data.when), subject: clean(data.subject), body: clean(data.body) };
}

// ─── the look (CONTRACT "Client rules") ───

export const SHELL_OF: Record<PadFamily, Shell> = {
  standard: 'polymer', refurbished: 'yellowed', pro: 'gunmetal', slimline: 'gunmetal', rugged: 'orange', milspec: 'olive', courier: 'black', cyberpad: 'bare',
};
export const shellOf = (pad: WristpadPad | null): Shell => (pad ? SHELL_OF[pad.family] : 'polymer');

/** The street pads (standard, refurbished) and any damaged/critical/wrecked pad → salvaged (tape, cracked lens,
 *  brownouts); a worn premium pad → used; the rest good → clean. */
export function wearOf(pad: WristpadPad | null): Wear {
  if (!pad) return 'salvaged';
  if (pad.family === 'standard' || pad.family === 'refurbished' || pad.condition === 'damaged' || pad.condition === 'critical' || pad.condition === 'wrecked') return 'salvaged';
  if (pad.condition === 'worn') return 'used';
  return 'clean';
}

/** The pad's own backlight: the hardened shells read green, the courier's cold, the rest amber. */
export function padBacklight(pad: WristpadPad | null): Backlight {
  if (!pad) return 'amber';
  if (pad.family === 'milspec' || pad.family === 'rugged') return 'green';
  if (pad.family === 'courier' || pad.family === 'pro' || pad.family === 'cyberpad') return 'ice';
  return 'amber';
}

/** The cap meter: eight segments of storage used, green then amber then red. */
export function storageSegments(storage: WristpadStatus['storage'], n = 8): string {
  if (!storage || storage.total <= 0) return '.'.repeat(n);
  const used = Math.min(1, Math.max(0, (storage.total - storage.free) / storage.total));
  const lit = used > 0 ? Math.max(1, Math.round(used * n)) : 0;
  let out = '';
  for (let i = 0; i < n; i++) out += i >= lit ? '.' : i < 5 ? 'g' : i < 7 ? 'a' : 'r';
  return out;
}

/**
 * The port row: 'p' plugged (a module in it), 'o' open socket, 'x' epoxied shut. CONTRACT: `ports` sockets plus
 * `ports_sealed` epoxied ones (the example has ports 2, used 2, sealed 1), so sealed ones are drawn after the rest.
 */
export function portRow(pad: WristpadPad | null): string {
  if (!pad || pad.family === 'cyberpad') return '';
  const used = Math.min(pad.ports_used, pad.ports);
  return 'p'.repeat(used) + 'o'.repeat(pad.ports - used) + 'x'.repeat(pad.ports_sealed);
}

/** A relative time: `then` in unix seconds (real), `now` in ms. */
export function agoOf(then: number, now = Date.now()): string {
  if (!then) return '';
  const s = Math.max(0, Math.round(now / 1000 - then));
  if (s < 45) return 'now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min`;
  const h = Math.round(m / 60);
  if (h < 48) return `${h} h`;
  return `${Math.round(h / 24)} d`;
}

/** The app keys the companion knows how to draw, with the glyph each uses. Unknown keys get the generic chip. */
export const GLYPH_OF: Record<string, string> = {
  spacebook: 'spacebook', board: 'mesh', mesh: 'mesh', bankcorp: 'bank', bank: 'bank', outfit: 'outfit', messages: 'messages',
  radio: 'radio', map: 'map', gigs: 'gigs', nya: 'nya', vid: 'vid', vided: 'vid', texed: 'texed', device: 'status', status: 'status',
};
export const glyphOf = (key: string) => GLYPH_OF[key] ?? 'chip';

/**
 * The nine home tiles: Device always last; the eight before it are the pad's programs in the game's order, the
 * runnable and badged first only if there are more than eight.
 */
export function tilesOf(apps: WristpadApp[]): Array<WristpadApp | { key: 'device'; title: string; state: 'running'; why: ''; badge: 0 }> {
  const device = { key: 'device' as const, title: 'Device', state: 'running' as const, why: '' as const, badge: 0 as const };
  const own = apps.filter((a) => a.key !== 'device' && a.key !== 'status');
  if (own.length <= 8) return [...own, device];
  const rank = (a: WristpadApp) => (a.badge > 0 ? 0 : a.state === 'running' ? 1 : a.state === 'stopped' ? 2 : 3);
  const pick = [...own].sort((a, b) => rank(a) - rank(b)).slice(0, 8);
  return [...own.filter((a) => pick.includes(a)), device];
}

/** The note kinds the game sends, as the small label above a toast or a shade row. */
export const NOTE_KIND: Record<string, string> = {
  mail: 'Mail', text: 'Text', notice: 'Notice', pm: 'Message', sync: 'Sync', gig: 'Gig', storage: 'Storage', light: 'Light',
};
