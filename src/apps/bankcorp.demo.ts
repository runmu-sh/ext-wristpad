/** DEV ONLY (`?wpdemo`): the game's side of the BankCorp app's messages, on synthetic data. Never in the published bundle.
 *  The accounts match the fixtures' BANK (0042 Primary, 0043 Savings); the statement rows and the advance are invented.
 *  It answers Wristpad.Bank too, so the balances stay in step after a demo transfer. */
import type { AppDemo } from './demo-types';

const fmt = (n: number) => `${n.toLocaleString('en-US')} cats`;
const accounts = [
  { number: '0042', label: 'Primary', bal: 12480, access: 'owner', transfer: true, withdraw: true, primary: true },
  { number: '0043', label: 'Savings', bal: 2000, access: 'owner', transfer: true, withdraw: true, primary: false },
];
const NOTES = ['Payment from Harbor Freight', 'Transfer to #0043 by account holder', 'Deposit by account holder', 'Berth fee to Dock Office', 'Withdrawal by account holder'];
const log: Record<string, Array<{ date: string; time: string; text: string; amount: string; balance: string }>> = {
  '0042': Array.from({ length: 23 }, (_, i) => ({ date: `May ${String(8 - Math.floor(i / 4)).padStart(2, '0')}`, time: `${String(21 - (i % 12)).padStart(2, '0')}:10`, text: NOTES[i % NOTES.length]!, amount: i % 3 ? `-${(i * 37) % 500 + 20}` : `+${(i * 113) % 1500 + 100}`, balance: (12480 - i * 211).toLocaleString('en-US') })),
  '0043': [{ date: 'May 07', time: '09:02', text: 'Transfer from #0042 by account holder', amount: '+500', balance: '2,000' }],
};
const advance = { ref: 'CR-20417', house: 'Harbor Mutual', ticker: 'HBMU', bal: 640, daily: 40, next: 'May 10 06:00' };

const bankNow = () => ({
  accounts: accounts.map((a) => ({ number: a.number, label: a.label, balance: fmt(a.bal), primary: a.primary })),
  log: (log[accounts.find((a) => a.primary)!.number] ?? []).slice(0, 8),
});
const accessNow = () => ({ accounts: accounts.map((a) => ({ number: a.number, access: a.access, transfer: a.transfer, withdraw: a.withdraw })), total: fmt(accounts.reduce((n, a) => n + a.bal, 0)) });
const advNow = () => {
  const p = accounts.find((a) => a.primary)!;
  return { advances: advance.bal > 0 ? [{ ref: advance.ref, house: advance.house, ticker: advance.ticker, balance: fmt(advance.bal), daily: fmt(advance.daily), next: advance.next, arrears: false }] : [], primary: { number: p.number, label: p.label, balance: fmt(p.bal) } };
};
/** =transfer's refusals, in its order (synthetic accounts only; #0099 exists and belongs to someone else). */
const why = (amount: string, from: string, to: string) => {
  const amt = Number(amount);
  if (!/^\d+$/.test(amount) || !amt) return 'Amount must be a positive number of cats.';
  const src = accounts.find((a) => a.number === (from || accounts.find((x) => x.primary)!.number));
  if (!src) return `There is no account numbered #${from}.`;
  if (to !== '0099' && !accounts.some((a) => a.number === to)) return `There is no account numbered #${to}.`;
  if (src.number === to) return "You can't transfer an account to itself.";
  if (src.bal < amt) return `Insufficient funds. This account holds ${fmt(src.bal)}.`;
  return '';
};

let hasBank = true;

export const demo: AppDemo = {
  status(st) { hasBank = !!st.bank; },
  answer(pkg, data, reply) {
    const d = data ?? {};
    const str = (k: string) => (typeof d[k] === 'string' ? d[k] : typeof d[k] === 'number' ? String(d[k]) : '');
    switch (pkg) {
      case 'Wristpad.Bank':
        if (!hasBank) return false; // the core demo answers the refusal
        reply('Wristpad.Bank', bankNow(), 150);
        return true;
      case 'Wristpad.BankGet':
        if (!hasBank) { reply('Wristpad.Result', { action: 'bankget', ok: false, text: 'BankCorp needs a carrier.' }); return true; } reply('Wristpad.BankAccess', accessNow(), 160); return true;
      case 'Wristpad.BankPage': {
        const n = str('account') || accounts.find((a) => a.primary)!.number;
        const a = accounts.find((x) => x.number === n);
        if (!a) { reply('Wristpad.Result', { action: 'bankpage', ok: false, text: `There is no account numbered #${n}.` }); return true; }
        const rows = (log[n] ?? []).slice(0, 40);
        const off = Math.max(0, Number(d.offset) || 0);
        reply('Wristpad.BankStatement', { number: n, label: a.label, balance: fmt(a.bal), access: a.access, primary: a.primary, offset: off, rows: rows.slice(off, off + 10), more: off + 10 < rows.length, shown: rows.length, earlier: 0 }, 200);
        return true;
      }
      case 'Wristpad.BankCheck': {
        const w = why(str('amount'), str('from'), str('to'));
        if (w) { reply('Wristpad.Result', { action: 'bankcheck', ok: false, text: w }, 200); return true; }
        const src = accounts.find((a) => a.number === (str('from') || accounts.find((x) => x.primary)!.number))!;
        const dest = accounts.find((a) => a.number === str('to'));
        reply('Wristpad.BankConfirm', { amount: Number(str('amount')), from: src.number, to: str('to'), label: dest?.label ?? '',
          text: `Transfer ${fmt(Number(str('amount')))} from #${src.number} "${src.label}" to ${dest ? `#${dest.number} "${dest.label}"` : `#${str('to')}`}?` }, 200);
        return true;
      }
      case 'Wristpad.BankTransfer': {
        const w = why(str('amount'), str('from'), str('to'));
        if (w) { reply('Wristpad.Result', { action: 'banktransfer', ok: false, text: w }, 1500); return true; }
        const amt = Number(str('amount'));
        const src = accounts.find((a) => a.number === str('from'))!;
        const dest = accounts.find((a) => a.number === str('to'));
        src.bal -= amt; if (dest) dest.bal += amt;
        log[src.number]?.unshift({ date: 'May 09', time: '12:00', text: `Transfer to #${str('to')} by account holder`, amount: `-${amt.toLocaleString('en-US')}`, balance: src.bal.toLocaleString('en-US') });
        reply('Wristpad.Result', { action: 'banktransfer', ok: true, text: `Transferred ${fmt(amt)} from #${src.number} to #${str('to')}.` }, 1800);
        reply('Wristpad.Bank', bankNow(), 1900);
        reply('Wristpad.BankAccess', accessNow(), 1950);
        return true;
      }
      case 'Wristpad.BankPrimary': {
        const a = accounts.find((x) => x.number === str('account'));
        if (!a) { reply('Wristpad.Result', { action: 'bankprimary', ok: false, text: `There is no account numbered #${str('account')}.` }); return true; }
        for (const x of accounts) x.primary = x === a;
        reply('Wristpad.Result', { action: 'bankprimary', ok: true, text: `Your primary account is now #${a.number} "${a.label}".` }, 1200);
        reply('Wristpad.Bank', bankNow(), 1300);
        return true;
      }
      case 'Wristpad.BankLoanGet': reply('Wristpad.BankAdvances', advNow(), 200); return true;
      case 'Wristpad.BankLoanPay': {
        const p = accounts.find((a) => a.primary)!;
        const s = str('amount');
        const amt = Math.min(advance.bal, s === 'all' ? advance.bal : Number(s) || 0);
        if (!advance.bal) { reply('Wristpad.Result', { action: 'bankloanpay', ok: false, text: 'You have no open advances.' }); return true; }
        if (amt <= 0) { reply('Wristpad.Result', { action: 'bankloanpay', ok: false, text: `Pay how much? You owe ${fmt(advance.bal)} on ${advance.ref}.` }); return true; }
        if (p.bal < amt) { reply('Wristpad.Result', { action: 'bankloanpay', ok: false, text: `Account #${p.number} holds only ${fmt(p.bal)}.` }); return true; }
        p.bal -= amt; advance.bal -= amt;
        reply('Wristpad.Result', { action: 'bankloanpay', ok: true, text: advance.bal ? `Paid ${fmt(amt)} toward ${advance.ref}.` : `${advance.ref} is paid in full.` }, 1500);
        reply('Wristpad.BankAdvances', advNow(), 1550);
        reply('Wristpad.Bank', bankNow(), 1600);
        return true;
      }
      default: return false;
    }
  },
};
