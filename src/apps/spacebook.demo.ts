/**
 * DEV ONLY (`?wpdemo`): the game's side of the Spacebook app's messages (`Spacebook 1`), on SYNTHETIC data: every name,
 * role, place, blurb and note here is invented. Never in the published bundle.
 */
import type { AppDemo } from './demo-types';

const now = () => Math.floor(Date.now() / 1000);
const DAY = 86_400;
const card = (key: string, name: string, role: string, status: string, acquaintance: string, extra: Record<string, unknown> = {}) =>
  ({ key, name, role, status, portrait: 'placeholder', acquaintance, blurb: '', location: '', buddy: false, viewable: false, ...extra });

/** Builds the book fresh each time, so "ago" reads sensibly. */
export function demoBook() {
  const t = now();
  const self = { name: 'Juniper Ash', blurb: '', public: false, share_friends: true, portrait: 'placeholder' };
  const pending = [{ ...card('dk1', 'Tamsin Kell', '', 'online', ''), blurb: 'Hull patching, fair rates', shares_friends: true }];
  const buddies = [
    { ...card('db1', 'Moss Calder', 'fixer', 'online', 'passing acquaintance', { location: 'Loading Bay', buddy: true, viewable: true }), shares_friends: true },
    { ...card('db2', 'Ilse Varn', 'shopkeeper at Copper Row', 'online', 'friendly', { location: 'Copper Row', buddy: true, viewable: true }), shares_friends: true },
    { ...card('db3', 'Teodor', 'machine priest', 'offline', 'passing acquaintance', { location: 'The Chapel Deck', buddy: true, viewable: true }), shares_friends: false },
  ];
  const contacts = [
    ...buddies.map((b) => ({ ...b, known_as: b.name, learned: [], notes: [], lately: b.key === 'db2' ? [
      { cause: 'They heard that you get things done', effect: 'trusts and respects you slightly more', when: 'this month', time: t - 9 * DAY },
      { cause: 'You were introduced to someone and did not prove worth their time', effect: 'trusts you a lot less and respects you less', when: 'this month', time: t - 12 * DAY },
    ] : [] })),
    { ...card('dc1', 'Halvard', 'ripperdoc', 'online', 'trusted contact'), known_as: 'Halvard',
      learned: [{ field: 'loves', label: 'Loves', id: 'beer', value: 'a cold beer', source: 'gift', time: t - 40 * DAY }],
      notes: [{ id: 1, text: 'Owes me one favor, maybe two', time: t - 30 * DAY, edited: t - 29 * DAY }],
      lately: [
        { cause: 'Paying for their work', effect: 'likes you more', when: 'a while ago', time: t - 35 * DAY },
        { cause: 'A gift you gave them: a fresh bottle of beer', effect: 'likes you a lot more', when: 'a while ago', time: t - 40 * DAY },
      ] },
    { ...card('dc2', 'Petra Lusk', 'shopkeeper at the Scrap Market', 'online', 'on bad terms'), known_as: 'Petra Lusk', learned: [], notes: [],
      lately: [{ cause: 'They heard that you stole something', effect: 'trusts you slightly less', when: 'this week', time: t - 3 * DAY }] },
    { ...card('dc3', 'Mireille', 'fence', 'offline', 'acquaintance'), known_as: 'Mireille', learned: [], notes: [],
      lately: [{ cause: 'They saw that you botched a job', effect: 'respects you less', when: 'yesterday', time: t - DAY }] },
    { ...card('dc4', 'Osric Fenn', 'server at the Galley', 'online', 'passing acquaintance'), known_as: 'Osric Fenn', learned: [], notes: [], lately: [] },
  ];
  return { self, pending, buddies, contacts };
}

let book: ReturnType<typeof demoBook> | null = null;
let nextNote = 10;
const list = () => { const b = book!; return { self: b.self, pending: b.pending, buddies: b.buddies }; };
const RESULTS = [
  { key: 'ds1', name: 'Oksana Revel', role: '', status: 'online', portrait: 'placeholder', acquaintance: '', blurb: 'Field medic. I come to you.', location: '', buddy: false, viewable: true },
  { key: 'ds2', name: 'Dagny Hale', role: '', status: 'offline', portrait: 'placeholder', acquaintance: '', blurb: 'Stitches, stims, no questions', location: '', buddy: false, viewable: true },
];

export const demo: AppDemo = {
  answer(pkg, data, reply) {
    if (!pkg.startsWith('Spacebook.')) return false;
    book ??= demoBook();
    const b = book;
    const key = typeof data?.key === 'string' ? data.key : '';
    const contact = () => b.contacts.find((c) => c.key === key);
    switch (pkg) {
      case 'Spacebook.Get': reply('Spacebook.List', list()); break;
      case 'Spacebook.GetContacts': reply('Spacebook.Contacts', { contacts: b.contacts }); break;
      case 'Spacebook.Accept': {
        const p = b.pending.find((x) => x.key === key);
        if (p) { b.pending = b.pending.filter((x) => x !== p); b.buddies.push({ ...p, buddy: true, viewable: true }); }
        reply('Spacebook.List', list(), 300);
        break;
      }
      case 'Spacebook.Remove':
        b.pending = b.pending.filter((x) => x.key !== key);
        b.buddies = b.buddies.filter((x) => x.key !== key);
        reply('Spacebook.List', list(), 300);
        break;
      case 'Spacebook.Add': reply('Spacebook.List', list(), 300); break;
      case 'Spacebook.SetBlurb': b.self = { ...b.self, blurb: String(data?.blurb ?? '').slice(0, 49) }; reply('Spacebook.List', list(), 300); break;
      case 'Spacebook.SetPublic': b.self = { ...b.self, public: data?.public === true }; reply('Spacebook.List', list(), 300); break;
      case 'Spacebook.SetShareFriends': b.self = { ...b.self, share_friends: data?.share === true }; reply('Spacebook.List', list(), 300); break;
      case 'Spacebook.Search': {
        const term = String(data?.term ?? '').toLowerCase();
        reply('Spacebook.Results', { term: data?.term ?? '', results: RESULTS.filter((r) => `${r.name} ${r.blurb}`.toLowerCase().includes(term)) });
        break;
      }
      case 'Spacebook.GetProfile': {
        const r = RESULTS.find((x) => x.key === key);
        reply('Spacebook.Profile', r ? { ...r, shares_friends: false, friends_visible: false, friends_hidden: 'They keep their friends to themselves.', friends: [], introducer: false, learned: [], notes: [], lately: [] } : { key, name: '', error: 'That person is not on Spacebook.' });
        break;
      }
      case 'Spacebook.AddNote': case 'Spacebook.EditNote': case 'Spacebook.DeleteNote': {
        const c = contact();
        if (!c) break;
        const notes = c.notes as Array<{ id: number; text: string; time: number; edited: number }>;
        if (pkg === 'Spacebook.AddNote') notes.push({ id: nextNote++, text: String(data?.text ?? ''), time: Math.floor(Date.now() / 1000), edited: 0 });
        else if (pkg === 'Spacebook.EditNote') { const n = notes.find((x) => x.id === data?.id); if (n) { n.text = String(data?.text ?? ''); n.edited = Math.floor(Date.now() / 1000); } }
        else c.notes = notes.filter((x) => x.id !== data?.id);
        reply('Spacebook.Contact', c, 250);
        break;
      }
      default: break;
    }
    return true;
  },
};
