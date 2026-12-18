/**
 * DEV ONLY (`?wpdemo`): the game's side of the Gigs app (Wristpad.GigsGet → Wristpad.GigsList, Wristpad.GigsAbandon),
 * on SYNTHETIC claims. Every name, place and reference is invented; the row labels and wording follow the game's.
 * The demo pad stands at a gig terminal, so the drop path can be seen; a drop answers as the terminal does.
 */
import type { AppDemo } from './demo-types';

const CLAIMS = [
  {
    ref: 'Q4LM', name: 'Treat Patients', state: 'claimed', urgent: true,
    warning: 'Walking out will cost you standing with Hollis Brandt, and word will get around.',
    tally: { label: 'Patients', done: 2, total: 5 },
    rows: [
      { label: 'Reports to', value: 'Hollis Brandt @ New Hope Hospital [V-6T15]' },
      { label: 'Patients', value: '2 / 5' },
      { label: 'Where', value: 'the public corridors and waiting areas of New Hope Hospital' },
      { label: 'Supplies', value: 'bloodpaks for blood loss, bandages for gashes, stimpaks for crashes. Bring your own.' },
      { label: 'Pay', value: '2,304 cats' },
      { label: 'Status', value: 'expires in 13 min' },
    ],
  },
  {
    ref: 'H7RC', name: 'Parcel Run', state: 'carrying', urgent: false,
    warning: 'You are walking off with the goods. That will cost you a good deal of standing with Dov Kessler, and word will get around.',
    rows: [
      { label: 'Pick up from', value: 'Dov Kessler @ Kessler Freight [V-6T15]' },
      { label: 'Deliver to', value: 'Ilse Marrow @ Marrow Tailoring [V-6T15]' },
      { label: 'Pay', value: '252 cats' },
      { label: 'Status', value: 'expires in 96 min; held for you until 06:00' },
    ],
  },
  {
    ref: 'W9KE', name: 'Fault Repair', state: 'claimed', urgent: false, warning: '',
    rows: [
      { label: 'Pick up from', value: 'a wiry woman with grease to the elbows @ Stair Foot [V-6T15]' },
      { label: 'Pay', value: '1,055 cats' },
      { label: 'Status', value: 'expires in 88 min; claim lapses in 41 min without progress' },
      { label: 'Fault', value: 'burst steam pipe' },
      { label: 'Site', value: 'Stair Foot, dock nine underworks' },
    ],
  },
];

const INTROS = [{
  title: 'Introduction: Teodor Lusk', kind: 'introduction', name: 'Teodor Lusk',
  paras: [
    'Mother Ashby introduced me to Teodor Lusk, fence, three days ago. They work at the back of the Salvage Bazaar.',
    "To Teodor Lusk I'm still just an acquaintance. I need to get on their good side, and a job alone won't do it. They have to actually like me.",
    "I have ten days left. If Teodor Lusk isn't at least friendly with me by then, they'll drop me and word will get around that I wasn't worth the introduction.",
  ],
}];

let held = CLAIMS.map((c) => c.ref);
let last = 0;
export function demoList() {
  return { mine: true, terminal: true, claims: CLAIMS.filter((c) => held.includes(c.ref)), intros: INTROS };
}

export const demo: AppDemo = {
  status(st) {
    const a = (st.apps as Array<Record<string, unknown>> | undefined)?.find((x) => x.key === 'gigs');
    if (a) { a.state = 'running'; a.badge = held.length; }
  },
  answer(pkg, data, reply) {
    if (pkg === 'Wristpad.GigsGet') {
      if (Date.now() - last < 2000) return true;
      last = Date.now();
      reply('Wristpad.GigsList', demoList(), 400);
      return true;
    }
    if (pkg === 'Wristpad.GigsAbandon') {
      const ref = String(data?.ref ?? '').toUpperCase();
      if (!held.includes(ref)) { reply('Wristpad.Result', { action: 'gigsabandon', ok: false, text: `You hold no claim on a gig with reference '${ref}' here.`, ref }, 300); return true; }
      held = held.filter((r) => r !== ref);
      // The typing pause at the terminal, then the terminal's own line and a fresh list.
      reply('Wristpad.Result', { action: 'gigsabandon', ok: true, text: `Abandoned ${ref}.`, ref }, 2500);
      reply('Wristpad.GigsList', demoList(), 2700);
      return true;
    }
    return false;
  },
};
