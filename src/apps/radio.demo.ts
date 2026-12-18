/**
 * DEV ONLY (`?wpdemo`): the game's side of the Radio app's messages, on SYNTHETIC data. The on-air name, the keys and
 * every speaker are invented (the canvas mock's Halden, Corvo, Pell, Teodor, Lisbet), never a real player or account.
 * Tune, listen and drop follow the game's channel rules; chat echoes back as a line; a few lines of chatter arrive on
 * a timer while the demo runs. Never in the published bundle.
 */
import type { AppDemo } from './demo-types';

const COMMON = ['citizen', 'commerce', 'distress', 'dockside', 'gossip', 'hazard', 'medical', 'news', 'security', 'transit', 'weather', 'atc'];
const now = () => Math.floor(Date.now() / 1000);

export function demoRadio() {
  return {
    handle: 'Kestrel9', module: 'quad-channel radio module', channels: 4, encryption: 'standard', tuned: 'citizen',
    listen: ['news', 'dockside'],
    keys: [
      { key: '$crew', label: 'crew', cipher: 'standard', heard: 'clear', send: true },
      { key: '$ninebay', label: 'ninebay', cipher: 'advanced', heard: 'garbled', send: false },
    ],
    linked: true, name_cost: '',
  };
}
export function radioState(w: ReturnType<typeof demoRadio>) {
  return { ...w, common: COMMON, listen: w.listen.map((f, i) => ({ freq: f, live: i < w.channels - 1 })) };
}

const CHATTER: Array<[string, string, string, string?]> = [
  ['news', 'Ring Desk', 'Outer ring lev service is back on the night timetable from second shift.'],
  ['citizen', 'Teodor', 'Anyone else hear the lev brakes squeal at the spine stop?'],
  ['citizen', 'Lisbet', 'Every night. You stop hearing it after a week.'],
  ['$crew', 'Pell', 'Scrubber parts are in. Bring the cart around back.'],
  ['dockside', 'Corvo', 'Bay four is clear, the hauler moved off an hour early.'],
  ['$ninebay', 'Ha#%e!', 'Dock %:^^ ^@^ =?=&? after *^~:+: shift.', 'garbled'],
];

export const demo: AppDemo = (() => {
  let w = demoRadio();
  let fed = 0;
  const TYPED = 1400; // the typing pause before a typed command lands
  const heard = (f: string) => f === w.tuned || w.listen.slice(0, w.channels - 1).includes(f) || f.startsWith('$');
  return {
    answer(pkg, data, reply) {
      if (!pkg.startsWith('Wristpad.Radio')) return false;
      const ok = (action: string) => reply('Wristpad.Result', { action, ok: true, text: '' }, TYPED);
      const no = (action: string, text: string) => reply('Wristpad.Result', { action, ok: false, text }, 300);
      const state = (ms = TYPED + 50) => reply('Wristpad.RadioState', radioState(w), ms);
      if (pkg === 'Wristpad.RadioGet') {
        state(200);
        if (!fed) {
          fed = 1;
          CHATTER.forEach(([freq, from, text, how], i) => { if (heard(freq)) reply('Wristpad.RadioLine', { freq, from, text, how: how ?? 'clear', me: false, when: now() - (CHATTER.length - i) * 60 }, 300 + i * 40); });
          reply('Wristpad.RadioLine', { freq: 'citizen', from: 'Halden', text: 'Ask the lev crew, they keep a log of every fault.', how: 'clear', me: false, when: now() }, 9000);
        }
        return true;
      }
      if (pkg === 'Wristpad.RadioTune') {
        const f = String(data?.freq ?? ''), mode = String(data?.mode ?? 'tune');
        const isKey = w.keys.some((k) => k.key === f);
        if (!COMMON.includes(f) && !isKey) { no('radiotune', `There is no frequency called '${f}'. Type 'pfrequency' to list them.`); return true; }
        if (mode === 'listen') {
          if (f === w.tuned) { no('radiotune', `You are already tuned to ${f}.`); return true; }
          if (1 + w.listen.length >= w.channels) { no('radiotune', "Every channel on your transceiver is in use. Drop one first with 'pfrequency -<name>'."); return true; }
          w = { ...w, listen: [...w.listen, f] };
        } else if (mode === 'drop') {
          if (f === w.tuned) { no('radiotune', `You are tuned to ${f}. Tune to another frequency first.`); return true; }
          w = { ...w, listen: w.listen.filter((x) => x !== f) };
        } else {
          const old = w.tuned;
          const i = w.listen.indexOf(f);
          const listen = [...w.listen];
          if (i >= 0) { if (old.startsWith('$')) listen.splice(i, 1); else listen[i] = old; } else if (isKey && !old.startsWith('$') && !listen.includes(old)) listen.push(old);
          w = { ...w, tuned: f, listen };
        }
        ok('radiotune'); state();
        return true;
      }
      if (pkg === 'Wristpad.RadioSay') {
        const text = String(data?.text ?? '').trim();
        const k = w.keys.find((x) => x.key === w.tuned);
        if (k && !k.send) { no('radiosay', `Your encryption hardware (rating 1) cannot encode ${k.key}, which needs rating 2.`); return true; }
        reply('Wristpad.RadioLine', { freq: w.tuned, from: w.handle, text, how: 'clear', me: true, when: now() }, TYPED - 100);
        ok('radiosay'); state();
        return true;
      }
      if (pkg === 'Wristpad.RadioCommand') {
        const line = String(data?.line ?? '').trim().replace(/^=/, '');
        const m = /^(\w+)\s*(.*)$/.exec(line);
        const verb = m?.[1]?.toLowerCase() ?? '';
        if (!['pm', 'page', 'newfreq', 'pnewfreq', 'name', 'pname', 'share', 'pshare', 'forget', 'pdelete', 'unfriend', 'freq', 'tune', 'chat', 'say'].includes(verb)) {
          no('radiocommand', "That isn't a Radio command. Try pm, newfreq, name, share or forget."); return true;
        }
        const rest = m?.[2] ?? '';
        if (verb === 'forget' || verb === 'pdelete') {
          const key = rest.startsWith('$') ? rest : `$${rest}`;
          w = { ...w, keys: w.keys.filter((k) => k.key !== key), tuned: w.tuned === key ? 'citizen' : w.tuned };
        } else if (verb === 'newfreq' || verb === 'pnewfreq') {
          const n = rest.replace(/^\$/, '');
          if (n && /^[A-Za-z0-9]{1,8}$/.test(n)) w = { ...w, keys: [...w.keys, { key: `$${n}`, label: n, cipher: 'standard', heard: 'clear', send: true }] };
        } else if (verb === 'name' || verb === 'pname') {
          if (rest && !w.name_cost) w = { ...w, handle: rest.split(/\s+/)[0]!, name_cost: '100 cats' };
        }
        ok('radiocommand'); state();
        return true;
      }
      return false;
    },
  };
})();
