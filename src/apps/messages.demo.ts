/** DEV ONLY (`?wpdemo`): the game's side of the Messages app's messages, on synthetic data. Never in the published bundle. */
import type { AppDemo } from './demo-types';

const now = () => Math.floor(Date.now() / 1000);
interface Row { kind: 'text' | 'mail'; dir: 'in' | 'out'; from: string; to?: string; status?: string; when: number; body: string; read: boolean }
/** Oldest first, as the game numbers them. Invented people only. */
let box: Row[] | null = null;
const seed = (): Row[] => [
  { kind: 'mail', dir: 'in', from: 'BankCorp', when: now() - 18 * 86400, body: 'BankCorp: your statement for the month is ready at any terminal.', read: true },
  { kind: 'text', dir: 'out', from: 'Q7x2Lm40', to: 'Marisol', status: 'delivered', when: now() - 2 * 86400 - 600, body: 'Still on for the dock nine run?', read: true },
  { kind: 'text', dir: 'in', from: 'Marisol', when: now() - 2 * 86400, body: 'Yes. Bring the good gloves, the cold store is iced up again.', read: true },
  { kind: 'mail', dir: 'out', from: 'Q7x2Lm40', to: 'Kessler', status: 'bounced', when: now() - 20 * 3600, body: 'About the parts list you sent me: two of the seals are the wrong size.', read: true },
  { kind: 'text', dir: 'in', from: 'Tallow', when: now() - 14 * 60, body: "Saw your ad on the Mesh. Still looking for someone who can patch a coolant line? I'm at the Bazaar until the shift change.", read: false },
];
const preview = (s: string) => (s.length > 34 ? `${s.slice(0, 31)}...` : s);
const mail = () => {
  const b = box ?? (box = seed());
  return {
    stored: b.length, unread: b.filter((r) => r.dir === 'in' && !r.read).length,
    rows: b.map((r, i) => ({ n: i + 1, kind: r.kind, dir: r.dir, from: r.from, ...(r.dir === 'out' ? { to: r.to, status: r.status } : {}), when: r.when, subject: preview(r.body), unread: r.dir === 'in' && !r.read })),
  };
};

export const demo: AppDemo = {
  answer(pkg, data, reply) {
    const b = box ?? (box = seed());
    switch (pkg) {
      case 'Wristpad.Mail': reply('Wristpad.Mail', mail()); return true;
      case 'Wristpad.Read': {
        const n = Number(data?.n) || 0, r = b[n - 1];
        if (!r) { reply('Wristpad.Result', { action: 'read', ok: false, text: 'Usage: =msg read <n>  (=msg lists them)' }); return true; }
        r.read = true;
        reply('Wristpad.Message', { n, kind: r.kind, dir: r.dir, from: r.from, ...(r.dir === 'out' ? { to: r.to, status: r.status } : {}), when: r.when, subject: preview(r.body), body: r.body });
        reply('Wristpad.Mail', mail(), 200);
        return true;
      }
      case 'Wristpad.MailSend': {
        const to = String(data?.to ?? '').trim(), text = String(data?.text ?? '').trim(), kind = data?.kind === 'mail' ? 'mail' : 'text';
        if (!to || !text) { reply('Wristpad.Result', { action: 'mailsend', ok: false, text: `Usage: =msg ${kind === 'mail' ? 'send' : 'text'} <name or id> = <message>` }); return true; }
        if (!['tallow', 'marisol', 'kessler'].includes(to.toLowerCase())) { reply('Wristpad.Result', { action: 'mailsend', ok: false, text: `No radio answers to '${to}'.` }); return true; }
        reply('Wristpad.Result', { action: 'mailsend', ok: true, text: '' });
        b.push({ kind, dir: 'out', from: 'Q7x2Lm40', to: to[0]!.toUpperCase() + to.slice(1).toLowerCase(), status: 'held', when: now(), body: text, read: true });
        reply('Wristpad.Mail', mail(), 2400);
        return true;
      }
      case 'Wristpad.MailDelete': {
        if (data?.which === 'read') {
          if (!b.some((r) => r.read)) { reply('Wristpad.Result', { action: 'maildelete', ok: false, text: 'Nothing to delete.' }); return true; }
          box = b.filter((r) => !r.read);
        } else {
          const n = Number(data?.n) || 0, r = b[n - 1];
          if (!r) { reply('Wristpad.Result', { action: 'maildelete', ok: false, text: 'Usage: =msg del <n> | =msg del read | =msg del all' }); return true; }
          if (r.when !== Number(data?.when)) { reply('Wristpad.Result', { action: 'maildelete', ok: false, text: 'That message has moved in the list. Here it is as it stands now.' }); reply('Wristpad.Mail', mail()); return true; }
          b.splice(n - 1, 1);
        }
        reply('Wristpad.Result', { action: 'maildelete', ok: true, text: '' });
        reply('Wristpad.Mail', mail(), 1800);
        return true;
      }
      default: return false;
    }
  },
};
