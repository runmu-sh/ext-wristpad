/** The Messages app (src/apps/messages.ts): inbox, read, delete with a confirm, reply/compose, refusals in place, stopped. SYNTHETIC data only. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup, FIXTURES, MAIL, clone, validate, schemaOf, win, loadSource } from './harness.mjs';

const REAL = FIXTURES.pro.clock.real;
const BOX = {
  stored: 4, unread: 1,
  rows: [
    { n: 1, kind: 'mail', dir: 'in', from: 'Dock Office', when: REAL - 90000, subject: 'Berth fees for the week are d...', unread: false },
    { n: 2, kind: 'text', dir: 'out', from: 'Kd83Pq1z', to: 'Orrin Vale', status: 'bounced', when: REAL - 7000, subject: 'About the seals', unread: false },
    { n: 3, kind: 'text', dir: 'out', from: 'Kd83Pq1z', to: 'Tamsin Reyes', status: 'delivered', when: REAL - 5000, subject: 'on my way', unread: false },
    { n: 4, kind: 'text', dir: 'in', from: 'Tamsin Reyes', when: REAL - 60, subject: 'running late, save me a seat', unread: true },
  ],
};
const MSG4 = { n: 4, kind: 'text', dir: 'in', from: 'Tamsin Reyes', when: REAL - 60, subject: 'running late, save me a seat', body: 'running late, save me a seat by the window' };

const type = (el, value) => { el.value = value; el.dispatchEvent(new win.Event('input', { bubbles: true })); };

async function openBox(status = FIXTURES.pro) {
  const s = await setup();
  s.host.gmcp('s1', 'Wristpad.Status', status);
  const p = s.mount();
  p.click('[data-app=messages]');
  return { ...s, p };
}

test('Messages app: one Mail ask, rows newest first with the game\'s status words, link line and free storage', async () => {
  const { host, p, gmcpOut } = await openBox();
  assert.deepEqual(gmcpOut('Wristpad.Mail').map((s) => s.data), [{}], 'asked once');
  assert.ok(p.q('[data-testid=wp-mail-loading]'));
  host.gmcp('s1', 'Wristpad.Mail', BOX);
  assert.deepEqual(p.all('[data-testid=wp-mail-row]').map((r) => r.getAttribute('data-n')), ['4', '3', '2', '1']);
  const plate = (n) => p.q(`[data-testid=wp-mail-row][data-n="${n}"] [data-testid=wp-mail-plate]`)?.textContent ?? null;
  assert.equal(plate(4), 'New');
  assert.equal(plate(3), 'Delivered');
  assert.equal(plate(2), 'Bounced');
  assert.equal(plate(1), null, 'a read incoming row shows its age instead');
  assert.match(p.q('[data-testid=wp-mail-row][data-n="2"]').textContent, /To Orrin Vale/);
  assert.match(p.q('[data-testid=wp-mail-row][data-n="2"]').textContent, /TEXT/);
  assert.match(p.q('[data-testid=wp-mail-row][data-n="1"]').textContent, /MAIL/);
  assert.match(p.q('[data-testid=wp-mail-link]').textContent, /NetSat carrier/);
  assert.match(p.q('[data-testid=wp-mail]').textContent, /4 stored · 1 unread/);
  assert.equal(p.q('[data-testid=wp-mail-free]').textContent, '6,100u free');
  assert.equal(gmcpOut('Wristpad.Mail').length, 1, 'drawing the list does not ask again');
  p.off(); await host.unload();
});

test('Messages app: in the black the link line and held note say so; compose says it will be held', async () => {
  const st = clone(FIXTURES.refurb);
  const { host, p } = await openBox(st);
  host.gmcp('s1', 'Wristpad.Mail', { ...BOX, rows: [...BOX.rows, { n: 5, kind: 'text', dir: 'out', from: 'Q7x2Lm40', to: 'Orrin Vale', status: 'held', when: REAL - 10, subject: 'back in six hours', unread: false }] });
  assert.match(p.q('[data-testid=wp-mail-link]').textContent, /In the black.*2 held/);
  assert.match(p.q('[data-testid=wp-mail]').textContent, /go out the next time a ship's computer syncs/);
  p.click('[data-testid=wp-mail-new]');
  assert.match(p.q('[data-testid=wp-mail-compose]').textContent, /Held: no NetSat carrier/);
  p.off(); await host.unload();
});

test('Messages app: read, then delete behind a confirm with n and its time; the list comes back after the typing', async () => {
  const { host, p, gmcpOut } = await openBox();
  host.gmcp('s1', 'Wristpad.Mail', BOX);
  p.click('[data-testid=wp-mail-row][data-n="4"]');
  assert.deepEqual(gmcpOut('Wristpad.Read').map((s) => s.data), [{ n: 4 }]);
  host.gmcp('s1', 'Wristpad.Message', MSG4);
  assert.equal(p.q('[data-testid=wp-msg-subject]').textContent, 'Tamsin Reyes');
  assert.equal(p.q('[data-testid=wp-msg-who]').textContent, 'From Tamsin Reyes');
  assert.match(p.q('[data-testid=wp-msg-body]').textContent, /by the window/);
  assert.match(p.q('[data-testid=wp-message]').textContent, /4 of 4/);
  p.click('[data-testid=wp-msg-delete]');
  assert.equal(gmcpOut('Wristpad.MailDelete').length, 0, 'nothing sent before the confirm');
  assert.match(p.q('[data-testid=wp-msg-ask]').textContent, /frees space on this pad only/);
  p.click('[data-testid=wp-msg-ask-no]');
  assert.equal(p.q('[data-testid=wp-msg-ask]'), null);
  p.click('[data-testid=wp-msg-delete]');
  p.click('[data-testid=wp-msg-ask-yes]');
  const sent = gmcpOut('Wristpad.MailDelete').map((s) => s.data);
  assert.deepEqual(sent, [{ n: 4, when: REAL - 60 }]);
  assert.equal(validate(schemaOf('Wristpad.MailDelete'), sent[0]), null);
  host.gmcp('s1', 'Wristpad.Result', { action: 'maildelete', ok: true, text: '' });
  assert.ok(p.q('[data-testid=wp-mail]'), 'back on the list');
  assert.ok(p.q('[data-testid=wp-mail-pending]'));
  assert.equal(p.all('[data-testid=wp-toast]').length, 0);
  host.gmcp('s1', 'Wristpad.Mail', { stored: 3, unread: 0, rows: BOX.rows.slice(0, 3) });
  assert.equal(p.q('[data-testid=wp-mail-pending]'), null);
  assert.equal(p.all('[data-testid=wp-mail-row]').length, 3);
  p.off(); await host.unload();
});

test('Messages app: a delete the game refuses shows its words in place, not as a toast', async () => {
  const { host, p } = await openBox();
  host.gmcp('s1', 'Wristpad.Mail', BOX);
  p.click('[data-testid=wp-mail-row][data-n="4"]');
  host.gmcp('s1', 'Wristpad.Message', MSG4);
  p.click('[data-testid=wp-msg-delete]');
  p.click('[data-testid=wp-msg-ask-yes]');
  host.gmcp('s1', 'Wristpad.Result', { action: 'maildelete', ok: false, text: "You can't use that while restrained." });
  assert.equal(p.q('[data-testid=wp-msg-error]').textContent, "You can't use that while restrained.");
  assert.ok(p.q('[data-testid=wp-message]'), 'still on the message');
  assert.equal(p.all('[data-testid=wp-toast]').length, 0);
  p.off(); await host.unload();
});

test('Messages app: delete read, behind a confirm', async () => {
  const { host, p, gmcpOut } = await openBox();
  host.gmcp('s1', 'Wristpad.Mail', BOX);
  p.click('[data-testid=wp-mail-delread]');
  assert.equal(gmcpOut('Wristpad.MailDelete').length, 0);
  p.click('[data-testid=wp-mail-ask-yes]');
  assert.deepEqual(gmcpOut('Wristpad.MailDelete').map((s) => s.data), [{ which: 'read' }]);
  host.gmcp('s1', 'Wristpad.Result', { action: 'maildelete', ok: false, text: 'Nothing to delete.' });
  assert.equal(p.q('[data-testid=wp-mail-error]').textContent, 'Nothing to delete.');
  p.off(); await host.unload();
});

test('Messages app: reply goes to the sender with the message\'s n and time; the counter and the limits follow the kind', async () => {
  const { host, p, gmcpOut } = await openBox();
  host.gmcp('s1', 'Wristpad.Mail', BOX);
  p.click('[data-testid=wp-mail-row][data-n="4"]');
  host.gmcp('s1', 'Wristpad.Message', MSG4);
  p.click('[data-testid=wp-msg-reply]');
  assert.equal(p.q('[data-testid=wp-mail-to]').value, 'Tamsin Reyes');
  assert.equal(p.q('[data-testid=wp-mail-kind-text]').getAttribute('aria-selected'), 'true');
  assert.match(p.q('[data-testid=wp-mail-compose]').textContent, /Replying to.*by the window/);
  assert.ok(p.q('[data-testid=wp-mail-send]').disabled, 'nothing to send yet');
  const body = p.q('[data-testid=wp-mail-body]');
  type(body, 'x'.repeat(281));
  assert.equal(p.q('[data-testid=wp-mail-count]').textContent, '281 / 280');
  assert.ok(p.q('[data-testid=wp-mail-send]').disabled, 'a text holds 280');
  p.click('[data-testid=wp-mail-kind-mail]');
  assert.equal(p.q('[data-testid=wp-mail-count]').textContent, '281 / 2000');
  assert.ok(!p.q('[data-testid=wp-mail-send]').disabled);
  assert.equal(p.q('[data-testid=wp-mail-body]'), body, 'the same field across redraws');
  p.click('[data-testid=wp-mail-kind-text]');
  type(body, '  on my way now  ');
  // A Status push redraws: the typing is kept.
  host.gmcp('s1', 'Wristpad.Status', { ...clone(FIXTURES.pro), storage: { free: 6000, total: 8000 } });
  assert.equal(p.q('[data-testid=wp-mail-body]').value, '  on my way now  ');
  p.click('[data-testid=wp-mail-send]');
  const sent = gmcpOut('Wristpad.MailSend').map((s) => s.data);
  assert.deepEqual(sent, [{ kind: 'text', to: 'Tamsin Reyes', text: 'on my way now', reply: 4, when: REAL - 60 }]);
  assert.equal(validate(schemaOf('Wristpad.MailSend'), sent[0]), null);
  assert.ok(p.q('[data-testid=wp-mail-send]').disabled, 'one send at a time');
  host.gmcp('s1', 'Wristpad.Result', { action: 'mailsend', ok: true, text: '' });
  assert.ok(p.q('[data-testid=wp-mail]'), 'back on the list');
  assert.match(p.q('[data-testid=wp-mail-pending]').textContent, /Typing it on your pad/);
  p.click('[data-testid=wp-key-back]');
  assert.equal(p.q('[data-testid=wp-mail-compose]'), null, 'the compose screen is gone from the stack');
  p.off(); await host.unload();
});

test('Messages app: a send the game refuses keeps the draft and shows its words', async () => {
  const { host, p, gmcpOut } = await openBox();
  host.gmcp('s1', 'Wristpad.Mail', BOX);
  p.click('[data-testid=wp-mail-new]');
  assert.equal(p.q('[data-testid=wp-mail-to]').value, '');
  type(p.q('[data-testid=wp-mail-to]'), 'Nobody Here');
  type(p.q('[data-testid=wp-mail-body]'), 'hello');
  p.click('[data-testid=wp-mail-send]');
  assert.deepEqual(gmcpOut('Wristpad.MailSend').map((s) => s.data), [{ kind: 'text', to: 'Nobody Here', text: 'hello' }]);
  host.gmcp('s1', 'Wristpad.Result', { action: 'mailsend', ok: false, text: "No radio answers to 'Nobody Here'." });
  assert.equal(p.q('[data-testid=wp-mail-send-error]').textContent, "No radio answers to 'Nobody Here'.");
  assert.equal(p.q('[data-testid=wp-mail-body]').value, 'hello');
  assert.ok(!p.q('[data-testid=wp-mail-send]').disabled, 'can try again');
  assert.equal(p.all('[data-testid=wp-toast]').length, 0);
  p.click('[data-testid=wp-mail-cancel]');
  assert.ok(p.q('[data-testid=wp-mail]'));
  p.off(); await host.unload();
});

test('Messages app: a refused Mail ask shows the game\'s words in place', async () => {
  const { host, p } = await openBox();
  host.gmcp('s1', 'Wristpad.Result', { action: 'mail', ok: false, text: "Your wristpad doesn't answer." });
  assert.match(p.q('[data-testid=wp-mail-error]').textContent, /doesn't answer/);
  assert.equal(p.all('[data-testid=wp-toast]').length, 0);
  p.off(); await host.unload();
});

test('Messages app: stopped shows Run and what is running; asks nothing', async () => {
  const st = clone(FIXTURES.pro);
  st.apps.find((a) => a.key === 'messages').state = 'stopped';
  const { host, p, gmcpOut } = await openBox(st);
  assert.equal(gmcpOut('Wristpad.Mail').length, 0);
  assert.match(p.q('[data-testid=wp-mail-stopped]').textContent, /Messages program is stopped/);
  assert.ok(p.all('[data-testid=wp-mail-running]').length > 0);
  p.click('[data-testid=wp-mail-run]');
  assert.deepEqual(gmcpOut('Wristpad.Run').map((s) => s.data), [{ app: 'messages' }]);
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  assert.ok(p.q('[data-testid=wp-mail-loading]'), 'running now: the list, asking');
  assert.equal(gmcpOut('Wristpad.Mail').length, 1);
  p.off(); await host.unload();
});

test('Messages app: game text is text', async () => {
  const evil = '<img src=x onerror=alert(1)>';
  const { host, p } = await openBox();
  host.gmcp('s1', 'Wristpad.Mail', { ...MAIL, rows: [{ ...MAIL.rows[0], from: evil, subject: evil }] });
  p.click('[data-testid=wp-mail-row]');
  host.gmcp('s1', 'Wristpad.Message', { n: 1, kind: 'mail', dir: 'in', from: evil, when: 1, subject: evil, body: evil });
  assert.equal(p.el.querySelectorAll('img').length, 0);
  assert.equal(p.q('[data-testid=wp-msg-body]').textContent, evil);
  p.off(); await host.unload();
});

test('Messages app: the demo answers follow the game (refusals, delete by n and time)', async () => {
  const { demo } = await loadSource('src/apps/messages.demo.ts');
  const got = [];
  const reply = (pkg, data) => got.push([pkg, data]);
  assert.ok(demo.answer('Wristpad.Mail', {}, reply));
  const box = got.at(-1)[1];
  assert.equal(validate(schemaOf('Wristpad.Mail'), box), null);
  demo.answer('Wristpad.MailSend', { kind: 'text', to: 'Nobody', text: 'hi' }, reply);
  assert.deepEqual(got.at(-1), ['Wristpad.Result', { action: 'mailsend', ok: false, text: "No radio answers to 'Nobody'." }]);
  demo.answer('Wristpad.MailDelete', { n: 1, when: 1 }, reply);
  assert.equal(got.at(-2)[1].ok, false);
  assert.equal(demo.answer('Wristpad.Get', {}, reply), false, 'not this app\'s');
});

test('Messages app: a Status that says the mailbox moved re-asks for the list while it is open', async () => {
  const { host, p, gmcpOut } = await openBox();
  host.gmcp('s1', 'Wristpad.Mail', BOX);
  host.gmcp('s1', 'Wristpad.Status', { ...clone(FIXTURES.pro), storage: { free: 6050, total: 8000 } });
  assert.equal(gmcpOut('Wristpad.Mail').length, 1, 'an unrelated change asks nothing');
  const next = clone(FIXTURES.pro);
  next.apps.find((a) => a.key === 'messages').badge = 3;
  host.gmcp('s1', 'Wristpad.Status', next);
  assert.equal(gmcpOut('Wristpad.Mail').length, 2);
  host.gmcp('s1', 'Wristpad.Status', { ...clone(next), storage: { free: 6000, total: 8000 } });
  assert.equal(gmcpOut('Wristpad.Mail').length, 2, 'once');
  p.off(); await host.unload();
});
