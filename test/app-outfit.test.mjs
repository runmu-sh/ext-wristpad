/** The Outfit app on the pad (src/apps/outfit.ts): Wristpad.Outfit* in and out, on an invented outfit (invented names only). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setup, FIXTURES, clone, tick, validate, loadSource, ROOT, MSGS, schemaOf } from './harness.mjs';

const O = await loadSource('src/apps/outfit.ts');

const STATE = {
  member: true, invites: [],
  outfit: {
    name: 'Tallow Reach Salvage', ticker: 'TRS', founder: 'Odalys Varn', role: 'Quartermaster', registered: 'Mar 14 2365', formed: true,
    members: 4, cap: 5, full: false,
    ladder: [{ label: 'Charter', value: 'tier 2 of 10' }, { label: 'Contracts running', value: '1 of 1 (level 1 of 10)' }, { label: 'Commission', value: '30% (level 11 of 56)' }],
    invites_out: 1, operations: 'ready',
  },
  can: { invite: true, kick: true },
  roster: [
    { name: 'Odalys Varn', role: 'founder', founder: true, me: false },
    { name: 'Rook', role: 'Quartermaster', founder: false, me: true },
    { name: 'Teodor Brant', role: 'Pilot', founder: false, me: false },
    { name: 'Teodor Brant', role: 'Deckhand', founder: false, me: false },
  ],
  out: [{ name: 'Senna Kessick', role: 'member', by: 'Odalys Varn', when: Math.floor(Date.now() / 1000) - 7200 }],
  roles: ['member', 'Deckhand', 'Pilot', 'Quartermaster'],
};
const MONEY = {
  member: true, purse: '340 cats', total: '',
  accounts: [{ number: '#1388', label: 'operating account', balance: '6,240 cats', access: true }, { number: '#1390', label: 'payroll', balance: '', access: false }],
  money: [{ label: 'Owed on credit', value: '84,310 cats' }],
  fleet: [{ name: 'Lantern Moth', where: 'Earth Orbit', rows: [{ label: 'Hull note CR-11207', value: '84,310 cats owed' }, { label: 'Standing', value: 'current' }] }],
};
const NONE = { member: false, invites: [{ outfit: 'Tallow Reach Salvage', ticker: 'TRS', by: 'Odalys Varn', role: 'Quartermaster', sent: 'May 08', when: 1 }] };

async function open(fixture = FIXTURES.pro, opts = {}) {
  O.resetOutfit();
  const s = await setup(opts);
  s.host.gmcp('s1', 'Wristpad.Status', clone(fixture));
  const p = s.mount();
  p.click('[data-app=outfit]');
  await tick();
  return { ...s, p, out: (n) => s.gmcpOut(n ? `Wristpad.${n}` : undefined).filter((x) => x.pkg.startsWith('Wristpad.Outfit')) };
}
const state = (host, d = STATE) => host.gmcp('s1', 'Wristpad.OutfitState', clone(d));
const result = (host, r) => host.gmcp('s1', 'Wristpad.Result', r);
const texts = (p, sel) => p.all(sel).map((e) => e.textContent);

test('module: built, keys, messages declared with schemas, actions listed', () => {
  assert.equal(O.app.stub, undefined);
  assert.deepEqual(O.app.keys, ['outfit']);
  assert.deepEqual(O.app.inbound, ['Wristpad.OutfitState', 'Wristpad.OutfitMoney']);
  for (const a of ['outfitget', 'outfitinvite', 'outfituninvite', 'outfitkick', 'outfitaccept', 'outfitdecline']) assert.ok(O.app.actions.includes(a), a);
  const frag = JSON.parse(readFileSync(join(ROOT, 'src/apps/outfit.messages.json'), 'utf8'));
  for (const [k, v] of Object.entries(frag)) { assert.match(k, /^Wristpad\.Outfit[A-Z][a-z]+$/); assert.deepEqual(MSGS[k], v, `${k} merged into the manifest`); }
  assert.equal(validate(schemaOf('Wristpad.OutfitState'), STATE), null);
  assert.equal(validate(schemaOf('Wristpad.OutfitState'), NONE), null);
  assert.equal(validate(schemaOf('Wristpad.OutfitMoney'), MONEY), null);
  // every selector of the module's CSS is under .wp .of-
  for (const sel of O.app.css.match(/[^{}]+(?=\{)/g)) for (const one of sel.split(',')) assert.match(one.trim(), /^\.wp \.of-/, one);
});

test('the tile opens the app on the pad and asks for the outfit; loading until it comes', async () => {
  const { p, out } = await open();
  assert.equal(out('OutfitGet').length, 1);
  assert.equal(out('Open').length, 0, 'not run on the pad');
  assert.equal(validate(schemaOf('Wristpad.OutfitGet'), out('OutfitGet')[0].data), null);
  assert.ok(p.q('[data-testid=of-wait]'));
});

test('main screen: the outfit card, tiles and ladder rows; money arrives after and fills Finances and Fleet', async () => {
  const { host, p } = await open();
  state(host);
  await tick();
  assert.equal(p.q('[data-testid=of-name]').textContent, 'Tallow Reach Salvage');
  assert.equal(p.q('[data-testid=of-role]').textContent, 'Quartermaster');
  assert.match(p.q('[data-testid=of-main]').textContent, /Founded by Odalys Varn · registered Mar 14 2365/);
  assert.match(p.q('.of-stats').textContent, /4 of 5/);
  assert.match(p.q('.of-stats').textContent, /tier 2 of 10/);
  const ladder = texts(p, '[data-testid=of-ladder] li');
  assert.ok(ladder.some((t) => t.includes('Contracts running') && t.includes('1 of 1 (level 1 of 10)')));
  assert.ok(ladder.some((t) => t.startsWith('Invitations out') && t.endsWith('1')));
  assert.ok(!ladder.some((t) => t.startsWith('Charter')), 'the charter tier is a tile, not a row too');
  assert.ok(p.q('[data-testid=of-money-wait]'));
  host.gmcp('s1', 'Wristpad.OutfitMoney', clone(MONEY));
  await tick();
  const fin = texts(p, '[data-testid=of-finances] li');
  assert.deepEqual(fin, ['Purse340 cats', '#1388 operating account6,240 cats', '#1390 payrollno access', 'Owed on credit84,310 cats']);
  assert.equal(p.q('[data-testid=of-hull] b').textContent, 'Lantern Moth');
  // header keys: Roster and Invite (the player may invite)
  assert.ok(p.q('[data-testid=of-roster-key]'));
  assert.ok(p.q('[data-testid=of-invite-key]'));
});

test('a plain member: no Invite key, no Remove or Withdraw, no debt rows (the game leaves them out)', async () => {
  const { host, p } = await open();
  state(host, { ...STATE, can: { invite: false, kick: false }, out: [], outfit: { ...STATE.outfit, role: 'member' } });
  host.gmcp('s1', 'Wristpad.OutfitMoney', { ...clone(MONEY), money: [] });
  await tick();
  assert.equal(p.q('[data-testid=of-invite-key]'), null);
  assert.ok(!texts(p, '[data-testid=of-finances] li').some((t) => t.startsWith('Owed')));
  p.click('[data-testid=of-roster-key]');
  await tick();
  assert.equal(p.all('[data-testid=of-member]').length, 4);
  assert.equal(p.all('[data-testid=of-remove]').length, 0);
  assert.equal(p.all('[data-testid=of-withdraw]').length, 0);
});

test('roster: founder star, you tag, Remove only on others; remove asks first and sends the row', async () => {
  const { host, p, out } = await open();
  state(host);
  await tick();
  p.click('[data-testid=of-roster-key]');
  await tick();
  assert.match(p.q('[data-testid=of-seats]').textContent, /4 of 5 members · 1 seat left/);
  const rows = p.all('[data-testid=of-member]');
  assert.match(rows[0].textContent, /Odalys Varn ★/);
  assert.match(rows[1].textContent, /you/);
  assert.equal(p.all('[data-testid=of-remove]').length, 2, 'not the founder, not me');
  // the second Teodor Brant (row 4)
  p.click(p.all('[data-testid=of-remove]')[1]);
  await tick();
  assert.equal(p.q('[data-testid=of-confirm]').dataset.what, 'kick');
  assert.match(p.q('.of-q').textContent, /Remove Teodor Brant from the outfit\?/);
  assert.equal(out('OutfitKick').length, 0, 'nothing sent before the confirm');
  p.click('[data-testid=of-go]');
  await tick();
  assert.deepEqual(out('OutfitKick').map((x) => x.data), [{ name: 'Teodor Brant', n: 4 }]);
  assert.equal(validate(schemaOf('Wristpad.OutfitKick'), out('OutfitKick')[0].data), null);
  assert.match(p.q('[data-testid=of-go]').textContent, /Sending/);
  // a second tap while it is typed sends nothing more
  p.click('[data-testid=of-go]');
  assert.equal(out('OutfitKick').length, 1);
  // the game: the line was typed and went through
  result(host, { action: 'outfitkick', ok: true, text: 'Teodor Brant has been removed from Tallow Reach Salvage [TRS].' });
  await tick();
  assert.ok(p.q('[data-testid=of-roster]'), 'back on the roster');
  assert.ok(texts(p, '[data-testid=wp-toast]').some((t) => t.includes('has been removed')));
});

test('a refused action shows the game words in place and keeps the confirm open; Cancel goes back', async () => {
  const { host, p } = await open();
  state(host);
  await tick();
  p.click('[data-testid=of-roster-key]');
  await tick();
  p.click('[data-testid=of-withdraw]');
  await tick();
  assert.match(p.q('.of-q').textContent, /Withdraw Senna Kessick's invitation\?/);
  p.click('[data-testid=of-go]');
  await tick();
  result(host, { action: 'outfituninvite', ok: false, text: 'Your role (Quartermaster) lacks the \'invite\' permission.' });
  await tick();
  assert.equal(p.q('[data-testid=of-error]').textContent, "Your role (Quartermaster) lacks the 'invite' permission.");
  assert.equal(p.all('[data-testid=wp-toast]').length, 0);
  p.click('[data-testid=of-cancel]');
  await tick();
  assert.ok(p.q('[data-testid=of-roster]'));
});

test('invite: one-word name checked here, the outfit roles as radios, sent with the role; refusal in place', async () => {
  const { host, p, out } = await open();
  state(host);
  await tick();
  p.click('[data-testid=of-invite-key]');
  await tick();
  assert.match(p.q('[data-testid=of-seats]').textContent, /1 seat left on the charter/);
  assert.deepEqual(texts(p, '.of-ropt'), ['member', 'Deckhand', 'Pilot', 'Quartermaster']);
  p.click('[data-testid=of-send]');
  await tick();
  assert.equal(p.q('[data-testid=of-error]').textContent, 'Who do you want to invite?');
  const who = p.q('[data-testid=of-who]');
  who.value = 'Mara Quill';
  who.dispatchEvent(new window.Event('input', { bubbles: true }));
  p.click('[data-testid=of-send]');
  await tick();
  assert.equal(p.q('[data-testid=of-error]').textContent, 'Their given name, one word.');
  assert.equal(out('OutfitInvite').length, 0);
  who.value = 'Mara';
  who.dispatchEvent(new window.Event('input', { bubbles: true }));
  const pilot = p.all('[data-testid=of-role-opt]')[2];
  pilot.checked = true;
  pilot.dispatchEvent(new window.Event('change', { bubbles: true }));
  p.click('[data-testid=of-send]');
  await tick();
  assert.deepEqual(out('OutfitInvite').map((x) => x.data), [{ name: 'Mara', role: 'Pilot' }]);
  assert.equal(validate(schemaOf('Wristpad.OutfitInvite'), out('OutfitInvite')[0].data), null);
  result(host, { action: 'outfitinvite', ok: false, text: 'Mara already belongs to an outfit.' });
  await tick();
  assert.equal(p.q('[data-testid=of-error]').textContent, 'Mara already belongs to an outfit.');
  assert.equal(p.q('[data-testid=of-who]').value, 'Mara', 'the name stays');
});

test('an outfit still being registered: Invite is not offered', async () => {
  const { host, p } = await open();
  state(host, { ...STATE, outfit: { ...STATE.outfit, formed: false, registered: 'charter in review' } });
  await tick();
  assert.equal(p.q('[data-testid=of-invite-key]'), null);
  assert.match(p.q('[data-testid=of-main]').textContent, /Founded by Odalys Varn · charter in review/);
});

test('no outfit: the No outfit state and the invitations; accept asks first, then sends the ticker', async () => {
  const st = clone(FIXTURES.pro);
  st.apps = st.apps.map((a) => (a.key === 'outfit' ? { ...a, badge: 1 } : a));
  const { host, p, out } = await open(st);
  state(host, NONE);
  await tick();
  assert.ok(p.q('[data-testid=of-none]'));
  assert.match(p.q('.of-none').textContent, /No outfit/);
  const card = p.q('[data-testid=of-invite]');
  assert.match(card.textContent, /Invited by Odalys Varn/);
  assert.match(card.textContent, /Quartermaster/);
  p.click('[data-testid=of-accept]');
  await tick();
  assert.match(p.q('.of-q').textContent, /Join Tallow Reach Salvage\?/);
  p.click('[data-testid=of-go]');
  await tick();
  assert.deepEqual(out('OutfitAccept').map((x) => x.data), [{ ticker: 'TRS' }]);
  assert.equal(validate(schemaOf('Wristpad.OutfitAccept'), out('OutfitAccept')[0].data), null);
  result(host, { action: 'outfitaccept', ok: true, text: "Welcome to Tallow Reach Salvage [TRS]! You are now a 'Quartermaster'." });
  state(host);
  await tick();
  assert.ok(p.q('[data-testid=of-main]'), 'now the outfit');
});

test('no invitations: says so in words; decline asks first', async () => {
  const { host, p, out } = await open();
  state(host, { member: false, invites: [] });
  await tick();
  assert.equal(p.q('[data-testid=of-no-invites]').textContent, 'You have no pending invitations.');
  state(host, NONE);
  await tick();
  p.click('[data-testid=of-decline]');
  await tick();
  assert.match(p.q('.of-q').textContent, /Decline the invitation to join Tallow Reach Salvage\?/);
  p.click('[data-testid=of-go]');
  await tick();
  assert.deepEqual(out('OutfitDecline').map((x) => x.data), [{ ticker: 'TRS' }]);
});

test('a refused OutfitGet shows the game reason (no signal, the app not installed)', async () => {
  const { host, p } = await open();
  result(host, { action: 'outfitget', ok: false, text: 'Your wristpad has no signal here. PDAs only work in character.' });
  await tick();
  assert.equal(p.q('[data-testid=of-reason]').textContent, 'Your wristpad has no signal here. PDAs only work in character.');
  assert.equal(p.all('[data-testid=wp-toast]').length, 0);
});

test('stopped program: Program stopped, the running list with Stop, and a Run key (Wristpad.Run)', async () => {
  const st = clone(FIXTURES.pro);
  st.apps = st.apps.map((a) => (a.key === 'outfit' ? { ...a, state: 'stopped' } : a));
  const { host, p, gmcpOut } = await open(st);
  assert.ok(p.q('[data-testid=of-stopped]'));
  assert.match(p.q('[data-testid=of-stopped-state]').textContent, /Program stopped/);
  assert.ok(p.all('[data-testid=of-stop]').length >= 1);
  p.click('[data-testid=of-run]');
  await tick();
  assert.deepEqual(gmcpOut('Wristpad.Run').map((x) => x.data), [{ app: 'outfit' }]);
  // the compute refusal comes back as a Result (the pad toasts it)
  result(host, { action: 'run', ok: false, app: 'outfit', text: 'Not enough compute: Outfit needs 1 cu, 0 cu free. =stop something first.' });
  await tick();
  assert.ok(texts(p, '[data-testid=wp-toast]').some((t) => t.includes('Not enough compute')));
});

test('no Outfit program on the pad: no tile, nothing asked; removed while open: the screen says it is not installed', async () => {
  O.resetOutfit();
  const s = await setup();
  s.host.gmcp('s1', 'Wristpad.Status', clone(FIXTURES.courier));
  const p = s.mount();
  await tick();
  assert.equal(p.q('[data-app=outfit]'), null);
  assert.equal(s.gmcpOut('Wristpad.OutfitGet').length, 0);
  const o = await open();
  state(o.host);
  await tick();
  o.host.gmcp('s1', 'Wristpad.Status', clone(FIXTURES.courier));
  await tick();
  assert.equal(o.p.q('[data-testid=of-reason]').textContent, 'Your wristpad has no Outfit app installed.');
});

test('text only: game strings with markup are shown as text', async () => {
  const { host, p } = await open();
  state(host, { ...STATE, outfit: { ...STATE.outfit, name: '<img src=x onerror=alert(1)>' } });
  await tick();
  assert.equal(p.q('[data-testid=of-name]').textContent, '<img src=x onerror=alert(1)>');
  assert.equal(p.q('img'), null);
});

test('normalizers: odd payloads do not throw', () => {
  assert.equal(O.stateOf(null), null);
  assert.deepEqual(O.stateOf({ member: true }).member, false, 'member without an outfit counts as none');
  assert.deepEqual(O.stateOf({ member: false, invites: [1, null, { ticker: 'X' }] }).invites.length, 1);
  assert.equal(O.moneyOf('x'), null);
  assert.deepEqual(O.moneyOf({ member: 1, accounts: 'no' }).accounts, []);
});

test('demo: answers every Outfit message with synthetic data that fits the schemas; invented names only', async () => {
  const sent = [];
  const reply = (pkg, data) => sent.push([pkg, data]);
  const D2 = await loadSource('src/apps/outfit.demo.ts');
  const d = D2.demo;
  const st = { apps: [{ key: 'outfit', title: 'Outfit', state: 'running' }] };
  d.status(st);
  assert.equal(st.apps[0].badge, 2, 'the badge is the invitations');
  assert.equal(d.answer('Wristpad.Bank', {}, reply), false);
  for (const [pkg, data] of [['Wristpad.OutfitGet', {}], ['Wristpad.OutfitDecline', { ticker: 'CLC' }], ['Wristpad.OutfitAccept', { ticker: 'TRS' }], ['Wristpad.OutfitGet', {}],
    ['Wristpad.OutfitInvite', { name: 'Mara', role: 'Pilot' }], ['Wristpad.OutfitUninvite', { name: 'Senna Kessick', n: 1 }], ['Wristpad.OutfitKick', { name: 'Odalys Varn', n: 1 }], ['Wristpad.OutfitKick', { name: 'Teodor Brant', n: 2 }]]) {
    assert.equal(validate(schemaOf(pkg), data), null, pkg);
    assert.equal(d.answer(pkg, data, reply), true, pkg);
  }
  for (const [pkg, data] of sent) {
    const sc = pkg === 'Wristpad.Result' ? JSON.parse(readFileSync(join(ROOT, 'schema/result.json'), 'utf8')) : schemaOf(pkg);
    assert.equal(validate(sc, data), null, `${pkg} ${JSON.stringify(data)}`);
  }
  const results = sent.filter(([p]) => p === 'Wristpad.Result').map(([, r]) => [r.action, r.ok]);
  assert.deepEqual(results, [['outfitdecline', true], ['outfitaccept', true], ['outfitinvite', true], ['outfituninvite', true], ['outfitkick', false], ['outfitkick', true]]);
  // The play-test character's name never appears (the demo character is invented); split so this line does not match itself.
  const all = JSON.stringify(sent) + readFileSync(join(ROOT, 'src/apps/outfit.demo.ts'), 'utf8') + readFileSync(join(ROOT, 'src/apps/outfit.ts'), 'utf8');
  for (const real of ['Ves' + 'per']) assert.ok(!all.includes(real), 'no real name in the demo or the module');
});
