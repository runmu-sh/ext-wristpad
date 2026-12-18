/**
 * The public types of @runmu.sh/ext-wristpad: the GMCP `Wristpad 1` payloads as the extension holds them after
 * normalizing (src/model.ts), and the API it exports to other extensions (`ctx.api('wristpad')`).
 * The wire contract is ~/work/wristpad/notes/CONTRACT.md (Torchship). No payload carries an object or character id.
 */

export type PadFamily = 'standard' | 'refurbished' | 'pro' | 'slimline' | 'rugged' | 'courier' | 'milspec' | 'cyberpad';
export type PadKind = 'worn' | 'implant' | 'carried' | 'held';
export type PadCondition = 'good' | 'worn' | 'damaged' | 'critical' | 'wrecked';
export type CarrierState = 'linked' | 'black' | 'nosignal';
export type AppState = 'running' | 'stopped' | 'blocked' | 'nomodule';
export type NoteKind = 'mail' | 'text' | 'notice' | 'pm' | 'sync' | 'gig' | 'storage' | 'light';

export interface WristpadPad {
  label: string;
  family: PadFamily;
  kind: PadKind;
  condition: PadCondition;
  ports: number;
  ports_used: number;
  ports_sealed: number;
  encryption: number;
  /** open | booting | closed, or '' when the game does not say. */
  console: '' | 'open' | 'booting' | 'closed';
}
export interface WristpadApp { key: string; title: string; state: AppState; why: string; badge: number }
export interface WristpadLatest { app: string; from: string; kind: string; text: string; when: number; read: boolean }
export interface WristpadOtherPad { label: string; kind: string; current: boolean }

/** `Wristpad.Status`, normalized. With `available: false` most parts are their empty values. */
export interface WristpadStatus {
  available: boolean;
  error: string;
  pad: WristpadPad | null;
  /** photo: the token of your Spacebook photo ('' none; only on your own pad), fetched with Wristpad.PhotoGet. */
  account: { handle: string; id: string; mine: boolean; photo: string };
  carrier: { state: CarrierState; where: string; synced: number; held: number };
  storage: { free: number; total: number } | null;
  compute: { used: number; total: number } | null;
  light: { fitted: boolean; on: boolean };
  modules: Array<{ kind: string; name: string }>;
  apps: WristpadApp[];
  bank: { balance: string } | null;
  latest: WristpadLatest[];
  pads: WristpadOtherPad[];
  /** IC epoch seconds at real epoch `real`, running `rate` IC seconds per real second; `offset` is the game's zone. */
  clock: { ic: number; real: number; rate: number; text: string; offset: number } | null;
}

/** `Wristpad.Note`: a live event (never kept from a replay). */
export interface WristpadNote { app: string; kind: string; text: string; when: number }
/** `Wristpad.Result`: the answer to an action, in the game's words. */
export interface WristpadResult {
  action: string; ok: boolean; text: string;
  /** Run/Stop/Open: the app key it was about ('' when the game does not say). */
  app: string;
  /** Light: the light's state afterwards, when the game says. */
  on?: boolean;
  /** PhotoSet: the new photo's token. */
  photo?: string;
}
export interface WristpadBank {
  accounts: Array<{ number: string; label: string; balance: string; primary: boolean }>;
  log: Array<{ date: string; time: string; text: string; amount: string; balance: string }>;
}
/** `dir` in|out; an outgoing message also has `to` and `status` (held|sent|delivered|bounced, or ''). */
export interface WristpadMailRow { n: number; kind: string; dir: 'in' | 'out'; from: string; to: string; status: string; when: number; subject: string; unread: boolean }
export interface WristpadMail { stored: number; unread: number; rows: WristpadMailRow[] }
export interface WristpadMessage { n: number; kind: string; dir: 'in' | 'out'; from: string; to: string; status: string; when: number; subject: string; body: string }

/** The look the client derives from the pad (CONTRACT "Client rules"). */
export type Shell = 'polymer' | 'yellowed' | 'gunmetal' | 'orange' | 'olive' | 'black' | 'bare';
export type Wear = 'clean' | 'used' | 'salvaged';
export type Backlight = 'amber' | 'green' | 'ice';

/** A screen of the pad. */
export type WristpadView =
  | { kind: 'home' }
  | { kind: 'shade' }
  | { kind: 'device' }
  | { kind: 'bank'; data: WristpadBank | null; error: string }
  | { kind: 'messages'; error: string }
  | { kind: 'message'; n: number; data: WristpadMessage | null; error: string }
  /** Framing a picked picture for your Spacebook photo (src/photo.ts). */
  | { kind: 'photo'; img: HTMLImageElement | null; crop: import('./photo').Crop; busy: boolean; error: string; sent: string }
  /** A screen of an app module (src/apps/<key>.ts). */
  | import('./apps/types').AppView;

/** Setting keys (`mu.settings`). */
export const SETTINGS = { backlight: 'backlight', steady: 'steady', wear: 'wear', alerts: 'alerts' } as const;

/** What other extensions get from `ctx.api('wristpad')`. */
export interface WristpadApi {
  /** The last `Wristpad.Status` of a session (default the active one), or null. */
  status(sid?: string): WristpadStatus | null;
  /** Ask the game for the pad now (`Wristpad.Get`). Resolves false when it could not be sent. */
  refresh(sid?: string): Promise<boolean>;
}
