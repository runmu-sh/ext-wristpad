// src/index.ts
import { defineExtension, h } from "@muclient/sdk";

// src/copy.ts
var COPY = {
  title: "Wristpad",
  // settings
  settingsTitle: "Wristpad",
  backlight: "Backlight",
  backlightHint: "Use your pad's own backlight, or pick one.",
  backlightPad: "Pad",
  backlightAmber: "Amber",
  backlightGreen: "Green",
  backlightIce: "Ice",
  steady: "Reduce flicker",
  steadyHint: "A steady screen: no brownouts, blinking lights or boot flash. Reduce motion and Calm also do this.",
  wear: "Show wear",
  wearHint: "Scuffs, yellowing and repairs, as your pad really has them.",
  alerts: "Alerts",
  alertsHint: "Show new messages and notices from your pad as they arrive.",
  // keys and controls
  back: "Back",
  home: "Home",
  alertsKey: "Alerts",
  fold: "Fold the wristpad to a rail, or open it again",
  close: "Close the wristpad panel",
  lightWord: "Light",
  light: (on) => on ? "Light: on. Turn it off" : "Light: off. Turn it on",
  statusBar: "Status bar: open alerts",
  closeShade: "Close alerts",
  clearAll: "Clear all",
  programs: "Programs",
  railLabel: "Wristpad, folded",
  railClock: "Time and signal; open alerts",
  // the case
  storageMeter: (pct) => `Storage ${pct}% used`,
  storageUnknown: "Storage unknown",
  ports: (open, used, sealed) => [open ? `${open} open` : "", used ? `${used} in use` : "", sealed ? `${sealed} sealed` : ""].filter(Boolean).join(", ") || "No ports",
  portsLabel: "Ports",
  idOn: (id) => `ID ${id}`,
  // status bar and link line
  running: (names) => names.length ? `Running: ${names.join(", ")}` : "Nothing running",
  carrierShort: { linked: "Carrier", black: "Black", nosignal: "No signal" },
  carrier: { linked: "NetSat carrier", black: "In the black", nosignal: "No signal" },
  black: "Black",
  signalLabel: { linked: "Signal: full", black: "Signal: none, in the black", nosignal: "No signal" },
  synced: (ago) => ago === "now" ? "Synced just now" : `Synced ${ago} ago`,
  neverSynced: "Not synced",
  justNow: "Just now",
  agoText: (ago) => `${ago} ago`,
  held: (n) => `${n} held`,
  free: (u) => `${u.toLocaleString("en-US")}u free`,
  // home
  borrowed: "Borrowed pad",
  handle: "Handle",
  idLabel: "ID",
  portrait: "Portrait",
  latest: "Latest",
  newCount: (n) => `${n} new`,
  nothingNew: "Nothing new.",
  badge: (n) => n === 1 ? "1 new" : `${n} new`,
  stateWord: { running: "", stopped: "Stopped", blocked: "Blocked", nomodule: "No module" },
  // shade
  notifications: "Notifications",
  noNotes: "No notifications.",
  // device
  device: "Device",
  model: "Model",
  condition: "Condition",
  conditionWord: { good: "Good", worn: "Worn", damaged: "Damaged", critical: "Critical", wrecked: "Wrecked" },
  kindWord: { worn: "Worn on the wrist", implant: "Implanted", carried: "Carried", held: "In hand" },
  encryption: "Encryption",
  encRating: (n) => n ? `Rating ${n}` : "None",
  storage: "Storage",
  storageOf: (free, total) => `${free.toLocaleString("en-US")}u free of ${total.toLocaleString("en-US")}u`,
  compute: "Compute",
  computeOf: (used, total) => `${used} of ${total} cu in use`,
  modules: "Modules",
  noModules: "No modules fitted.",
  carrierHead: "Carrier",
  lastSync: "Last sync",
  heldKey: "Waiting to send",
  network: "Network",
  where: { station: "Station net", colony: "Colony net", docked: "Docked", local: "Local net" },
  otherPads: "Other pads",
  inUse: "In use",
  run: "Run",
  stop: "Stop",
  account: "Account",
  // bank
  bank: "BankCorp",
  primary: "Primary",
  statement: "Statement",
  noStatement: "No entries yet.",
  bankNote: "Deposits and withdrawals need cash in hand at a BankCorp terminal.",
  accounts: "Accounts",
  // messages
  messages: "Messages",
  storedUnread: (stored, unread) => `${stored} stored \xB7 ${unread} unread`,
  noMessages: "No messages.",
  from: "From",
  toWho: (who) => who ? `To ${who}` : "",
  mailStatus: { held: "Held", sent: "Sent", delivered: "Delivered", bounced: "Bounced", transit: "In transit" },
  // states
  loading: "Loading",
  disconnected: "Disconnected",
  disconnectedWhy: "Not connected to the game. The pad comes back when you reconnect.",
  noSession: "Connect to Torchship to see your wristpad.",
  waiting: "Waiting for your pad",
  waitingWhy: "Asking the game for your wristpad.",
  noPad: "No wristpad.",
  opened: (title) => `${title}: opened on your pad`,
  noteKind: "wristpad",
  appBroke: "This screen failed"
};

// src/skin.ts
var FONTS = `
@font-face{font-family:"Barlow Condensed";font-style:normal;font-weight:500;font-display:swap;src:url(https://fonts.gstatic.com/s/barlowcondensed/v13/HTxwL3I-JCGChYJ8VI-L6OO_au7B4-Lwz3bWuQ.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"Barlow Condensed";font-style:normal;font-weight:600;font-display:swap;src:url(https://fonts.gstatic.com/s/barlowcondensed/v13/HTxwL3I-JCGChYJ8VI-L6OO_au7B4873z3bWuQ.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"Share Tech Mono";font-style:normal;font-weight:400;font-display:swap;src:url(https://fonts.gstatic.com/s/sharetechmono/v16/J7aHnp1uDWRBEqV98dVQztYldFcLowEF.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
`;
var PALETTE = `
.wp{
  --wp-sans:"Barlow Condensed","Arial Narrow",sans-serif;
  --wp-mono:"Share Tech Mono",var(--font-mono,ui-monospace),monospace;
  --wp-lcd:#c9a35a;--wp-lcd-hi:#ffd88a;--wp-lcd-bg:#1c1508;--wp-lcd-bg2:#120d05;--wp-bl:#ffc86a;
  --wp-ink:#a9a397;--wp-ink-hi:#d7d0c2;--wp-ink-sh:0 1px 0 rgba(0,0,0,.6);--wp-edge:rgba(215,210,198,.18);
  --wp-case:radial-gradient(120% 40% at 30% 0%,rgba(255,255,255,.09),transparent 60%),repeating-linear-gradient(90deg,rgba(255,255,255,.018) 0 1px,transparent 1px 3px),linear-gradient(160deg,#4a4844,#2f2d2a 45%,#262421 70%,#33302c);
  --wp-black:#000;--wp-bezel:#0c0b0a;--wp-bay:#12110f;
  --wp-s25:rgba(0,0,0,.25);--wp-s35:rgba(0,0,0,.35);--wp-s45:rgba(0,0,0,.45);--wp-s55:rgba(0,0,0,.55);--wp-s60:rgba(0,0,0,.6);--wp-s75:rgba(0,0,0,.75);--wp-s80:rgba(0,0,0,.8);--wp-s90:rgba(0,0,0,.9);--wp-s95:rgba(0,0,0,.95);
  --wp-w05:rgba(255,255,255,.05);--wp-w08:rgba(255,255,255,.08);--wp-w10:rgba(255,255,255,.1);--wp-w14:rgba(255,255,255,.14);--wp-w18:rgba(255,255,255,.18);--wp-w26:rgba(255,255,255,.26);
  --wp-key-a:#3d3a36;--wp-key-b:#25231f;--wp-key-c:#3c3935;--wp-key-d:#23211d;--wp-key-ink:#cfc8bb;--wp-key-glyph:#d8d1c3;--wp-key-drop:#0b0a09;
  --wp-pip:#ffb347;--wp-lens-off:#2a2724;
  --wp-hz-a:#c79a2b;--wp-hz-b:#181614;--wp-tab-a:#1f1d1a;--wp-tab-b:#2e2b27;--wp-tab-ink:#d7d0c2;
  --wp-plate-a:#524f49;--wp-plate-b:#3b3833;--wp-plate-edge:#181715;--wp-plate-ink:#d0c8b8;--wp-rivet-a:#9a958c;--wp-rivet-b:#24221f;--wp-rivet-r:#141311;
  --wp-screw-a:#8a8680;--wp-screw-b:#3a3733;--wp-screw-r:#151412;--wp-screw-s:#1b1a18;--wp-ph-a:#7d7368;--wp-ph-b:#3b3127;--wp-ph-r:#18130e;--wp-ph-glow:rgba(130,86,46,.3);
  --wp-port:#050505;--wp-plug:#3a3631;--wp-epoxy:#6a5530;
  --wp-led-off:#1e1d1a;--wp-led-g1:#b7e29a;--wp-led-g2:#5c8a47;--wp-led-gg:rgba(126,196,106,.55);--wp-led-a1:#ffe09a;--wp-led-a2:#b8822a;--wp-led-ag:rgba(201,163,90,.5);--wp-led-r1:#ff8b6b;--wp-led-r2:#b33824;--wp-led-rg:rgba(224,74,48,.6);
  --wp-dead:#050302;
  --wp-tape:linear-gradient(90deg,rgba(196,142,38,.52),rgba(164,108,24,.44) 55%,rgba(212,162,56,.54)),repeating-linear-gradient(0deg,rgba(255,255,255,.05) 0 1px,transparent 1px 3px);
  --wp-tape-hi:rgba(255,255,255,.22);
}
.wp[data-backlight=green]{--wp-lcd:#8fbf7a;--wp-lcd-hi:#c4f0a8;--wp-lcd-bg:#0d1a0e;--wp-lcd-bg2:#081108;--wp-bl:#b8f09a}
.wp[data-backlight=ice]{--wp-lcd:#8fb8c9;--wp-lcd-hi:#c8ecf8;--wp-lcd-bg:#0a161c;--wp-lcd-bg2:#060e12;--wp-bl:#bfe8f8}
.wp[data-shell=polymer]{--wp-ink:#8f948a;--wp-ink-hi:#c3c8bd;--wp-edge:rgba(190,196,186,.12);
  --wp-case:radial-gradient(120% 40% at 30% 0%,rgba(255,255,255,.05),transparent 60%),repeating-radial-gradient(circle at 30% 40%,rgba(255,255,255,.014) 0 1px,transparent 1px 3px),linear-gradient(160deg,#363a35,#262925 50%,#1d201c)}
.wp[data-shell=yellowed]{--wp-ink:#3d3526;--wp-ink-hi:#231e14;--wp-ink-sh:0 1px 0 rgba(255,246,220,.25);--wp-edge:rgba(255,248,226,.26);
  --wp-case:radial-gradient(120% 40% at 30% 0%,rgba(255,250,230,.12),transparent 60%),radial-gradient(60% 30% at 80% 70%,rgba(90,70,30,.18),transparent 70%),repeating-radial-gradient(circle at 30% 40%,rgba(0,0,0,.025) 0 1px,transparent 1px 3px),linear-gradient(160deg,#a39673,#857a5b 45%,#6f664b 75%,#7b7154)}
.wp[data-shell=orange]{--wp-ink:#2a1a0e;--wp-ink-hi:#170d05;--wp-ink-sh:0 1px 0 rgba(255,214,180,.22);--wp-edge:rgba(255,220,190,.24);
  --wp-case:radial-gradient(120% 40% at 30% 0%,rgba(255,236,214,.12),transparent 60%),repeating-linear-gradient(45deg,rgba(0,0,0,.05) 0 2px,transparent 2px 5px),linear-gradient(160deg,#b8652a,#93501f 45%,#743d17 75%,#82461b)}
.wp[data-shell=olive]{--wp-ink:#b4b896;--wp-ink-hi:#dde0c4;--wp-edge:rgba(220,226,190,.14);
  --wp-case:radial-gradient(120% 40% at 30% 0%,rgba(255,255,240,.06),transparent 60%),repeating-radial-gradient(circle at 30% 40%,rgba(0,0,0,.03) 0 1px,transparent 1px 3px),linear-gradient(160deg,#5a5f3e,#464b30 45%,#383c26 75%,#40452b)}
.wp[data-shell=black]{--wp-ink:#8d8d92;--wp-ink-hi:#c9c9ce;--wp-edge:rgba(200,200,210,.1);
  --wp-case:radial-gradient(120% 40% at 30% 0%,rgba(255,255,255,.05),transparent 60%),linear-gradient(160deg,#2a2a2c,#1b1b1d 45%,#121214 75%,#18181a)}
.wp[data-shell=bare]{--wp-ink:#a39a92;--wp-ink-hi:#d2c9c0;--wp-edge:transparent;
  --wp-case:linear-gradient(160deg,rgba(28,24,22,.92),rgba(14,12,11,.92))}
`;
var LAYOUT = `
.wp{--wp-gut:10px;--wp-rail:72px;position:relative;height:100%;min-height:0;overflow:hidden;font-family:var(--wp-sans);color:var(--wp-ink);-webkit-font-smoothing:antialiased}
.wp *{box-sizing:border-box}
.wp button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;text-align:inherit}
.wp button:disabled{cursor:default}
.wp :focus-visible{outline:2px solid var(--wp-lcd-hi);outline-offset:-2px}
.wp .x{position:absolute;inset:0}
.wp .clip{position:absolute;top:0;bottom:0;left:0;right:var(--wp-gut);overflow:hidden}
.wp .full{position:absolute;left:0;top:0;bottom:0;width:100%;min-width:300px;transition:opacity .14s,transform .22s cubic-bezier(.22,1,.36,1)}
.wp .mini{position:absolute;left:0;top:0;bottom:0;width:var(--wp-rail);display:flex;flex-direction:column;opacity:0;pointer-events:none;transition:opacity .06s}
.wp[data-fold=folded] .full{opacity:0;transform:translateX(-120px);pointer-events:none}
.wp[data-fold=folded] .mini{opacity:1;pointer-events:auto;transition:opacity .09s steps(3) .11s}

/* the case: a thin rim, chamfered on the right */
.wp .case{position:relative;display:flex;flex-direction:column;height:100%;padding:0 12px 0 0;background:var(--wp-case);
  clip-path:polygon(0 0,calc(100% - 9px) 0,100% 9px,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%);
  box-shadow:inset 0 1px 0 var(--wp-w14),inset -1px 0 0 var(--wp-w10),inset 0 -2px 0 var(--wp-s60)}
.wp .cap{position:relative;z-index:5;height:34px;flex:none;display:flex;align-items:center;gap:10px;padding:0 0 0 12px;color:var(--wp-ink);font-size:12px;letter-spacing:.22em;text-transform:uppercase;text-shadow:var(--wp-ink-sh);white-space:nowrap}
.wp .cap .brand{color:var(--wp-ink-hi);letter-spacing:.3em;overflow:hidden;text-overflow:ellipsis;min-width:0}
.wp .cap .sp{flex:1}
.wp .mini .cap{padding:0;justify-content:center}
.wp .lightbtn{position:relative;flex:none;width:44px;height:44px;margin:-5px -8px;display:grid;place-items:center}
.wp .lightbtn .lens{display:block;width:9px;height:9px;border-radius:50%!important;background:radial-gradient(circle at 40% 35%,var(--wp-w18),var(--wp-lens-off) 70%);box-shadow:inset 0 0 0 1px var(--wp-black),0 1px 0 var(--wp-w10)}
.wp .lightbtn[aria-pressed=true] .lens{background:radial-gradient(circle at 40% 35%,var(--wp-lcd-hi),var(--wp-bl) 70%);box-shadow:0 0 8px var(--wp-bl),0 0 2px var(--wp-bl),inset 0 0 0 1px var(--wp-s35)}
.wp .bez{flex:1;min-height:0;display:flex;padding:4px 4px 4px 0;background:var(--wp-bezel);box-shadow:inset 0 2px 6px var(--wp-s90),inset 0 0 0 1px var(--wp-black),0 1px 0 var(--wp-w08)}
.wp .portrow{position:relative;z-index:5;flex:none;display:flex;align-items:center;gap:6px;min-height:28px;padding:6px 12px 0;color:var(--wp-ink);font-size:12px;letter-spacing:.2em;text-transform:uppercase;text-shadow:var(--wp-ink-sh)}
.wp .portrow .sp{flex:1}
.wp .chin{position:relative;z-index:5;flex:none;display:flex;align-items:center;justify-content:center;gap:10px;padding:6px 0 10px}
.wp .bay{display:flex;align-items:center;gap:10px;padding:5px 8px;border-radius:10px!important;background:var(--wp-bay);box-shadow:inset 0 2px 5px var(--wp-s95),0 1px 0 var(--wp-w08)}
.wp .k2{position:relative;width:96px;height:44px;border-radius:7px!important;color:var(--wp-key-ink);font:600 13px/1 var(--wp-sans);letter-spacing:.2em;text-transform:uppercase;text-align:center;
  background:linear-gradient(180deg,var(--wp-key-a),var(--wp-key-b));box-shadow:inset 0 1px 0 var(--wp-w14),0 2px 0 var(--wp-key-drop),0 3px 6px var(--wp-s55)}
.wp .k2:active{transform:translateY(2px);box-shadow:inset 0 1px 0 var(--wp-w08)}
.wp .k2.kh{width:48px;height:48px;border-radius:50%!important;display:grid;place-items:center;background:radial-gradient(circle at 46% 56%,var(--wp-w14),transparent 52%),linear-gradient(180deg,var(--wp-key-c),var(--wp-key-d))}
.wp .k2 .ic{width:20px;height:20px;fill:none;stroke:var(--wp-key-glyph);stroke-width:2;stroke-linecap:square}
.wp .k2 .pip{position:absolute;top:7px;right:9px;width:5px;height:5px;border-radius:50%!important;background:var(--wp-pip);box-shadow:0 0 6px var(--wp-pip),inset 0 -1px 1px var(--wp-s45);display:none}
.wp .k2[data-unseen] .pip{display:block}
.wp .mini .chin{padding:8px 0 10px}
.wp .mini .k2{width:48px;height:44px;display:grid;place-items:center}
.wp[data-wear=used] .k2 .lbl,.wp[data-wear=salvaged] .k2 .lbl{opacity:.82}

/* the caution latch: a hazard-striped slide on the rim, 44px of hit box */
.wp .latch{position:absolute;z-index:12;top:170px;right:0;width:44px;height:104px}
.wp .latch .tab{position:absolute;right:0;top:0;bottom:0;width:22px;border-radius:0 5px 5px 0!important;background:linear-gradient(90deg,var(--wp-tab-a),var(--wp-tab-b));
  box-shadow:inset -1px 0 0 var(--wp-w14),inset 0 1px 0 var(--wp-w10),2px 2px 4px var(--wp-s60);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:6px 0;transition:transform .12s}
.wp .latch .hz{width:10px;flex:1;border-radius:1px!important;box-shadow:inset 0 0 0 1px var(--wp-s45)}
.wp .latch .chev{width:10px;height:12px;flex:none;fill:var(--wp-tab-ink)}
.wp[data-fold=folded] .latch .chev{transform:scaleX(-1)}
.wp .latch:hover .tab{transform:translateX(2px)}
.wp .latch:focus-visible{outline:2px solid var(--wp-lcd-hi);outline-offset:2px}
.wp[data-chrome=bare][data-fold=folded] .latch{top:120px}
.wp .hazard{background:repeating-linear-gradient(-45deg,var(--wp-hz-a) 0 6px,var(--wp-hz-b) 6px 12px)}

/* screws, LEDs, ports, the serial plate */
.wp .screw{position:relative;display:inline-block;flex:none;width:11px;height:11px;border-radius:50%!important;background:radial-gradient(circle at 35% 30%,var(--wp-screw-a),var(--wp-screw-b) 70%);box-shadow:inset 0 0 0 1px var(--wp-screw-r),0 0 0 2px var(--wp-s35)}
.wp .screw::after{content:"";position:absolute;left:2px;right:2px;top:5px;height:1px;background:var(--wp-screw-s);transform:rotate(var(--r,35deg))}
.wp .screw.ph{background:radial-gradient(circle at 35% 30%,var(--wp-ph-a),var(--wp-ph-b) 72%);box-shadow:inset 0 0 0 1px var(--wp-ph-r),0 0 0 2px var(--wp-ph-glow)}
.wp .screw.ph::before{content:"";position:absolute;top:2px;bottom:2px;left:5px;width:1px;background:var(--wp-ph-r);transform:rotate(var(--r,35deg))}
.wp .cap .screw{margin-right:-6px}
.wp .closescrew{position:relative;flex:none;width:44px;height:44px;margin:-5px -10px -5px -14px;display:grid;place-items:center;cursor:pointer;border-radius:50%!important}
.wp .closescrew .screw{margin:0;transition:transform .2s ease,box-shadow .2s ease}
.wp .closescrew:hover .screw{transform:rotate(-30deg);box-shadow:inset 0 0 0 1px var(--wp-screw-r),0 0 0 2px var(--wp-s35),0 0 6px var(--wp-bl)}
.wp .closescrew:focus-visible{outline:none}
.wp .closescrew:focus-visible .screw{box-shadow:inset 0 0 0 1px var(--wp-screw-r),0 0 0 2px var(--wp-bl)}
.wp[data-steady] .closescrew .screw{transition:none}
.wp .ledbar{position:relative;display:inline-flex;flex:none;gap:3px;padding:3px 4px;background:var(--wp-bezel);border-radius:2px!important;box-shadow:inset 0 1px 3px var(--wp-s95),0 1px 0 var(--wp-w10)}
.wp .ledbar i{display:block;width:7px;height:6px;border-radius:1px!important;background:var(--wp-led-off);box-shadow:inset 0 1px 1px var(--wp-s80)}
.wp .ledbar i.g{background:radial-gradient(var(--wp-led-g1),var(--wp-led-g2) 75%);box-shadow:0 0 5px var(--wp-led-gg)}
.wp .ledbar i.a{background:radial-gradient(var(--wp-led-a1),var(--wp-led-a2) 75%);box-shadow:0 0 5px var(--wp-led-ag)}
.wp .ledbar i.r{background:radial-gradient(var(--wp-led-r1),var(--wp-led-r2) 75%);box-shadow:0 0 6px var(--wp-led-rg);animation:wpledblink 2.4s steps(1) infinite}
.wp .ledbar::after{content:"";position:absolute;inset:1px;pointer-events:none;background:repeating-linear-gradient(90deg,var(--wp-s55) 0 1px,var(--wp-w14) 1px 2px,transparent 2px 3px),linear-gradient(180deg,var(--wp-w18) 0 35%,transparent 55%)}
@keyframes wpledblink{0%,60%{opacity:1}61%,100%{opacity:.35}}
.wp .ports{display:inline-flex;gap:5px;align-items:center;flex:none}
.wp .ports i{display:block;width:14px;height:6px;border-radius:1px!important;background:var(--wp-port);box-shadow:inset 0 1px 2px var(--wp-black),0 1px 0 var(--wp-w10)}
.wp .ports i.p{background:linear-gradient(180deg,var(--wp-plug),var(--wp-port));box-shadow:inset 0 0 0 1px var(--wp-black),0 0 0 1px var(--wp-w08)}
.wp .ports i.x{background:radial-gradient(ellipse at 40% 30%,var(--wp-w26),transparent 45%),var(--wp-epoxy);border-radius:3px!important;transform:scale(1.3,1.5);box-shadow:0 1px 1px var(--wp-s60)}
.wp .splate{position:relative;display:inline-flex;align-items:center;flex:0 1 auto;max-width:100%;letter-spacing:.08em;min-width:0;padding:3px 13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  background:linear-gradient(180deg,var(--wp-plate-a),var(--wp-plate-b));border:1px solid var(--wp-plate-edge);box-shadow:inset 0 1px 0 var(--wp-w18),0 1px 0 var(--wp-w08);
  font:12px/1.1 var(--wp-mono);letter-spacing:.02em;text-transform:none;color:var(--wp-plate-ink);text-shadow:0 1px 0 var(--wp-black)}
.wp .splate::before,.wp .splate::after{content:"";position:absolute;top:50%;width:4px;height:4px;margin-top:-2px;border-radius:50%!important;background:radial-gradient(circle at 35% 35%,var(--wp-rivet-a),var(--wp-rivet-b));box-shadow:0 0 0 1px var(--wp-rivet-r)}
.wp .splate::before{left:4px}.wp .splate::after{right:4px}
.wp .splate span{white-space:pre}.wp .splate .pl{overflow:hidden;text-overflow:ellipsis;min-width:2ch}.wp .splate .pk{flex:none}
.wp .portrow .sp{flex:1;min-width:6px}

/* wear: rubbed edges, scratches, tape */
.wp .edgewear{position:absolute;inset:0;pointer-events:none;z-index:3;display:none;
  background:radial-gradient(14px 46px at 100% 16%,var(--wp-edge),transparent 70%),radial-gradient(18px 34px at 100% 90%,var(--wp-edge),transparent 70%),radial-gradient(60px 10px at 34% 100%,var(--wp-edge),transparent 70%),radial-gradient(50px 8px at 60% 0%,var(--wp-edge),transparent 70%)}
.wp[data-wear=used] .edgewear,.wp[data-wear=salvaged] .edgewear{display:block}
.wp .scuff{position:absolute;pointer-events:none;z-index:4;display:none;overflow:visible;width:80px;height:14px}
.wp .scuff path{fill:none;stroke-linecap:round}
.wp .scuff .g{stroke:var(--wp-bezel);stroke-width:1.3;opacity:.6}.wp .scuff .l{stroke:var(--wp-edge);stroke-width:.9}
.wp[data-wear=used] .scuff.u,.wp[data-wear=salvaged] .scuff{display:block}
.wp[data-wear=used] .rub,.wp[data-wear=salvaged] .rub{-webkit-mask-image:linear-gradient(104deg,var(--wp-black) 0 52%,var(--wp-s45) 60%,var(--wp-black) 72%);mask-image:linear-gradient(104deg,var(--wp-black) 0 52%,var(--wp-s45) 60%,var(--wp-black) 72%)}
.wp[data-wear=salvaged] .rub{-webkit-mask-image:linear-gradient(98deg,var(--wp-black) 0 30%,var(--wp-s25) 38%,var(--wp-s60) 50%,var(--wp-black) 64%);mask-image:linear-gradient(98deg,var(--wp-black) 0 30%,var(--wp-s25) 38%,var(--wp-s60) 50%,var(--wp-black) 64%)}
.wp .kapton{position:absolute;pointer-events:none;z-index:7;width:52px;height:20px;display:none;background:var(--wp-tape);box-shadow:inset 0 1px 0 var(--wp-tape-hi),0 1px 2px var(--wp-s55);clip-path:polygon(0 4%,96% 0,100% 35%,95% 68%,99% 100%,4% 96%,0 65%,3% 30%)}
.wp[data-wear=salvaged] .kapton{display:block}
.wp[data-wear=salvaged] .hazard{-webkit-mask-image:linear-gradient(170deg,var(--wp-black) 0 40%,var(--wp-s55) 52%,var(--wp-black) 66%);mask-image:linear-gradient(170deg,var(--wp-black) 0 40%,var(--wp-s55) 52%,var(--wp-black) 66%)}

/* the bare cyberpad: no case, glass under skin, soft keys */
.wp[data-shell=bare] .case{clip-path:none;box-shadow:none}
.wp[data-shell=bare] .screw:not(.closescrew .screw),.wp[data-shell=bare] .portrow .ports{display:none}
.wp[data-shell=bare] .bay{background:none;box-shadow:none;padding:0 6px;width:100%;gap:6px}
.wp[data-shell=bare] .k2{flex:1;width:auto;border-radius:0!important;background:none;box-shadow:none;border:1px solid color-mix(in srgb,var(--wp-lcd) 55%,var(--wp-lcd-bg));color:var(--wp-lcd);font-family:var(--wp-mono)}
.wp[data-shell=bare] .k2 .ic{stroke:var(--wp-lcd)}
.wp[data-shell=bare] .k2.kh{flex:none;width:64px;height:44px;border-radius:0!important;background:none}

/* the LCD */
.wp .lcd{--wp-dim:color-mix(in srgb,var(--wp-lcd) 72%,var(--wp-lcd-bg));--wp-faint:color-mix(in srgb,var(--wp-lcd) 55%,var(--wp-lcd-bg));
  position:relative;flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:radial-gradient(120% 90% at 50% 40%,var(--wp-lcd-bg),var(--wp-lcd-bg2));
  color:var(--wp-lcd);font-family:var(--wp-mono);font-size:14px;line-height:1.35;text-shadow:0 0 6px color-mix(in srgb,var(--wp-lcd) 35%,transparent)}
.wp .lcd::before{content:"";position:absolute;inset:0;pointer-events:none;z-index:9;
  background:linear-gradient(118deg,var(--wp-w05),transparent 30%,transparent 46%),repeating-linear-gradient(0deg,var(--wp-s25) 0 1px,transparent 1px 2px),repeating-linear-gradient(90deg,color-mix(in srgb,var(--wp-black) 8%,transparent) 0 1px,transparent 1px 2px);
  box-shadow:inset 0 0 30px var(--wp-s75),inset 0 3px 10px var(--wp-s80)}
.wp .lcd .ic{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:square;stroke-linejoin:miter;flex:none}
.wp .lcd button:hover:not(:disabled){background:color-mix(in srgb,var(--wp-lcd) 12%,transparent)}
.wp .lcd :focus-visible{outline:2px solid var(--wp-lcd-hi);outline-offset:-2px}
.wp .lensfx{position:absolute;inset:0;pointer-events:none;z-index:10}
.wp .lensfx .crack{position:absolute;left:0;bottom:0;width:70px;height:84px;display:none}
.wp .lensfx .crack path{fill:none;stroke-linejoin:miter}.wp .lensfx .k1{stroke:var(--wp-black);stroke-width:1.4;opacity:.55}.wp .lensfx .k2{stroke:var(--wp-ink-hi);stroke-width:.7;opacity:.26}.wp .lensfx .k3{fill:var(--wp-w10)}
.wp[data-wear=salvaged] .lensfx .crack{display:block}
.wp .lensfx .dead{position:absolute;top:56px;right:14px;width:2px;height:2px;display:none;background:var(--wp-dead);box-shadow:2px 0 0 var(--wp-dead),0 2px 0 color-mix(in srgb,var(--wp-lcd-hi) 50%,transparent)}
.wp[data-wear=used] .lensfx .dead,.wp[data-wear=salvaged] .lensfx .dead{display:block}
.wp .lensfx .bleed{position:absolute;inset:0;display:none;background:radial-gradient(90% 14% at 50% 100%,color-mix(in srgb,var(--wp-lcd-hi) 12%,transparent),transparent 70%),radial-gradient(70% 40% at 100% 0%,var(--wp-s25),transparent 70%)}
.wp[data-wear=used] .lensfx .bleed,.wp[data-wear=salvaged] .lensfx .bleed{display:block}
.wp .lensfx .flick{position:absolute;inset:0;background:var(--wp-black);opacity:0}
.wp[data-wear=used] .lensfx .flick{animation:wpinvdip 23s linear infinite}
.wp[data-wear=salvaged] .lensfx .flick{animation:wpbrownout 9s linear infinite}
@keyframes wpinvdip{0%,71%,73.2%,94%,95.4%,100%{opacity:0}71.6%{opacity:.10}72.1%{opacity:.03}72.6%{opacity:.12}94.7%{opacity:.06}}
@keyframes wpbrownout{0%,40%,41.6%,77%,80%,100%{opacity:0}40.3%{opacity:.24}40.8%{opacity:.05}41.2%{opacity:.18}78%{opacity:.10}79%{opacity:.15}}
.wp.booting .lcd{animation:wpboot .7s steps(1) 1}
@keyframes wpboot{0%{filter:brightness(.15)}18%{filter:brightness(1.25)}28%{filter:brightness(.45)}42%{filter:brightness(1.1)}60%,100%{filter:none}}

/* status bar */
.wp .sbar{position:relative;z-index:1;display:flex;align-items:center;gap:8px;height:44px;padding:0 12px;flex:none;width:100%;border-bottom:1px dashed var(--wp-faint)}
.wp .sbar .clock{font-variant-numeric:tabular-nums;font-size:13px;min-width:38px;color:var(--wp-lcd-hi)}
.wp .sbar .net{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-dim)}
.wp .tray{display:flex;gap:5px;flex:1;align-items:center;min-width:0;overflow:hidden}
.wp .tray .ic{width:13px;height:13px;stroke-width:2}
.wp .sig{width:19px;height:12px;flex:none;fill:currentColor}
.wp .sig rect{opacity:.28}.wp .sig rect.on{opacity:1}
.wp .sig path{fill:none;stroke:currentColor;stroke-width:1.6}
.wp .blackword{font-size:12px;letter-spacing:.14em;color:var(--wp-lcd-hi)}

/* home */
.wp .home{flex:1;display:flex;flex-direction:column;gap:10px;padding:12px;min-height:0;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;scrollbar-color:var(--wp-faint) transparent}
.wp .idc{display:flex;gap:12px;align-items:stretch;flex:none}
.wp .portrait{position:relative;width:104px;height:120px;flex:none;overflow:hidden;border:1px solid var(--wp-dim);background:repeating-linear-gradient(0deg,color-mix(in srgb,var(--wp-lcd) 10%,transparent) 0 2px,transparent 2px 4px)}
.wp .portrait .sil{position:absolute;inset:0;width:100%;height:100%;display:block;fill:var(--wp-faint);opacity:.75}
.wp .portrait .tag{position:absolute;left:0;right:0;bottom:0;text-align:center;font-size:12px;letter-spacing:.16em;text-transform:uppercase;padding:2px 0;color:var(--wp-faint);background:var(--wp-lcd-bg2)}
.wp .idr{flex:1;display:flex;flex-direction:column;justify-content:space-between;min-width:0}
.wp .idr .nm{display:block;font-size:24px;line-height:1;color:var(--wp-lcd-hi);text-transform:uppercase;letter-spacing:.08em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wp .idr .al{display:block;margin-top:4px;font-size:12px;color:var(--wp-dim);letter-spacing:.08em}
.wp .idr .al b{font-weight:400;color:var(--wp-faint);margin-right:.6ch;text-transform:uppercase}
.wp .idr .d{font-size:12px;color:var(--wp-dim);letter-spacing:.1em;text-transform:uppercase}
.wp .seg7{display:block;overflow:visible;max-width:100%}
.wp .seg7 .off{fill:color-mix(in srgb,var(--wp-lcd) 13%,transparent)}
.wp .seg7 .on{fill:var(--wp-lcd-hi);filter:drop-shadow(0 0 3px color-mix(in srgb,var(--wp-lcd-hi) 55%,transparent))}
.wp .homelink{display:grid;grid-template-columns:auto 1fr auto;gap:10px;white-space:nowrap;padding:6px 0;border-top:1px dashed var(--wp-faint);border-bottom:1px dashed var(--wp-faint);font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--wp-dim)}
.wp .homelink span{display:block;min-width:0;align-items:center;gap:7px;overflow:hidden;text-overflow:ellipsis}
.wp .homelink span:last-child{justify-self:end}.wp .homelink span:first-child{display:flex}
.wp .lamp{display:inline-block;width:7px;height:7px;flex:none;background:var(--wp-lcd-hi);box-shadow:0 0 6px var(--wp-lcd-hi)}
.wp .lamp.off{background:none;box-shadow:inset 0 0 0 1px var(--wp-faint)}
.wp .feed{flex:none;display:flex;flex-direction:column;overflow:hidden}
.wp .feed .fh{display:flex;justify-content:space-between;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-dim);padding-bottom:2px}
.wp .feed .row{display:grid;grid-template-columns:22px 1fr auto;gap:8px;align-items:center;min-height:44px;padding:0 2px;border-bottom:1px dashed var(--wp-faint);text-align:left;width:100%}
.wp .feed .ic{width:16px;height:16px;color:var(--wp-lcd-hi)}
.wp .feed .tt{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.wp .feed .tt b{font-weight:400;color:var(--wp-lcd-hi);margin-right:.6ch}
.wp .feed .ago,.wp .ago{font-size:12px;color:var(--wp-faint);white-space:nowrap}
.wp .feed .none{min-height:44px;display:flex;align-items:center;font-size:13px;color:var(--wp-faint);border-bottom:1px dashed var(--wp-faint)}
.wp .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;grid-auto-rows:minmax(78px,1fr);flex:1 0 auto;max-height:400px}
.wp .app{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:44px;border:1px solid var(--wp-faint)}
.wp .app .glyph{height:34px;display:grid;place-items:center}
.wp .app .glyph .ic{width:30px;height:30px}
.wp .app .lbl{text-transform:uppercase;font-size:13px;letter-spacing:.06em;text-align:center;max-width:100%;padding:0 4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wp .app .st{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--wp-faint)}
.wp .app:hover:not(:disabled){background:var(--wp-lcd)!important;color:var(--wp-lcd-bg);text-shadow:none}
.wp .app:hover .st{color:var(--wp-lcd-bg)}
.wp .app[data-state=stopped] .glyph,.wp .app[data-state=stopped] .lbl{opacity:.6}
.wp .app[data-state=blocked],.wp .app[data-state=nomodule]{border-style:dashed}
.wp .app[data-state=blocked] .glyph,.wp .app[data-state=blocked] .lbl,.wp .app[data-state=nomodule] .glyph,.wp .app[data-state=nomodule] .lbl{opacity:.45}
.wp .app .lock{position:absolute;top:4px;left:4px;width:14px;height:14px}
.wp .badge{position:absolute;top:3px;right:3px;min-width:20px;height:20px;padding:0 5px;font-size:12px;display:grid;place-items:center;font-variant-numeric:tabular-nums;background:var(--wp-lcd-hi);color:var(--wp-lcd-bg);text-shadow:none}

/* toasts at the bottom of the LCD, opaque */
.wp .toasts{position:absolute;left:10px;right:10px;bottom:10px;display:flex;flex-direction:column;gap:6px;pointer-events:none;z-index:8}
.wp .toast{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;background:var(--wp-lcd-bg2);border:1px solid var(--wp-dim);border-left:3px solid var(--wp-lcd-hi);box-shadow:0 6px 18px var(--wp-s90);animation:wptoast 4.2s both}
.wp .toast .ic{color:var(--wp-lcd-hi)}
.wp .toast .tb,.wp .note .nb{display:flex;flex-direction:column;min-width:0;flex:1;gap:1px}
.wp .tk{font-size:12px;letter-spacing:.1em;text-transform:uppercase;display:flex;gap:6px;color:var(--wp-dim)}
.wp .tk .ago{margin-left:auto;letter-spacing:.04em;text-transform:none}
.wp .toast .tt{font-size:13px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
@keyframes wptoast{0%{transform:translateY(16px);opacity:0}4%{transform:none;opacity:1}92%{transform:none;opacity:1}100%{transform:translateY(10px);opacity:0}}

/* app screens */
.wp .ahead{display:flex;align-items:center;gap:2px;height:44px;padding:0 4px;flex:none;border-bottom:1px solid var(--wp-dim)}
.wp .ahead .back{width:44px;height:44px;display:grid;place-items:center;flex:none}
.wp .ahead .atitle{flex:1;display:flex;align-items:center;gap:8px;min-width:0;text-transform:uppercase;letter-spacing:.1em;color:var(--wp-lcd-hi);font-size:17px}
.wp .ahead .atitle .ic{width:18px;height:18px}
.wp .ahead .atitle span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wp .body{flex:1;overflow-y:auto;overflow-x:hidden;padding:4px 12px 14px;min-height:0;scrollbar-width:thin;scrollbar-color:var(--wp-faint) transparent}
.wp .sec{display:flex;gap:8px;align-items:center;margin:14px 0 4px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;font-weight:400;color:var(--wp-lcd-hi)}
.wp .sec::after{content:"";flex:1;border-top:1px dashed var(--wp-faint)}
.wp .sec .n{font-variant-numeric:tabular-nums;color:var(--wp-dim)}
.wp .kv{display:grid;grid-template-columns:minmax(96px,auto) 1fr;gap:2px 12px;margin:0;font-size:13px}
.wp .kv dt{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim);padding:4px 0}
.wp .kv dd{margin:0;padding:4px 0;color:var(--wp-lcd);overflow-wrap:anywhere}
.wp .meter{display:inline-block;vertical-align:middle;width:60px;height:8px;margin-right:8px;border:1px solid currentColor;padding:1px}
.wp .meter i{display:block;height:100%;background:currentColor}
.wp .item{display:flex;align-items:center;gap:10px;min-height:44px;padding:4px 0;border-bottom:1px dashed var(--wp-faint);font-size:13px}
.wp .item .grow{flex:1;min-width:0;display:flex;flex-direction:column}
.wp .item small{font-size:12px;color:var(--wp-dim);overflow:hidden;text-overflow:ellipsis}
.wp .plate{font-size:12px;letter-spacing:.12em;text-transform:uppercase;padding:2px 6px;white-space:nowrap;border:1px solid currentColor}
.wp .plate.on{background:var(--wp-lcd-hi);color:var(--wp-lcd-bg);border-color:var(--wp-lcd-hi);text-shadow:none}
.wp .pill{min-height:44px;min-width:44px;padding:0 12px;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-size:13px;text-transform:uppercase;letter-spacing:.06em;white-space:nowrap;border:1px solid var(--wp-lcd)}
.wp .pill.ghost{border-color:var(--wp-faint);color:var(--wp-dim)}
.wp .txt{min-height:44px;padding:0 6px;font-size:13px;text-transform:uppercase;text-decoration:underline;text-underline-offset:3px}
.wp .fine{font-size:12px;margin:12px 0 0;color:var(--wp-faint)}
.wp .acct{display:flex;flex-direction:column;gap:4px;padding:16px;border:2px solid var(--wp-lcd);margin-top:8px}
.wp .acct .al{display:flex;justify-content:space-between;font-size:13px;letter-spacing:.12em;text-transform:uppercase}
.wp .acct .holder{font-size:13px}
.wp .acct .bal{display:flex;align-items:baseline;gap:8px;margin-top:6px}
.wp .acct .amt{font-size:40px;line-height:1;font-variant-numeric:tabular-nums;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .ledger{list-style:none;margin:0;padding:0}
.wp .ledger li{display:grid;grid-template-columns:54px 1fr auto;gap:8px;padding:8px 0;align-items:start;font-size:13px;border-bottom:1px dashed var(--wp-faint)}
.wp .ledger .ld{font-variant-numeric:tabular-nums;font-size:12px}
.wp .ledger small{display:block;font-size:12px;color:var(--wp-dim)}
.wp .ledger .la{text-align:right;font-variant-numeric:tabular-nums}
.wp .ledger .ln{overflow-wrap:anywhere}
.wp .mail{display:grid;grid-template-columns:22px 1fr auto;gap:8px;align-items:center;width:100%;min-height:52px;padding:4px 2px;border-bottom:1px dashed var(--wp-faint);text-align:left}
.wp .mail .ic{width:16px;height:16px}
.wp .mail .grow{display:flex;flex-direction:column;min-width:0}
.wp .mail .grow b{font-weight:400;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .mail .grow small{font-size:12px;color:var(--wp-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .mail[data-unread] .grow b{color:var(--wp-lcd-hi);font-weight:600;text-shadow:0 0 6px color-mix(in srgb,var(--wp-lcd) 35%,transparent)}
.wp .mail[data-unread]{box-shadow:inset 3px 0 0 var(--wp-lcd-hi)}.wp .mail[data-unread] .ic{margin-left:4px}
.wp .mail[data-unread] .ic{color:var(--wp-lcd-hi)}
.wp .msg-h{padding:10px 0;border-bottom:1px dashed var(--wp-faint);display:flex;flex-direction:column;gap:2px}
.wp .msg-h b{font-weight:400;font-size:15px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .msg-h small{font-size:12px;color:var(--wp-dim)}
.wp .msg-b{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;margin:10px 0 0}

/* shade */
.wp .shade{flex:1;display:flex;flex-direction:column;padding:10px 12px 0;gap:12px;min-height:0;background:var(--wp-lcd-bg2)}
.wp .shead{display:flex;align-items:center;gap:12px}
.wp .shead .d{font-size:12px;color:var(--wp-dim);letter-spacing:.1em;text-transform:uppercase}
.wp .link{display:flex;gap:8px;align-items:center;font-size:12px;padding:8px 10px;border:1px dashed var(--wp-faint);letter-spacing:.06em;text-transform:uppercase}
.wp .link .sync{margin-left:auto;color:var(--wp-dim)}
.wp .nhead{display:flex;justify-content:space-between;align-items:center;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-dim)}
.wp .nlist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;overflow-y:auto;flex:1;min-height:0}
.wp .note{display:flex;gap:10px;padding:10px 12px;align-items:flex-start;border:1px solid var(--wp-faint);width:100%;text-align:left}
.wp .note:first-child{border-color:var(--wp-lcd-hi)}
.wp .note .ic{color:var(--wp-lcd-hi)}
.wp .note .nt{font-size:13px;overflow-wrap:anywhere}
.wp .handle{height:44px;display:grid;place-items:center;flex:none;width:100%}
.wp .handle i{display:block;width:44px;height:4px;background:currentColor;opacity:.5}

/* LCD states: disconnected, waiting, no pad */
.wp .state{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center}
.wp .state .big{font-size:22px;letter-spacing:.22em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .state .why{font-size:13px;color:var(--wp-dim);max-width:30ch;overflow-wrap:anywhere}
.wp .state .dots::after{content:"";animation:wpdots 1.6s steps(4) infinite}
@keyframes wpdots{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}
.wp .state .pads{list-style:none;margin:8px 0 0;padding:0;font-size:13px;color:var(--wp-dim)}

/* the folded rail */
.wp .mstrip{flex:1;min-height:0;position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px 0;overflow-y:auto;overflow-x:hidden;scrollbar-width:none}
.wp .mstrip button{position:relative;width:44px;height:44px;display:grid;place-items:center;flex:none;border:1px solid color-mix(in srgb,var(--wp-lcd) 24%,transparent);color:var(--wp-lcd)}
.wp .mstrip button:hover{background:var(--wp-lcd)!important;color:var(--wp-lcd-bg);text-shadow:none}
.wp .mstrip .ic{width:22px;height:22px}
.wp .mstrip .mclock{height:auto;min-height:44px;padding:4px 0;border:0;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:13px;color:var(--wp-lcd-hi)}
.wp .mstrip .mport{width:46px;height:46px;border-color:var(--wp-dim);overflow:hidden;background:repeating-linear-gradient(0deg,color-mix(in srgb,var(--wp-lcd) 10%,transparent) 0 2px,transparent 2px 4px)}
.wp .mstrip .mport .sil{width:100%;height:100%;fill:var(--wp-faint);opacity:.8}
.wp .mstrip .rule{width:40px;border-top:1px dashed var(--wp-faint);margin:4px 0;flex:none}
.wp .mstrip .mi[data-state=blocked],.wp .mstrip .mi[data-state=nomodule]{border-style:dashed;opacity:.6}
.wp .mstrip .mi .b{position:absolute;top:2px;right:2px;min-width:16px;height:16px;padding:0 3px;display:grid;place-items:center;font-size:12px;line-height:1;background:var(--wp-lcd-hi);color:var(--wp-lcd-bg);text-shadow:none}
.wp .mstrip .mi.flash{border-color:var(--wp-lcd-hi);box-shadow:0 0 8px var(--wp-lcd-hi)}

/* the flyout beside the folded rail: fixed, so it leaves the panel's clip */
.wp .flyout{position:fixed;z-index:59;width:268px;display:none;pointer-events:none}
.wp .flyout.on{display:block;animation:wpfly .18s cubic-bezier(.22,1,.36,1)}
@keyframes wpfly{from{transform:translateX(-12px);opacity:0}to{transform:none;opacity:1}}
.wp .flyout .toast{position:relative;animation:none;pointer-events:auto;cursor:pointer;border-color:var(--wp-lcd-hi);font-family:var(--wp-mono);color:var(--wp-lcd);font-size:14px;width:100%;text-align:left;
  text-shadow:0 0 6px color-mix(in srgb,var(--wp-lcd) 35%,transparent);box-shadow:0 8px 24px var(--wp-s90)}
.wp .flyout .ic{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8}
.wp .flyout::before{content:"";position:absolute;left:-18px;top:20px;width:18px;height:2px;background:var(--wp-lcd-hi)}

/* motion off: Reduce flicker, Calm, reduce motion */
.wp[data-steady] *,.wp[data-steady] *::before,.wp[data-steady] *::after,.wp[data-steady].booting .lcd{animation:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){.wp *,.wp *::before,.wp *::after,.wp.booting .lcd{animation:none!important;transition:none!important}}
`;
var SKIN_CSS = FONTS + PALETTE + LAYOUT;

// src/icons.ts
var NS = "http://www.w3.org/2000/svg";
var P = (d) => ["path", { d }];
var ICONS = {
  spacebook: [["circle", { cx: "9", cy: "8", r: "3" }], P("M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"), ["circle", { cx: "17", cy: "9", r: "2.4" }], P("M15.6 14.1c3 .3 5.4 2.7 5.4 5.9")],
  mesh: [["rect", { x: "3", y: "4", width: "18", height: "13" }], P("M7 8.5h10M7 12.5h6M8 17l-2 4M16 17l2 4")],
  bank: [P("M3 9.5 12 4l9 5.5M5 10v8M9.7 10v8M14.3 10v8M19 10v8M3 20h18")],
  outfit: [P("M12 3 20 6v6c0 4.8-3.4 7.9-8 9-4.6-1.1-8-4.2-8-9V6z"), P("m8.8 12 2.2 2.2 4.2-4.4")],
  messages: [["rect", { x: "3", y: "6", width: "18", height: "12" }], P("m3 7 9 6 9-6")],
  send: [P("M3 11 21 4l-7 17-3-7z"), P("m11 14 10-10")],
  radio: [["circle", { cx: "12", cy: "12", r: "1.8" }], P("M8 8a5.7 5.7 0 0 0 0 8M16 8a5.7 5.7 0 0 1 0 8M5.2 5.2a9.6 9.6 0 0 0 0 13.6M18.8 5.2a9.6 9.6 0 0 1 0 13.6")],
  map: [P("M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"), P("M9 4v14M15 6v14")],
  gigs: [["rect", { x: "3", y: "7.5", width: "18", height: "12.5" }], P("M9 7.5V5h6v2.5M3 12.5h18")],
  status: [["rect", { x: "7", y: "7", width: "10", height: "10" }], P("M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4")],
  nya: [P("M5 20V9l3-5 3 4h2l3-4 3 5v11z"), P("M9 13h.01M15 13h.01M10 17h4")],
  vid: [["rect", { x: "3", y: "6", width: "13", height: "12" }], P("m16 10 5-3v10l-5-3")],
  texed: [P("M5 3h10l4 4v14H5z"), P("M15 3v4h4M8 11h8M8 15h8M8 19h5")],
  chip: [["rect", { x: "5", y: "5", width: "14", height: "14" }], P("M9 9h6v6H9z")],
  back: [P("M15 5l-7 7 7 7")],
  home: [P("M4 11 12 4l8 7M6 10v10h12V10")],
  bell: [P("M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4")],
  light: [P("M9 3h6l-1 6h-4zM10 9h4v12h-4z")],
  list: [P("M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01")],
  lock: [["rect", { x: "5", y: "11", width: "14", height: "10" }], P("M8 11V7a4 4 0 0 1 8 0v4")]
};
var svg = (viewBox, cls, shapes) => {
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", viewBox);
  s.setAttribute("class", cls);
  s.setAttribute("aria-hidden", "true");
  s.setAttribute("focusable", "false");
  for (const [tag, attrs] of shapes) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    s.append(e);
  }
  return s;
};
var icon = (id, cls = "") => svg("0 0 24 24", `ic ${cls}`.trim(), ICONS[id] ?? ICONS.chip);
var chevron = () => svg("0 0 10 12", "chev", [P("M8 0 0 6l8 6z")]);
function silhouette() {
  const s = svg("0 0 100 100", "sil", [["circle", { cx: "50", cy: "38", r: "17" }], P("M14 100c2-22 17-34 36-34s34 12 36 34z")]);
  s.setAttribute("preserveAspectRatio", "xMidYMax slice");
  return s;
}
function signal(state) {
  const shapes = [1, 2, 3, 4, 5].map((i) => ["rect", { x: String((i - 1) * 4), y: String(12 - i * 2.4), width: "3", height: String(i * 2.4), class: state === "linked" ? "on" : "" }]);
  if (state === "nosignal") shapes.push(P("M1 1 18 12M18 1 1 12"));
  return svg("0 0 19 12", `sig ${state}`, shapes);
}
var SEG = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg", "-": "g" };
var hz = (x1, x2, y, t) => `${x1},${y + t / 2} ${x1 + t / 2},${y} ${x2 - t / 2},${y} ${x2},${y + t / 2} ${x2 - t / 2},${y + t} ${x1 + t / 2},${y + t}`;
var vt = (x, y1, y2, t) => `${x + t / 2},${y1} ${x + t},${y1 + t / 2} ${x + t},${y2 - t / 2} ${x + t / 2},${y2} ${x},${y2 - t / 2} ${x},${y1 + t / 2}`;
var T = 3.4;
var SEGS = { a: hz(2, 18, 0, T), b: vt(16.6, 1.6, 18.4, T), c: vt(16.6, 19.6, 36.4, T), d: hz(2, 18, 34.6, T), e: vt(0, 19.6, 36.4, T), f: vt(0, 1.6, 18.4, T), g: hz(2, 18, 17.3, T) };
function seg7(text, height = 44) {
  const s = document.createElementNS(NS, "svg");
  let x = 0;
  for (const ch of text) {
    const g = document.createElementNS(NS, "g");
    if (ch === ":") {
      g.setAttribute("transform", `translate(${x},0)`);
      for (const y of [10, 24]) {
        const r = document.createElementNS(NS, "rect");
        r.setAttribute("class", "on colon");
        r.setAttribute("x", "1");
        r.setAttribute("y", String(y));
        r.setAttribute("width", "3.4");
        r.setAttribute("height", "3.4");
        g.append(r);
      }
      s.append(g);
      x += 7;
      continue;
    }
    g.setAttribute("transform", `translate(${x},0) skewX(-6)`);
    const lit = SEG[ch] ?? "";
    for (const [k, pts] of Object.entries(SEGS)) {
      const p = document.createElementNS(NS, "polygon");
      p.setAttribute("class", lit.includes(k) ? "on" : "off");
      p.setAttribute("points", pts);
      g.append(p);
    }
    s.append(g);
    x += 24;
  }
  s.setAttribute("class", "seg7");
  s.setAttribute("viewBox", `-2 -1 ${x} 39`);
  s.setAttribute("height", String(height));
  s.setAttribute("width", String(Math.round(height * x / 39)));
  s.setAttribute("aria-hidden", "true");
  return s;
}
function scuff(style, d) {
  const s = svg("0 0 100 100", "scuff", [["path", { d, class: "g" }], ["path", { d, class: "l", transform: "translate(-.6,-.6)" }]]);
  s.removeAttribute("viewBox");
  s.setAttribute("overflow", "visible");
  s.setAttribute("style", style);
  return s;
}
function crack() {
  return svg("0 0 70 84", "crack", [
    ["path", { d: "M0 40 L14 50 L24 64 L36 84 M14 50 L30 46 L44 50 M24 64 L18 84", class: "k1" }],
    ["path", { d: "M.6 39.4 L14.6 49.4 L24.6 63.4 L36.6 83.4 M14.6 49.4 L30.6 45.4 L44.6 49.4 M24.6 63.4 L18.6 83.4", class: "k2" }],
    ["circle", { cx: "14", cy: "50", r: "2.2", class: "k3" }]
  ]);
}

// src/model.ts
var isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var str = (v, d = "") => typeof v === "string" ? v : typeof v === "number" ? String(v) : d;
var num = (v, d = 0) => typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : d;
var int = (v, d = 0) => Math.max(0, Math.round(num(v, d)));
var bool = (v, d = false) => typeof v === "boolean" ? v : typeof v === "number" ? v !== 0 : d;
var list = (v) => Array.isArray(v) ? v : [];
var ANSI = /\u001b\[[0-9;?]*[ -\/]*[@-~]|\u001b[@-_]|[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;
var clean = (v, d = "") => str(v, d).replace(ANSI, "");
var dirOf = (v) => v === "out" ? "out" : "in";
var oneOf = (v, all, d) => all.includes(String(v ?? "").toLowerCase()) ? String(v).toLowerCase() : d;
var FAMILIES = ["standard", "refurbished", "pro", "slimline", "rugged", "courier", "milspec", "cyberpad"];
var KINDS = ["worn", "implant", "carried", "held"];
var CONDITIONS = ["good", "worn", "damaged", "critical", "wrecked"];
var CARRIERS = ["linked", "black", "nosignal"];
var APP_STATES = ["running", "stopped", "blocked", "nomodule"];
function familyOf(family, label = "") {
  const f = String(family ?? "").toLowerCase().replace(/[^a-z]/g, "");
  if (FAMILIES.includes(f)) return f;
  const l = label.toLowerCase().replace(/[^a-z ]/g, "");
  return FAMILIES.find((x) => l.includes(x)) ?? "standard";
}
function padOf(v) {
  if (!isObj(v)) return null;
  const label = str(v.label).trim();
  const ports = int(v.ports);
  return {
    label,
    family: familyOf(v.family, label),
    kind: oneOf(v.kind, KINDS, "worn"),
    condition: oneOf(v.condition, CONDITIONS, "good"),
    ports,
    ports_used: Math.min(int(v.ports_used), ports),
    ports_sealed: Math.min(int(v.ports_sealed), 8),
    encryption: int(v.encryption),
    console: v.console === "open" || v.console === "booting" || v.console === "closed" ? v.console : ""
  };
}
function appOf(v) {
  if (!isObj(v)) return null;
  const key = str(v.key).trim().toLowerCase();
  if (!key) return null;
  return { key, title: str(v.title).trim() || key, state: oneOf(v.state, APP_STATES, "stopped"), why: str(v.why), badge: int(v.badge) };
}
function latestOf(v) {
  if (!isObj(v)) return null;
  const text = clean(v.text);
  if (!text && !str(v.from)) return null;
  return { app: str(v.app).toLowerCase(), from: clean(v.from), kind: str(v.kind), text, when: num(v.when), read: bool(v.read) };
}
var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function ctimeSeconds(text) {
  const m = /^\s*\w{3}\s+(\w{3})\s+(\d{1,2})\s+(\d{1,2}):(\d{2}):(\d{2})\s+(\d{1,6})\s*$/.exec(text);
  if (!m) return null;
  const mon = MONTHS.indexOf(m[1]);
  if (mon < 0) return null;
  const ms = Date.UTC(Number(m[6]), mon, Number(m[2]), Number(m[3]), Number(m[4]), Number(m[5]));
  return Number.isFinite(ms) ? Math.floor(ms / 1e3) : null;
}
function clockOf(v) {
  if (!isObj(v)) return null;
  const ic = num(v.ic, NaN), real = num(v.real, NaN);
  if (!Number.isFinite(ic) || !Number.isFinite(real)) return null;
  const rate = num(v.rate, 1) > 0 ? num(v.rate, 1) : 1;
  const text = str(v.text);
  const wall = ctimeSeconds(text);
  return { ic, real, rate, text, offset: wall === null ? 0 : wall - Math.floor(ic) };
}
function icNow(clock, nowMs = Date.now()) {
  return clock.ic + clock.offset + (nowMs / 1e3 - clock.real) * clock.rate;
}
function hhmm(icSeconds) {
  const d = new Date(Math.floor(icSeconds) * 1e3);
  if (Number.isNaN(d.getTime())) return "--:--";
  return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}
function dateLine(icSeconds) {
  const d = new Date(Math.floor(icSeconds) * 1e3);
  if (Number.isNaN(d.getTime())) return "";
  return `${DAYS[d.getUTCDay()]} ${MONTHS[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2, "0")} ${d.getUTCFullYear()}`;
}
function statusOf(data) {
  if (!isObj(data) || typeof data.available !== "boolean") return null;
  const acc = isObj(data.account) ? data.account : {};
  const car = isObj(data.carrier) ? data.carrier : {};
  const sto = isObj(data.storage) ? data.storage : null;
  const cmp = isObj(data.compute) ? data.compute : null;
  const li = isObj(data.light) ? data.light : {};
  const pad = padOf(data.pad);
  return {
    available: data.available,
    error: str(data.error),
    pad: data.available ? pad : pad && pad.label ? pad : null,
    account: { handle: str(acc.handle), id: str(acc.id), mine: bool(acc.mine, true) },
    carrier: { state: oneOf(car.state, CARRIERS, "nosignal"), where: str(car.where), synced: num(car.synced), held: int(car.held) },
    storage: sto ? { free: int(sto.free), total: int(sto.total) } : null,
    compute: cmp ? { used: int(cmp.used), total: int(cmp.total) } : null,
    light: { fitted: bool(li.fitted), on: bool(li.fitted) && bool(li.on) },
    modules: list(data.modules).filter(isObj).map((m) => ({ kind: str(m.kind), name: str(m.name) })).filter((m) => m.name || m.kind),
    apps: list(data.apps).map(appOf).filter((a) => !!a),
    bank: isObj(data.bank) && str(data.bank.balance) ? { balance: str(data.bank.balance) } : null,
    latest: list(data.latest).map(latestOf).filter((x) => !!x).slice(0, 3),
    pads: list(data.pads).filter(isObj).map((p) => ({ label: str(p.label), kind: str(p.kind), current: bool(p.current) })).filter((p) => p.label),
    clock: clockOf(data.clock)
  };
}
function noteOf(data) {
  if (!isObj(data)) return null;
  const text = clean(data.text).trim();
  if (!text) return null;
  return { app: str(data.app).toLowerCase(), kind: str(data.kind).toLowerCase(), text, when: num(data.when) };
}
function noteBody(n) {
  const m = /^\[([A-Za-z]+)\]\s+/.exec(n.text);
  if (!m) return n.text;
  const label = (NOTE_KIND[n.kind] ?? "").toLowerCase();
  return m[1].toLowerCase() === n.kind || m[1].toLowerCase() === label ? n.text.slice(m[0].length) : n.text;
}
function sameEvent(n, l) {
  if (n.app !== l.app || Math.abs(n.when - l.when) > 5) return false;
  const body = noteBody(n), t = l.text.replace(/\.{3}$|…$/, "");
  return !!t && (body.endsWith(l.text) || body.includes(t));
}
function resultOf(data) {
  if (!isObj(data) || typeof data.ok !== "boolean") return null;
  const out = { action: str(data.action).toLowerCase(), ok: data.ok, text: clean(data.text), app: str(data.app).trim().toLowerCase() };
  if (typeof data.on === "boolean") out.on = data.on;
  return out;
}
function bankOf(data) {
  if (!isObj(data) || !Array.isArray(data.accounts)) return null;
  return {
    accounts: data.accounts.filter(isObj).map((a) => ({ number: str(a.number), label: str(a.label), balance: str(a.balance), primary: bool(a.primary) })),
    log: list(data.log).filter(isObj).map((r) => ({ date: str(r.date), time: str(r.time), text: str(r.text), amount: str(r.amount), balance: str(r.balance) }))
  };
}
function mailRowOf(v) {
  if (!isObj(v)) return null;
  const n = int(v.n);
  if (!n) return null;
  const dir = dirOf(v.dir);
  return { n, kind: str(v.kind), dir, from: clean(v.from), to: dir === "out" ? clean(v.to) : "", status: dir === "out" ? str(v.status).toLowerCase() : "", when: num(v.when), subject: clean(v.subject), unread: dir === "in" && bool(v.unread) };
}
function mailOf(data) {
  if (!isObj(data) || !Array.isArray(data.rows)) return null;
  const rows = data.rows.map(mailRowOf).filter((r) => !!r);
  return { stored: int(data.stored, rows.length), unread: int(data.unread, rows.filter((r) => r.unread).length), rows };
}
function messageOf(data) {
  if (!isObj(data)) return null;
  const n = int(data.n);
  if (!n) return null;
  const dir = dirOf(data.dir);
  return { n, kind: str(data.kind), dir, from: clean(data.from), to: dir === "out" ? clean(data.to) : "", status: dir === "out" ? str(data.status).toLowerCase() : "", when: num(data.when), subject: clean(data.subject), body: clean(data.body) };
}
var SHELL_OF = {
  standard: "polymer",
  refurbished: "yellowed",
  pro: "gunmetal",
  slimline: "gunmetal",
  rugged: "orange",
  milspec: "olive",
  courier: "black",
  cyberpad: "bare"
};
var shellOf = (pad) => pad ? SHELL_OF[pad.family] : "polymer";
function wearOf(pad) {
  if (!pad) return "salvaged";
  if (pad.family === "standard" || pad.family === "refurbished" || pad.condition === "damaged" || pad.condition === "critical" || pad.condition === "wrecked") return "salvaged";
  if (pad.condition === "worn") return "used";
  return "clean";
}
function padBacklight(pad) {
  if (!pad) return "amber";
  if (pad.family === "milspec" || pad.family === "rugged") return "green";
  if (pad.family === "courier" || pad.family === "pro" || pad.family === "cyberpad") return "ice";
  return "amber";
}
function storageSegments(storage, n = 8) {
  if (!storage || storage.total <= 0) return ".".repeat(n);
  const used = Math.min(1, Math.max(0, (storage.total - storage.free) / storage.total));
  const lit = used > 0 ? Math.max(1, Math.round(used * n)) : 0;
  let out = "";
  for (let i = 0; i < n; i++) out += i >= lit ? "." : i < 5 ? "g" : i < 7 ? "a" : "r";
  return out;
}
function portRow(pad) {
  if (!pad || pad.family === "cyberpad") return "";
  const used = Math.min(pad.ports_used, pad.ports);
  return "p".repeat(used) + "o".repeat(pad.ports - used) + "x".repeat(pad.ports_sealed);
}
function agoOf(then, now = Date.now()) {
  if (!then) return "";
  const s = Math.max(0, Math.round(now / 1e3 - then));
  if (s < 45) return "now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min`;
  const h2 = Math.round(m / 60);
  if (h2 < 48) return `${h2} h`;
  return `${Math.round(h2 / 24)} d`;
}
var GLYPH_OF = {
  spacebook: "spacebook",
  board: "mesh",
  mesh: "mesh",
  bankcorp: "bank",
  bank: "bank",
  outfit: "outfit",
  messages: "messages",
  radio: "radio",
  map: "map",
  gigs: "gigs",
  nya: "nya",
  vid: "vid",
  vided: "vid",
  texed: "texed",
  device: "status",
  status: "status"
};
var glyphOf = (key) => GLYPH_OF[key] ?? "chip";
function tilesOf(apps) {
  const device = { key: "device", title: "Device", state: "running", why: "", badge: 0 };
  const own = apps.filter((a) => a.key !== "device" && a.key !== "status");
  if (own.length <= 8) return [...own, device];
  const rank = (a) => a.badge > 0 ? 0 : a.state === "running" ? 1 : a.state === "stopped" ? 2 : 3;
  const pick = [...own].sort((a, b) => rank(a) - rank(b)).slice(0, 8);
  return [...own.filter((a) => pick.includes(a)), device];
}
var NOTE_KIND = {
  mail: "Mail",
  text: "Text",
  notice: "Notice",
  pm: "Message",
  sync: "Sync",
  gig: "Gig",
  storage: "Storage",
  light: "Light"
};

// src/types.ts
var SETTINGS = { backlight: "backlight", steady: "steady", wear: "wear", alerts: "alerts" };

// src/demo-off.ts
var demoWanted = () => false;
function startDemo(_sink) {
  throw new Error("the demo feed is not in this build");
}

// src/apps/map.ts
var app = {
  keys: ["map"],
  title: "Map",
  stub: true,
  open: () => false,
  render: () => []
};

// src/apps/spacebook.ts
var app2 = {
  keys: ["spacebook"],
  title: "Spacebook",
  stub: true,
  open: () => false,
  render: () => []
};

// src/apps/board.ts
var app3 = {
  keys: ["board", "mesh"],
  title: "Mesh Board",
  stub: true,
  open: () => false,
  render: () => []
};

// src/apps/radio.ts
var app4 = {
  keys: ["radio"],
  title: "Radio",
  stub: true,
  open: () => false,
  render: () => []
};

// src/apps/bankcorp.ts
var app5 = {
  keys: ["bankcorp"],
  title: "BankCorp",
  stub: true,
  open: () => false,
  render: () => []
};

// src/apps/outfit.ts
var app6 = {
  keys: ["outfit"],
  title: "Outfit",
  stub: true,
  open: () => false,
  render: () => []
};

// src/apps/messages.ts
var app7 = {
  keys: ["messages"],
  title: "Messages",
  stub: true,
  open: () => false,
  render: () => []
};

// src/apps/gigs.ts
var app8 = {
  keys: ["gigs"],
  title: "Gigs",
  stub: true,
  open: () => false,
  render: () => []
};

// src/apps/nya.ts
var app9 = {
  keys: ["nya"],
  title: "Niyanya",
  stub: true,
  open: () => false,
  render: () => []
};

// src/apps/vid.ts
var app10 = {
  keys: ["vid"],
  title: "VidEd",
  stub: true,
  open: () => false,
  render: () => []
};

// src/apps/texed.ts
var app11 = {
  keys: ["texed"],
  title: "TexEd",
  stub: true,
  open: () => false,
  render: () => []
};

// src/apps/index.ts
var APP_MODULES = [app, app2, app3, app4, app5, app6, app7, app8, app9, app10, app11];
function moduleFor(key) {
  for (const m of APP_MODULES) if (!m.stub && m.keys.includes(key)) return m;
  return null;
}
var liveModules = () => APP_MODULES.filter((m) => !m.stub);

// src/index.ts
var ID = "wristpad";
var PKG = "Wristpad.Status";
var SUPPORTS = ["Wristpad 1"];
var RETRY = { delays: [2e3, 6e3, 15e3, 4e4, 9e4], redeclareFrom: 1, redeclareMax: 24, redeclareGap: 3e4, refreshGap: 5e3 };
var retryDelay = (step) => RETRY.delays[Math.min(step, RETRY.delays.length - 1)] ?? 9e4;
var DECLARE_MAX = 1e3;
var WIDTH = { open: 392, openMin: 300, max: 480, rail: 72 };
var NOTES_MAX = 30;
var TOAST_MS = 4200;
var OPEN_WAIT_MS = 1500;
var PANEL_APPS = { spacebook: "spacebook", board: "mesh", mesh: "mesh" };
var put = (el, ...kids) => el.replaceChildren(...kids.filter(Boolean));
var isTrue = (v) => v === true;
var index_default = defineExtension({
  activate(ctx) {
    const mu = ctx.mu;
    mu.ui.style(SKIN_CSS);
    for (const m of liveModules()) if (m.css) mu.ui.style(m.css);
    const sized = typeof mu.panels.size === "function";
    const sizePanel = (spec2, sid) => {
      if (!sized) return false;
      try {
        return mu.panels.size(ID, spec2, sid ?? void 0) === true;
      } catch {
        return false;
      }
    };
    const declare = () => {
      ctx.subscriptions.push(mu.gmcp.supports([.../* @__PURE__ */ new Set([...SUPPORTS, ...liveModules().flatMap((m) => m.supports ?? [])])]));
    };
    declare();
    mu.settings.define({
      title: COPY.settingsTitle,
      items: [
        {
          key: SETTINGS.backlight,
          label: COPY.backlight,
          kind: "select",
          default: "pad",
          scope: "global",
          hint: COPY.backlightHint,
          options: [{ value: "pad", label: COPY.backlightPad }, { value: "amber", label: COPY.backlightAmber }, { value: "green", label: COPY.backlightGreen }, { value: "ice", label: COPY.backlightIce }]
        },
        { key: SETTINGS.steady, label: COPY.steady, kind: "toggle", default: false, scope: "global", hint: COPY.steadyHint },
        { key: SETTINGS.wear, label: COPY.wear, kind: "toggle", default: true, scope: "global", hint: COPY.wearHint },
        { key: SETTINGS.alerts, label: COPY.alerts, kind: "toggle", default: true, scope: "world", hint: COPY.alertsHint }
      ]
    });
    const pads = /* @__PURE__ */ new Map();
    const notes = /* @__PURE__ */ new Map();
    const unseen = /* @__PURE__ */ new Map();
    const mails = /* @__PURE__ */ new Map();
    const answers = /* @__PURE__ */ new Map();
    const answersOf = (sid) => [...answers.get(sid) ?? []];
    const sessionOf = (sid) => mu.sessions.list().find((s) => s.id === sid);
    let demo = null;
    const connected = (sid) => !!sid && (demo?.sid === sid || sessionOf(sid)?.state === "connected");
    const worldOf = (sid) => sid ? sessionOf(sid)?.worldId ?? null : null;
    const send = (sid, pkg, data = {}) => {
      if (demo && sid === demo.sid) {
        demo.answer(pkg, data);
        return Promise.resolve(true);
      }
      return mu.gmcp.send(pkg, data, sid).then((r) => r === true, () => false);
    };
    const badgeOf = (st) => st?.available ? st.apps.reduce((n, a) => n + a.badge, 0) : 0;
    const setBadge = (sid) => {
      if (demo?.sid === sid) return;
      const n = badgeOf(pads.get(sid) ?? null) + (unseen.get(sid) ?? 0);
      try {
        mu.panels.badge(ID, n > 0 ? { count: n } : null, sid);
      } catch {
      }
    };
    const waits = /* @__PURE__ */ new Map();
    let lastDeclare = 0, declared = 0;
    const redeclare = (w, minGap) => {
      const now = Date.now();
      if (declared >= DECLARE_MAX || now - lastDeclare < minGap || w && w.redeclared >= RETRY.redeclareMax) return false;
      if (w) w.redeclared++;
      declared++;
      lastDeclare = now;
      declare();
      return true;
    };
    const stopAsking = (sid) => {
      const w = waits.get(sid);
      if (w?.timer) {
        clearTimeout(w.timer);
        w.timer = null;
      }
    };
    const askLater = (sid) => {
      const w = waits.get(sid);
      if (!w || pads.has(sid) || !connected(sid)) {
        stopAsking(sid);
        return;
      }
      if (w.timer) clearTimeout(w.timer);
      w.timer = setTimeout(() => {
        w.timer = null;
        if (pads.has(sid) || !connected(sid)) return;
        if (!mu.gmcp.negotiated(sid)) {
          askLater(sid);
          return;
        }
        if (w.step >= RETRY.redeclareFrom) redeclare(w, RETRY.redeclareGap);
        void send(sid, "Wristpad.Get", {});
        w.step++;
        askLater(sid);
      }, retryDelay(w.step));
    };
    const askFresh = (sid) => {
      const w = waits.get(sid);
      if (!w) return;
      stopAsking(sid);
      w.step = 0;
      w.redeclared = 0;
      askLater(sid);
    };
    const refreshNow = async (sid) => {
      redeclare(null, RETRY.refreshGap);
      return send(sid, "Wristpad.Get", {});
    };
    let hostSteady = false;
    const prefOn = (name) => {
      try {
        return isTrue(mu.prefs.get(name));
      } catch {
        return false;
      }
    };
    const steadyNow = () => hostSteady || prefOn("effects.calm") || prefOn("a11y.reduceMotion") || isTrue(mu.settings.get(SETTINGS.steady));
    const redrawAll = () => {
      for (const set of answers.values()) for (const a of set) a.redraw();
    };
    try {
      ctx.subscriptions.push(mu.theme.watch((t) => {
        const was = hostSteady;
        hostSteady = t?.reduceMotion === true;
        if (was !== hostSteady) redrawAll();
      }));
    } catch {
    }
    for (const p of ["effects.calm", "a11y.reduceMotion"]) {
      try {
        const off = mu.prefs.watch(p, () => redrawAll());
        if (typeof off === "function") ctx.subscriptions.push(off);
      } catch {
      }
    }
    for (const k of Object.values(SETTINGS)) {
      try {
        const off = mu.settings.watch(k, () => redrawAll());
        if (typeof off === "function") ctx.subscriptions.push(off);
      } catch {
      }
    }
    const mount = (hostEl, pc) => {
      const sid = demo ? demo.sid : pc.sid;
      const store = mu.storage.world(demo ? "wpdemo" : pc.worldId ?? worldOf(sid), { sync: false });
      const views = [];
      let folded = store.get("fold", false) === true;
      let flyoutOpen = false;
      let flyTimer = null;
      let lastMinute = "";
      let bootedFor = "";
      const pad = () => sid ? pads.get(sid) ?? null : null;
      const top = () => views[views.length - 1] ?? null;
      const noteList = () => sid ? notes.get(sid) ?? [] : [];
      const clockSecs = () => {
        const c = pad()?.clock;
        return c ? icNow(c) : null;
      };
      const root = h("div", { class: "wp", "data-testid": "wristpad", "data-chrome": sized ? "bare" : "framed", role: "region", "aria-label": COPY.title });
      const deco = h("div", { class: "x deco", "aria-hidden": "true" });
      const cap = h("div", { class: "cap" });
      const scr = h("div", { class: "scr", style: "display:contents" });
      const toasts = h("div", { class: "toasts", role: "status", "aria-live": "polite", "data-testid": "wp-toasts" });
      const lensfx = h("div", { class: "lensfx", "aria-hidden": "true" }, crack(), h("i", { class: "dead" }), h("i", { class: "bleed" }), h("i", { class: "flick" }));
      const lcd = h("div", { class: "lcd" }, scr, toasts, lensfx);
      const portrow = h("div", { class: "portrow" });
      const chin = h("div", { class: "chin" });
      const full = h(
        "div",
        { class: "full", "data-testid": "wp-full", id: `wp-full-${Math.random().toString(36).slice(2, 8)}` },
        h("div", { class: "case rub" }, deco, cap, h("div", { class: "bez" }, lcd), portrow, chin)
      );
      const miniCap = h("div", { class: "cap" });
      const strip = h("div", { class: "mstrip", role: "toolbar", "aria-orientation": "vertical", "aria-label": COPY.railLabel });
      const miniChin = h("div", { class: "chin" });
      const mini = h(
        "div",
        { class: "mini", "data-testid": "wp-mini" },
        h("div", { class: "case rub" }, h("div", { class: "x deco", "aria-hidden": "true" }, h("i", { class: "edgewear" })), miniCap, h("div", { class: "bez" }, h("div", { class: "lcd" }, strip)), miniChin)
      );
      const latch = h(
        "button",
        { class: "latch", type: "button", "data-testid": "wp-latch", "aria-label": COPY.fold, title: COPY.fold, "aria-controls": full.id, onclick: () => setFold(!folded) },
        h("span", { class: "tab" }, h("span", { class: "hz hazard" }), chevron(), h("span", { class: "hz hazard" }))
      );
      const flyout = h("div", { class: "flyout", "data-testid": "wp-flyout", role: "dialog", "aria-label": COPY.notifications });
      root.append(h("div", { class: "clip" }, full, mini), latch, flyout);
      hostEl.append(root);
      const keyed = (k, attrs) => ({ ...attrs, "data-k": k });
      const push = (v) => {
        if (v.kind === "shade" && top()?.kind === "shade") return;
        views.push(v);
        if (views.length > 12) views.shift();
        saveScreen();
        draw(true);
      };
      const back = () => {
        if (views.length) {
          views.pop();
          saveScreen();
          draw(true);
        }
      };
      const home = () => {
        views.length = 0;
        saveScreen();
        draw(true);
      };
      const saveScreen = () => {
        const v = top();
        const appV = [...views].reverse().find((x) => x.kind === "app");
        const restorable = appV && moduleFor(appV.app)?.restorable ? `app:${appV.app}` : null;
        store.set("screen", v && (v.kind === "device" || v.kind === "bank" || v.kind === "messages") ? v.kind : v?.kind === "app" && restorable ? restorable : "home");
      };
      const openShade = () => {
        if (top()?.kind === "shade") {
          back();
          return;
        }
        if (sid) {
          unseen.set(sid, 0);
          setBadge(sid);
        }
        push({ kind: "shade" });
      };
      const lcdToast = (kind, text, glyph = "bell") => {
        const t = h("div", { class: "toast", "data-testid": "wp-toast" }, icon(glyph), h("div", { class: "tb" }, h("span", { class: "tk" }, kind), h("span", { class: "tt" }, text)));
        toasts.append(t);
        while (toasts.children.length > 2) toasts.firstElementChild?.remove();
        setTimeout(() => t.remove(), TOAST_MS);
      };
      const openBank = () => {
        push({ kind: "bank", data: null, error: "" });
        if (sid) void send(sid, "Wristpad.Bank", {});
      };
      const openMessages = () => {
        push({ kind: "messages", error: "" });
        if (sid) void send(sid, "Wristpad.Mail", {});
      };
      const readMessage = (n) => {
        push({ kind: "message", n, data: null, error: "" });
        if (sid) void send(sid, "Wristpad.Read", { n });
      };
      const pendingOpen = /* @__PURE__ */ new Map();
      const openedToast = (key, title) => lcdToast(title, COPY.opened(title), glyphOf(key));
      const openOnPad = (a) => {
        if (!sid) return;
        void send(sid, "Wristpad.Open", { app: a.key });
        const was2 = pendingOpen.get(a.key);
        if (was2) clearTimeout(was2);
        pendingOpen.set(a.key, setTimeout(() => {
          pendingOpen.delete(a.key);
          openedToast(a.key, a.title);
        }, OPEN_WAIT_MS));
      };
      const appTitle = (key) => pad()?.apps.find((x) => x.key === key)?.title ?? "";
      const launch = async (a) => {
        if (a.key === "device") {
          if (folded) setFold(false);
          push({ kind: "device" });
          return;
        }
        if ((a.state === "blocked" || a.state === "nomodule") && a.why) {
          if (folded) setFold(false);
          lcdToast(a.title, a.why, glyphOf(a.key));
          return;
        }
        const mod = moduleFor(a.key);
        if (mod) {
          if (folded) setFold(false);
          if (mod.open(ctxOf(mod), a) !== false) return;
        }
        if (a.key === "bankcorp") {
          if (folded) setFold(false);
          openBank();
          return;
        }
        if (a.key === "messages") {
          if (folded) setFold(false);
          openMessages();
          return;
        }
        const panel = PANEL_APPS[a.key];
        if (panel) {
          try {
            await ctx.api(panel);
            mu.panels.open(panel, void 0, { focus: true, ...sid && !demo ? { sid } : {} });
            return;
          } catch {
          }
        }
        openOnPad(a);
      };
      const toggleLight = () => {
        const st = pad();
        if (!sid || !st?.light.fitted) return;
        void send(sid, "Wristpad.Light", { on: !st.light.on });
      };
      const runStop = (a) => {
        if (sid) void send(sid, a.state === "running" ? "Wristpad.Stop" : "Wristpad.Run", { app: a.key });
      };
      const ctxs = /* @__PURE__ */ new Map();
      const ctxOf = (m) => {
        const had = ctxs.get(m);
        if (had) return had;
        const key = m.keys[0];
        const mine = (v) => !!v && v.kind === "app" && m.keys.includes(v.app);
        const c = {
          sid,
          status: () => pad(),
          send: (name, data = {}) => sid ? send(sid, `Wristpad.${name}`, data) : Promise.resolve(false),
          sendRaw: (pkg, data = {}) => sid ? send(sid, pkg, data) : Promise.resolve(false),
          push: (screen, state = {}) => push({ ...state, kind: "app", app: key, screen }),
          back,
          replace: (screen, state = {}) => {
            if (mine(top())) {
              views[views.length - 1] = { ...state, kind: "app", app: key, screen };
              saveScreen();
              draw(true);
            } else c.push(screen, state);
          },
          top: () => {
            const v = top();
            return mine(v) ? v : null;
          },
          views: () => views.filter(mine),
          redraw: () => draw(),
          toast: (title, text, glyph) => lcdToast(title, text, glyph ?? glyphOf(key)),
          openOnPad: (k) => openOnPad({ key: k, title: appTitle(k) || k }),
          runStop: (k, run) => {
            if (sid) void send(sid, run ? "Wristpad.Run" : "Wristpad.Stop", { app: k });
          },
          store: { get: (k, d) => store.get(`app.${key}.${k}`, d), set: (k, v) => store.set(`app.${key}.${k}`, v) },
          notes: () => noteList().filter((n) => m.keys.includes(n.app)).map((n) => ({ kind: n.kind, text: noteBody(n), when: n.when })),
          steady: steadyNow,
          openPanel: async (id) => {
            try {
              await ctx.api(id);
              mu.panels.open(id, void 0, { focus: true, ...sid && !demo ? { sid } : {} });
              return true;
            } catch {
              return false;
            }
          }
        };
        ctxs.set(m, c);
        return c;
      };
      function setFold(v) {
        if (folded === v) return;
        folded = v;
        store.set("fold", v);
        if (!v) closeFlyout();
        applyFold();
        draw();
        (v ? strip.querySelector("button") : latch)?.focus?.();
      }
      const applyFold = () => {
        root.setAttribute("data-fold", folded ? "folded" : "open");
        latch.setAttribute("aria-expanded", String(!folded));
        for (const [el, hidden] of [[full, folded], [mini, !folded]]) {
          if (hidden) {
            el.setAttribute("inert", "");
            el.setAttribute("aria-hidden", "true");
            el.inert = true;
          } else {
            el.removeAttribute("inert");
            el.removeAttribute("aria-hidden");
            el.inert = false;
          }
        }
        resize();
      };
      let sizeTimer = null;
      const resize = (tries = 0) => {
        if (sizeTimer) {
          clearTimeout(sizeTimer);
          sizeTimer = null;
        }
        const ok = sizePanel(folded ? { width: WIDTH.rail, min: WIDTH.rail, max: WIDTH.rail } : { width: WIDTH.open, min: WIDTH.openMin, max: WIDTH.max }, demo ? null : sid);
        if (!ok && sized && tries < 6) sizeTimer = setTimeout(() => resize(tries + 1), [0, 50, 150, 400, 1e3, 2500][tries]);
      };
      const closeFlyout = () => {
        flyoutOpen = false;
        if (flyTimer) {
          clearTimeout(flyTimer);
          flyTimer = null;
        }
        flyout.classList.remove("on");
        put(flyout);
      };
      const showFlyout = (list2, auto) => {
        if (!list2.length) {
          closeFlyout();
          return;
        }
        flyoutOpen = true;
        const r = root.getBoundingClientRect();
        flyout.style.left = `${Math.round(r.left + WIDTH.rail + 14)}px`;
        flyout.style.top = `${Math.round(r.top + 70)}px`;
        flyout.setAttribute("data-backlight", root.getAttribute("data-backlight") ?? "amber");
        put(flyout, ...list2.slice(0, 4).map((n, i) => h(
          "button",
          { class: "toast", type: "button", "data-testid": "wp-fly-note", "data-k": `fly${i}`, onclick: () => {
            closeFlyout();
            setFold(false);
            openShade();
          } },
          icon(glyphOf(n.app)),
          h("span", { class: "tb" }, h("span", { class: "tk" }, NOTE_KIND[n.kind] ?? COPY.noteKind, h("span", { class: "ago" }, agoOf(n.when))), h("span", { class: "tt" }, noteBody(n)))
        )));
        flyout.classList.add("on");
        if (flyTimer) clearTimeout(flyTimer);
        flyTimer = auto ? setTimeout(closeFlyout, TOAST_MS) : null;
      };
      const onKey = (e) => {
        if (e.key === "Escape" && flyoutOpen) {
          closeFlyout();
          latch.focus();
        }
      };
      root.addEventListener("keydown", onKey);
      const applyLook = () => {
        const st = pad();
        const p = st?.available ? st.pad : null;
        const bl = mu.settings.get(SETTINGS.backlight);
        const backlight = bl === "amber" || bl === "green" || bl === "ice" ? bl : padBacklight(p);
        root.setAttribute("data-shell", shellOf(p));
        root.setAttribute("data-wear", mu.settings.get(SETTINGS.wear) === false ? "clean" : wearOf(p));
        root.setAttribute("data-backlight", backlight);
        root.setAttribute("data-family", p?.family ?? "none");
        if (steadyNow()) root.setAttribute("data-steady", "");
        else root.removeAttribute("data-steady");
        const label = p ? `${p.label}|${p.family}` : "";
        if (label && label !== bootedFor) {
          bootedFor = label;
          if (!steadyNow()) {
            root.classList.add("booting");
            setTimeout(() => root.classList.remove("booting"), 700);
          }
        }
      };
      const screw = (r, ph = false) => h("i", { class: `screw${ph ? " ph" : ""}`, style: `--r:${r}deg`, "aria-hidden": "true" });
      const closeScrew = (ph) => h("button", keyed("close", { class: "closescrew", type: "button", "data-testid": "wp-close", "aria-label": COPY.close, title: COPY.close, onclick: () => {
        try {
          mu.panels.close(ID);
        } catch {
        }
      } }), screw(-20, ph));
      const lightPip = (st) => st?.available && st.light.fitted ? h("button", keyed("light", { class: "lightbtn", type: "button", "data-testid": "wp-light", "aria-pressed": String(st.light.on), "aria-label": COPY.light(st.light.on), title: COPY.light(st.light.on), onclick: toggleLight }), h("span", { class: "lens" })) : null;
      const ledBar = (st) => {
        const segs = storageSegments(st?.available ? st.storage : null);
        const s = st?.available ? st.storage : null;
        const pct = s && s.total > 0 ? Math.round((s.total - s.free) / s.total * 100) : -1;
        return h(
          "span",
          { class: "ledbar", role: "img", "data-testid": "wp-storage", "aria-label": pct >= 0 ? COPY.storageMeter(pct) : COPY.storageUnknown, title: pct >= 0 ? COPY.storageMeter(pct) : COPY.storageUnknown },
          ...[...segs].map((c) => h("i", { class: c === "." ? "" : c }))
        );
      };
      const drawDeco = (st) => {
        const sealed = st?.available && st.pad ? st.pad.ports_sealed : 0;
        put(
          deco,
          h("i", { class: "edgewear" }),
          scuff("left:22px;top:52%", "M0 0 C 18 3, 40 4, 70 9"),
          scuff("left:140px;top:88%", "M0 4 C 14 2, 26 1, 44 0"),
          scuff("right:4px;top:38%", "M8 0 C 5 10, 3 18, 6 28 M9 22 C 7 30, 5 36, 4 44"),
          h("i", { class: "kapton", style: "left:-10px;top:30%;transform:rotate(-8deg)" }),
          h("i", { class: "kapton", style: "right:-6px;bottom:22%;transform:rotate(-38deg)" }),
          h("i", { class: "kapton", style: "left:96px;top:-6px;width:40px;transform:rotate(4deg)" }),
          sealed ? h("i", { class: "kapton", style: "right:24px;bottom:58px;width:40px;height:16px;transform:rotate(5deg)" }) : null
        );
        const u = deco.querySelectorAll(".scuff");
        u[0]?.setAttribute("class", "scuff u");
      };
      const drawCap = (st) => {
        const label = st?.available && st.pad ? st.pad.label : COPY.title;
        put(cap, screw(35), h("span", { class: "brand", "data-testid": "wp-model" }, label), h("span", { class: "sp" }), lightPip(st), ledBar(st), closeScrew(wearOf(st?.pad ?? null) === "salvaged"));
        put(miniCap, lightPip(st) ?? screw(35));
      };
      const drawPorts = (st) => {
        const p = st?.available ? st.pad : null;
        const row = portRow(p);
        const open = [...row].filter((c) => c === "o").length, used = [...row].filter((c) => c === "p").length, sealed = [...row].filter((c) => c === "x").length;
        const plate = p && st?.account.id ? [COPY.idOn(st.account.id)] : [];
        put(
          portrow,
          row ? h("span", { class: "ports", role: "img", "data-testid": "wp-ports", "aria-label": `${COPY.portsLabel}: ${COPY.ports(open, used, sealed)}` }, ...[...row].map((c) => h("i", { class: c === "o" ? "" : c }))) : null,
          h("span", { class: "sp" }),
          plate.length ? h("span", { class: "splate", "data-testid": "wp-plate", title: plate.join(" \xB7 ") }, ...plate.map((t, i) => h("span", { class: i === 0 ? "pl" : "pk" }, i ? ` \xB7 ${t}` : t))) : null
        );
      };
      const drawChin = () => {
        const hasUnseen = !!sid && (unseen.get(sid) ?? 0) > 0;
        const k = (key, label, cls, on, body, extra = {}) => h("button", keyed(key, { class: `k2 ${cls}`, type: "button", "aria-label": label, title: label, "data-testid": `wp-key-${key}`, onclick: on, ...extra }), body, h("span", { class: "pip" }));
        put(chin, h(
          "div",
          { class: "bay" },
          k("back", COPY.back, "", back, h("span", { class: "lbl" }, COPY.back), views.length ? {} : { "aria-disabled": "true" }),
          k("home", COPY.home, "kh", home, icon("home")),
          k("alerts", COPY.alertsKey, "", openShade, h("span", { class: "lbl" }, COPY.alertsKey), { "aria-expanded": String(top()?.kind === "shade"), ...hasUnseen ? { "data-unseen": "" } : {} })
        ));
        put(miniChin, k("malerts", COPY.alertsKey, "", () => flyoutOpen ? closeFlyout() : showFlyout(noteList(), false), icon("bell"), { "aria-expanded": String(flyoutOpen), ...hasUnseen ? { "data-unseen": "" } : {} }));
      };
      const runningApps = (st) => st.apps.filter((a) => a.state === "running");
      const statusBar = (st) => {
        const t = clockSecs();
        const state = st?.carrier.state ?? "nosignal";
        const net = st?.available ? state === "black" ? "" : COPY.where[st.carrier.where] ?? "" : "";
        const run = st?.available ? runningApps(st) : [];
        return h(
          "button",
          keyed("sbar", { class: "sbar", type: "button", "data-testid": "wp-sbar", "aria-label": `${COPY.statusBar}. ${COPY.running(run.map((a) => a.title))}. ${COPY.signalLabel[state]}`, onclick: openShade }),
          h("span", { class: "clock", "data-clock": "hm" }, t === null ? "--:--" : hhmm(t)),
          h("span", { class: "tray", "data-testid": "wp-tray", "aria-hidden": "true" }, ...run.slice(0, 8).map((a) => icon(glyphOf(a.key)))),
          net ? h("span", { class: "net" }, net) : null,
          state === "black" ? h("span", { class: "blackword", "data-testid": "wp-black" }, COPY.black) : null,
          signal(state)
        );
      };
      const stateScreen = (big, why, testid, extra = null, dots = false) => [statusBar(pad()), h("div", { class: "state", role: "status", "data-testid": testid }, h("span", { class: `big${dots ? " dots" : ""}` }, big), why ? h("span", { class: "why" }, why) : null, extra)];
      const portrait = (cls = "portrait") => h("div", { class: cls, role: "img", "aria-label": COPY.portrait }, silhouette());
      const nameOf = (st) => {
        if (!st.account.mine) return COPY.borrowed;
        const cn = (() => {
          try {
            return mu.gmcp.state("Char.Name", sid ?? void 0);
          } catch {
            return void 0;
          }
        })();
        const n = cn && typeof cn === "object" ? cn.name : void 0;
        return typeof n === "string" && n.trim() || st.account.handle || st.account.id || COPY.title;
      };
      const ownNotes = (st, list2 = noteList()) => list2.filter((n) => !st.latest.some((l) => sameEvent(n, l)));
      const feedList = (st) => [
        ...ownNotes(st).map((n) => ({ app: n.app, kind: n.kind, from: "", text: noteBody(n), when: n.when })),
        ...st.latest.map((l) => ({ app: l.app, kind: l.kind, from: l.from, text: l.text, when: l.when }))
      ].sort((a, b) => b.when - a.when);
      const feedRows = (st) => feedList(st).slice(0, 3);
      const tileState = (a) => COPY.stateWord[a.state] ?? "";
      const renderHome = (st) => {
        const t = clockSecs();
        const rows = feedRows(st);
        const fresh = st.latest.filter((r) => !r.read).length + Math.min(sid ? unseen.get(sid) ?? 0 : 0, ownNotes(st).length);
        const tiles = tilesOf(st.apps);
        return [
          statusBar(st),
          h(
            "div",
            { class: "home", "data-testid": "wp-home" },
            h(
              "div",
              { class: "idc" },
              portrait(),
              h(
                "div",
                { class: "idr" },
                h(
                  "div",
                  {},
                  h("span", { class: "nm", "data-testid": "wp-name" }, nameOf(st)),
                  st.account.handle && st.account.handle !== nameOf(st) ? h("span", { class: "al" }, h("b", {}, COPY.handle), ` ${st.account.handle}`) : st.account.id && st.account.mine ? h("span", { class: "al" }, h("b", {}, COPY.idLabel), ` ${st.account.id}`) : null
                ),
                h("span", { "data-seg7": "", role: "img", "aria-label": t === null ? "" : hhmm(t) }, seg7(t === null ? "--:--" : hhmm(t))),
                h("span", { class: "d", "data-clock": "date" }, t === null ? "" : dateLine(t))
              )
            ),
            h(
              "div",
              { class: "homelink", "data-testid": "wp-link" },
              h("span", {}, h("i", { class: `lamp${st.carrier.state === "linked" ? "" : " off"}` }), COPY.carrierShort[st.carrier.state]),
              h("span", {}, st.carrier.synced ? COPY.synced(agoOf(st.carrier.synced)) : COPY.neverSynced, st.carrier.held ? ` \xB7 ${COPY.held(st.carrier.held)}` : ""),
              h("span", {}, st.storage ? COPY.free(st.storage.free) : "")
            ),
            h(
              "div",
              { class: "feed", "data-testid": "wp-feed" },
              h("div", { class: "fh" }, h("span", {}, COPY.latest), fresh ? h("span", {}, COPY.newCount(fresh)) : null),
              ...rows.length ? rows.map((r, i) => h(
                "button",
                keyed(`feed${i}`, { class: "row", type: "button", "data-testid": "wp-feed-row", onclick: openShade }),
                icon(glyphOf(r.app)),
                h("span", { class: "tt" }, r.from ? h("b", {}, r.from) : null, r.from ? ` ${r.text}` : r.text),
                h("span", { class: "ago" }, agoOf(r.when))
              )) : [h("div", { class: "none" }, COPY.nothingNew)]
            ),
            h("div", { class: "grid", role: "group", "aria-label": COPY.programs, "data-testid": "wp-grid" }, ...tiles.map((a) => {
              const word = tileState(a);
              const label = [a.title, word, a.badge ? COPY.badge(a.badge) : "", a.why].filter(Boolean).join(". ");
              return h(
                "button",
                keyed(`app-${a.key}`, { class: "app", type: "button", "data-testid": "wp-app", "data-app": a.key, "data-state": a.state, "aria-label": label, title: a.why || a.title, onclick: () => void launch(a) }),
                a.state === "blocked" || a.state === "nomodule" ? icon("lock", "lock") : null,
                h("span", { class: "glyph" }, icon(glyphOf(a.key))),
                h("span", { class: "lbl" }, a.title),
                word ? h("span", { class: "st" }, word) : null,
                a.badge ? h("span", { class: "badge", "data-testid": "wp-badge", "aria-hidden": "true" }, String(a.badge > 99 ? "99+" : a.badge)) : null
              );
            }))
          )
        ];
      };
      const appHead = (title, glyph) => h(
        "div",
        { class: "ahead" },
        h("button", keyed("aback", { class: "back", type: "button", "aria-label": COPY.back, title: COPY.back, "data-testid": "wp-back", onclick: back }), icon("back")),
        h("span", { class: "atitle", role: "heading", "aria-level": "2", "data-testid": "wp-title" }, icon(glyph), h("span", {}, title))
      );
      const sec = (label, n) => h("div", { class: "sec", role: "heading", "aria-level": "3" }, label, n !== void 0 ? h("span", { class: "n" }, String(n)) : null);
      const kv = (pairs) => h("dl", { class: "kv" }, ...pairs.filter(([, v]) => v !== null && v !== "").flatMap(([k, v]) => [h("dt", {}, k), h("dd", {}, v)]));
      const meter = (frac) => h("span", { class: "meter", "aria-hidden": "true" }, h("i", { style: `width:${Math.round(Math.max(0, Math.min(1, frac)) * 100)}%` }));
      const renderDevice = (st) => {
        const p = st.pad;
        const row = portRow(p);
        const n = (c) => [...row].filter((x) => x === c).length;
        const others = st.pads.filter((x) => !x.current);
        return [statusBar(st), appHead(COPY.device, "status"), h(
          "div",
          { class: "body", "data-testid": "wp-device" },
          sec(COPY.device),
          kv([
            [COPY.model, p.label],
            [COPY.condition, `${COPY.conditionWord[p.condition] ?? p.condition} \xB7 ${COPY.kindWord[p.kind] ?? p.kind}`],
            [COPY.encryption, COPY.encRating(p.encryption)],
            [COPY.portsLabel, p.family === "cyberpad" ? COPY.ports(0, 0, 0) : COPY.ports(n("o"), n("p"), n("x"))],
            [COPY.storage, st.storage ? h("span", {}, meter(st.storage.total ? (st.storage.total - st.storage.free) / st.storage.total : 0), COPY.storageOf(st.storage.free, st.storage.total)) : null],
            [COPY.compute, st.compute ? h("span", {}, meter(st.compute.total ? st.compute.used / st.compute.total : 0), COPY.computeOf(st.compute.used, st.compute.total)) : null],
            [COPY.account, st.account.mine ? st.account.handle : COPY.borrowed]
          ]),
          sec(COPY.carrierHead),
          kv([
            [COPY.carrierHead, COPY.carrier[st.carrier.state]],
            [COPY.network, COPY.where[st.carrier.where] ?? null],
            [COPY.lastSync, st.carrier.synced ? COPY.synced(agoOf(st.carrier.synced)) : COPY.neverSynced],
            [COPY.heldKey, st.carrier.held ? String(st.carrier.held) : null]
          ]),
          sec(COPY.modules, st.modules.length || void 0),
          ...st.modules.length ? st.modules.map((m) => h("div", { class: "item" }, icon(m.kind === "flashlight" ? "light" : m.kind === "radio" ? "radio" : "chip"), h("span", { class: "grow" }, m.name || m.kind))) : [h("p", { class: "fine" }, COPY.noModules)],
          sec(COPY.programs, st.apps.length),
          ...st.apps.map((a) => h(
            "div",
            { class: "item", "data-testid": "wp-prog", "data-app": a.key },
            icon(glyphOf(a.key)),
            h("span", { class: "grow" }, a.title, a.why ? h("small", {}, a.why) : tileState(a) ? h("small", {}, tileState(a)) : null),
            a.state === "running" || a.state === "stopped" ? h("button", keyed(`rs-${a.key}`, { class: `pill${a.state === "running" ? " ghost" : ""}`, type: "button", "data-testid": "wp-runstop", "aria-label": `${a.state === "running" ? COPY.stop : COPY.run} ${a.title}`, onclick: () => runStop(a) }), a.state === "running" ? COPY.stop : COPY.run) : null
          )),
          others.length ? sec(COPY.otherPads, others.length) : null,
          ...others.map((o) => h("div", { class: "item", "data-testid": "wp-other-pad" }, icon("status"), h("span", { class: "grow" }, o.label, h("small", {}, COPY.kindWord[o.kind] ?? o.kind))))
        )];
      };
      const renderBank = (st, v) => {
        const head = appHead(COPY.bank, "bank");
        if (v.error) return [statusBar(st), head, h("div", { class: "body" }, h("div", { class: "state", role: "status", "data-testid": "wp-bank-error" }, h("span", { class: "why" }, v.error)))];
        if (!v.data) return [statusBar(st), head, h("div", { class: "body" }, h("div", { class: "state", role: "status" }, h("span", { class: "big dots" }, COPY.loading)))];
        const accts = [...v.data.accounts].sort((a, b) => Number(b.primary) - Number(a.primary));
        return [statusBar(st), head, h(
          "div",
          { class: "body", "data-testid": "wp-bank" },
          ...accts.map((a) => h(
            "div",
            { class: "acct", "data-testid": "wp-acct" },
            h("div", { class: "al" }, h("span", {}, a.label || COPY.bank), h("span", {}, a.number ? `#${a.number}` : "")),
            h("div", { class: "bal" }, h("span", { class: "amt" }, a.balance)),
            a.primary ? h("span", { class: "plate on", style: "align-self:flex-start" }, COPY.primary) : null
          )),
          sec(COPY.statement, v.data.log.length || void 0),
          v.data.log.length ? h("ul", { class: "ledger", "data-testid": "wp-ledger" }, ...v.data.log.map((r) => h(
            "li",
            {},
            h("span", { class: "ld" }, r.date, h("small", {}, r.time)),
            h("span", { class: "ln" }, r.text),
            h("span", { class: "la" }, r.amount, h("small", {}, r.balance))
          ))) : h("p", { class: "fine" }, COPY.noStatement),
          h("p", { class: "fine" }, COPY.bankNote)
        )];
      };
      const renderMessages = (st, v) => {
        const m = sid ? mails.get(sid) ?? null : null;
        const head = appHead(COPY.messages, "messages");
        if (v.error) return [statusBar(st), head, h("div", { class: "body" }, h("div", { class: "state", role: "status", "data-testid": "wp-mail-error" }, h("span", { class: "why" }, v.error)))];
        if (!m) return [statusBar(st), head, h("div", { class: "body" }, h("div", { class: "state", role: "status" }, h("span", { class: "big dots" }, COPY.loading)))];
        return [statusBar(st), head, h(
          "div",
          { class: "body", "data-testid": "wp-mail" },
          sec(COPY.storedUnread(m.stored, m.unread)),
          ...m.rows.length ? m.rows.map((r) => h(
            "button",
            keyed(`mail${r.n}`, { class: "mail", type: "button", "data-testid": "wp-mail-row", "data-n": String(r.n), ...r.unread ? { "data-unread": "" } : {}, onclick: () => readMessage(r.n) }),
            icon(r.dir === "out" ? "send" : "messages"),
            h(
              "span",
              { class: "grow" },
              h("b", {}, r.subject || (r.dir === "out" ? r.to : r.from)),
              h("small", {}, r.dir === "out" ? [COPY.toWho(r.to), COPY.mailStatus[r.status] ?? r.status].filter(Boolean).join(" \xB7 ") : r.from)
            ),
            h("span", { class: "ago" }, agoOf(r.when))
          )) : [h("p", { class: "fine" }, COPY.noMessages)]
        )];
      };
      const renderMessage = (st, v) => {
        const head = appHead(COPY.messages, "messages");
        if (v.error) return [statusBar(st), head, h("div", { class: "body" }, h("div", { class: "state", role: "status", "data-testid": "wp-msg-error" }, h("span", { class: "why" }, v.error)))];
        if (!v.data) return [statusBar(st), head, h("div", { class: "body" }, h("div", { class: "state", role: "status" }, h("span", { class: "big dots" }, COPY.loading)))];
        const d = v.data;
        return [statusBar(st), head, h(
          "div",
          { class: "body", "data-testid": "wp-message" },
          h(
            "div",
            { class: "msg-h" },
            h("b", { "data-testid": "wp-msg-subject" }, d.subject),
            h("small", { "data-testid": "wp-msg-who" }, d.dir === "out" ? [COPY.toWho(d.to), COPY.mailStatus[d.status] ?? d.status].filter(Boolean).join(" \xB7 ") : `${COPY.from} ${d.from}`),
            h("small", {}, ((a) => a === "now" ? COPY.justNow : a ? COPY.agoText(a) : "")(agoOf(d.when)))
          ),
          h("p", { class: "msg-b", "data-testid": "wp-msg-body" }, d.body)
        )];
      };
      const renderShade = (st) => {
        const t = clockSecs();
        const live = noteList();
        const list2 = feedList(st);
        return [statusBar(st), h(
          "div",
          { class: "shade", "data-testid": "wp-shade" },
          h("div", { class: "shead" }, h("span", { "data-seg7": "" }, seg7(t === null ? "--:--" : hhmm(t), 34)), h("span", { class: "d", "data-clock": "date" }, t === null ? "" : dateLine(t))),
          h("div", { class: "link" }, signal(st.carrier.state), h("span", {}, COPY.carrier[st.carrier.state]), h("span", { class: "sync" }, st.carrier.synced ? COPY.synced(agoOf(st.carrier.synced)) : COPY.neverSynced)),
          h(
            "div",
            { class: "nhead" },
            h("span", {}, COPY.notifications),
            live.length ? h("button", keyed("clear", { class: "txt", type: "button", "data-testid": "wp-clear", onclick: () => {
              if (sid) {
                notes.set(sid, []);
                unseen.set(sid, 0);
                setBadge(sid);
              }
              draw();
            } }), COPY.clearAll) : null
          ),
          list2.length ? h("ul", { class: "nlist", "data-testid": "wp-notes" }, ...list2.map((n) => h(
            "li",
            { class: "note", "data-testid": "wp-note" },
            icon(glyphOf(n.app)),
            h("span", { class: "nb" }, h("span", { class: "tk" }, n.from || (NOTE_KIND[n.kind] ?? COPY.noteKind), h("span", { class: "ago" }, agoOf(n.when))), h("span", { class: "nt" }, n.text))
          ))) : h("p", { class: "fine" }, COPY.noNotes),
          h("button", keyed("closeshade", { class: "handle", type: "button", "aria-label": COPY.closeShade, title: COPY.closeShade, onclick: back }), h("i", {}))
        )];
      };
      const kit = {
        h,
        icon,
        statusBar: () => statusBar(pad()),
        head: appHead,
        sec,
        kv,
        meter,
        state: (big, why = "", testid = "wp-app-state", dots = false) => h("div", { class: "state", role: "status", "data-testid": testid }, h("span", { class: `big${dots ? " dots" : ""}` }, big), why ? h("span", { class: "why" }, why) : null),
        ago: agoOf,
        key: (k) => ({ "data-k": k })
      };
      const renderApp = (v) => {
        const m = moduleFor(v.app);
        if (!m) return stateScreen(COPY.noPad, "", "wp-app-missing");
        try {
          return m.render(ctxOf(m), kit, v);
        } catch (e) {
          console.error(`[wristpad] ${v.app} render`, e);
          return [statusBar(pad()), appHead(m.title, glyphOf(v.app)), h("div", { class: "body" }, kit.state(COPY.appBroke, ""))];
        }
      };
      const renderRail = (st) => {
        const t = clockSecs();
        if (!st?.available) {
          put(strip, h("button", keyed("mport", { class: "mport", type: "button", "aria-label": COPY.fold, title: COPY.fold, onclick: () => setFold(false) }), silhouette()));
          return;
        }
        put(
          strip,
          h(
            "button",
            keyed("mclock", { class: "mclock", type: "button", "aria-label": COPY.railClock, title: COPY.railClock, onclick: () => flyoutOpen ? closeFlyout() : showFlyout(noteList(), false) }),
            h("span", { "data-clock": "hm" }, t === null ? "--:--" : hhmm(t)),
            signal(st.carrier.state)
          ),
          h("button", keyed("mport", { class: "mport", type: "button", "aria-label": `${nameOf(st)}. ${COPY.fold}`, title: nameOf(st), onclick: () => setFold(false) }), silhouette()),
          h("i", { class: "rule", "aria-hidden": "true" }),
          ...tilesOf(st.apps).map((a) => {
            const label = [a.title, tileState(a), a.badge ? COPY.badge(a.badge) : "", a.why].filter(Boolean).join(". ");
            return h(
              "button",
              keyed(`mapp-${a.key}`, { class: "mi", type: "button", "data-testid": "wp-rail-app", "data-app": a.key, "data-state": a.state, "aria-label": label, title: label, onclick: () => void launch(a) }),
              icon(glyphOf(a.key)),
              a.badge ? h("span", { class: "b", "aria-hidden": "true" }, String(a.badge > 99 ? "99+" : a.badge)) : null
            );
          })
        );
      };
      const draw = (fresh = false) => {
        const st = pad();
        applyLook();
        const act = root.ownerDocument.activeElement;
        const focusKey = act && root.contains(act) ? act.getAttribute("data-k") : null;
        const scrollTop = fresh ? 0 : root.querySelector(".body, .nlist")?.scrollTop ?? 0;
        drawDeco(st);
        drawCap(st);
        drawPorts(st);
        drawChin();
        let out;
        if (!connected(sid)) out = stateScreen(COPY.disconnected, sid ? COPY.disconnectedWhy : COPY.noSession, "wp-disconnected");
        else if (!st) out = stateScreen(COPY.waiting, COPY.waitingWhy, "wp-waiting", null, true);
        else if (!st.available || !st.pad) {
          const carried = st.pads.length ? h("ul", { class: "pads" }, ...st.pads.map((p) => h("li", {}, `${p.label} \xB7 ${COPY.kindWord[p.kind] ?? p.kind}`))) : null;
          out = stateScreen(COPY.noPad, st.error, "wp-nopad", carried);
        } else {
          const v = top();
          out = !v || v.kind === "home" ? renderHome(st) : v.kind === "shade" ? renderShade(st) : v.kind === "device" ? renderDevice(st) : v.kind === "bank" ? renderBank(st, v) : v.kind === "messages" ? renderMessages(st, v) : v.kind === "app" ? renderApp(v) : renderMessage(st, v);
        }
        put(scr, ...out);
        renderRail(st);
        const body = root.querySelector(".body, .nlist");
        if (body) body.scrollTop = scrollTop;
        if (focusKey) root.querySelector(`[data-k="${focusKey}"]`)?.focus();
        else if (fresh && act && root.contains(act) === false && root.contains(root.ownerDocument.activeElement) === false) {
        }
        lastMinute = (() => {
          const t = clockSecs();
          return t === null ? "" : hhmm(t);
        })();
      };
      const tick = () => {
        const t = clockSecs();
        if (t === null) return;
        const hm = hhmm(t);
        if (hm === lastMinute) return;
        lastMinute = hm;
        for (const el of root.querySelectorAll("[data-clock=hm]")) el.textContent = hm;
        for (const el of root.querySelectorAll("[data-clock=date]")) el.textContent = dateLine(t);
        for (const el of root.querySelectorAll("[data-seg7]")) {
          const hgt = Number(el.querySelector("svg")?.getAttribute("height") ?? 44);
          el.replaceChildren(seg7(hm, hgt));
          if (el.hasAttribute("aria-label")) el.setAttribute("aria-label", hm);
        }
      };
      const clock = setInterval(tick, 1e3);
      clock.unref?.();
      const answer = {
        app: (pkg, data) => {
          for (const m of liveModules()) if (m.receive && m.inbound?.some((p) => p.toLowerCase() === pkg.toLowerCase())) {
            try {
              m.receive(ctxOf(m), pkg, data);
            } catch (e) {
              console.error(`[wristpad] ${pkg}`, e);
            }
          }
        },
        status: () => {
          draw();
          restoreNow();
        },
        note: (n) => {
          lcdToast(NOTE_KIND[n.kind] ?? COPY.noteKind, noteBody(n), glyphOf(n.app));
          if (folded) {
            showFlyout([n], true);
            for (const b of strip.querySelectorAll(`[data-app="${n.app}"]`)) {
              b.classList.add("flash");
              setTimeout(() => b.classList.remove("flash"), TOAST_MS);
            }
          }
          draw();
        },
        result: (r) => {
          const v = top();
          const waiting = v?.kind === "bank" && r.action === "bank" && !v.data || v?.kind === "messages" && r.action === "mail" || v?.kind === "message" && r.action === "read" && !v.data;
          if (!r.ok && waiting && v && "error" in v) {
            v.error = r.text;
            draw();
            return;
          }
          const owner = liveModules().find((m) => m.actions?.includes(r.action));
          if (owner?.result) {
            try {
              if (owner.result(ctxOf(owner), r)) return;
            } catch (e) {
              console.error("[wristpad] result", e);
            }
          }
          const title = r.app ? appTitle(r.app) || r.app : "";
          if (r.action === "open" && r.app) {
            const t = pendingOpen.get(r.app);
            if (t) {
              clearTimeout(t);
              pendingOpen.delete(r.app);
            }
            if (r.ok) {
              if (t) openedToast(r.app, title);
              return;
            }
          }
          if (r.text) lcdToast(title || (r.action === "light" ? COPY.lightWord : COPY.title), r.text, r.action === "light" ? "light" : r.app ? glyphOf(r.app) : "bell");
        },
        bank: (d) => {
          const b = bankOf(d);
          const v = top();
          if (b && v?.kind === "bank") {
            v.data = b;
            v.error = "";
            draw();
          }
        },
        mail: () => {
          const v = top();
          if (v?.kind === "messages") {
            v.error = "";
            draw();
          }
        },
        message: (d) => {
          const m = messageOf(d);
          const v = [...views].reverse().find((x) => x.kind === "message" && (!m || x.n === m.n));
          if (m && v) {
            v.data = m;
            v.error = "";
            if (top() === v) draw();
          }
        },
        redraw: () => draw()
      };
      applyFold();
      const was = store.get("screen", "home");
      if (was === "device") views.push({ kind: "device" });
      draw();
      let restore = was === "bank" || was === "messages" || was.startsWith("app:") && !!moduleFor(was.slice(4))?.restorable ? was : null;
      const restoreNow = () => {
        const st = pad();
        if (!restore || !st?.available) return;
        const r = restore;
        restore = null;
        if (r.startsWith("app:")) {
          const key = r.slice(4), m2 = moduleFor(key), a2 = st.apps.find((x) => m2?.keys.includes(x.key));
          if (m2 && a2 && a2.state !== "blocked" && a2.state !== "nomodule") m2.open(ctxOf(m2), a2);
          return;
        }
        const m = moduleFor(r === "bank" ? "bankcorp" : "messages"), a = st.apps.find((x) => m?.keys.includes(x.key));
        if (m && a) {
          m.open(ctxOf(m), a);
          return;
        }
        if (r === "bank") openBank();
        else openMessages();
      };
      restoreNow();
      const set = sid ? answers.get(sid) ?? answers.set(sid, /* @__PURE__ */ new Set()).get(sid) : null;
      set?.add(answer);
      return () => {
        clearInterval(clock);
        for (const t of pendingOpen.values()) clearTimeout(t);
        pendingOpen.clear();
        if (sizeTimer) clearTimeout(sizeTimer);
        closeFlyout();
        set?.delete(answer);
        root.removeEventListener("keydown", onKey);
        root.remove();
      };
    };
    const spec = {
      id: ID,
      title: COPY.title,
      singleton: true,
      order: 38,
      mount,
      ...sized ? { defaultPosition: "left", chrome: "bare", grip: false, width: { initial: WIDTH.open, min: WIDTH.rail, max: WIDTH.max } } : { defaultPosition: "right-top" }
    };
    mu.panels.register(spec);
    const onStatus = (sid, data, replay, touched) => {
      const st = statusOf(data);
      if (!st) {
        if (data === void 0) {
          pads.delete(sid);
          for (const a of answersOf(sid)) a.redraw();
          askFresh(sid);
        }
        return;
      }
      const prev = pads.get(sid) ?? null;
      pads.set(sid, st);
      stopAsking(sid);
      if (!touched.v && st.available) {
        touched.v = true;
        if (demo?.sid !== sid) try {
          mu.panels.touch(ID, sid);
        } catch {
        }
      }
      setBadge(sid);
      if (prev?.available && st.available && !replay) {
        const was = new Set(prev.apps.filter((a) => a.state === "running").map((a) => a.key));
        const now = st.apps.filter((a) => a.state === "running");
        if (now.length !== was.size || now.some((a) => !was.has(a.key))) {
          try {
            mu.a11y.announce(COPY.running(now.map((a) => a.title)), { priority: "polite" });
          } catch {
          }
        }
      }
      for (const a of answersOf(sid)) a.status(prev);
    };
    const onNote = (sid, data, replay) => {
      const n = noteOf(data);
      if (!n || replay) return;
      const list2 = notes.get(sid) ?? [];
      list2.unshift(n);
      notes.set(sid, list2.slice(0, NOTES_MAX));
      unseen.set(sid, (unseen.get(sid) ?? 0) + 1);
      setBadge(sid);
      const alerts = mu.settings.get(SETTINGS.alerts, { sid }) !== false;
      if (!alerts || demo?.sid !== sid && !mu.effects.owner(sid)) return;
      try {
        mu.a11y.announce(n.text, { priority: "polite" });
      } catch {
      }
      for (const a of answersOf(sid)) a.note(n);
    };
    const onResult = (sid, data, replay) => {
      const r = resultOf(data);
      if (!r || replay) return;
      for (const a of answersOf(sid)) a.result(r);
    };
    const onBank = (sid, data, replay) => {
      if (!replay) for (const a of answersOf(sid)) a.bank(data);
    };
    const onMail = (sid, data) => {
      const m = mailOf(data);
      if (!m) return;
      mails.set(sid, m);
      for (const a of answersOf(sid)) a.mail();
    };
    const onMessage = (sid, data, replay) => {
      if (!replay) for (const a of answersOf(sid)) a.message(data);
    };
    const onApp = (sid, pkg, data) => {
      for (const a of answersOf(sid)) a.app(pkg, data);
    };
    ctx.subscriptions.push(mu.sessions.each((s) => {
      const touched = { v: false };
      waits.set(s.id, { timer: null, step: 0, redeclared: 0 });
      const offs = [
        mu.gmcp.watch(PKG, (data, m) => onStatus(s.id, data, !!m.replay, touched), { sid: s.id }),
        mu.gmcp.watch("Char.Name", () => {
          for (const a of answersOf(s.id)) a.redraw();
        }, { sid: s.id }),
        mu.sessions.on("state", (ref) => {
          if (ref.state === "connected") askFresh(s.id);
          else stopAsking(s.id);
          for (const a of answersOf(s.id)) a.redraw();
        }, { sid: s.id }),
        mu.gmcp.on("Wristpad.Note", (d, m) => onNote(s.id, d, !!m.replay), { sid: s.id }),
        mu.gmcp.on("Wristpad.Result", (d, m) => onResult(s.id, d, !!m.replay), { sid: s.id }),
        mu.gmcp.on("Wristpad.Bank", (d, m) => onBank(s.id, d, !!m.replay), { sid: s.id }),
        mu.gmcp.on("Wristpad.Mail", (d) => onMail(s.id, d), { sid: s.id }),
        mu.gmcp.on("Wristpad.Message", (d, m) => onMessage(s.id, d, !!m.replay), { sid: s.id }),
        ...[...new Set(liveModules().flatMap((m) => m.inbound ?? []))].map((pkg) => mu.gmcp.on(pkg, (d, m) => {
          if (!m.replay) onApp(s.id, pkg, d);
        }, { sid: s.id }))
      ];
      askLater(s.id);
      return () => {
        stopAsking(s.id);
        waits.delete(s.id);
        for (const off of offs) off();
        pads.delete(s.id);
        notes.delete(s.id);
        unseen.delete(s.id);
        mails.delete(s.id);
        answers.delete(s.id);
      };
    }));
    ctx.subscriptions.push(() => {
      for (const sid of [...waits.keys()]) stopAsking(sid);
      waits.clear();
    });
    if (demoWanted()) {
      const touched = { v: false };
      demo = startDemo({ app: (pkg, d) => onApp("wpdemo", pkg, d), status: (d) => onStatus("wpdemo", d, false, touched), note: (d) => onNote("wpdemo", d, false), result: (d) => onResult("wpdemo", d, false), bank: (d) => onBank("wpdemo", d, false), mail: (d) => onMail("wpdemo", d), message: (d) => onMessage("wpdemo", d, false) });
      ctx.subscriptions.push(demo.stop);
      setTimeout(() => {
        try {
          mu.panels.open(ID);
        } catch {
        }
      }, 50);
    }
    const api = {
      status: (sid) => {
        const s = sid ?? mu.sessions.active()?.id;
        const st = s ? pads.get(s) : void 0;
        return st ? structuredClone(st) : null;
      },
      refresh: async (sid) => {
        const s = sid ?? mu.sessions.active()?.id;
        return s ? refreshNow(s) : false;
      }
    };
    return api;
  }
});
export {
  DECLARE_MAX,
  FAMILIES,
  GLYPH_OF,
  NOTE_KIND,
  RETRY,
  SHELL_OF,
  SUPPORTS,
  WIDTH,
  agoOf,
  appOf,
  bankOf,
  clean,
  clockOf,
  ctimeSeconds,
  dateLine,
  index_default as default,
  familyOf,
  glyphOf,
  hhmm,
  icNow,
  latestOf,
  mailOf,
  mailRowOf,
  messageOf,
  noteBody,
  noteOf,
  padBacklight,
  padOf,
  portRow,
  resultOf,
  retryDelay,
  sameEvent,
  shellOf,
  statusOf,
  storageSegments,
  tilesOf,
  wearOf
};
