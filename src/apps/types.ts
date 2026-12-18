/**
 * The contract between the pad (src/index.ts) and one app screen module (src/apps/<key>.ts).
 *
 * An app module owns everything about its program: its screens, its view state, the GMCP it sends and receives, its
 * CSS and its copy. The pad owns the case, the status bar, the Back / Home / Alerts keys, the view stack, toasts and
 * the shade. A module never reaches into index.ts; it gets an AppCtx per mounted panel.
 *
 * Wire shapes for an app's own messages are `Wristpad.<Name>` (in) / `Wristpad.<Name>` (out) under the `Wristpad 1`
 * package (CONTRACT.md "Apps"). Add each to package.json `muclient.contributes.gmcp[0].messages` with a schema in
 * schema/. The game answers a refused action with `Wristpad.Result {action, ok:false, text}` in its own words:
 * `result()` gets those whose `action` is in the module's `actions` list.
 *
 * Game text is only ever set as text (`h` children or `textContent`), never as markup.
 */
import type { WristpadApp, WristpadResult, WristpadStatus } from '../types';

/** One screen on an app's stack. `app` is the module key; the rest is the module's own (kept on the panel). */
export interface AppView { kind: 'app'; app: string; screen: string; [k: string]: unknown }

export interface AppCtx {
  /** The session, or null (no session: the pad shows Disconnected and never renders an app). */
  sid: string | null;
  /** The last Wristpad.Status (always available when render runs). */
  status(): WristpadStatus;
  /** Send `Wristpad.<name>` (name without the prefix). Resolves false when it could not be sent. */
  send(name: string, data?: Record<string, unknown>): Promise<boolean>;
  /** Send any package by full name (e.g. 'Spacebook.Get'), for apps with `supports`. */
  sendRaw(pkg: string, data?: Record<string, unknown>): Promise<boolean>;
  /** Push a new screen of this app (Back pops it). */
  push(screen: string, state?: Record<string, unknown>): void;
  /** Pop one screen (as the Back key). */
  back(): void;
  /** Replace the top screen of this app (same stack depth). */
  replace(screen: string, state?: Record<string, unknown>): void;
  /** The current top view, when it is this app's. */
  top(): AppView | null;
  /** Every view of this app on the stack, oldest first (to fill one that is not on top). */
  views(): AppView[];
  /** Redraw the screen (keeps scroll and focus). */
  redraw(): void;
  /** A toast on the LCD, as the game's own words. `glyph` defaults to the app's. */
  toast(title: string, text: string, glyph?: string): void;
  /** Ask the pad to run a program on the pad itself (`Wristpad.Open {app}`), as the tile does for unbuilt apps. */
  openOnPad(key: string): void;
  /** Start or stop a program (`Wristpad.Run` / `Wristpad.Stop`). */
  runStop(key: string, run: boolean): void;
  /** Per-world storage for this app (keys are namespaced `app.<key>.`); not synced. */
  store: { get<T>(k: string, d: T): T; set(k: string, v: unknown): void };
  /** The panel's live notes for this app (newest first). */
  notes(): Array<{ kind: string; text: string; when: number }>;
  /** Steady (no motion): skip cursors, blinks and slides. */
  steady(): boolean;
  /** A Spacebook photo by its token (a card's `photo`), as a data URL once fetched, or null (asked for, once; the panel redraws when it comes). `key` is the person's Spacebook key ('' for yourself). */
  photo(key: string, token: string): string | null;
  /** Open your own Spacebook photo screen: pick a picture and frame it (your own pad only). */
  pickPhoto(): void;
  /** Open another extension's panel when installed (Spacebook, Mesh). Resolves false when it is not. */
  openPanel(id: string): Promise<boolean>;
}

/** The pieces of the pad an app screen draws with (the same helpers the built-in screens use). */
export interface AppKit {
  h: typeof import('@muclient/sdk').h;
  icon(id: string, cls?: string): HTMLElement;
  /** The status bar row (time, tray, signal); put it first. */
  statusBar(): HTMLElement;
  /** The app header: back arrow + title. */
  head(title: string, glyph: string): HTMLElement;
  /** A section heading with an optional count. */
  sec(label: string, n?: number | string): HTMLElement;
  /** A dl of label/value pairs (empty values dropped). */
  kv(pairs: Array<[string, string | HTMLElement | null]>): HTMLElement;
  /** A 0..1 bar. */
  meter(frac: number): HTMLElement;
  /** A centered state (Loading…, a refusal, an empty list) inside .body. */
  state(big: string, why?: string, testid?: string, dots?: boolean): HTMLElement;
  /** "ago" text for an epoch-seconds time ('' for 0). */
  ago(when: number): string;
  /** `data-k` for focus keeping across redraws: spread into a button's attrs. */
  key(k: string): { 'data-k': string };
}

export interface AppModule {
  /** Not built yet: the pad ignores this module. Remove the line when the app is done. */
  stub?: boolean;
  /** Program key(s) this module draws (the Status apps[].key). */
  keys: string[];
  /** Copy for the tile/title (the Status title wins when present). */
  title: string;
  /** Extra GMCP packages to declare in Core.Supports (e.g. 'Spacebook 1', 'Mesh 1'), for apps that reuse a package the game already speaks. */
  supports?: string[];
  /** Inbound packages this app listens to (full names: `Wristpad.<Name>`, or e.g. `Spacebook.List` with `supports`). */
  inbound?: string[];
  /** `Wristpad.Result.action` values this app handles (lowercase). */
  actions?: string[];
  /** CSS added once (selectors under `.wp .<prefix>-…`; use the --wp-* tokens of skin.ts). */
  css?: string;
  /** The tile was tapped: push the first screen and ask the game for its data. Return false to fall back to Open on the pad. */
  open(ctx: AppCtx, app: WristpadApp): boolean | void;
  /** Draw the top screen: the full LCD content (status bar first). */
  render(ctx: AppCtx, kit: AppKit, view: AppView): HTMLElement[];
  /** An inbound package arrived for this session (not a replay). Update views (ctx.views()) and redraw. */
  receive?(ctx: AppCtx, pkg: string, data: unknown): void;
  /** A Wristpad.Result for one of `actions` arrived. Return true when it was shown in place (no toast). */
  result?(ctx: AppCtx, r: WristpadResult & Record<string, unknown>): boolean;
  /** Screens that may be restored on the next mount (the pad stores `app:<key>:<screen>`); open() is called again for them. */
  restorable?: boolean;
}
