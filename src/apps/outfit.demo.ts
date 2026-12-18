/**
 * DEV ONLY (`?wpdemo`): the game's side of the Outfit app's messages, on SYNTHETIC data. The outfit, its people, its hull
 * and its accounts are invented (the canvas mock's Tallow Reach Salvage), never a real outfit or player. The demo
 * character starts in no outfit with one invitation (the tile's badge); accepting it joins, and from there the roster,
 * invite, withdraw and remove work on the invented outfit. Never in the published bundle.
 */
import type { AppDemo } from './demo-types';

type Person = { name: string; role: string; founder?: boolean; me?: boolean };
const now = () => Math.floor(Date.now() / 1000);

export function demoOutfit() {
  const t = now();
  return {
    member: false,
    name: 'Tallow Reach Salvage', ticker: 'TRS', founder: 'Odalys Varn', registered: 'Mar 14 2365', cap: 4,
    roles: ['member', 'Deckhand', 'Pilot', 'Quartermaster'],
    roster: [{ name: 'Odalys Varn', role: 'founder', founder: true }, { name: 'Teodor Brant', role: 'Pilot' }] as Person[],
    out: [{ name: 'Senna Kessick', role: 'member', by: 'Odalys Varn', when: t - 7200 }],
    invites: [{ outfit: 'Tallow Reach Salvage', ticker: 'TRS', by: 'Odalys Varn', role: 'Quartermaster', sent: 'May 08', when: t - 20000 },
      { outfit: 'Cinder Lane Couriers', ticker: 'CLC', by: 'Imre Daskal', role: 'member', sent: 'May 07', when: t - 90000 }],
    /** Given names the demo "Registry" knows, free to invite. */
    free: ['Mara', 'Halden', 'Ostrova'],
  };
}

export function outfitState(w: ReturnType<typeof demoOutfit>) {
  if (!w.member) return { member: false, invites: w.invites };
  const me = w.roster.find((p) => p.me);
  const can = { invite: true, kick: me?.role === 'Quartermaster' || !!me?.founder };
  return {
    member: true, invites: [],
    outfit: {
      name: w.name, ticker: w.ticker, founder: w.founder, role: me?.role ?? 'member', registered: w.registered, formed: true,
      members: w.roster.length, cap: w.cap, full: w.roster.length >= w.cap,
      ladder: [{ label: 'Charter', value: 'tier 2 of 10' }, { label: 'Contracts running', value: '1 of 1 (level 1 of 10)' },
        { label: 'Income, last 7 days', value: '4,860 of 12,000 cats (level 1 of 10)' }, { label: 'Commission', value: '30% (level 11 of 56)' }],
      invites_out: w.out.length, operations: 'ready',
    },
    can, roster: w.roster.map((p) => ({ name: p.name, role: p.role, founder: !!p.founder, me: !!p.me })),
    out: can.invite ? w.out : [], roles: w.roles,
  };
}
export const outfitMoney = (w: ReturnType<typeof demoOutfit>) => (!w.member ? { member: false } : {
  member: true, purse: '340 cats', total: '',
  accounts: [{ number: '#1388', label: 'operating account', balance: '6,240 cats', access: true }],
  money: [{ label: 'Owed on credit', value: '84,310 cats' }],
  fleet: [{ name: 'Lantern Moth', where: 'Earth Orbit', rows: [{ label: 'Hull note CR-11207', value: '84,310 cats owed' }, { label: 'Daily payment', value: '14 cats' }, { label: 'Standing', value: 'current' }] }],
});

export const demo: AppDemo = (() => {
  let w = demoOutfit();
  const TYPED = 1600; // the typing pause before a typed command lands
  return {
    status(st) {
      const a = (st.apps as Array<Record<string, unknown>> | undefined)?.find((x) => x.key === 'outfit');
      if (a) a.badge = w.member ? 0 : w.invites.length;
    },
    answer(pkg, data, reply) {
      if (!pkg.startsWith('Wristpad.Outfit')) return false;
      const fresh = (ms: number) => { reply('Wristpad.OutfitState', outfitState(w), ms); if (w.member) reply('Wristpad.OutfitMoney', outfitMoney(w), ms + 250); };
      const res = (action: string, ok: boolean, text: string, ms = TYPED) => { reply('Wristpad.Result', { action, ok, text }, ms); if (ok) fresh(ms + 50); };
      const d = (data ?? {}) as Record<string, unknown>;
      const name = String(d.name ?? '').trim(), n = Number(d.n) || 0, ticker = String(d.ticker ?? '').trim();
      switch (pkg) {
        case 'Wristpad.OutfitGet': fresh(180); return true;
        case 'Wristpad.OutfitAccept': {
          const inv = w.invites.find((i) => i.ticker.toLowerCase() === ticker.toLowerCase());
          if (!inv) { res('outfitaccept', false, `You have no pending invitation from '${ticker}'.`, 120); return true; }
          if (inv.ticker !== w.ticker) { res('outfitaccept', false, `${inv.outfit} [${inv.ticker}] is at its charter's limit of 3 members; it can't take you on until it amends its charter or someone leaves.`, 120); return true; }
          w.member = true; w.invites = []; w.roster.push({ name: 'Rook', role: inv.role, me: true });
          res('outfitaccept', true, `Welcome to ${w.name} [${w.ticker}]! You are now a '${inv.role}'.`);
          return true;
        }
        case 'Wristpad.OutfitDecline': {
          const i = w.invites.findIndex((x) => x.ticker.toLowerCase() === ticker.toLowerCase());
          if (i < 0) { res('outfitdecline', false, `You have no pending invitation from '${ticker}'.`, 120); return true; }
          const [inv] = w.invites.splice(i, 1);
          res('outfitdecline', true, `You have declined the invitation to join ${inv!.outfit} [${inv!.ticker}].`);
          return true;
        }
        case 'Wristpad.OutfitInvite': {
          const role = w.roles.find((r) => r.toLowerCase() === String(d.role || 'member').toLowerCase());
          const who = w.free.find((f) => f.toLowerCase() === name.toLowerCase()) ?? w.free.find((f) => f.toLowerCase().startsWith(name.toLowerCase()));
          if (w.roster.length >= w.cap) res('outfitinvite', false, `${w.name} [${w.ticker}] is at its charter's limit of ${w.cap} members. File an amended charter at an outfit terminal to take on more.`, 120);
          else if (w.roster.some((p) => p.name.split(' ')[0]!.toLowerCase() === name.toLowerCase())) res('outfitinvite', false, `${name} already belongs to an outfit.`, 120);
          else if (!who) res('outfitinvite', false, `No player named '${name}' could be found.`, 120);
          else if (!role) res('outfitinvite', false, `There is no role named '${String(d.role)}'. New roles are set up at an outfit terminal.`, 120);
          else { w.free = w.free.filter((f) => f !== who); w.out.push({ name: who, role, by: 'Rook', when: now() }); res('outfitinvite', true, `Invitation sent to ${who} to join as '${role}'.`); }
          return true;
        }
        case 'Wristpad.OutfitUninvite': {
          const i = w.out[n - 1]?.name === name ? n - 1 : w.out.findIndex((x) => x.name.toLowerCase() === name.toLowerCase());
          if (i < 0) { res('outfituninvite', false, `Nobody named '${name}' has an invitation from ${w.ticker}.`, 120); return true; }
          const [v] = w.out.splice(i, 1);
          res('outfituninvite', true, `Withdrew ${v!.name}'s invitation to ${w.name} [${w.ticker}].`);
          return true;
        }
        case 'Wristpad.OutfitKick': {
          const i = w.roster[n - 1]?.name === name ? n - 1 : w.roster.findIndex((x) => x.name.toLowerCase() === name.toLowerCase());
          const p = w.roster[i];
          if (!p) res('outfitkick', false, `No member named '${name}' is in your outfit.`, 120);
          else if (p.founder) res('outfitkick', false, 'The founder cannot be removed.', 120);
          else if (p.me) res('outfitkick', false, 'You cannot remove yourself. To leave the outfit, use an outfit terminal.', 120);
          else { w.roster.splice(i, 1); res('outfitkick', true, `${p.name} has been removed from ${w.name} [${w.ticker}].`); }
          return true;
        }
      }
      return false;
    },
  };
})();
