/**
 * SYNTHETIC `Wristpad 1` payloads for the tests and the dev-only demo feed (`?wpdemo=<name>`). Invented names,
 * handles, accounts and text: no real player or game data. Shapes follow CONTRACT.md exactly.
 */
const REAL = 1_800_000_000;
const IC = 12_476_106_020;
const clock = { ic: IC, real: REAL, rate: 2, text: 'Sun May 09 02:48:56 2365' };

const APPS = [
  { key: 'messages', title: 'Messages', state: 'running', badge: 2 },
  { key: 'spacebook', title: 'Spacebook', state: 'running', badge: 1 },
  { key: 'board', title: 'Mesh Board', state: 'running' },
  { key: 'bankcorp', title: 'BankCorp', state: 'running' },
  { key: 'gigs', title: 'Gigs', state: 'stopped' },
  { key: 'outfit', title: 'Outfit', state: 'running' },
  { key: 'radio', title: 'Radio', state: 'nomodule', why: 'Your wristpad has no radio module fitted.' },
  { key: 'map', title: 'Map', state: 'stopped' },
];
/** A ninth program: the grid then has more than eight and keeps the badged and running ones. */
const TEXED = { key: 'texed', title: 'TexEd', state: 'stopped' };

export const FIXTURES = {
  /** A worn, patched refurbished pad: salvaged, yellowed, one port epoxied, in the black. */
  refurb: {
    available: true, error: '',
    pad: { label: 'Refurbished Wristpad', family: 'refurbished', kind: 'worn', condition: 'worn', ports: 2, ports_used: 1, ports_sealed: 1, encryption: 1, console: 'closed' },
    account: { handle: 'Q7x2Lm40', id: 'zz01ab', mine: true },
    carrier: { state: 'black', where: '', synced: REAL - 1260, held: 2 },
    storage: { free: 420, total: 2500 },
    compute: { used: 4, total: 4 },
    light: { fitted: true, on: false },
    modules: [{ kind: 'flashlight', name: 'flashlight module' }],
    apps: APPS.map((a) => (a.key === 'bankcorp' ? { ...a, state: 'blocked', why: 'BankCorp needs a carrier.' } : a)),
    latest: [
      { app: 'messages', from: 'Dock Office', kind: 'mail', text: 'Berth fees for the week are due at the office.', when: REAL - 600, read: false },
      { app: 'messages', from: 'Tamsin Reyes', kind: 'text', text: 'running late, save me a seat', when: REAL - 3000, read: false },
      { app: 'spacebook', from: 'Spacebook', kind: 'notice', text: 'Orrin Vale wants to add you.', when: REAL - 9000, read: true },
    ],
    pads: [{ label: 'Refurbished Wristpad', kind: 'worn', current: true }, { label: 'Standard Wristpad', kind: 'carried', current: false }],
    clock,
  },
  /** A clean pro pad on the station net, with BankCorp running. */
  pro: {
    available: true, error: '',
    pad: { label: 'Pro Wristpad', family: 'pro', kind: 'worn', condition: 'good', ports: 4, ports_used: 2, ports_sealed: 0, encryption: 3, console: 'closed' },
    account: { handle: 'Kd83Pq1z', id: 'zz02cd', mine: true },
    carrier: { state: 'linked', where: 'station', synced: REAL - 20, held: 0 },
    storage: { free: 6100, total: 8000 },
    compute: { used: 5, total: 8 },
    light: { fitted: true, on: true },
    modules: [{ kind: 'radio', name: 'radio transceiver module' }, { kind: 'flashlight', name: 'flashlight module' }],
    apps: APPS.map((a) => (a.key === 'radio' ? { key: 'radio', title: 'Radio', state: 'running' } : a)),
    bank: { balance: '12,480 cats' },
    latest: [
      { app: 'messages', from: 'BankCorp', kind: 'mail', text: 'Your monthly statement is ready.', when: REAL - 400, read: false },
      { app: 'gigs', from: 'Gigs', kind: 'gig', text: 'A courier run to the ring was posted.', when: REAL - 2200, read: true },
    ],
    pads: [{ label: 'Pro Wristpad', kind: 'worn', current: true }],
    clock,
  },
  /** The everyday standard pad: scratched polymer. */
  standard: {
    available: true, error: '',
    pad: { label: 'Standard Wristpad', family: 'standard', kind: 'worn', condition: 'good', ports: 2, ports_used: 0, ports_sealed: 0, encryption: 1, console: 'closed' },
    account: { handle: 'Mn55Tr0w', id: 'zz03ef', mine: false },
    carrier: { state: 'linked', where: 'colony', synced: REAL - 90, held: 0 },
    storage: { free: 2100, total: 2500 },
    compute: { used: 2, total: 4 },
    light: { fitted: false, on: false },
    modules: [],
    apps: APPS.slice(0, 6),
    bank: { balance: '300 cats' },
    latest: [],
    pads: [{ label: 'Standard Wristpad', kind: 'held', current: true }],
    clock,
  },
  rugged: {
    available: true, error: '',
    pad: { label: 'Rugged Wristpad', family: 'rugged', kind: 'worn', condition: 'damaged', ports: 3, ports_used: 1, ports_sealed: 0, encryption: 2, console: 'closed' },
    account: { handle: 'Rg19Xx7c', id: 'zz04gh', mine: true },
    carrier: { state: 'nosignal', where: '', synced: 0, held: 0 },
    storage: { free: 3000, total: 4000 }, compute: { used: 1, total: 4 }, light: { fitted: true, on: false }, modules: [],
    apps: APPS.slice(0, 5), latest: [], pads: [], clock,
  },
  milspec: {
    available: true, error: '',
    pad: { label: 'Mil-Spec Wristpad', family: 'milspec', kind: 'worn', condition: 'good', ports: 4, ports_used: 3, ports_sealed: 0, encryption: 5, console: 'closed' },
    account: { handle: 'Mx00Ol1v', id: 'zz05ij', mine: true },
    carrier: { state: 'linked', where: 'docked', synced: REAL - 5, held: 0 },
    storage: { free: 7000, total: 9000 }, compute: { used: 3, total: 8 }, light: { fitted: true, on: false }, modules: [],
    apps: [...APPS, TEXED], latest: [], pads: [], clock,
  },
  courier: {
    available: true, error: '',
    pad: { label: 'Courier Wristpad', family: 'courier', kind: 'worn', condition: 'good', ports: 2, ports_used: 1, ports_sealed: 0, encryption: 4, console: 'closed' },
    account: { handle: 'Cr44Bl4k', id: 'zz06kl', mine: true },
    carrier: { state: 'linked', where: 'local', synced: REAL - 30, held: 1 },
    storage: { free: 500, total: 3000 }, compute: { used: 2, total: 4 }, light: { fitted: false, on: false }, modules: [],
    apps: APPS.slice(0, 4), latest: [], pads: [], clock,
  },
  cyber: {
    available: true, error: '',
    pad: { label: 'Cyberpad', family: 'cyberpad', kind: 'implant', condition: 'good', ports: 0, ports_used: 0, ports_sealed: 0, encryption: 4, console: 'closed' },
    account: { handle: 'Cy12Gl4s', id: 'zz07mn', mine: true },
    carrier: { state: 'linked', where: 'station', synced: REAL - 10, held: 0 },
    storage: { free: 9000, total: 10000 }, compute: { used: 4, total: 12 }, light: { fitted: false, on: false }, modules: [],
    apps: APPS, latest: [], pads: [], clock,
  },
  nopad: {
    available: false, error: 'You are not wearing a wristpad.',
    carrier: { state: 'nosignal' },
    pads: [{ label: 'Standard Wristpad', kind: 'carried', current: false }],
  },
} as const;

export const NOTE = { app: 'messages', kind: 'mail', text: '[MAIL] Dock Office: new message', when: REAL + 30 };
export const RESULT_FAIL = { action: 'light', ok: false, text: 'Your wristpad has no flashlight module fitted.' };
export const BANK = {
  accounts: [
    { number: '0042', label: 'Primary', balance: '12,480 cats', primary: true },
    { number: '0043', label: 'Savings', balance: '2,000 cats', primary: false },
  ],
  log: [
    { date: 'May 08', time: '21:10', text: 'Payment from Harbor Freight', amount: '+1,200', balance: '12,480' },
    { date: 'May 07', time: '09:02', text: 'Transfer to Savings', amount: '-500', balance: '11,280' },
    { date: 'May 03', time: '14:44', text: 'Deposit by account holder', amount: '+2,000', balance: '11,780' },
  ],
};
export const MAIL = {
  stored: 3, unread: 2,
  rows: [
    { n: 1, kind: 'mail', from: 'Dock Office', when: REAL - 600, subject: 'Berth fees', unread: true },
    { n: 2, kind: 'text', from: 'Tamsin Reyes', when: REAL - 3000, subject: 'running late', unread: true },
    { n: 3, kind: 'mail', from: 'BankCorp', when: REAL - 90000, subject: 'Statement', unread: false },
  ],
};
export const MESSAGE = {
  n: 1, kind: 'mail', from: 'Dock Office', when: REAL - 600, subject: 'Berth fees',
  body: 'Berth fees for the week are due at the office.\nPay at the window or by transfer before the end of the shift.',
};
/** The real clock the fixtures were made at, in ms. */
export const FIXTURE_NOW = REAL * 1000;
