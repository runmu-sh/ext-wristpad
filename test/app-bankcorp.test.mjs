/** The BankCorp app (src/apps/bankcorp.ts): overview, statement paging, transfer behind a confirm, Make primary, advances, refusals in place, stopped. SYNTHETIC data only. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup, FIXTURES, BANK, clone, validate, schemaOf, tick, win } from './harness.mjs';

const ACCESS = { accounts: [{ number: '0042', access: 'owner', transfer: true, withdraw: true }, { number: '0043', access: 'read/transfer', transfer: true, withdraw: false }], total: '14,480 cats' };
const row = (i) => ({ date: 'May 08', time: `${String(10 + (i % 10)).padStart(2, '0')}:00`, text: `Payment from Harbor Freight ${i}`, amount: i % 2 ? '-25' : '+40', balance: '12,480' });
const page = (offset, n, more) => ({ number: '0042', label: 'Primary', balance: '12,480 cats', access: 'owner', primary: true, offset, rows: Array.from({ length: n }, (_, i) => row(offset + i)), more, shown: offset + n + (more ? 1 : 0), earlier: 0 });
const ADV = { advances: [{ ref: 'CR-20417', house: 'Harbor Mutual', ticker: 'HBMU', balance: '640 cats', daily: '40 cats', next: 'May 10 06:00', arrears: false }], primary: { number: '0042', label: 'Primary', balance: '12,480 cats' } };

const type = (el, value) => { el.value = value; el.dispatchEvent(new win.Event('input', { bubbles: true })); };

async function openBank(status = FIXTURES.pro) {
  const s = await setup();
  s.host.gmcp('s1', 'Wristpad.Status', status);
  const p = s.mount();
  p.click('[data-app=bankcorp]');
  return { ...s, p };
}
const ready = async (status) => {
  const s = await openBank(status);
  s.host.gmcp('s1', 'Wristpad.Bank', BANK);
  s.host.gmcp('s1', 'Wristpad.BankAccess', ACCESS);
  return s;
};

test('BankCorp app: messages are in the manifest with schemas, and the payloads validate', () => {
  for (const [name, data] of [['Wristpad.BankGet', {}], ['Wristpad.BankAccess', ACCESS], ['Wristpad.BankPage', { account: '0042', offset: 10 }], ['Wristpad.BankStatement', page(0, 10, true)],
    ['Wristpad.BankCheck', { amount: '200', from: '0042', to: '0099' }], ['Wristpad.BankConfirm', { amount: 200, from: '0042', to: '0099', label: '', text: 'Transfer 200 cats from #0042 "Primary" to #0099?' }],
    ['Wristpad.BankTransfer', { amount: '200', from: '0042', to: '0099' }], ['Wristpad.BankPrimary', { account: '0043' }], ['Wristpad.BankLoanGet', {}],
    ['Wristpad.BankAdvances', ADV], ['Wristpad.BankAdvances', { advances: [], primary: 0 }], ['Wristpad.BankLoanPay', { amount: 'all', house: 'HBMU' }]]) {
    assert.equal(validate(schemaOf(name), data), null, name);
  }
  assert.notEqual(validate(schemaOf('Wristpad.BankStatement'), { number: '0042' }), null, 'rows required');
  assert.notEqual(validate(schemaOf('Wristpad.BankConfirm'), { amount: '200', from: '', to: '1', text: '' }), null, 'amount is a number');
});

test('BankCorp app: asks Bank and BankGet once; the card, actions, accounts with access, total and latest three', async () => {
  const { host, p, gmcpOut } = await openBank();
  assert.deepEqual(gmcpOut('Wristpad.Bank').map((s) => s.data), [{}]);
  assert.deepEqual(gmcpOut('Wristpad.BankGet').map((s) => s.data), [{}]);
  assert.ok(p.q('[data-testid=wp-app-state]'), 'loading');
  host.gmcp('s1', 'Wristpad.Bank', BANK);
  assert.match(p.q('[data-testid=wp-bank-primary]').textContent, /12,480 cats/);
  assert.equal(p.q('[data-testid=wp-bank-total]'), null, 'no total until the game sends it');
  host.gmcp('s1', 'Wristpad.BankAccess', ACCESS);
  const accts = p.all('[data-testid=wp-acct]');
  assert.deepEqual(accts.map((a) => a.getAttribute('data-n')), ['0042', '0043']);
  assert.match(accts[1].textContent, /access: read\/transfer/);
  assert.match(p.q('[data-testid=wp-bank-primary]').textContent, /owner/);
  assert.equal(p.q('[data-testid=wp-bank-total]').textContent, 'Total14,480 cats');
  assert.equal(p.all('[data-testid=wp-ledger] li').length, 3);
  assert.equal(p.all('[data-testid=wp-bank-make-primary]').length, 1, 'only the other account offers Make primary');
  assert.equal(p.all('[data-testid=wp-bank] input').length, 0);
  for (const b of p.all('[data-testid=wp-bank] button')) assert.ok(b.textContent.trim() || b.getAttribute('aria-label'), 'every key has a name');
  assert.equal(gmcpOut('Wristpad.Bank').length, 1);
  p.off(); await host.unload();
});

test('BankCorp app: statement pages ten at a time with More; tabs switch account', async () => {
  const { host, p, gmcpOut } = await ready();
  p.click('[data-testid=wp-bank-statement]');
  assert.deepEqual(gmcpOut('Wristpad.BankPage').map((s) => s.data), [{ account: '0042', offset: 0 }]);
  host.gmcp('s1', 'Wristpad.BankStatement', page(0, 10, true));
  assert.equal(p.all('[data-testid=wp-bank-stmt-rows] li').length, 10);
  p.click('[data-testid=wp-bank-more]');
  assert.deepEqual(gmcpOut('Wristpad.BankPage').at(-1).data, { account: '0042', offset: 10 });
  host.gmcp('s1', 'Wristpad.BankStatement', page(10, 4, false));
  assert.equal(p.all('[data-testid=wp-bank-stmt-rows] li').length, 14);
  assert.equal(p.q('[data-testid=wp-bank-more]'), null, 'no More on the last page');
  assert.match(p.q('[data-testid=wp-bank-stmt]').textContent, /Latest 14 entries\./);
  const tabs = p.all('[data-testid=wp-bank-tab]');
  assert.equal(tabs.length, 2);
  p.click(tabs[1]);
  assert.deepEqual(gmcpOut('Wristpad.BankPage').at(-1).data, { account: '0043', offset: 0 });
  host.gmcp('s1', 'Wristpad.Result', { action: 'bankpage', ok: false, text: "You lack 'read' access on account #0043." });
  assert.match(p.q('[data-testid=wp-bank-stmt-error]').textContent, /lack 'read' access/);
  p.off(); await host.unload();
});

test('BankCorp app: transfer checks first, confirms with the game\'s line, then types it; nothing moves before Confirm', async () => {
  const { host, p, gmcpOut } = await ready();
  p.click('[data-testid=wp-bank-transfer]');
  const from = p.all('[data-testid=wp-bank-from]');
  assert.equal(from.length, 2, 'both accounts carry transfer access');
  assert.ok(from[0].checked, 'the primary is the default source');
  assert.ok(p.q('[data-testid=wp-bank-go]').disabled);
  type(p.q('[data-testid=wp-bank-to]'), '#00x99');
  assert.equal(p.q('[data-testid=wp-bank-to]').value, '0099', 'digits only');
  type(p.q('[data-testid=wp-bank-amount]'), '200');
  assert.match(p.q('[data-testid=wp-bank-go]').textContent, /Transfer 200 cats/);
  p.q('[data-testid=wp-bank-xfer]').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
  assert.deepEqual(gmcpOut('Wristpad.BankCheck').map((s) => s.data), [{ amount: '200', from: '0042', to: '0099' }]);
  assert.equal(gmcpOut('Wristpad.BankTransfer').length, 0);
  // a refusal comes back in place, the form kept
  host.gmcp('s1', 'Wristpad.Result', { action: 'bankcheck', ok: false, text: 'There is no account numbered #0099.' });
  assert.match(p.q('[data-testid=wp-bank-xfer-error]').textContent, /no account numbered #0099/);
  assert.equal(p.q('[data-testid=wp-bank-amount]').value, '200');
  p.q('[data-testid=wp-bank-xfer]').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
  host.gmcp('s1', 'Wristpad.BankConfirm', { amount: 200, from: '0042', to: '0099', label: '', text: 'Transfer 200 cats from #0042 "Primary" to #0099?' });
  assert.equal(p.q('[data-testid=wp-bank-confirm-text]').textContent, 'Transfer 200 cats from #0042 "Primary" to #0099?');
  p.click('[data-testid=wp-bank-cancel]');
  assert.equal(p.q('[data-testid=wp-bank-to]').value, '0099', 'Cancel goes back to the filled form');
  assert.equal(gmcpOut('Wristpad.BankTransfer').length, 0);
  p.q('[data-testid=wp-bank-xfer]').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
  host.gmcp('s1', 'Wristpad.BankConfirm', { amount: 200, from: '0042', to: '0099', label: '', text: 'Transfer 200 cats from #0042 "Primary" to #0099?' });
  p.click('[data-testid=wp-bank-confirm-go]');
  const sent = gmcpOut('Wristpad.BankTransfer').map((s) => s.data);
  assert.deepEqual(sent, [{ amount: '200', from: '0042', to: '0099' }], 'what the game confirmed, not the form');
  assert.equal(validate(schemaOf('Wristpad.BankTransfer'), sent[0]), null);
  assert.ok(p.q('[data-testid=wp-bank-sending]'));
  host.gmcp('s1', 'Wristpad.Result', { action: 'banktransfer', ok: true, text: 'Transferred 200 cats from #0042 to #0099.' });
  assert.match(p.q('[data-testid=wp-bank-done-text]').textContent, /Transferred 200 cats/);
  p.off(); await host.unload();
});

test('BankCorp app: a transfer the game refuses after Confirm returns to the form with its words; All fills the balance', async () => {
  const { host, p, gmcpOut } = await ready();
  p.click('[data-testid=wp-bank-transfer]');
  p.click(p.all('[data-testid=wp-bank-from]')[1].closest('label'));
  p.all('[data-testid=wp-bank-from]')[1].dispatchEvent(new win.Event('change', { bubbles: true }));
  const all = p.all('.bankcorp-chips .pill').find((b) => /All/.test(b.textContent));
  assert.match(all.textContent, /All 2,000 cats/);
  p.click(all);
  assert.equal(p.q('[data-testid=wp-bank-amount]').value, '2000');
  type(p.q('[data-testid=wp-bank-to]'), '42');
  p.q('[data-testid=wp-bank-xfer]').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
  assert.deepEqual(gmcpOut('Wristpad.BankCheck').at(-1).data, { amount: '2000', from: '0043', to: '42' });
  host.gmcp('s1', 'Wristpad.BankConfirm', { amount: 2000, from: '0043', to: '0042', label: 'Primary', text: 'Transfer 2,000 cats from #0043 "Savings" to #0042 "Primary"?' });
  p.click('[data-testid=wp-bank-confirm-go]');
  host.gmcp('s1', 'Wristpad.Result', { action: 'banktransfer', ok: false, text: 'The transfer didn\'t go through. Your wristpad shows why.' });
  assert.match(p.q('[data-testid=wp-bank-xfer-error]').textContent, /didn't go through/);
  assert.ok(p.q('[data-testid=wp-bank-to]'));
  p.off(); await host.unload();
});

test('BankCorp app: no transfer source says the game\'s refusal instead of a form', async () => {
  const { host, p } = await openBank();
  host.gmcp('s1', 'Wristpad.Bank', BANK);
  host.gmcp('s1', 'Wristpad.BankAccess', { accounts: ACCESS.accounts.map((a) => ({ ...a, access: 'read', transfer: false })), total: '' });
  p.click('[data-testid=wp-bank-transfer]');
  assert.match(p.q('[data-testid=wp-bank-xfer-error]').textContent, /You lack 'transfer' access on account #0042\./);
  assert.equal(p.q('[data-testid=wp-bank-to]'), null);
  p.off(); await host.unload();
});

test('BankCorp app: Make primary types =primary; a refusal shows under the accounts', async () => {
  const { host, p, gmcpOut } = await ready();
  p.click('[data-testid=wp-bank-make-primary]');
  assert.deepEqual(gmcpOut('Wristpad.BankPrimary').map((s) => s.data), [{ account: '0043' }]);
  assert.match(p.q('[data-testid=wp-bank-make-primary]').textContent, /Setting/);
  assert.ok(p.q('[data-testid=wp-bank-make-primary]').disabled, 'one at a time');
  host.gmcp('s1', 'Wristpad.Result', { action: 'bankprimary', ok: false, text: "Your primary account didn't change. Your wristpad shows why." });
  assert.match(p.q('[data-testid=wp-bank-note]').textContent, /didn't change/);
  assert.ok(!p.q('[data-testid=wp-bank-make-primary]').disabled);
  p.off(); await host.unload();
});

test('BankCorp app: advances list, pay down and pay all behind a confirm; none says where to apply', async () => {
  const { host, p, gmcpOut } = await ready();
  p.click('[data-testid=wp-bank-advances]');
  assert.deepEqual(gmcpOut('Wristpad.BankLoanGet').map((s) => s.data), [{}]);
  host.gmcp('s1', 'Wristpad.BankAdvances', ADV);
  assert.match(p.q('[data-testid=wp-bank-advance]').textContent, /CR-20417.*HBMU.*Harbor Mutual.*640 cats.*40 cats.*May 10 06:00/);
  assert.match(p.q('[data-testid=wp-bank-adv]').textContent, /From #0042 Primary, your primary account\. Balance 12,480 cats\./);
  assert.ok(p.q('[data-testid=wp-bank-pay]').disabled);
  type(p.q('[data-testid=wp-bank-pay-amount]'), '100');
  assert.ok(!p.q('[data-testid=wp-bank-pay]').disabled);
  p.click('[data-testid=wp-bank-pay]');
  assert.equal(p.q('[data-testid=wp-bank-confirm-text]').textContent, 'Pay 100 cats toward CR-20417 HBMU from #0042 "Primary"?');
  assert.equal(gmcpOut('Wristpad.BankLoanPay').length, 0);
  p.click('[data-testid=wp-bank-cancel]');
  p.click('[data-testid=wp-bank-pay-all]');
  assert.match(p.q('[data-testid=wp-bank-confirm-text]').textContent, /Pay 640 cats toward CR-20417/);
  p.click('[data-testid=wp-bank-confirm-go]');
  assert.deepEqual(gmcpOut('Wristpad.BankLoanPay').map((s) => s.data), [{ amount: 'all', house: 'HBMU' }]);
  host.gmcp('s1', 'Wristpad.Result', { action: 'bankloanpay', ok: true, text: 'CR-20417 is paid in full.' });
  host.gmcp('s1', 'Wristpad.BankAdvances', { advances: [], primary: ADV.primary });
  assert.match(p.q('[data-testid=wp-bank-done-text]').textContent, /paid in full/);
  assert.match(p.q('[data-testid=wp-bank-adv-none]').textContent, /No open advances\. Apply at a bank branch's terminal\./);
  p.off(); await host.unload();
});

test('BankCorp app: refusals in place: Bank, and advances', async () => {
  const { host, p } = await openBank();
  host.gmcp('s1', 'Wristpad.Result', { action: 'bank', ok: false, text: 'BankCorp needs a carrier.' });
  assert.equal(p.q('[data-testid=wp-bank-error]').textContent, 'BankCorp needs a carrier.');
  host.gmcp('s1', 'Wristpad.Bank', BANK);
  p.click('[data-testid=wp-bank-advances]');
  host.gmcp('s1', 'Wristpad.Result', { action: 'bankloanget', ok: false, text: 'BankCorp needs a carrier.' });
  assert.match(p.q('[data-testid=wp-bank-adv-error]').textContent, /needs a carrier/);
  p.off(); await host.unload();
});

test('BankCorp app: stopped shows Run and what is running; asks nothing until it runs', async () => {
  const st = clone(FIXTURES.pro);
  st.apps.find((a) => a.key === 'bankcorp').state = 'stopped';
  const { host, p, gmcpOut } = await openBank(st);
  assert.equal(gmcpOut('Wristpad.Bank').length, 0);
  assert.match(p.q('[data-testid=wp-bank-stopped]').textContent, /BankCorp program is stopped/);
  assert.ok(p.all('[data-testid=wp-bank-running]').length > 0);
  p.click('[data-testid=wp-bank-run]');
  assert.deepEqual(gmcpOut('Wristpad.Run').map((s) => s.data), [{ app: 'bankcorp' }]);
  host.gmcp('s1', 'Wristpad.Status', FIXTURES.pro);
  await tick();
  assert.equal(gmcpOut('Wristpad.Bank').length, 1, 'running now: asks');
  assert.equal(gmcpOut('Wristpad.BankGet').length, 1);
  p.off(); await host.unload();
});

test('BankCorp app: game text is text', async () => {
  const evil = '<img src=x onerror=alert(1)>';
  const { host, p } = await openBank();
  host.gmcp('s1', 'Wristpad.Bank', { accounts: [{ number: '0042', label: evil, balance: evil, primary: true }], log: [{ date: evil, time: '', text: evil, amount: evil, balance: '' }] });
  host.gmcp('s1', 'Wristpad.BankAccess', { accounts: [{ number: '0042', access: evil, transfer: true, withdraw: true }], total: evil });
  p.click('[data-testid=wp-bank-transfer]');
  type(p.q('[data-testid=wp-bank-to]'), '1');
  type(p.q('[data-testid=wp-bank-amount]'), '1');
  p.q('[data-testid=wp-bank-xfer]').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
  host.gmcp('s1', 'Wristpad.BankConfirm', { amount: 1, from: '0042', to: '1', label: evil, text: evil });
  assert.equal(p.q('[data-testid=wp-bank-confirm-text]').textContent, evil);
  assert.equal(p.el.querySelectorAll('img').length, 0);
  p.off(); await host.unload();
});
