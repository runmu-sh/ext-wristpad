/**
 * @runmu.sh/ext-wristpad: the Torchship Wristpad Companion. The pad you wear, drawn as hardware (the B1·B Scrapyard
 * case) from GMCP `Wristpad 1` (CONTRACT.md): clock, carrier, storage, notes, the app grid, BankCorp, Messages, the
 * light switch and launches of the pad's programs. A caution latch folds it to an 80px rail.
 *
 * Host feature-detect (SDK 1.17, `feat/bare-panels`): when `mu.panels.size` exists the panel registers with
 * `chrome: 'bare'` on the left and folding resizes its column, with `grip: false` (SDK 1.18: no host grip strip or
 * dashed frame even while the layout is unlocked; the cap's right screw is the close); otherwise it is a framed right-top panel and the fold
 * is drawn inside it. `chrome`/`width` are never in the published manifest.
 *
 * Game text is only ever set as text (`h` children or `textContent`), never as markup.
 */
import { defineExtension, h, type Dispose, type Mu, type PanelMountCtx } from '@muclient/sdk';
import { COPY } from './copy';
import { SKIN_CSS } from './skin';
import { chevron, crack, icon, scuff, seg7, signal, silhouette } from './icons';
import {
  NOTE_KIND, agoOf, bankOf, dateLine, glyphOf, hhmm, icNow, mailOf, messageOf, noteBody, noteOf, padBacklight, portRow, resultOf, sameEvent,
  shellOf, statusOf, storageSegments, tilesOf, wearOf,
} from './model';
import { SETTINGS, type Backlight, type WristpadApi, type WristpadApp, type WristpadMail, type WristpadNote, type WristpadResult, type WristpadStatus, type WristpadView } from './types';
import { startDemo, demoWanted } from './demo';
import { liveModules, moduleFor } from './apps';
import type { AppCtx, AppKit, AppModule, AppView } from './apps/types';
import { PHOTO, PHOTO_TYPES, PhotoCache, clampCrop, coverSize, isPhotoType, loadImage, renderCrop, zoomAt, type Crop } from './photo';

export * from './model';

const ID = 'wristpad';
const PKG = 'Wristpad.Status';
export const SUPPORTS = ['Wristpad 1'];
/** Asking for the pad until it comes (as ext-mesh and Spacebook): Get on a backoff, re-declaring now and then. */
export const RETRY: { delays: number[]; redeclareFrom: number; redeclareMax: number; redeclareGap: number; refreshGap: number } =
  { delays: [2000, 6000, 15000, 40000, 90000], redeclareFrom: 1, redeclareMax: 24, redeclareGap: 30000, refreshGap: 5000 };
export const retryDelay = (step: number) => RETRY.delays[Math.min(step, RETRY.delays.length - 1)] ?? 90_000;
export const DECLARE_MAX = 1000;
/** Panel widths (px): the open pad and the folded rail. */
export const WIDTH = { open: 392, openMin: 300, max: 480, rail: 80 } as const;
/** Live notes kept per session for the shade. */
const NOTES_MAX = 30;
const TOAST_MS = 4200;
/** How long an Open waits for the game's Result before it says "opened" anyway. */
const OPEN_WAIT_MS = 1500;
/** How long a new photo waits for the game's answer before the screen says to look at the main window. */
const PHOTO_WAIT_MS = 8000;
/** Programs the companion draws itself; the rest run on the pad (`Wristpad.Open`). */
const PANEL_APPS: Record<string, string> = { spacebook: 'spacebook', board: 'mesh', mesh: 'mesh' };

type Answer = { photo(): void; app(pkg: string, data: unknown): void; status(prev: WristpadStatus | null): void; note(n: WristpadNote): void; result(r: WristpadResult): void; bank(d: unknown): void; mail(): void; message(d: unknown): void; redraw(): void };

/** `el.replaceChildren` without the nulls of conditional parts. */
const put = (el: Element, ...kids: Array<Node | string | null | undefined | false>) => el.replaceChildren(...(kids.filter(Boolean) as Array<Node | string>));

/** The steady (no-motion) flag from the host prefs; the test host's stubs return functions, so only `true` counts. */
const isTrue = (v: unknown) => v === true;

export default defineExtension({
  activate(ctx) {
    const mu: Mu = ctx.mu;
    mu.ui.style(SKIN_CSS);
    for (const m of liveModules()) if (m.css) mu.ui.style(m.css);
    const sized = typeof (mu.panels as unknown as { size?: unknown }).size === 'function';
    const sizePanel = (spec: { width?: number; min?: number; max?: number }, sid: string | null) => {
      if (!sized) return false;
      try { return (mu.panels as unknown as { size(id: string, s: typeof spec, sid?: string): boolean }).size(ID, spec, sid ?? undefined) === true; } catch { return false; }
    };

    const declare = () => { ctx.subscriptions.push(mu.gmcp.supports([...new Set([...SUPPORTS, ...liveModules().flatMap((m) => m.supports ?? [])])])); };
    declare();

    mu.settings.define({
      title: COPY.settingsTitle,
      items: [
        { key: SETTINGS.backlight, label: COPY.backlight, kind: 'select', default: 'pad', scope: 'global', hint: COPY.backlightHint,
          options: [{ value: 'pad', label: COPY.backlightPad }, { value: 'amber', label: COPY.backlightAmber }, { value: 'green', label: COPY.backlightGreen }, { value: 'ice', label: COPY.backlightIce }] },
        { key: SETTINGS.steady, label: COPY.steady, kind: 'toggle', default: false, scope: 'global', hint: COPY.steadyHint },
        { key: SETTINGS.wear, label: COPY.wear, kind: 'toggle', default: true, scope: 'global', hint: COPY.wearHint },
        { key: SETTINGS.alerts, label: COPY.alerts, kind: 'toggle', default: true, scope: 'world', hint: COPY.alertsHint },
      ],
    });

    // ─── per-session state ───
    const pads = new Map<string, WristpadStatus>();
    const notes = new Map<string, WristpadNote[]>();
    const unseen = new Map<string, number>();
    const mails = new Map<string, WristpadMail>();
    const answers = new Map<string, Set<Answer>>();
    /** Spacebook photos by token, shared by every panel and the Spacebook app (src/photo.ts). */
    const photos = new PhotoCache((sid, key) => { void send(sid, 'Wristpad.PhotoGet', key ? { key } : {}); });
    ctx.subscriptions.push(() => photos.stop());
    const answersOf = (sid: string) => [...(answers.get(sid) ?? [])];
    const sessionOf = (sid: string) => mu.sessions.list().find((s) => s.id === sid);
    let demo: ReturnType<typeof startDemo> | null = null;
    const connected = (sid: string | null) => !!sid && (demo?.sid === sid || sessionOf(sid)?.state === 'connected');
    const worldOf = (sid: string | null) => (sid ? sessionOf(sid)?.worldId ?? null : null);
    const send = (sid: string, pkg: string, data: unknown = {}): Promise<boolean> => {
      if (demo && sid === demo.sid) { demo.answer(pkg, data); return Promise.resolve(true); }
      return mu.gmcp.send(pkg, data, sid).then((r) => r === true, () => false);
    };
    const badgeOf = (st: WristpadStatus | null) => (st?.available ? st.apps.reduce((n, a) => n + a.badge, 0) : 0);
    const setBadge = (sid: string) => {
      if (demo?.sid === sid) return;
      const n = badgeOf(pads.get(sid) ?? null) + (unseen.get(sid) ?? 0);
      try { mu.panels.badge(ID, n > 0 ? { count: n } : null, sid); } catch { /* not open */ }
    };

    // ─── asking for the pad (as ext-mesh) ───
    const waits = new Map<string, { timer: ReturnType<typeof setTimeout> | null; step: number; redeclared: number }>();
    let lastDeclare = 0, declared = 0;
    const redeclare = (w: { redeclared: number } | null, minGap: number) => {
      const now = Date.now();
      if (declared >= DECLARE_MAX || now - lastDeclare < minGap || (w && w.redeclared >= RETRY.redeclareMax)) return false;
      if (w) w.redeclared++;
      declared++; lastDeclare = now; declare();
      return true;
    };
    const stopAsking = (sid: string) => { const w = waits.get(sid); if (w?.timer) { clearTimeout(w.timer); w.timer = null; } };
    const askLater = (sid: string) => {
      const w = waits.get(sid);
      if (!w || pads.has(sid) || !connected(sid)) { stopAsking(sid); return; }
      if (w.timer) clearTimeout(w.timer);
      w.timer = setTimeout(() => {
        w.timer = null;
        if (pads.has(sid) || !connected(sid)) return;
        if (!mu.gmcp.negotiated(sid)) { askLater(sid); return; }
        if (w.step >= RETRY.redeclareFrom) redeclare(w, RETRY.redeclareGap);
        void send(sid, 'Wristpad.Get', {});
        w.step++;
        askLater(sid);
      }, retryDelay(w.step));
    };
    const askFresh = (sid: string) => { const w = waits.get(sid); if (!w) return; stopAsking(sid); w.step = 0; w.redeclared = 0; askLater(sid); };
    const refreshNow = async (sid: string) => { redeclare(null, RETRY.refreshGap); return send(sid, 'Wristpad.Get', {}); };

    // ─── the steady flag: Reduce flicker, Calm, reduce motion ───
    let hostSteady = false;
    const prefOn = (name: 'effects.calm' | 'a11y.reduceMotion') => { try { return isTrue(mu.prefs.get(name)); } catch { return false; } };
    const steadyNow = () => hostSteady || prefOn('effects.calm') || prefOn('a11y.reduceMotion') || isTrue(mu.settings.get(SETTINGS.steady));
    const redrawAll = () => { for (const set of answers.values()) for (const a of set) a.redraw(); };
    try { ctx.subscriptions.push(mu.theme.watch((t) => { const was = hostSteady; hostSteady = t?.reduceMotion === true; if (was !== hostSteady) redrawAll(); })); } catch { /* old host */ }
    for (const p of ['effects.calm', 'a11y.reduceMotion'] as const) {
      try { const off = mu.prefs.watch(p, () => redrawAll()); if (typeof off === 'function') ctx.subscriptions.push(off); } catch { /* old host */ }
    }
    for (const k of Object.values(SETTINGS)) {
      try { const off = mu.settings.watch(k, () => redrawAll()); if (typeof off === 'function') ctx.subscriptions.push(off); } catch { /* old host */ }
    }

    // ─── the panel ───
    const mount = (hostEl: HTMLElement, pc: PanelMountCtx): Dispose => {
      const sid = demo ? demo.sid : pc.sid;
      const store = mu.storage.world(demo ? 'wpdemo' : pc.worldId ?? worldOf(sid), { sync: false });
      const views: WristpadView[] = [];
      let folded = store.get<boolean>('fold', false) === true;
      let flyoutOpen = false;
      let flyTimer: ReturnType<typeof setTimeout> | null = null;
      let lastMinute = '';
      let bootedFor = '';

      const pad = () => (sid ? pads.get(sid) ?? null : null);
      const top = () => views[views.length - 1] ?? null;
      const noteList = () => (sid ? notes.get(sid) ?? [] : []);
      const clockSecs = () => { const c = pad()?.clock; return c ? icNow(c) : null; };

      // the skeleton: persistent parts survive redraws (toasts, the lens effects, the latch, the flyout)
      const root = h('div', { class: 'wp', 'data-testid': 'wristpad', 'data-chrome': sized ? 'bare' : 'framed', role: 'region', 'aria-label': COPY.title });
      const deco = h('div', { class: 'x deco', 'aria-hidden': 'true' });
      const cap = h('div', { class: 'cap' });
      const scr = h('div', { class: 'scr', style: 'display:contents' });
      const toasts = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite', 'data-testid': 'wp-toasts' });
      const lensfx = h('div', { class: 'lensfx', 'aria-hidden': 'true' }, crack(), h('i', { class: 'dead' }), h('i', { class: 'bleed' }), h('i', { class: 'flick' }));
      const lcd = h('div', { class: 'lcd' }, scr, toasts, lensfx);
      const portrow = h('div', { class: 'portrow' });
      const chin = h('div', { class: 'chin' });
      const full = h('div', { class: 'full', 'data-testid': 'wp-full', id: `wp-full-${Math.random().toString(36).slice(2, 8)}` },
        h('div', { class: 'case rub' }, deco, cap, h('div', { class: 'bez' }, lcd), portrow, chin));
      const miniCap = h('div', { class: 'cap' });
      const strip = h('div', { class: 'mstrip', role: 'toolbar', 'aria-orientation': 'vertical', 'aria-label': COPY.railLabel });
      const miniChin = h('div', { class: 'chin' });
      const mini = h('div', { class: 'mini', 'data-testid': 'wp-mini' },
        h('div', { class: 'case rub' }, h('div', { class: 'x deco', 'aria-hidden': 'true' }, h('i', { class: 'edgewear' })), miniCap, h('div', { class: 'bez' }, h('div', { class: 'lcd' }, strip)), miniChin));
      const latch = h('button', { class: 'latch', type: 'button', 'data-testid': 'wp-latch', 'aria-label': COPY.fold, title: COPY.fold, 'aria-controls': full.id, onclick: () => setFold(!folded) },
        h('span', { class: 'tab' }, h('span', { class: 'hz hazard' }), chevron(), h('span', { class: 'hz hazard' })));
      const flyout = h('div', { class: 'flyout', 'data-testid': 'wp-flyout', role: 'dialog', 'aria-label': COPY.notifications });
      root.append(h('div', { class: 'clip' }, full, mini), latch, flyout);
      hostEl.append(root);

      const keyed = (k: string, attrs: Record<string, unknown>) => ({ ...attrs, 'data-k': k });

      // ─── actions ───
      const push = (v: WristpadView) => {
        if (v.kind === 'shade' && top()?.kind === 'shade') return;
        views.push(v); if (views.length > 12) views.shift(); saveScreen(); draw(true);
      };
      const back = () => { if (views.length) { views.pop(); saveScreen(); draw(true); } };
      const home = () => { views.length = 0; saveScreen(); draw(true); };
      const saveScreen = () => {
        const v = top();
        const appV = [...views].reverse().find((x): x is AppView => x.kind === 'app');
        const restorable = appV && moduleFor(appV.app)?.restorable ? `app:${appV.app}` : null;
        store.set('screen', v && (v.kind === 'device' || v.kind === 'bank' || v.kind === 'messages') ? v.kind : v?.kind === 'app' && restorable ? restorable : 'home');
      };
      const openShade = () => {
        if (top()?.kind === 'shade') { back(); return; }
        if (sid) { unseen.set(sid, 0); setBadge(sid); }
        push({ kind: 'shade' });
      };
      const lcdToast = (kind: string, text: string, glyph = 'bell') => {
        const t = h('div', { class: 'toast', 'data-testid': 'wp-toast' }, icon(glyph), h('div', { class: 'tb' }, h('span', { class: 'tk' }, kind), h('span', { class: 'tt' }, text)));
        toasts.append(t);
        while (toasts.children.length > 2) toasts.firstElementChild?.remove();
        setTimeout(() => t.remove(), TOAST_MS);
      };
      const openBank = () => { push({ kind: 'bank', data: null, error: '' }); if (sid) void send(sid, 'Wristpad.Bank', {}); };
      const openMessages = () => { push({ kind: 'messages', error: '' }); if (sid) void send(sid, 'Wristpad.Mail', {}); };
      const readMessage = (n: number) => { push({ kind: 'message', n, data: null, error: '' }); if (sid) void send(sid, 'Wristpad.Read', { n }); };
      /** Open waits for the game's Result (it answers every Open): "opened" on ok, the app's own refusal otherwise.
       *  A game that does not answer still gets the "opened" toast after OPEN_WAIT_MS. */
      const pendingOpen = new Map<string, ReturnType<typeof setTimeout>>();
      const openedToast = (key: string, title: string) => lcdToast(title, COPY.opened(title), glyphOf(key));
      const openOnPad = (a: { key: string; title: string }) => {
        if (!sid) return;
        void send(sid, 'Wristpad.Open', { app: a.key });
        const was = pendingOpen.get(a.key);
        if (was) clearTimeout(was);
        pendingOpen.set(a.key, setTimeout(() => { pendingOpen.delete(a.key); openedToast(a.key, a.title); }, OPEN_WAIT_MS));
      };
      const appTitle = (key: string) => pad()?.apps.find((x) => x.key === key)?.title ?? '';
      const launch = async (a: WristpadApp | { key: string; title: string; state: string; why: string }) => {
        if (a.key === 'device') { if (folded) setFold(false); push({ kind: 'device' }); return; }
        if ((a.state === 'blocked' || a.state === 'nomodule') && a.why) { if (folded) setFold(false); lcdToast(a.title, a.why, glyphOf(a.key)); return; }
        const mod = moduleFor(a.key);
        if (mod) {
          if (folded) setFold(false);
          if (mod.open(ctxOf(mod), a as WristpadApp) !== false) return;
        }
        if (a.key === 'bankcorp') { if (folded) setFold(false); openBank(); return; }
        if (a.key === 'messages') { if (folded) setFold(false); openMessages(); return; }
        const panel = PANEL_APPS[a.key];
        if (panel) {
          // The Spacebook and Mesh companions draw these better than the pad's own screens: open them when installed.
          try { await ctx.api(panel); mu.panels.open(panel, undefined, { focus: true, ...(sid && !demo ? { sid } : {}) }); return; } catch { /* not installed: run it on the pad */ }
        }
        openOnPad(a);
      };
      const toggleLight = () => {
        const st = pad();
        if (!sid || !st?.light.fitted) return;
        void send(sid, 'Wristpad.Light', { on: !st.light.on });
      };
      const runStop = (a: WristpadApp) => { if (sid) void send(sid, a.state === 'running' ? 'Wristpad.Stop' : 'Wristpad.Run', { app: a.key }); };

      // ─── app modules (src/apps): one AppCtx per module per panel ───
      const ctxs = new Map<AppModule, AppCtx>();
      const ctxOf = (m: AppModule): AppCtx => {
        const had = ctxs.get(m);
        if (had) return had;
        const key = m.keys[0]!;
        const mine = (v: WristpadView | null): v is AppView => !!v && v.kind === 'app' && m.keys.includes(v.app);
        const c: AppCtx = {
          sid,
          status: () => pad()!,
          send: (name, data = {}) => (sid ? send(sid, `Wristpad.${name}`, data) : Promise.resolve(false)),
          sendRaw: (pkg, data = {}) => (sid ? send(sid, pkg, data) : Promise.resolve(false)),
          push: (screen, state = {}) => push({ ...state, kind: 'app', app: key, screen }),
          back,
          replace: (screen, state = {}) => { if (mine(top())) { views[views.length - 1] = { ...state, kind: 'app', app: key, screen }; saveScreen(); draw(true); } else c.push(screen, state); },
          top: () => { const v = top(); return mine(v) ? v : null; },
          views: () => views.filter(mine),
          redraw: () => draw(),
          toast: (title, text, glyph) => lcdToast(title, text, glyph ?? glyphOf(key)),
          openOnPad: (k) => openOnPad({ key: k, title: appTitle(k) || k }),
          runStop: (k, run) => { if (sid) void send(sid, run ? 'Wristpad.Run' : 'Wristpad.Stop', { app: k }); },
          store: { get: <T,>(k: string, d: T) => store.get<T>(`app.${key}.${k}`, d), set: (k, v) => store.set(`app.${key}.${k}`, v) },
          notes: () => noteList().filter((n) => m.keys.includes(n.app)).map((n) => ({ kind: n.kind, text: noteBody(n), when: n.when })),
          steady: steadyNow,
          photo: (key, token) => photos.get(sid, key, token),
          pickPhoto: () => void pickPhoto(),
          openPanel: async (id) => { try { await ctx.api(id); mu.panels.open(id, undefined, { focus: true, ...(sid && !demo ? { sid } : {}) }); return true; } catch { return false; } },
        };
        ctxs.set(m, c);
        return c;
      };

      function setFold(v: boolean) {
        if (folded === v) return;
        folded = v;
        store.set('fold', v);
        if (!v) closeFlyout();
        applyFold();
        draw();
        (v ? strip.querySelector<HTMLElement>('button') : latch)?.focus?.();
      }
      const applyFold = () => {
        root.setAttribute('data-fold', folded ? 'folded' : 'open');
        latch.setAttribute('aria-expanded', String(!folded));
        for (const [el, hidden] of [[full, folded], [mini, !folded]] as const) {
          if (hidden) { el.setAttribute('inert', ''); el.setAttribute('aria-hidden', 'true'); (el as HTMLElement & { inert?: boolean }).inert = true; }
          else { el.removeAttribute('inert'); el.removeAttribute('aria-hidden'); (el as HTMLElement & { inert?: boolean }).inert = false; }
        }
        resize();
      };
      /** Tell the host the column width. During mount the host may not count the panel as open yet (size() says
       *  false), so it is tried again a few times. */
      let sizeTimer: ReturnType<typeof setTimeout> | null = null;
      const resize = (tries = 0) => {
        if (sizeTimer) { clearTimeout(sizeTimer); sizeTimer = null; }
        const ok = sizePanel(folded ? { width: WIDTH.rail, min: WIDTH.rail, max: WIDTH.rail } : { width: WIDTH.open, min: WIDTH.openMin, max: WIDTH.max }, demo ? null : sid);
        if (!ok && sized && tries < 6) sizeTimer = setTimeout(() => resize(tries + 1), [0, 50, 150, 400, 1000, 2500][tries]);
      };
      const closeFlyout = () => { flyoutOpen = false; if (flyTimer) { clearTimeout(flyTimer); flyTimer = null; } flyout.classList.remove('on'); put(flyout); };
      const showFlyout = (list: WristpadNote[], auto: boolean) => {
        if (!list.length) { closeFlyout(); return; }
        flyoutOpen = true;
        const r = root.getBoundingClientRect();
        flyout.style.left = `${Math.round(r.left + WIDTH.rail + 14)}px`;
        flyout.style.top = `${Math.round(r.top + 70)}px`;
        flyout.setAttribute('data-backlight', root.getAttribute('data-backlight') ?? 'amber');
        put(flyout, ...list.slice(0, 4).map((n, i) => h('button', { class: 'toast', type: 'button', 'data-testid': 'wp-fly-note', 'data-k': `fly${i}`, onclick: () => { closeFlyout(); setFold(false); openShade(); } },
          icon(glyphOf(n.app)), h('span', { class: 'tb' }, h('span', { class: 'tk' }, NOTE_KIND[n.kind] ?? COPY.noteKind, h('span', { class: 'ago' }, agoOf(n.when))), h('span', { class: 'tt' }, noteBody(n))))));
        flyout.classList.add('on');
        if (flyTimer) clearTimeout(flyTimer);
        flyTimer = auto ? setTimeout(closeFlyout, TOAST_MS) : null;
      };
      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && flyoutOpen) { closeFlyout(); latch.focus(); } };
      root.addEventListener('keydown', onKey);

      // ─── look ───
      const applyLook = () => {
        const st = pad();
        const p = st?.available ? st.pad : null;
        const bl = mu.settings.get<string>(SETTINGS.backlight);
        const backlight: Backlight = bl === 'amber' || bl === 'green' || bl === 'ice' ? bl : padBacklight(p);
        root.setAttribute('data-shell', shellOf(p));
        root.setAttribute('data-wear', mu.settings.get<boolean>(SETTINGS.wear) === false ? 'clean' : wearOf(p));
        root.setAttribute('data-backlight', backlight);
        root.setAttribute('data-family', p?.family ?? 'none');
        if (steadyNow()) root.setAttribute('data-steady', ''); else root.removeAttribute('data-steady');
        // A short boot flash when a pad first lights this panel (or the pad changes); not while steady.
        const label = p ? `${p.label}|${p.family}` : '';
        if (label && label !== bootedFor) {
          bootedFor = label;
          if (!steadyNow()) { root.classList.add('booting'); setTimeout(() => root.classList.remove('booting'), 700); }
        }
      };

      // ─── drawing: the case ───
      const screw = (r: number, ph = false) => h('i', { class: `screw${ph ? ' ph' : ''}`, style: `--r:${r}deg`, 'aria-hidden': 'true' });
      /** The cap's right screw closes the panel: with `grip: false` the host draws no × of its own. */
      const closeScrew = (ph: boolean) => h('button', keyed('close', { class: 'closescrew', type: 'button', 'data-testid': 'wp-close', 'aria-label': COPY.close, title: COPY.close, onclick: () => { try { mu.panels.close(ID); } catch { /* host */ } } }), screw(-20, ph));
      const lightPip = (st: WristpadStatus | null) => (st?.available && st.light.fitted
        ? h('button', keyed('light', { class: 'lightbtn', type: 'button', 'data-testid': 'wp-light', 'aria-pressed': String(st.light.on), 'aria-label': COPY.light(st.light.on), title: COPY.light(st.light.on), onclick: toggleLight }), h('span', { class: 'lens' }))
        : null);
      const ledBar = (st: WristpadStatus | null) => {
        const segs = storageSegments(st?.available ? st.storage : null);
        const s = st?.available ? st.storage : null;
        const pct = s && s.total > 0 ? Math.round(((s.total - s.free) / s.total) * 100) : -1;
        return h('span', { class: 'ledbar', role: 'img', 'data-testid': 'wp-storage', 'aria-label': pct >= 0 ? COPY.storageMeter(pct) : COPY.storageUnknown, title: pct >= 0 ? COPY.storageMeter(pct) : COPY.storageUnknown },
          ...[...segs].map((c) => h('i', { class: c === '.' ? '' : c })));
      };
      const drawDeco = (st: WristpadStatus | null) => {
        const sealed = st?.available && st.pad ? st.pad.ports_sealed : 0;
        put(deco, 
          h('i', { class: 'edgewear' }),
          scuff('left:22px;top:52%', 'M0 0 C 18 3, 40 4, 70 9'),
                    scuff('left:140px;top:88%', 'M0 4 C 14 2, 26 1, 44 0'),
          scuff('right:4px;top:38%', 'M8 0 C 5 10, 3 18, 6 28 M9 22 C 7 30, 5 36, 4 44'),
          h('i', { class: 'kapton', style: 'left:-10px;top:30%;transform:rotate(-8deg)' }),
          h('i', { class: 'kapton', style: 'right:-6px;bottom:22%;transform:rotate(-38deg)' }),
          h('i', { class: 'kapton', style: 'left:96px;top:-6px;width:40px;transform:rotate(4deg)' }),
          sealed ? h('i', { class: 'kapton', style: 'right:24px;bottom:58px;width:40px;height:16px;transform:rotate(5deg)' }) : null,
        );
        const u = deco.querySelectorAll('.scuff');
        u[0]?.setAttribute('class', 'scuff u');
      };
      const drawCap = (st: WristpadStatus | null) => {
        const label = st?.available && st.pad ? st.pad.label : COPY.title;
        put(cap, screw(35), h('span', { class: 'brand', 'data-testid': 'wp-model' }, label), h('span', { class: 'sp' }), lightPip(st), ledBar(st), closeScrew(wearOf(st?.pad ?? null) === 'salvaged'));
        put(miniCap, lightPip(st) ?? screw(35));
      };
      const drawPorts = (st: WristpadStatus | null) => {
        const p = st?.available ? st.pad : null;
        const row = portRow(p);
        const open = [...row].filter((c) => c === 'o').length, used = [...row].filter((c) => c === 'p').length, sealed = [...row].filter((c) => c === 'x').length;
        const plate = p && st?.account.id ? [COPY.idOn(st.account.id)] : [];
        put(portrow, 
          row ? h('span', { class: 'ports', role: 'img', 'data-testid': 'wp-ports', 'aria-label': `${COPY.portsLabel}: ${COPY.ports(open, used, sealed)}` }, ...[...row].map((c) => h('i', { class: c === 'o' ? '' : c }))) : null,
          h('span', { class: 'sp' }),
          plate.length ? h('span', { class: 'splate', 'data-testid': 'wp-plate', title: plate.join(' · ') }, ...plate.map((t, i) => h('span', { class: i === 0 ? 'pl' : 'pk' }, i ? ` · ${t}` : t))) : null,
        );
      };
      const drawChin = () => {
        const hasUnseen = !!sid && (unseen.get(sid) ?? 0) > 0;
        const k = (key: string, label: string, cls: string, on: () => void, body: HTMLElement | string, extra: Record<string, unknown> = {}) =>
          h('button', keyed(key, { class: `k2 ${cls}`, type: 'button', 'aria-label': label, title: label, 'data-testid': `wp-key-${key}`, onclick: on, ...extra }), body, h('span', { class: 'pip' }));
        put(chin, h('div', { class: 'bay' },
          k('back', COPY.back, '', back, h('span', { class: 'lbl' }, COPY.back), views.length ? {} : { 'aria-disabled': 'true' }),
          k('home', COPY.home, 'kh', home, icon('home')),
          k('alerts', COPY.alertsKey, '', openShade, h('span', { class: 'lbl' }, COPY.alertsKey), { 'aria-expanded': String(top()?.kind === 'shade'), ...(hasUnseen ? { 'data-unseen': '' } : {}) })));
        put(miniChin, k('malerts', COPY.alertsKey, '', () => (flyoutOpen ? closeFlyout() : showFlyout(noteList(), false)), icon('bell'), { 'aria-expanded': String(flyoutOpen), ...(hasUnseen ? { 'data-unseen': '' } : {}) }));
      };

      // ─── drawing: the LCD ───
      const runningApps = (st: WristpadStatus) => st.apps.filter((a) => a.state === 'running');
      const statusBar = (st: WristpadStatus | null) => {
        const t = clockSecs();
        const state = st?.carrier.state ?? 'nosignal';
        const net = st?.available ? (state === 'black' ? '' : COPY.where[st.carrier.where] ?? '') : '';
        const run = st?.available ? runningApps(st) : [];
        return h('button', keyed('sbar', { class: 'sbar', type: 'button', 'data-testid': 'wp-sbar', 'aria-label': `${COPY.statusBar}. ${COPY.running(run.map((a) => a.title))}. ${COPY.signalLabel[state]}`, onclick: openShade }),
          h('span', { class: 'clock', 'data-clock': 'hm' }, t === null ? '--:--' : hhmm(t)),
          h('span', { class: 'tray', 'data-testid': 'wp-tray', 'aria-hidden': 'true' }, ...run.slice(0, 8).map((a) => icon(glyphOf(a.key)))),
          net ? h('span', { class: 'net' }, net) : null,
          state === 'black' ? h('span', { class: 'blackword', 'data-testid': 'wp-black' }, COPY.black) : null,
          signal(state));
      };
      const stateScreen = (big: string, why: string, testid: string, extra: HTMLElement | null = null, dots = false) =>
        [statusBar(pad()), h('div', { class: 'state', role: 'status', 'data-testid': testid }, h('span', { class: `big${dots ? ' dots' : ''}` }, big), why ? h('span', { class: 'why' }, why) : null, extra)];

      /** Your own Spacebook photo (its picture, once fetched), or null. */
      const myPhoto = (st: WristpadStatus | null = pad()) => (st?.account.mine && st.account.photo ? photos.get(sid, '', st.account.photo) : null);
      const photoFace = (st: WristpadStatus | null) => { const u = myPhoto(st); return u ? h('img', { class: 'ph', src: u, alt: '', draggable: 'false' }) : silhouette(); };
      /** The ID card's portrait: on your own pad a button that picks a new photo, otherwise a picture. */
      const portrait = (st: WristpadStatus) => (st.account.mine
        ? h('button', keyed('portrait', { class: 'portrait', type: 'button', 'data-testid': 'wp-portrait', 'aria-label': COPY.changePhoto, title: COPY.changePhoto, onclick: () => void pickPhoto() }), photoFace(st), h('span', { class: 'edit', 'aria-hidden': 'true' }, icon('camera')))
        : h('div', { class: 'portrait', role: 'img', 'aria-label': COPY.portrait }, silhouette()));
      const nameOf = (st: WristpadStatus) => {
        if (!st.account.mine) return COPY.borrowed;
        const cn = (() => { try { return mu.gmcp.state('Char.Name', sid ?? undefined) as unknown; } catch { return undefined; } })();
        const n = cn && typeof cn === 'object' ? (cn as Record<string, unknown>).name : undefined;
        return (typeof n === 'string' && n.trim()) || st.account.handle || st.account.id || COPY.title;
      };
      /** Live notes the Status's `latest` list does not already show (it names the sender, so it wins). */
      const ownNotes = (st: WristpadStatus, list = noteList()) => list.filter((n) => !st.latest.some((l) => sameEvent(n, l)));
      /** Live notes and `latest`, one row per event, newest first. */
      const feedList = (st: WristpadStatus) => [...ownNotes(st).map((n) => ({ app: n.app, kind: n.kind, from: '', text: noteBody(n), when: n.when })),
        ...st.latest.map((l) => ({ app: l.app, kind: l.kind, from: l.from, text: l.text, when: l.when }))].sort((a, b) => b.when - a.when);
      const feedRows = (st: WristpadStatus) => feedList(st).slice(0, 3);
      const tileState = (a: { state: string }) => COPY.stateWord[a.state] ?? '';
      const renderHome = (st: WristpadStatus) => {
        const t = clockSecs();
        const rows = feedRows(st);
        const fresh = st.latest.filter((r) => !r.read).length + Math.min(sid ? unseen.get(sid) ?? 0 : 0, ownNotes(st).length);
        const tiles = tilesOf(st.apps);
        return [
          statusBar(st),
          h('div', { class: 'home', 'data-testid': 'wp-home' },
            h('div', { class: 'idc' }, portrait(st),
              h('div', { class: 'idr' },
                h('div', {}, h('span', { class: 'nm', 'data-testid': 'wp-name' }, nameOf(st)),
                  st.account.handle && st.account.handle !== nameOf(st) ? h('span', { class: 'al' }, h('b', {}, COPY.handle), ` ${st.account.handle}`) : st.account.id && st.account.mine ? h('span', { class: 'al' }, h('b', {}, COPY.idLabel), ` ${st.account.id}`) : null),
                h('span', { 'data-seg7': '', role: 'img', 'aria-label': t === null ? '' : hhmm(t) }, seg7(t === null ? '--:--' : hhmm(t))),
                h('span', { class: 'd', 'data-clock': 'date' }, t === null ? '' : dateLine(t)))),
            h('div', { class: 'homelink', 'data-testid': 'wp-link' },
              h('span', {}, h('i', { class: `lamp${st.carrier.state === 'linked' ? '' : ' off'}` }), COPY.carrierShort[st.carrier.state]),
              h('span', {}, st.carrier.synced ? COPY.synced(agoOf(st.carrier.synced)) : COPY.neverSynced, st.carrier.held ? ` · ${COPY.held(st.carrier.held)}` : ''),
              h('span', {}, st.storage ? COPY.free(st.storage.free) : '')),
            h('div', { class: 'feed', 'data-testid': 'wp-feed' },
              h('div', { class: 'fh' }, h('span', {}, COPY.latest), fresh ? h('span', {}, COPY.newCount(fresh)) : null),
              ...(rows.length ? rows.map((r, i) => h('button', keyed(`feed${i}`, { class: 'row', type: 'button', 'data-testid': 'wp-feed-row', onclick: openShade }),
                icon(glyphOf(r.app)), h('span', { class: 'tt' }, r.from ? h('b', {}, r.from) : null, r.from ? ` ${r.text}` : r.text), h('span', { class: 'ago' }, agoOf(r.when))))
                : [h('div', { class: 'none' }, COPY.nothingNew)])),
            h('div', { class: 'grid', role: 'group', 'aria-label': COPY.programs, 'data-testid': 'wp-grid' }, ...tiles.map((a) => {
              const word = tileState(a);
              const label = [a.title, word, a.badge ? COPY.badge(a.badge) : '', a.why].filter(Boolean).join('. ');
              return h('button', keyed(`app-${a.key}`, { class: 'app', type: 'button', 'data-testid': 'wp-app', 'data-app': a.key, 'data-state': a.state, 'aria-label': label, title: a.why || a.title, onclick: () => void launch(a) }),
                a.state === 'blocked' || a.state === 'nomodule' ? icon('lock', 'lock') : null,
                h('span', { class: 'glyph' }, icon(glyphOf(a.key))), h('span', { class: 'lbl' }, a.title), word ? h('span', { class: 'st' }, word) : null,
                a.badge ? h('span', { class: 'badge', 'data-testid': 'wp-badge', 'aria-hidden': 'true' }, String(a.badge > 99 ? '99+' : a.badge)) : null);
            }))),
        ];
      };
      const appHead = (title: string, glyph: string) => h('div', { class: 'ahead' },
        h('button', keyed('aback', { class: 'back', type: 'button', 'aria-label': COPY.back, title: COPY.back, 'data-testid': 'wp-back', onclick: back }), icon('back')),
        h('span', { class: 'atitle', role: 'heading', 'aria-level': '2', 'data-testid': 'wp-title' }, icon(glyph), h('span', {}, title)));
      const sec = (label: string, n?: number | string) => h('div', { class: 'sec', role: 'heading', 'aria-level': '3' }, label, n !== undefined ? h('span', { class: 'n' }, String(n)) : null);
      const kv = (pairs: Array<[string, string | HTMLElement | null]>) => h('dl', { class: 'kv' }, ...pairs.filter(([, v]) => v !== null && v !== '').flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]));
      const meter = (frac: number) => h('span', { class: 'meter', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.round(Math.max(0, Math.min(1, frac)) * 100)}%` }));

      const renderDevice = (st: WristpadStatus) => {
        const p = st.pad!;
        const row = portRow(p);
        const n = (c: string) => [...row].filter((x) => x === c).length;
        const others = st.pads.filter((x) => !x.current);
        return [statusBar(st), appHead(COPY.device, 'status'), h('div', { class: 'body', 'data-testid': 'wp-device' },
          sec(COPY.device),
          kv([
            [COPY.model, p.label],
            [COPY.condition, `${COPY.conditionWord[p.condition] ?? p.condition} · ${COPY.kindWord[p.kind] ?? p.kind}`],
            [COPY.encryption, COPY.encRating(p.encryption)],
            [COPY.portsLabel, p.family === 'cyberpad' ? COPY.ports(0, 0, 0) : COPY.ports(n('o'), n('p'), n('x'))],
            [COPY.storage, st.storage ? h('span', {}, meter(st.storage.total ? (st.storage.total - st.storage.free) / st.storage.total : 0), COPY.storageOf(st.storage.free, st.storage.total)) : null],
            [COPY.compute, st.compute ? h('span', {}, meter(st.compute.total ? st.compute.used / st.compute.total : 0), COPY.computeOf(st.compute.used, st.compute.total)) : null],
            [COPY.account, st.account.mine ? st.account.handle : COPY.borrowed],
          ]),
          sec(COPY.carrierHead),
          kv([
            [COPY.carrierHead, COPY.carrier[st.carrier.state]],
            [COPY.network, COPY.where[st.carrier.where] ?? null],
            [COPY.lastSync, st.carrier.synced ? COPY.synced(agoOf(st.carrier.synced)) : COPY.neverSynced],
            [COPY.heldKey, st.carrier.held ? String(st.carrier.held) : null],
          ]),
          sec(COPY.modules, st.modules.length || undefined),
          ...(st.modules.length ? st.modules.map((m) => h('div', { class: 'item' }, icon(m.kind === 'flashlight' ? 'light' : m.kind === 'radio' ? 'radio' : 'chip'), h('span', { class: 'grow' }, m.name || m.kind))) : [h('p', { class: 'fine' }, COPY.noModules)]),
          sec(COPY.programs, st.apps.length),
          ...st.apps.map((a) => h('div', { class: 'item', 'data-testid': 'wp-prog', 'data-app': a.key },
            icon(glyphOf(a.key)), h('span', { class: 'grow' }, a.title, a.why ? h('small', {}, a.why) : tileState(a) ? h('small', {}, tileState(a)) : null),
            a.state === 'running' || a.state === 'stopped'
              ? h('button', keyed(`rs-${a.key}`, { class: `pill${a.state === 'running' ? ' ghost' : ''}`, type: 'button', 'data-testid': 'wp-runstop', 'aria-label': `${a.state === 'running' ? COPY.stop : COPY.run} ${a.title}`, onclick: () => runStop(a) }), a.state === 'running' ? COPY.stop : COPY.run)
              : null)),
          others.length ? sec(COPY.otherPads, others.length) : null,
          ...others.map((o) => h('div', { class: 'item', 'data-testid': 'wp-other-pad' }, icon('status'), h('span', { class: 'grow' }, o.label, h('small', {}, COPY.kindWord[o.kind] ?? o.kind)))),
        )];
      };

      const renderBank = (st: WristpadStatus, v: Extract<WristpadView, { kind: 'bank' }>) => {
        const head = appHead(COPY.bank, 'bank');
        if (v.error) return [statusBar(st), head, h('div', { class: 'body' }, h('div', { class: 'state', role: 'status', 'data-testid': 'wp-bank-error' }, h('span', { class: 'why' }, v.error)))];
        if (!v.data) return [statusBar(st), head, h('div', { class: 'body' }, h('div', { class: 'state', role: 'status' }, h('span', { class: 'big dots' }, COPY.loading)))];
        const accts = [...v.data.accounts].sort((a, b) => Number(b.primary) - Number(a.primary));
        return [statusBar(st), head, h('div', { class: 'body', 'data-testid': 'wp-bank' },
          ...accts.map((a) => h('div', { class: 'acct', 'data-testid': 'wp-acct' },
            h('div', { class: 'al' }, h('span', {}, a.label || COPY.bank), h('span', {}, a.number ? `#${a.number}` : '')),
                        h('div', { class: 'bal' }, h('span', { class: 'amt' }, a.balance)),
            a.primary ? h('span', { class: 'plate on', style: 'align-self:flex-start' }, COPY.primary) : null)),
          sec(COPY.statement, v.data.log.length || undefined),
          v.data.log.length ? h('ul', { class: 'ledger', 'data-testid': 'wp-ledger' }, ...v.data.log.map((r) => h('li', {},
            h('span', { class: 'ld' }, r.date, h('small', {}, r.time)), h('span', { class: 'ln' }, r.text), h('span', { class: 'la' }, r.amount, h('small', {}, r.balance)))))
            : h('p', { class: 'fine' }, COPY.noStatement),
          h('p', { class: 'fine' }, COPY.bankNote))];
      };

      const renderMessages = (st: WristpadStatus, v: Extract<WristpadView, { kind: 'messages' }>) => {
        const m = sid ? mails.get(sid) ?? null : null;
        const head = appHead(COPY.messages, 'messages');
        if (v.error) return [statusBar(st), head, h('div', { class: 'body' }, h('div', { class: 'state', role: 'status', 'data-testid': 'wp-mail-error' }, h('span', { class: 'why' }, v.error)))];
        if (!m) return [statusBar(st), head, h('div', { class: 'body' }, h('div', { class: 'state', role: 'status' }, h('span', { class: 'big dots' }, COPY.loading)))];
        return [statusBar(st), head, h('div', { class: 'body', 'data-testid': 'wp-mail' },
          sec(COPY.storedUnread(m.stored, m.unread)),
          ...(m.rows.length ? m.rows.map((r) => h('button', keyed(`mail${r.n}`, { class: 'mail', type: 'button', 'data-testid': 'wp-mail-row', 'data-n': String(r.n), ...(r.unread ? { 'data-unread': '' } : {}), onclick: () => readMessage(r.n) }),
            icon(r.dir === 'out' ? 'send' : 'messages'), h('span', { class: 'grow' }, h('b', {}, r.subject || (r.dir === 'out' ? r.to : r.from)),
              h('small', {}, r.dir === 'out' ? [COPY.toWho(r.to), COPY.mailStatus[r.status] ?? r.status].filter(Boolean).join(' · ') : r.from)), h('span', { class: 'ago' }, agoOf(r.when))))
            : [h('p', { class: 'fine' }, COPY.noMessages)]))];
      };

      const renderMessage = (st: WristpadStatus, v: Extract<WristpadView, { kind: 'message' }>) => {
        const head = appHead(COPY.messages, 'messages');
        if (v.error) return [statusBar(st), head, h('div', { class: 'body' }, h('div', { class: 'state', role: 'status', 'data-testid': 'wp-msg-error' }, h('span', { class: 'why' }, v.error)))];
        if (!v.data) return [statusBar(st), head, h('div', { class: 'body' }, h('div', { class: 'state', role: 'status' }, h('span', { class: 'big dots' }, COPY.loading)))];
        const d = v.data;
        return [statusBar(st), head, h('div', { class: 'body', 'data-testid': 'wp-message' },
          h('div', { class: 'msg-h' }, h('b', { 'data-testid': 'wp-msg-subject' }, d.subject),
            h('small', { 'data-testid': 'wp-msg-who' }, d.dir === 'out' ? [COPY.toWho(d.to), COPY.mailStatus[d.status] ?? d.status].filter(Boolean).join(' · ') : `${COPY.from} ${d.from}`), h('small', {}, ((a) => (a === 'now' ? COPY.justNow : a ? COPY.agoText(a) : ''))(agoOf(d.when)))),
          h('p', { class: 'msg-b', 'data-testid': 'wp-msg-body' }, d.body))];
      };

      const renderShade = (st: WristpadStatus) => {
        const t = clockSecs();
        const live = noteList();
        const list = feedList(st);
        return [statusBar(st), h('div', { class: 'shade', 'data-testid': 'wp-shade' },
          h('div', { class: 'shead' }, h('span', { 'data-seg7': '' }, seg7(t === null ? '--:--' : hhmm(t), 34)), h('span', { class: 'd', 'data-clock': 'date' }, t === null ? '' : dateLine(t))),
          h('div', { class: 'link' }, signal(st.carrier.state), h('span', {}, COPY.carrier[st.carrier.state]), h('span', { class: 'sync' }, st.carrier.synced ? COPY.synced(agoOf(st.carrier.synced)) : COPY.neverSynced)),
          h('div', { class: 'nhead' }, h('span', {}, COPY.notifications),
            live.length ? h('button', keyed('clear', { class: 'txt', type: 'button', 'data-testid': 'wp-clear', onclick: () => { if (sid) { notes.set(sid, []); unseen.set(sid, 0); setBadge(sid); } draw(); } }), COPY.clearAll) : null),
          list.length ? h('ul', { class: 'nlist', 'data-testid': 'wp-notes' }, ...list.map((n) => h('li', { class: 'note', 'data-testid': 'wp-note' }, icon(glyphOf(n.app)),
            h('span', { class: 'nb' }, h('span', { class: 'tk' }, n.from || (NOTE_KIND[n.kind] ?? COPY.noteKind), h('span', { class: 'ago' }, agoOf(n.when))), h('span', { class: 'nt' }, n.text)))))
            : h('p', { class: 'fine' }, COPY.noNotes),
          h('button', keyed('closeshade', { class: 'handle', type: 'button', 'aria-label': COPY.closeShade, title: COPY.closeShade, onclick: back }), h('i', {})))];
      };

      // ─── your Spacebook photo: pick a picture, frame it, send it (src/photo.ts) ───
      const pickPhoto = async () => {
        if (!sid) return;
        let files: File[] = [];
        try { files = await mu.files.open({ accept: [...PHOTO_TYPES] }); } catch { return; }
        const f = files[0];
        if (!f) return;
        if (folded) setFold(false);
        const bad = (error: string) => { if (top()?.kind !== 'photo') push({ kind: 'photo', img: null, crop: { z: 1, x: 0, y: 0 }, busy: false, error, sent: '' }); };
        if (!isPhotoType(f.type)) { bad(COPY.photoNotPicture); return; }
        if (f.size > PHOTO.maxFileBytes) { bad(COPY.photoTooLarge); return; }
        const img = await loadImage(f);
        if (!img) { bad(COPY.photoNotPicture); return; }
        const v = top();
        if (v?.kind === 'photo') views.pop();
        push({ kind: 'photo', img, crop: { z: 1, x: 0, y: 0 }, busy: false, error: '', sent: '' });
      };
      let photoWait: ReturnType<typeof setTimeout> | null = null;
      const usePhoto = (v: Extract<WristpadView, { kind: 'photo' }>) => {
        if (!sid || v.busy || !v.img) return;
        const data = renderCrop(v.img, v.crop, root.ownerDocument);
        if (!data) { v.error = COPY.photoTooLarge; draw(); return; }
        v.busy = true; v.error = ''; v.sent = data;
        draw();
        void send(sid, 'Wristpad.PhotoSet', { data });
        if (photoWait) clearTimeout(photoWait);
        photoWait = setTimeout(() => { photoWait = null; if (top() === v && v.busy) { v.busy = false; v.error = COPY.photoNoAnswer; draw(); } }, PHOTO_WAIT_MS);
      };
      const renderPhoto = (st: WristpadStatus, v: Extract<WristpadView, { kind: 'photo' }>) => {
        const head = appHead(COPY.photoTitle, 'camera');
        if (!v.img) return [statusBar(st), head, h('div', { class: 'body' }, h('div', { class: 'state', role: 'status', 'data-testid': 'wp-photo-error' }, h('span', { class: 'why' }, v.error)),
          h('div', { class: 'btns photo-btns' }, h('button', keyed('ph-cancel', { class: 'pill ghost', type: 'button', 'data-testid': 'wp-photo-cancel', onclick: back }), COPY.cancel)))];
        const W = v.img.naturalWidth, H = v.img.naturalHeight;
        const pic = h('img', { class: 'src', src: v.img.src, alt: '', draggable: 'false' });
        const place = () => {
          v.crop = clampCrop(v.crop, W, H);
          const sz = coverSize(W, H, PHOTO.frameW, PHOTO.frameH, v.crop.z);
          pic.style.width = `${sz.w}px`; pic.style.height = `${sz.h}px`;
          pic.style.left = `${(PHOTO.frameW - sz.w) / 2 + v.crop.x}px`; pic.style.top = `${(PHOTO.frameH - sz.h) / 2 + v.crop.y}px`;
        };
        place();
        const pts = new Map<number, { x: number; y: number }>();
        let pinch: { d: number; z: number } | null = null;
        const frame = h('div', {
          class: 'photo-frame', 'data-testid': 'wp-photo-frame', tabindex: '0', role: 'img', 'aria-label': COPY.photoHint, 'data-k': 'ph-frame',
          onpointerdown: (e: PointerEvent) => { if (v.busy) return; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a!.x - b!.x, a!.y - b!.y) || 1, z: v.crop.z }; } e.preventDefault(); },
          onpointermove: (e: PointerEvent) => {
            const was = pts.get(e.pointerId);
            if (!was || v.busy) return;
            pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (pts.size >= 2 && pinch) { const [a, b] = [...pts.values()]; const d = Math.hypot(a!.x - b!.x, a!.y - b!.y); v.crop = zoomAt(v.crop, pinch.z * d / pinch.d, 0, 0, W, H); }
            else v.crop = { ...v.crop, x: v.crop.x + e.clientX - was.x, y: v.crop.y + e.clientY - was.y };
            place();
          },
          onpointerup: (e: PointerEvent) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; },
          onpointercancel: (e: PointerEvent) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; },
          onwheel: (e: WheelEvent) => {
            if (v.busy) return;
            e.preventDefault();
            const r = frame.getBoundingClientRect();
            const k = r.width ? PHOTO.frameW / r.width : 1;
            v.crop = zoomAt(v.crop, v.crop.z * Math.exp(-e.deltaY * 0.0015), (e.clientX - r.left) * k - PHOTO.frameW / 2, (e.clientY - r.top) * k - PHOTO.frameH / 2, W, H);
            place();
          },
          onkeydown: (e: KeyboardEvent) => {
            const step = e.shiftKey ? 24 : 6;
            const moves: Record<string, () => Crop> = {
              ArrowLeft: () => ({ ...v.crop, x: v.crop.x - step }), ArrowRight: () => ({ ...v.crop, x: v.crop.x + step }),
              ArrowUp: () => ({ ...v.crop, y: v.crop.y - step }), ArrowDown: () => ({ ...v.crop, y: v.crop.y + step }),
              '+': () => zoomAt(v.crop, v.crop.z * 1.15, 0, 0, W, H), '=': () => zoomAt(v.crop, v.crop.z * 1.15, 0, 0, W, H), '-': () => zoomAt(v.crop, v.crop.z / 1.15, 0, 0, W, H),
            };
            const m = moves[e.key];
            if (m && !v.busy) { e.preventDefault(); v.crop = m(); place(); }
          },
        }, pic, h('i', { class: 'guide', 'aria-hidden': 'true' }));
        return [statusBar(st), head, h('div', { class: 'body photo', 'data-testid': 'wp-photo' },
          h('p', { class: 'fine' }, COPY.photoHint),
          frame,
          v.error ? h('p', { class: 'fine err', role: 'status', 'data-testid': 'wp-photo-msg' }, v.error) : null,
          h('div', { class: 'btns photo-btns' },
            h('button', keyed('ph-use', { class: 'pill', type: 'button', 'data-testid': 'wp-photo-use', disabled: v.busy ? true : null, 'aria-busy': v.busy ? 'true' : null, onclick: () => usePhoto(v) }), v.busy ? COPY.photoSending : COPY.photoUse),
            h('button', keyed('ph-cancel', { class: 'pill ghost', type: 'button', 'data-testid': 'wp-photo-cancel', disabled: v.busy ? true : null, onclick: back }), COPY.cancel)))];
      };

      const kit: AppKit = {
        h, icon, statusBar: () => statusBar(pad()), head: appHead, sec, kv, meter,
        state: (big, why = '', testid = 'wp-app-state', dots = false) => h('div', { class: 'state', role: 'status', 'data-testid': testid }, h('span', { class: `big${dots ? ' dots' : ''}` }, big), why ? h('span', { class: 'why' }, why) : null),
        ago: agoOf, key: (k) => ({ 'data-k': k }),
      };
      const renderApp = (v: AppView): HTMLElement[] => {
        const m = moduleFor(v.app);
        if (!m) return stateScreen(COPY.noPad, '', 'wp-app-missing');
        try { return m.render(ctxOf(m), kit, v); } catch (e) { console.error(`[wristpad] ${v.app} render`, e); return [statusBar(pad()), appHead(m.title, glyphOf(v.app)), h('div', { class: 'body' }, kit.state(COPY.appBroke, ''))]; }
      };

      const renderRail = (st: WristpadStatus | null) => {
        const t = clockSecs();
        if (!st?.available) {
          put(strip, h('button', keyed('mport', { class: 'mport', type: 'button', 'aria-label': COPY.fold, title: COPY.fold, onclick: () => setFold(false) }), silhouette()));
          return;
        }
        put(strip, 
          h('button', keyed('mclock', { class: 'mclock', type: 'button', 'aria-label': COPY.railClock, title: COPY.railClock, onclick: () => (flyoutOpen ? closeFlyout() : showFlyout(noteList(), false)) }),
            h('span', { 'data-clock': 'hm' }, t === null ? '--:--' : hhmm(t)), signal(st.carrier.state)),
          h('button', keyed('mport', { class: 'mport', type: 'button', 'aria-label': `${nameOf(st)}. ${COPY.fold}`, title: nameOf(st), onclick: () => setFold(false) }), photoFace(st)),
          h('i', { class: 'rule', 'aria-hidden': 'true' }),
          ...tilesOf(st.apps).map((a) => {
            const label = [a.title, tileState(a), a.badge ? COPY.badge(a.badge) : '', a.why].filter(Boolean).join('. ');
            return h('button', keyed(`mapp-${a.key}`, { class: 'mi', type: 'button', 'data-testid': 'wp-rail-app', 'data-app': a.key, 'data-state': a.state, 'aria-label': label, title: label, onclick: () => void launch(a) }),
              icon(glyphOf(a.key)), a.badge ? h('span', { class: 'b', 'aria-hidden': 'true' }, String(a.badge > 99 ? '99+' : a.badge)) : null);
          }),
        );
      };

      /** Redraw. Keeps the scroll of the screen body and the focused control; `fresh` (a new screen) scrolls to the top. */
      const draw = (fresh = false) => {
        const st = pad();
        applyLook();
        const act = root.ownerDocument.activeElement as HTMLElement | null;
        const focusKey = act && root.contains(act) ? act.getAttribute('data-k') : null;
        const scrollTop = fresh ? 0 : root.querySelector('.body, .nlist')?.scrollTop ?? 0;
        drawDeco(st); drawCap(st); drawPorts(st); drawChin();
        let out: HTMLElement[];
        if (!connected(sid)) out = stateScreen(COPY.disconnected, sid ? COPY.disconnectedWhy : COPY.noSession, 'wp-disconnected');
        else if (!st) out = stateScreen(COPY.waiting, COPY.waitingWhy, 'wp-waiting', null, true);
        else if (!st.available || !st.pad) {
          const carried = st.pads.length ? h('ul', { class: 'pads' }, ...st.pads.map((p) => h('li', {}, `${p.label} · ${COPY.kindWord[p.kind] ?? p.kind}`))) : null;
          out = stateScreen(COPY.noPad, st.error, 'wp-nopad', carried);
        } else {
          const v = top();
          out = !v || v.kind === 'home' ? renderHome(st)
            : v.kind === 'shade' ? renderShade(st)
              : v.kind === 'device' ? renderDevice(st)
                : v.kind === 'bank' ? renderBank(st, v)
                  : v.kind === 'messages' ? renderMessages(st, v)
                    : v.kind === 'app' ? renderApp(v)
                      : v.kind === 'photo' ? renderPhoto(st, v)
                      : renderMessage(st, v);
        }
        put(scr, ...out);
        renderRail(st);
        const body = root.querySelector('.body, .nlist');
        if (body) body.scrollTop = scrollTop;
        if (focusKey) root.querySelector<HTMLElement>(`[data-k="${focusKey}"]`)?.focus();
        else if (fresh && act && root.contains(act) === false && root.contains(root.ownerDocument.activeElement) === false) { /* focus stayed outside */ }
        lastMinute = (() => { const t = clockSecs(); return t === null ? '' : hhmm(t); })();
      };

      // ─── the clock ───
      const tick = () => {
        const t = clockSecs();
        if (t === null) return;
        const hm = hhmm(t);
        if (hm === lastMinute) return;
        lastMinute = hm;
        for (const el of root.querySelectorAll('[data-clock=hm]')) el.textContent = hm;
        for (const el of root.querySelectorAll('[data-clock=date]')) el.textContent = dateLine(t);
        for (const el of root.querySelectorAll<HTMLElement>('[data-seg7]')) { const hgt = Number(el.querySelector('svg')?.getAttribute('height') ?? 44); el.replaceChildren(seg7(hm, hgt)); if (el.hasAttribute('aria-label')) el.setAttribute('aria-label', hm); }
      };
      const clock = setInterval(tick, 1000);
      (clock as unknown as { unref?: () => void }).unref?.();

      const answer: Answer = {
        photo: () => draw(),
        app: (pkg, data) => {
          for (const m of liveModules()) if (m.receive && m.inbound?.some((p) => p.toLowerCase() === pkg.toLowerCase())) { try { m.receive(ctxOf(m), pkg, data); } catch (e) { console.error(`[wristpad] ${pkg}`, e); } }
        },
        status: () => { draw(); restoreNow(); },
        note: (n) => {
          lcdToast(NOTE_KIND[n.kind] ?? COPY.noteKind, noteBody(n), glyphOf(n.app));
          if (folded) { showFlyout([n], true); for (const b of strip.querySelectorAll(`[data-app="${n.app}"]`)) { b.classList.add('flash'); setTimeout(() => b.classList.remove('flash'), TOAST_MS); } }
          draw();
        },
        result: (r) => {
          const v = top();
          const waiting = (v?.kind === 'bank' && r.action === 'bank' && !v.data) || (v?.kind === 'messages' && r.action === 'mail') || (v?.kind === 'message' && r.action === 'read' && !v.data);
          if (!r.ok && waiting && v && 'error' in v) { v.error = r.text; draw(); return; }
          if (r.action === 'photoset') {
            if (photoWait) { clearTimeout(photoWait); photoWait = null; }
            const pv = [...views].reverse().find((x): x is Extract<WristpadView, { kind: 'photo' }> => x.kind === 'photo');
            if (pv) {
              pv.busy = false;
              if (r.ok && r.photo && pv.sent) photos.put(r.photo, pv.sent);
              if (r.ok) { views.splice(views.indexOf(pv), 1); saveScreen(); draw(true); } else { pv.error = r.text; draw(); }
              return;
            }
            if (r.text) lcdToast(COPY.photoTitle, r.text, 'spacebook');
            return;
          }
          const owner = liveModules().find((m) => m.actions?.includes(r.action));
          if (owner?.result) { try { if (owner.result(ctxOf(owner), r as WristpadResult & Record<string, unknown>)) return; } catch (e) { console.error('[wristpad] result', e); } }
          const title = r.app ? appTitle(r.app) || r.app : '';
          if (r.action === 'open' && r.app) {
            const t = pendingOpen.get(r.app);
            if (t) { clearTimeout(t); pendingOpen.delete(r.app); }
            if (r.ok) { if (t) openedToast(r.app, title); return; }
          }
          if (r.text) lcdToast(title || (r.action === 'light' ? COPY.lightWord : COPY.title), r.text, r.action === 'light' ? 'light' : r.app ? glyphOf(r.app) : 'bell');
        },
        bank: (d) => { const b = bankOf(d); const v = top(); if (b && v?.kind === 'bank') { v.data = b; v.error = ''; draw(); } },
        mail: () => { const v = top(); if (v?.kind === 'messages') { v.error = ''; draw(); } },
        message: (d) => { const m = messageOf(d); const v = [...views].reverse().find((x): x is Extract<WristpadView, { kind: 'message' }> => x.kind === 'message' && (!m || x.n === m.n)); if (m && v) { v.data = m; v.error = ''; if (top() === v) draw(); } },
        redraw: () => draw(),
      };

      // Back where the player left it: the fold, and the screen (re-asking for its data).
      applyFold();
      const was = store.get<string>('screen', 'home');
      if (was === 'device') views.push({ kind: 'device' });
      draw();
      // BankCorp and Messages re-ask the game for their data, once the pad is known (now, or on the first status).
      let restore: string | null = was === 'bank' || was === 'messages' || (was.startsWith('app:') && !!moduleFor(was.slice(4))?.restorable) ? was : null;
      const restoreNow = () => {
        const st = pad();
        if (!restore || !st?.available) return;
        const r = restore; restore = null;
        if (r.startsWith('app:')) {
          const key = r.slice(4), m = moduleFor(key), a = st.apps.find((x) => m?.keys.includes(x.key));
          if (m && a && a.state !== 'blocked' && a.state !== 'nomodule') m.open(ctxOf(m), a);
          return;
        }
        // A module that now draws BankCorp or Messages takes the restore.
        const m = moduleFor(r === 'bank' ? 'bankcorp' : 'messages'), a = st.apps.find((x) => m?.keys.includes(x.key));
        if (m && a) { m.open(ctxOf(m), a); return; }
        if (r === 'bank') openBank(); else openMessages();
      };
      restoreNow();
      const set = sid ? (answers.get(sid) ?? answers.set(sid, new Set()).get(sid)!) : null;
      set?.add(answer);
      return () => { clearInterval(clock); if (photoWait) clearTimeout(photoWait); for (const t of pendingOpen.values()) clearTimeout(t); pendingOpen.clear(); if (sizeTimer) clearTimeout(sizeTimer); closeFlyout(); set?.delete(answer); root.removeEventListener('keydown', onKey); root.remove(); };
    };

    const spec = {
      id: ID, title: COPY.title, singleton: true, order: 38, mount,
      ...(sized ? { defaultPosition: 'left' as const, chrome: 'bare', grip: false, width: { initial: WIDTH.open, min: WIDTH.rail, max: WIDTH.max } } : { defaultPosition: 'right-top' as const }),
    };
    mu.panels.register(spec as Parameters<Mu['panels']['register']>[0]);

    // ─── feeds ───
    const onStatus = (sid: string, data: unknown, replay: boolean, touched: { v: boolean }) => {
      const st = statusOf(data);
      if (!st) { if (data === undefined) { pads.delete(sid); for (const a of answersOf(sid)) a.redraw(); askFresh(sid); } return; }
      const prev = pads.get(sid) ?? null;
      pads.set(sid, st);
      stopAsking(sid);
      if (!touched.v && st.available) { touched.v = true; if (demo?.sid !== sid) try { mu.panels.touch(ID, sid); } catch { /* old host */ } }
      setBadge(sid);
      // Say which programs started or stopped (not on the first status or a replay).
      if (prev?.available && st.available && !replay) {
        const was = new Set(prev.apps.filter((a) => a.state === 'running').map((a) => a.key));
        const now = st.apps.filter((a) => a.state === 'running');
        if (now.length !== was.size || now.some((a) => !was.has(a.key))) { try { mu.a11y.announce(COPY.running(now.map((a) => a.title)), { priority: 'polite' }); } catch { /* no a11y */ } }
      }
      for (const a of answersOf(sid)) a.status(prev);
    };
    const onNote = (sid: string, data: unknown, replay: boolean) => {
      const n = noteOf(data);
      if (!n || replay) return;
      const list = notes.get(sid) ?? [];
      list.unshift(n);
      notes.set(sid, list.slice(0, NOTES_MAX));
      unseen.set(sid, (unseen.get(sid) ?? 0) + 1);
      setBadge(sid);
      const alerts = mu.settings.get<boolean>(SETTINGS.alerts, { sid }) !== false;
      if (!alerts || (demo?.sid !== sid && !mu.effects.owner(sid))) return;
      try { mu.a11y.announce(n.text, { priority: 'polite' }); } catch { /* no a11y */ }
      for (const a of answersOf(sid)) a.note(n);
    };
    const onResult = (sid: string, data: unknown, replay: boolean) => { const r = resultOf(data); if (!r || replay) return; for (const a of answersOf(sid)) a.result(r); };
    const onBank = (sid: string, data: unknown, replay: boolean) => { if (!replay) for (const a of answersOf(sid)) a.bank(data); };
    const onMail = (sid: string, data: unknown) => { const m = mailOf(data); if (!m) return; mails.set(sid, m); for (const a of answersOf(sid)) a.mail(); };
    const onMessage = (sid: string, data: unknown, replay: boolean) => { if (!replay) for (const a of answersOf(sid)) a.message(data); };
    const onApp = (sid: string, pkg: string, data: unknown) => { for (const a of answersOf(sid)) a.app(pkg, data); };
    const onPhoto = (_sid: string, data: unknown) => {
      const d = data && typeof data === 'object' ? (data as Record<string, unknown>) : {};
      if (photos.put(typeof d.token === 'string' ? d.token : '', typeof d.data === 'string' ? d.data : '')) for (const set of answers.values()) for (const a of set) a.photo();
    };

    ctx.subscriptions.push(mu.sessions.each((s) => {
      const touched = { v: false };
      waits.set(s.id, { timer: null, step: 0, redeclared: 0 });
      const offs = [
        mu.gmcp.watch(PKG, (data, m) => onStatus(s.id, data, !!m.replay, touched), { sid: s.id }),
        mu.gmcp.watch('Char.Name', () => { for (const a of answersOf(s.id)) a.redraw(); }, { sid: s.id }),
        mu.sessions.on('state', (ref) => { if (ref.state === 'connected') askFresh(s.id); else stopAsking(s.id); for (const a of answersOf(s.id)) a.redraw(); }, { sid: s.id }),
        mu.gmcp.on('Wristpad.Note', (d, m) => onNote(s.id, d, !!m.replay), { sid: s.id }),
        mu.gmcp.on('Wristpad.Result', (d, m) => onResult(s.id, d, !!m.replay), { sid: s.id }),
        mu.gmcp.on('Wristpad.Bank', (d, m) => onBank(s.id, d, !!m.replay), { sid: s.id }),
        mu.gmcp.on('Wristpad.Mail', (d) => onMail(s.id, d), { sid: s.id }),
        mu.gmcp.on('Wristpad.Message', (d, m) => onMessage(s.id, d, !!m.replay), { sid: s.id }),
        mu.gmcp.on('Wristpad.Photo', (d) => onPhoto(s.id, d), { sid: s.id }),
        ...[...new Set(liveModules().flatMap((m) => m.inbound ?? []))].map((pkg) => mu.gmcp.on(pkg, (d, m) => { if (!m.replay) onApp(s.id, pkg, d); }, { sid: s.id })),
      ];
      askLater(s.id);
      return () => { stopAsking(s.id); waits.delete(s.id); for (const off of offs) off(); pads.delete(s.id); notes.delete(s.id); unseen.delete(s.id); mails.delete(s.id); answers.delete(s.id); };
    }));
    ctx.subscriptions.push(() => { for (const sid of [...waits.keys()]) stopAsking(sid); waits.clear(); });

    // Dev only (`?wpdemo`, never in the published build): synthetic fixtures through the same handlers.
    if (demoWanted()) {
      const touched = { v: false };
      demo = startDemo({ photo: (d) => onPhoto('wpdemo', d), app: (pkg, d) => onApp('wpdemo', pkg, d), status: (d) => onStatus('wpdemo', d, false, touched), note: (d) => onNote('wpdemo', d, false), result: (d) => onResult('wpdemo', d, false), bank: (d) => onBank('wpdemo', d, false), mail: (d) => onMail('wpdemo', d), message: (d) => onMessage('wpdemo', d, false) });
      ctx.subscriptions.push(demo.stop);
      setTimeout(() => { try { mu.panels.open(ID); } catch { /* host */ } }, 50);
    }

    const api: WristpadApi = {
      status: (sid) => { const s = sid ?? mu.sessions.active()?.id; const st = s ? pads.get(s) : undefined; return st ? structuredClone(st) : null; },
      refresh: async (sid) => { const s = sid ?? mu.sessions.active()?.id; return s ? refreshNow(s) : false; },
    };
    return api;
  },
});
