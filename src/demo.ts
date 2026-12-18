/**
 * DEV ONLY. With `?wpdemo` (or `?wpdemo=pro|refurb|standard|rugged|milspec|courier|cyber|nopad`) in the μClient URL
 * the panel runs on the SYNTHETIC fixtures in fixtures.ts instead of GMCP, so it can be looked at in a client with no
 * game. `npm run build` swaps this file for demo-off.ts (scripts/build.mjs), so the published bundle has neither
 * the fixtures nor this code. `npm run dev` serves it, gated on the query parameter.
 */
import { BANK, FIXTURES, MAIL, MESSAGE, NOTE } from './fixtures';

export interface DemoSink { status(d: unknown): void; note(d: unknown): void; result(d: unknown): void; bank(d: unknown): void; mail(d: unknown): void; message(d: unknown): void }

/** The `?wpdemo` choice, kept for the tab: μClient drops the query after boot and a dev rebuild re-activates us. */
const param = () => {
  try {
    const q = new URLSearchParams(globalThis.location?.search ?? '').get('wpdemo');
    if (q !== null) { globalThis.sessionStorage?.setItem('wpdemo', q); return q; }
    return globalThis.sessionStorage?.getItem('wpdemo') ?? null;
  } catch { return null; }
};
export const demoWanted = () => param() !== null;

export function startDemo(sink: DemoSink) {
  const name = (param() || 'refurb') as keyof typeof FIXTURES;
  const st = structuredClone((FIXTURES[name] ?? FIXTURES.refurb) as unknown) as Record<string, any>;
  // The fixtures were made at a fixed real time; move them to now so the clock and "ago" read sensibly.
  const shift = Math.floor(Date.now() / 1000) - (st.clock?.real ?? Math.floor(Date.now() / 1000));
  if (st.clock) st.clock.real += shift;
  if (st.carrier?.synced) st.carrier.synced += shift;
  for (const l of st.latest ?? []) l.when += shift;
  const mail = structuredClone(MAIL) as typeof MAIL;
  for (const r of mail.rows) (r as { when: number }).when += shift;
  const timers: ReturnType<typeof setTimeout>[] = [];
  const later = (ms: number, f: () => void) => timers.push(setTimeout(f, ms));
  later(30, () => sink.status(structuredClone(st)));
  later(3500, () => sink.note({ ...NOTE, when: Math.floor(Date.now() / 1000) }));
  return {
    sid: 'wpdemo',
    stop: () => { for (const t of timers) clearTimeout(t); },
    /** The game's side of an outbound message. */
    answer(pkg: string, data: any) {
      const app = typeof data?.app === 'string' ? data.app : '';
      switch (pkg) {
        case 'Wristpad.Get': later(20, () => sink.status(structuredClone(st))); break;
        case 'Wristpad.Light':
          if (!st.light?.fitted) { later(80, () => sink.result({ action: 'light', ok: false, text: 'Your wristpad has no flashlight module fitted.' })); break; }
          st.light.on = typeof data?.on === 'boolean' ? data.on : !st.light.on;
          later(120, () => { sink.result({ action: 'light', ok: true, text: st.light.on ? 'You switch on your wristpad light.' : 'You switch off your wristpad light.' }); sink.status(structuredClone(st)); });
          break;
        case 'Wristpad.Run': case 'Wristpad.Stop': {
          const a = st.apps?.find((x: any) => x.key === app);
          if (a) a.state = pkg === 'Wristpad.Run' ? 'running' : 'stopped';
          later(200, () => sink.status(structuredClone(st)));
          break;
        }
        case 'Wristpad.Open': later(150, () => sink.result({ action: 'open', ok: true, text: '' })); break;
        case 'Wristpad.Bank':
          if (!st.bank) later(150, () => sink.result({ action: 'bank', ok: false, text: 'BankCorp needs a carrier.' }));
          else later(150, () => sink.bank(structuredClone(BANK)));
          break;
        case 'Wristpad.Mail': later(150, () => sink.mail(structuredClone(mail))); break;
        case 'Wristpad.Read': {
          const n = Number(data?.n) || 1;
          const row = mail.rows.find((r) => r.n === n);
          if (row?.unread) { row.unread = false; mail.unread = Math.max(0, mail.unread - 1); }
          later(150, () => { sink.message({ ...MESSAGE, n, subject: row?.subject ?? MESSAGE.subject, from: row?.from ?? MESSAGE.from, when: row?.when ?? MESSAGE.when }); sink.mail(structuredClone(mail)); });
          break;
        }
        default: break;
      }
    },
  };
}
