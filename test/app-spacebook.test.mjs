/** The Spacebook app on the pad (src/apps/spacebook.ts): `Spacebook 1` in and out, every screen, read-only states. Invented names only. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { setup, FIXTURES, clone, tick, win, loadSource } from './harness.mjs';

const SB = await loadSource('src/apps/spacebook.ts');
const DEMO = await loadSource('src/apps/spacebook.demo.ts');

const T0 = Math.floor(Date.now() / 1000);
const LIST = {
  self: { name: 'Juniper Ash', blurb: 'Fixes engines.', public: false, share_friends: true, portrait: 'placeholder' },
  pending: [{ key: 'k-req', name: 'Tamsin Kell', status: 'online', acquaintance: '', location: '', blurb: 'Hull patching, fair rates', portrait: 'placeholder', role: '', shares_friends: true }],
  buddies: [
    { key: 'k-moss', name: 'Moss Calder', status: 'online', acquaintance: 'friendly', location: 'Loading Bay', blurb: '', portrait: 'placeholder', role: 'fixer', shares_friends: true },
    { key: 'k-teo', name: 'Teodor', status: 'offline', acquaintance: 'passing acquaintance', location: '', blurb: '', portrait: 'placeholder', role: 'machine priest', shares_friends: false },
  ],
};
const contact = (key, name, extra = {}) => ({ key, name, known_as: name, role: '', status: 'online', portrait: 'placeholder', acquaintance: 'acquaintance', blurb: '', location: '', buddy: false, viewable: false, learned: [], notes: [], lately: [], ...extra });
const CONTACTS = {
  contacts: [
    contact('k-moss', 'Moss Calder', { buddy: true, viewable: true, role: 'fixer', lately: [{ cause: 'Your thanks', effect: 'likes you slightly more', when: 'this month', time: T0 - 900 }] }),
    contact('k-teo', 'Teodor', { buddy: true, viewable: true }),
    contact('k-hal', 'Halvard', { role: 'ripperdoc', acquaintance: 'trusted contact',
      learned: [{ field: 'loves', label: 'Loves', id: 'beer', value: 'a cold beer', source: 'gift', time: T0 - 9000 }],
      notes: [{ id: 2, text: 'Owes me one favor', time: T0 - 7200, edited: T0 - 3600 }],
      lately: [{ cause: 'Paying for their work', effect: 'likes you more', when: 'today', time: T0 - 300 }] }),
    contact('k-pet', 'Petra Lusk', { acquaintance: 'on bad terms', lately: [{ cause: 'They heard that you stole something', effect: 'trusts you slightly less', when: 'yesterday', time: T0 - 5000 }] }),
    contact('k-mir', 'Mireille', { role: 'fence', status: 'offline' }),
    contact('k-osr', 'Osric Fenn', { role: 'server' }),
  ],
};

async function open(fixture = FIXTURES.pro, { list = LIST, contacts = CONTACTS, ...opts } = {}) {
  const t = await setup(opts);
  t.host.gmcp('s1', 'Wristpad.Status', fixture);
  const p = t.mount();
  p.click('[data-app=spacebook]');
  if (list) t.host.gmcp('s1', 'Spacebook.List', list);
  if (contacts) t.host.gmcp('s1', 'Spacebook.Contacts', contacts);
  return { ...t, p };
}
const out = (t, pkg) => t.gmcpOut(pkg).map((s) => s.data);
const texts = (p, sel) => p.all(sel).map((e) => e.textContent);
const type = (el, v) => { el.value = v; el.dispatchEvent(new win.Event('input', { bubbles: true })); };

test('the tile draws Spacebook on the pad: Spacebook 1 declared, Get and GetContacts asked, no Open', async () => {
  const t = await open(FIXTURES.pro, { list: null, contacts: null });
  assert.ok(t.host.calls.some((c) => c.path === 'gmcp.supports' && c.args[0].includes('Spacebook 1')), 'Spacebook 1 is declared in Core.Supports');
  assert.ok(t.p.q('[data-testid=sb-loading]'));
  assert.deepEqual(out(t, 'Spacebook.Get'), [{}]);
  assert.deepEqual(out(t, 'Spacebook.GetContacts'), [{}]);
  assert.equal(out(t, 'Wristpad.Open').length, 0);
  t.p.off(); await t.host.unload();
});

test('People: your card, the request strip, buddies, known by name (3 and See all)', async () => {
  const { p, host } = await open();
  const people = p.q('[data-testid=sb-people]');
  assert.ok(people);
  assert.match(p.q('[data-testid=sb-me]').textContent, /Juniper Ash.*Private.*Friends shared.*Fixes engines\./);
  assert.match(p.q('[data-testid=sb-strip]').textContent, /Tamsin Kell.*wants to be your buddy.*1/);
  assert.deepEqual(texts(p, '[data-testid=sb-buddy] b'), ['Moss Calder', 'Teodor']);
  assert.match(p.all('[data-testid=sb-buddy]')[0].textContent, /friendly · Loading Bay/);
  // Known by name: the contacts that are not buddies, three on People, the rest behind See all.
  assert.deepEqual(texts(p, '[data-testid=sb-known] b'), ['Halvard', 'Petra Lusk', 'Mireille']);
  assert.match(p.all('[data-testid=sb-known]')[0].textContent, /trusted contact · ripperdoc.*1 note · 1 known/);
  assert.ok(p.all('[data-testid=sb-known]')[1].querySelector('.spacebook-conn.bad'), 'a hostile word is marked');
  p.click('[data-testid=sb-seeall]');
  assert.deepEqual(texts(p, '[data-testid=sb-known-all] [data-testid=sb-known] b'), ['Halvard', 'Petra Lusk', 'Mireille', 'Osric Fenn']);
  p.click('[data-testid=wp-back]');
  assert.ok(p.q('[data-testid=sb-people]'));
  // Every target on the screen is a button with a name.
  for (const b of p.all('[data-testid=sb-people] button')) assert.ok(b.textContent.trim() || b.getAttribute('aria-label'), 'a named button');
  p.off(); await host.unload();
});

test('Feed: waiting request, then every contact\'s Lately merged newest first, in the game\'s words', async () => {
  const { p, host } = await open();
  p.click('[data-testid=sb-tab-feed]');
  assert.ok(p.q('[data-testid=sb-feed]'));
  assert.match(p.q('[data-testid=sb-req]').textContent, /Tamsin Kell/);
  const ev = p.all('[data-testid=sb-ev]');
  assert.deepEqual(ev.map((e) => e.querySelector('b').textContent), ['Halvard', 'Moss Calder', 'Petra Lusk']);
  assert.match(ev[0].textContent, /Halvard likes you more.*Paying for their work.*today/);
  assert.ok(ev[2].classList.contains('bad'), 'a change for the worse is marked');
  assert.equal(ev[2].querySelector('[role=img]').getAttribute('aria-label'), 'Cooler');
  // The tabs replace the screen (Back still goes home, not to People).
  p.click('[data-testid=sb-tab-people]');
  assert.ok(p.q('[data-testid=sb-people]'));
  p.click('[data-testid=sb-tab-feed]');
  p.click('[data-testid=wp-back]');
  assert.ok(p.q('[data-testid=wp-home]'));
  p.off(); await host.unload();
});

test('moodOf reads the game\'s change words, never a number', () => {
  assert.equal(SB.moodOf('likes you more'), 1);
  assert.equal(SB.moodOf('trusts and respects you slightly more'), 1);
  assert.equal(SB.moodOf('trusts you a lot less and respects you less'), -1);
  assert.equal(SB.moodOf('dislikes and fears you slightly more'), -1);
  assert.equal(SB.moodOf('fears you less'), 1);
  assert.equal(SB.moodOf('likes you a lot more, trusts you a great deal more, and respects you more'), 1);
  assert.equal(SB.moodOf('likes you more and respects you less'), 0);
  assert.equal(SB.moodOf(''), 0);
});

test('a contact: what you know, lately, notes; add, edit and delete (confirmed) go out as the note packages', async () => {
  const t = await open();
  const { p } = t;
  p.click('[data-testid=sb-known][data-key=k-hal]');
  assert.equal(p.q('[data-testid=sb-contact-name]').textContent, 'Halvard');
  assert.match(p.q('[data-testid=sb-learned]').textContent, /Loves.*a cold beer.*from a gift/);
  assert.match(p.q('[data-testid=sb-lately]').textContent, /Likes you more.*Paying for their work/);
  assert.match(p.q('[data-testid=sb-note]').textContent, /Owes me one favor.*edited/);
  assert.match(p.q('[data-testid=sb-contact]').textContent, /Private profile: no blurb or whereabouts\./);
  // Add note: an empty note is not sent; a real one is, trimmed.
  p.click('[data-testid=sb-addnote]');
  p.click('[data-testid=sb-note-save]');
  assert.equal(out(t, 'Spacebook.AddNote').length, 0);
  p.click('[data-testid=sb-addnote]');
  type(p.q('[data-testid=sb-note-text]'), '  Drinks at the Galley  ');
  assert.match(p.q('.spacebook-cnt').textContent, /24 \/ 200/);
  p.click('[data-testid=sb-note-save]');
  assert.deepEqual(out(t, 'Spacebook.AddNote'), [{ key: 'k-hal', text: 'Drinks at the Galley' }]);
  // The game answers with the contact: it replaces the one shown.
  const fresh = clone(CONTACTS.contacts[2]);
  fresh.notes.push({ id: 5, text: 'Drinks at the Galley', time: T0, edited: 0 });
  t.host.gmcp('s1', 'Spacebook.Contact', fresh);
  assert.equal(p.all('[data-testid=sb-note]').length, 2);
  // Edit: unchanged is not sent, changed is.
  p.click('[data-testid=sb-note][data-id="2"] [data-testid=sb-note-edit]');
  p.click('[data-testid=sb-note-save]');
  assert.equal(out(t, 'Spacebook.EditNote').length, 0);
  p.click('[data-testid=sb-note][data-id="2"] [data-testid=sb-note-edit]');
  type(p.q('[data-testid=sb-note-text]'), 'Owes me two favors');
  p.click('[data-testid=sb-note-save]');
  assert.deepEqual(out(t, 'Spacebook.EditNote'), [{ key: 'k-hal', id: 2, text: 'Owes me two favors' }]);
  // Until the game answers, the note buttons wait.
  p.click('[data-testid=sb-note][data-id="5"] [data-testid=sb-note-delete]');
  p.click('[data-testid=sb-delnote-ask-yes]');
  assert.equal(out(t, 'Spacebook.DeleteNote').length, 0, 'a second note write waits for the first');
  fresh.notes[0] = { ...fresh.notes[0], text: 'Owes me two favors', edited: T0 };
  t.host.gmcp('s1', 'Spacebook.Contact', fresh);
  assert.match(p.q('[data-testid=sb-note][data-id="2"]').textContent, /Owes me two favors/);
  // Delete asks first; Cancel sends nothing.
  p.click('[data-testid=sb-note][data-id="5"] [data-testid=sb-note-delete]');
  assert.match(p.q('[data-testid=sb-delnote-ask]').textContent, /Delete this note\?/);
  p.click('[data-testid=sb-delnote-ask-no]');
  assert.equal(out(t, 'Spacebook.DeleteNote').length, 0);
  p.click('[data-testid=sb-note][data-id="5"] [data-testid=sb-note-delete]');
  p.click('[data-testid=sb-delnote-ask-yes]');
  assert.deepEqual(out(t, 'Spacebook.DeleteNote'), [{ key: 'k-hal', id: 5 }]);
  // Add buddy from a contact goes by key (remote add).
  p.click('[data-testid=sb-addbuddy]');
  assert.deepEqual(out(t, 'Spacebook.Add'), [{ key: 'k-hal' }]);
  p.off(); await t.host.unload();
});

test('a buddy can be removed, after a confirm', async () => {
  const t = await open();
  t.p.click('[data-testid=sb-buddy][data-key=k-moss]');
  assert.match(t.p.q('[data-testid=sb-contact]').textContent, /Buddy/);
  assert.equal(t.p.q('[data-testid=sb-addbuddy]'), null);
  t.p.click('[data-testid=sb-remove]');
  assert.match(t.p.q('[data-testid=sb-remove-ask]').textContent, /Remove Moss Calder from your Spacebook\?/);
  t.p.click('[data-testid=sb-remove-ask-yes]');
  assert.deepEqual(out(t, 'Spacebook.Remove'), [{ key: 'k-moss' }]);
  t.p.off(); await t.host.unload();
});

test('Requests: Accept, Decline (confirmed, as Remove on the pending key), Search, Results and Add by key', async () => {
  const t = await open();
  const { p } = t;
  p.click('[data-testid=sb-strip]');
  assert.ok(p.q('[data-testid=sb-requests]'));
  assert.match(p.q('[data-testid=sb-reqcard]').textContent, /Tamsin Kell.*Hull patching, fair rates.*online/);
  p.click('[data-testid=sb-reqcard] [data-testid=sb-decline]');
  p.click('[data-testid=sb-decline-ask-no]');
  assert.equal(out(t, 'Spacebook.Remove').length, 0);
  p.click('[data-testid=sb-reqcard] [data-testid=sb-decline]');
  p.click('[data-testid=sb-decline-ask-yes]');
  assert.deepEqual(out(t, 'Spacebook.Remove'), [{ key: 'k-req' }]);
  p.click('[data-testid=sb-reqcard] [data-testid=sb-accept]');
  assert.deepEqual(out(t, 'Spacebook.Accept'), [{ key: 'k-req' }]);
  assert.match(p.q('[data-testid=sb-reqcard] [data-testid=sb-accept]').textContent, /Sending/);
  // The game's fresh list clears the busy mark and drops the request.
  t.host.gmcp('s1', 'Spacebook.List', { ...LIST, pending: [], buddies: [...LIST.buddies, { ...LIST.pending[0], acquaintance: '' }] });
  assert.match(p.q('[data-testid=sb-requests]').textContent, /No requests waiting\./);
  assert.equal(out(t, 'Spacebook.GetContacts').length, 2, 'a new buddy re-asks the contacts');
  // Search: nothing typed sends nothing.
  p.click('[data-testid=sb-search]');
  assert.equal(out(t, 'Spacebook.Search').length, 0);
  type(p.q('[data-testid=sb-term]'), ' medic ');
  p.click('[data-testid=sb-search]');
  assert.deepEqual(out(t, 'Spacebook.Search'), [{ term: 'medic' }]);
  t.host.gmcp('s1', 'Spacebook.Results', { term: 'medic', results: [
    { key: 'k-ok', name: 'Oksana Revel', role: '', status: 'online', portrait: '', acquaintance: '', blurb: 'Field medic. I come to you.', location: '', buddy: false, viewable: true },
    { key: 'k-moss', name: 'Moss Calder', role: 'fixer', status: 'online', portrait: '', acquaintance: '', blurb: '', location: '', buddy: true, viewable: true },
  ] });
  assert.match(p.q('[data-testid=sb-results]').textContent, /2 public profiles match "medic"\./);
  const rows = p.all('[data-testid=sb-result]');
  assert.equal(rows[1].querySelector('[data-testid=sb-add]'), null, 'a buddy has no Add');
  p.click(rows[0].querySelector('[data-testid=sb-add]'));
  assert.deepEqual(out(t, 'Spacebook.Add'), [{ key: 'k-ok' }]);
  // Opening a result that is not a contact asks for the profile.
  p.click(rows[0].querySelector('.spacebook-resopen'));
  assert.deepEqual(out(t, 'Spacebook.GetProfile'), [{ key: 'k-ok' }]);
  assert.equal(p.q('[data-testid=sb-contact-name]').textContent, 'Oksana Revel');
  t.host.gmcp('s1', 'Spacebook.Profile', { key: 'k-ok', name: 'Oksana Revel', role: '', status: 'online', blurb: 'Field medic. I come to you.', viewable: true, buddy: false, friends: [], learned: [], notes: [], lately: [] });
  assert.match(p.q('[data-testid=sb-contact]').textContent, /Field medic\. I come to you\./);
  assert.equal(p.q('[data-testid=sb-addnote]'), null, 'notes are for contacts only');
  p.off(); await t.host.unload();
});

test('Your profile: blurb (49, trimmed, unchanged not sent), Clear, Public and Share switches', async () => {
  const t = await open();
  const { p } = t;
  p.click('[data-testid=sb-me]');
  assert.ok(p.q('[data-testid=sb-compose]'));
  const ta = p.q('[data-testid=sb-blurb]');
  assert.equal(ta.getAttribute('maxlength'), '49');
  p.click('[data-testid=sb-blurb-save]');
  assert.equal(out(t, 'Spacebook.SetBlurb').length, 0, 'unchanged is not sent');
  type(ta, '  Fixes engines, patches people.  ');
  assert.match(p.q('[data-testid=sb-compose] .spacebook-card').textContent, /Fixes engines, patches people\./);
  p.click('[data-testid=sb-blurb-save]');
  assert.deepEqual(out(t, 'Spacebook.SetBlurb'), [{ blurb: 'Fixes engines, patches people.' }]);
  t.host.gmcp('s1', 'Spacebook.List', { ...LIST, self: { ...LIST.self, blurb: 'Fixes engines, patches people.' } });
  p.click('[data-testid=sb-blurb-clear]');
  assert.deepEqual(out(t, 'Spacebook.SetBlurb').at(-1), { blurb: '' });
  assert.equal(p.q('[data-testid=sb-sw-public]').getAttribute('aria-checked'), 'false');
  p.click('[data-testid=sb-sw-public]');
  assert.deepEqual(out(t, 'Spacebook.SetPublic'), [{ public: true }]);
  p.click('[data-testid=sb-sw-share]');
  assert.deepEqual(out(t, 'Spacebook.SetShareFriends'), [{ share: false }]);
  p.off(); await t.host.unload();
});

test('a write is marked Sending until the game answers, and is not sent twice meanwhile', async () => {
  const t = await open();
  t.p.click('[data-testid=sb-strip]');
  t.p.click('[data-testid=sb-reqcard] [data-testid=sb-accept]');
  assert.match(t.p.q('[data-testid=sb-reqcard] [data-testid=sb-accept]').textContent, /Sending/);
  t.p.click('[data-testid=sb-reqcard] [data-testid=sb-accept]');
  assert.equal(out(t, 'Spacebook.Accept').length, 1, 'a busy action is not sent twice');
  t.p.off(); await t.host.unload();
});

test('read-only: a cached book or a borrowed pad hides every write and says why in the game\'s words', async () => {
  // Cached (the pad's last sync, in the black).
  let t = await open(FIXTURES.refurb, { list: { ...LIST, cached: T0 - 720 } });
  assert.match(t.p.q('[data-testid=sb-readonly]').textContent, /Spacebook needs a NetSat carrier\. Dock, or =sync at a bladeframe, and try again\./);
  assert.match(t.p.q('[data-testid=sb-cached]').textContent, /Cached · 12 min ago/);
  t.p.click('[data-testid=sb-strip]');
  assert.equal(t.p.q('[data-testid=sb-accept]'), null);
  assert.equal(t.p.q('[data-testid=sb-decline]'), null);
  t.p.click('[data-testid=wp-back]');
  t.p.click('[data-testid=sb-known][data-key=k-hal]');
  assert.equal(t.p.q('[data-testid=sb-addnote]'), null);
  assert.equal(t.p.q('[data-testid=sb-note-edit]'), null);
  assert.ok(t.p.q('[data-testid=sb-note]'), 'notes stay readable');
  t.p.off(); await t.host.unload();
  // Borrowed pad.
  const borrowed = clone(FIXTURES.pro); borrowed.account.mine = false;
  t = await open(borrowed);
  assert.match(t.p.q('[data-testid=sb-readonly]').textContent, /signed in to someone else's Spacebook/);
  t.p.click('[data-testid=sb-me]');
  assert.equal(t.p.q('[data-testid=sb-blurb-save]'), null);
  assert.ok(t.p.q('[data-testid=sb-sw-public]').hasAttribute('disabled'));
  t.p.click('[data-testid=sb-sw-public]');
  assert.equal(out(t, 'Spacebook.SetPublic').length, 0);
  t.p.off(); await t.host.unload();
});

test('no live book: the game\'s reason under No signal', async () => {
  const t = await open(FIXTURES.pro, { list: { self: { name: 'Juniper Ash', blurb: '', public: false, share_friends: false, portrait: '' }, pending: [], buddies: [], error: 'No NetSat carrier, and this wristpad has never synced its Spacebook.' }, contacts: null });
  assert.match(t.p.q('[data-testid=sb-error]').textContent, /No signal.*never synced its Spacebook\./);
  t.p.off(); await t.host.unload();
});

test('a stopped Spacebook: the stopped screen with Run and the running list', async () => {
  const st = clone(FIXTURES.pro);
  st.apps = st.apps.map((a) => (a.key === 'spacebook' ? { ...a, state: 'stopped', badge: 0 } : a));
  const t = await open(st, { list: null, contacts: null });
  assert.match(t.p.q('[data-testid=sb-stopped]').textContent, /Program stopped.*The Spacebook program is stopped\..*5 of 8 cu in use/);
  assert.equal(out(t, 'Spacebook.Get').length, 0, 'a stopped program is not asked');
  assert.ok(t.p.all('[data-testid=sb-running]').some((r) => /Messages/.test(r.textContent)));
  t.p.click('[data-testid=sb-run]');
  assert.deepEqual(out(t, 'Wristpad.Run'), [{ app: 'spacebook' }]);
  // Running now: the screen asks for the book.
  t.host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  assert.ok(t.p.q('[data-testid=sb-loading]'));
  assert.deepEqual(out(t, 'Spacebook.Get'), [{}]);
  t.p.off(); await t.host.unload();
});

test('Open in its own panel: when the Spacebook extension is not installed the pad says so and drops the key', async () => {
  const t = await open();
  t.p.click('[data-testid=sb-panel]');
  await tick();
  assert.match(t.p.q('[data-testid=wp-toasts]').textContent, /The Spacebook panel is not installed\./);
  assert.equal(t.p.q('[data-testid=sb-panel]'), null);
  t.p.off(); await t.host.unload();
});

test('game text is text: markup in Spacebook payloads is never parsed', async () => {
  const evil = '<img src=x onerror=alert(1)><b>x</b>';
  const list = { ...LIST, self: { ...LIST.self, blurb: evil }, buddies: [{ ...LIST.buddies[0], name: evil, location: evil }] };
  const contacts = { contacts: [contact('k-x', evil, { lately: [{ cause: evil, effect: evil, when: evil, time: T0 }], notes: [{ id: 1, text: evil, time: T0, edited: 0 }] })] };
  const t = await open(FIXTURES.pro, { list, contacts });
  assert.equal(t.p.el.querySelector('img'), null);
  assert.ok(t.p.q('[data-testid=sb-me]').textContent.includes(evil));
  t.p.click('[data-testid=sb-tab-feed]');
  assert.equal(t.p.el.querySelector('img'), null);
  t.p.click('[data-testid=sb-ev]');
  assert.equal(t.p.el.querySelector('img, .spacebook-note b'), null);
  t.p.off(); await t.host.unload();
});

test('the screen comes back on a new mount and asks for the book again', async () => {
  const t = await open();
  t.p.off();
  const before = out(t, 'Spacebook.Get').length;
  const p2 = t.mount();
  assert.ok(p2.q('[data-testid=sb-loading]'), 'Spacebook restored, waiting for data');
  assert.equal(out(t, 'Spacebook.Get').length, before + 1);
  p2.off(); await t.host.unload();
});

test('demo data is synthetic and answers every package the app sends', () => {
  const b = DEMO.demoBook();
  const names = [b.self.name, ...b.pending.map((x) => x.name), ...b.contacts.map((x) => x.name)];
  for (const real of ['Vesper', 'Big Roy', 'Ines Varo', 'Vamika', 'Hansen', 'Wren Castell', 'Charlotte']) assert.ok(!names.includes(real), `${real} is not in the demo`);
  const got = [];
  for (const pkg of ['Spacebook.Get', 'Spacebook.GetContacts', 'Spacebook.Accept', 'Spacebook.Remove', 'Spacebook.Add', 'Spacebook.SetBlurb', 'Spacebook.SetPublic', 'Spacebook.SetShareFriends', 'Spacebook.Search', 'Spacebook.GetProfile', 'Spacebook.AddNote']) {
    assert.equal(DEMO.demo.answer(pkg, { key: 'dc1', term: 'medic', text: 'x' }, (p) => got.push(p)), true, pkg);
  }
  assert.equal(DEMO.demo.answer('Wristpad.Get', {}, () => {}), false);
  assert.ok(got.includes('Spacebook.List') && got.includes('Spacebook.Contacts') && got.includes('Spacebook.Results') && got.includes('Spacebook.Contact'));
  for (const x of SB.feedOf(b.contacts.map(SB.contactOf))) assert.doesNotMatch(x.cause, /you gets|You was/, 'the demo shows the grammar the board shows');
});

test('no answer to a write: the busy mark goes and the screen points at the main window', async (tt) => {
  tt.mock.timers.enable({ apis: ['setTimeout'] });
  const t = await open();
  t.p.click('[data-testid=sb-me]');
  t.p.click('[data-testid=sb-sw-public]');
  assert.match(t.p.q('[data-testid=sb-sw-public]').textContent, /Sending/);
  tt.mock.timers.tick(5000);
  assert.match(t.p.q('[data-testid=sb-missed]').textContent, /Check the main window for the game's answer\./);
  assert.doesNotMatch(t.p.q('[data-testid=sb-sw-public]').textContent, /Sending/);
  t.p.off(); await t.host.unload();
});
