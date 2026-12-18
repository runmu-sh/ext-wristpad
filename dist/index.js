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
  // your Spacebook photo (the ID card's portrait on your own pad)
  changePhoto: "Change your photo",
  photoTitle: "Profile photo",
  photoHint: "Drag to frame your face. Pinch or scroll to zoom.",
  photoUse: "Use photo",
  photoSending: "Sending",
  cancel: "Cancel",
  /** (game) the same words the game uses when it refuses one. */
  photoNotPicture: "That file isn't a picture your pad can read.",
  photoTooLarge: "That picture is too large.",
  photoNoAnswer: "Nothing changed here. Check the main window for the game's answer.",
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
.wp{--wp-gut:10px;--wp-rail:80px;position:relative;height:100%;min-height:0;overflow:hidden;font-family:var(--wp-sans);color:var(--wp-ink);-webkit-font-smoothing:antialiased}
.wp *{box-sizing:border-box}
.wp button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;text-align:inherit}
.wp button:disabled{cursor:default}
.wp :focus-visible{outline:2px solid var(--wp-lcd-hi);outline-offset:-2px}
.wp .x{position:absolute;inset:0}
.wp .clip{position:absolute;top:0;bottom:0;left:0;right:var(--wp-gut);overflow:hidden}
.wp .full{position:absolute;left:0;top:0;bottom:0;width:100%;min-width:300px;transition:opacity .14s,transform .22s cubic-bezier(.22,1,.36,1)}
.wp .mini{position:absolute;left:0;top:0;bottom:0;width:var(--wp-rail);box-sizing:border-box;padding-right:26px;display:flex;flex-direction:column;opacity:0;pointer-events:none;transition:opacity .06s}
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
.wp .latch{position:absolute;z-index:12;top:170px;right:0;width:24px;height:104px}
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
.wp button.portrait{padding:0;display:block;cursor:pointer}
.wp button.portrait:hover,.wp button.portrait:focus-visible{border-color:var(--wp-lcd)}
.wp .portrait .ph,.wp .mstrip .mport .ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;filter:sepia(.35) saturate(.8) contrast(1.05)}
.wp .mstrip .mport{position:relative}
.wp .portrait .edit{position:absolute;right:3px;bottom:3px;width:24px;height:24px;display:grid;place-items:center;color:var(--wp-lcd-hi);background:color-mix(in srgb,var(--wp-lcd-bg2) 85%,transparent);border:1px solid var(--wp-dim);opacity:.85}
.wp .portrait .edit .ic{width:15px;height:15px}
.wp .body.photo{display:flex;flex-direction:column;align-items:center;gap:12px;padding-top:12px}
.wp .photo-frame{position:relative;width:208px;height:240px;flex:none;overflow:hidden;touch-action:none;cursor:grab;border:1px solid var(--wp-lcd);background:#000;user-select:none}
.wp .photo-frame:active{cursor:grabbing}
.wp .photo-frame:focus-visible{outline:2px solid var(--wp-lcd-hi);outline-offset:2px}
.wp .photo-frame .src{position:absolute;max-width:none;pointer-events:none;user-select:none}
.wp .photo-frame .guide{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--wp-lcd) 40%,transparent);background:linear-gradient(var(--wp-faint),var(--wp-faint)) 33.3% 0/1px 100% no-repeat,linear-gradient(var(--wp-faint),var(--wp-faint)) 66.6% 0/1px 100% no-repeat,linear-gradient(var(--wp-faint),var(--wp-faint)) 0 33.3%/100% 1px no-repeat,linear-gradient(var(--wp-faint),var(--wp-faint)) 0 66.6%/100% 1px no-repeat;opacity:.5}
.wp .photo-btns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.wp .fine.err{color:var(--wp-lcd-hi)}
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
.wp .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;flex:none}
.wp .app{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:44px;aspect-ratio:1/1;border:1px solid var(--wp-faint)}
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
  camera: [P("M4 8h3l2-3h6l2 3h3v11H4z"), ["circle", { cx: "12", cy: "13", r: "3.5" }]],
  lock: [["rect", { x: "5", y: "11", width: "14", height: "10" }], P("M8 11V7a4 4 0 0 1 8 0v4")]
};
var svg = (viewBox, cls, shapes) => {
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", viewBox);
  s.setAttribute("class", cls);
  s.setAttribute("aria-hidden", "true");
  s.setAttribute("focusable", "false");
  for (const [tag2, attrs] of shapes) {
    const e = document.createElementNS(NS, tag2);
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
function familyOf(family, label2 = "") {
  const f = String(family ?? "").toLowerCase().replace(/[^a-z]/g, "");
  if (FAMILIES.includes(f)) return f;
  const l = label2.toLowerCase().replace(/[^a-z ]/g, "");
  return FAMILIES.find((x) => l.includes(x)) ?? "standard";
}
function padOf(v) {
  if (!isObj(v)) return null;
  const label2 = str(v.label).trim();
  const ports = int(v.ports);
  return {
    label: label2,
    family: familyOf(v.family, label2),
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
    account: { handle: str(acc.handle), id: str(acc.id), mine: bool(acc.mine, true), photo: str(acc.photo).trim() },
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
  const label2 = (NOTE_KIND[n.kind] ?? "").toLowerCase();
  return m[1].toLowerCase() === n.kind || m[1].toLowerCase() === label2 ? n.text.slice(m[0].length) : n.text;
}
function sameEvent(n, l) {
  if (n.app !== l.app || Math.abs(n.when - l.when) > 5) return false;
  const body2 = noteBody(n), t = l.text.replace(/\.{3}$|…$/, "");
  return !!t && (body2.endsWith(l.text) || body2.includes(t));
}
function resultOf(data) {
  if (!isObj(data) || typeof data.ok !== "boolean") return null;
  const out = { action: str(data.action).toLowerCase(), ok: data.ok, text: clean(data.text), app: str(data.app).trim().toLowerCase() };
  if (typeof data.on === "boolean") out.on = data.on;
  if (typeof data.photo === "string") out.photo = data.photo.trim();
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
  const rows2 = data.rows.map(mailRowOf).filter((r) => !!r);
  return { stored: int(data.stored, rows2.length), unread: int(data.unread, rows2.filter((r) => r.unread).length), rows: rows2 };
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
var isObj2 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var ANSI2 = /\u001b\[[0-9;?]*[ -\/]*[@-~]|\u001b[@-_]|[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;
var txt = (v) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "").replace(ANSI2, "");
var int2 = (v, lo, hi) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : 0;
};
var KINDS2 = ["room", "street", "outdoor", "dark", "edge"];
var kindOf = (v) => KINDS2.includes(v) ? v : "room";
var iconOf = (v, d = "  ") => {
  const s = txt(v);
  return s ? (s + "  ").slice(0, 2) : d;
};
var DIRS = ["e", "s", "se", "sw"];
function gridOf(data) {
  if (!isObj2(data)) return null;
  const st2 = txt(data.state).toLowerCase();
  const state = ["static", "waiting", "elsewhere"].find((s) => s === st2) ?? "";
  const rooms = [];
  const seen = /* @__PURE__ */ new Set();
  for (const r of Array.isArray(data.rooms) ? data.rooms : []) {
    if (!isObj2(r)) continue;
    const x = int2(r.x, -4, 4), y = int2(r.y, -4, 4);
    if (seen.has(`${x},${y}`)) continue;
    seen.add(`${x},${y}`);
    const kind = kindOf(r.kind);
    const here = r.here === true;
    const mark = r.mark === "job" || r.mark === "crew" ? r.mark : "";
    rooms.push({ x, y, icon: here ? "()" : iconOf(r.icon, kind === "dark" ? "??" : "  "), name: txt(r.name), kind, here, mark, n: mark === "crew" ? int2(r.n, 1, 9) : 0 });
  }
  const links = [];
  for (const l of Array.isArray(data.links) ? data.links : []) {
    if (!isObj2(l) || !DIRS.includes(l.dir)) continue;
    links.push({ x: int2(l.x, -4, 4), y: int2(l.y, -4, 4), dir: l.dir, door: l.door === true });
  }
  const legend = [];
  for (const g of Array.isArray(data.legend) ? data.legend : []) {
    if (!isObj2(g)) continue;
    if (g.mark === "crew") legend.push({ icon: `*${int2(g.n, 1, 9)}`, name: txt(g.name), kind: "crew", n: int2(g.n, 1, 9) });
    else legend.push({ icon: iconOf(g.icon), name: txt(g.name), kind: kindOf(g.kind), n: 0 });
  }
  return { state, text: txt(data.text), area: txt(data.area), rooms, links, legend, job: data.job === true, at: Date.now() };
}
var C = {
  title: "Map",
  scan: "Scan",
  scanAgain: "Scan again",
  scanning: "Scanning",
  scanned: (t) => `Scanned ${t}`,
  noFix: "No fix",
  legend: "Legend",
  thisDeck: "this deck",
  youAreHere: "You are here",
  yourJob: "Your job",
  gridLabel: "Scan of the deck around you",
  staticLabel: "The scan shows only static",
  staticWhy: "Some places jam the station's nav beacons, and the scan can't draw what you can't see. Try again somewhere else, or with a light.",
  staticFoot: "Static or darkness blocks the scan",
  waiting: "Your scan is still waiting behind whatever you're doing. It shows in your main window when it runs.",
  elsewhere: "This place draws its own map in your main window.",
  refusedFoot: "The scan didn't run",
  noScan: "The scan didn't run. Your main window says why.",
  waysOut: "Ways out",
  door: "+ door",
  open: "- open",
  offScan: "off the scan",
  you: "(you)",
  kind: { room: "Indoors", street: "Street", outdoor: "Outdoors", dark: "Too dark to make out", edge: "The next area over" },
  jobHere: "Your job is here",
  crewHere: (names) => `Coworker here: ${names}`,
  rooms: (n) => `${WORD[n] ?? n} room${n === 1 ? "" : "s"}`,
  stopped: "Program stopped",
  stoppedWhy: (t) => `The ${t} program is stopped.`,
  run: (t) => `Run ${t}`,
  runningNow: "Running now",
  stop: "Stop",
  nothingRunning: "Nothing else is running."
};
var WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"];
var DIR_NAME = { "0,-1": "north", "1,-1": "northeast", "1,0": "east", "1,1": "southeast", "0,1": "south", "-1,1": "southwest", "-1,0": "west", "-1,-1": "northwest" };
var DIR_ORDER = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
var DVEC = { e: [1, 0], s: [0, 1], se: [1, 1], sw: [-1, 1] };
function whereOf(x, y) {
  const parts = [];
  if (y) parts.push(`${C.rooms(Math.abs(y))} ${y < 0 ? "north" : "south"}`);
  if (x) parts.push(`${C.rooms(Math.abs(x))} ${x < 0 ? "west" : "east"}`);
  if (!parts.length) return "";
  const s = `${parts.join(", ")} of you`;
  return s[0].toUpperCase() + s.slice(1);
}
function exitsOf(g, x, y) {
  const at = (cx2, cy2) => g.rooms.find((r) => r.x === cx2 && r.y === cy2) ?? null;
  const out = [];
  for (const l of g.links) {
    const [dx, dy] = DVEC[l.dir];
    if (l.x === x && l.y === y) out.push({ dir: DIR_NAME[`${dx},${dy}`], door: l.door, to: at(x + dx, y + dy) });
    else if (l.x + dx === x && l.y + dy === y) out.push({ dir: DIR_NAME[`${-dx},${-dy}`], door: l.door, to: at(l.x, l.y) });
  }
  const once = new Map(out.map((e) => [e.dir, e]));
  return [...once.values()].sort((a, b) => DIR_ORDER.indexOf(a.dir) - DIR_ORDER.indexOf(b.dir));
}
var grids = /* @__PURE__ */ new Map();
var lastSent = /* @__PURE__ */ new Map();
var timers = /* @__PURE__ */ new Map();
var WAIT = { gap: 2100, giveUp: 75e3 };
var timer = (f, ms) => {
  const t = setTimeout(f, ms);
  t.unref?.();
  return t;
};
var appOf2 = (ctx) => {
  try {
    return ctx.status().apps.find((a) => a.key === "map") ?? null;
  } catch {
    return null;
  }
};
var scanViews = (ctx) => ctx.views().filter((v) => v.screen === "scan");
var clearWait = (sid) => {
  const t = timers.get(sid);
  if (t) {
    clearTimeout(t);
    timers.delete(sid);
  }
};
function scan(ctx, v) {
  const sid = ctx.sid;
  if (!sid || v.pending) return;
  v.pending = true;
  v.asked = true;
  v.err = "";
  v.refused = false;
  clearWait(sid);
  const go2 = () => {
    lastSent.set(sid, Date.now());
    void ctx.send("MapScan", {});
    timers.set(sid, timer(() => {
      timers.delete(sid);
      for (const s of scanViews(ctx)) s.pending = false;
      ctx.redraw();
    }, WAIT.giveUp));
  };
  const wait2 = WAIT.gap - (Date.now() - (lastSent.get(sid) ?? 0));
  if (wait2 > 0) timers.set(sid, timer(go2, wait2));
  else go2();
}
var NS2 = "http://www.w3.org/2000/svg";
var svg2 = (tag2, attrs = {}, ...kids) => {
  const el = document.createElementNS(NS2, tag2);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  for (const k of kids) el.append(k);
  return el;
};
var PX = 39;
var PY = 30;
var W = 30;
var H = 22;
var N = 4;
var cx = (x) => (x + N) * PX + PX / 2;
var cy = (y) => (y + N) * PY + PY / 2;
function cellClass(r, sel) {
  return ["cell", r.here ? "you" : "", r.mark, r.kind === "outdoor" || r.kind === "edge" ? "out" : "", r.kind === "dark" ? "dark" : "", sel && sel.x === r.x && sel.y === r.y ? "sel" : ""].filter(Boolean).join(" ");
}
var cellText = (r) => r.here ? "()" : r.mark === "job" ? "XX" : r.mark === "crew" ? `*${r.n}` : r.icon;
function gridSvg(ctx, g, opts = {}) {
  const taken = new Set(g.rooms.map((r) => `${r.x},${r.y}`));
  const root = svg2("svg", { class: "map-grid", role: "group", "aria-label": C.gridLabel, "data-testid": "map-grid" });
  for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) {
    if (taken.has(`${x},${y}`)) continue;
    root.append(svg2("rect", { class: "dot", x: cx(x) - 6, y: cy(y), width: 2, height: 2 }), svg2("rect", { class: "dot", x: cx(x) + 4, y: cy(y), width: 2, height: 2 }));
  }
  for (const l of g.links) {
    const [dx, dy] = DVEC[l.dir];
    const x1 = cx(l.x), y1 = cy(l.y), x2 = cx(l.x + dx), y2 = cy(l.y + dy);
    root.append(svg2("line", { class: "ln", x1, y1, x2, y2, "data-testid": "map-link" }));
    if (l.door) {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      root.append(svg2("path", { class: "dr", d: `M${mx - 4} ${my}h8M${mx} ${my - 4}v8`, "data-testid": "map-door" }));
    }
  }
  for (const r of g.rooms) {
    const label2 = r.here ? C.youAreHere : r.kind === "dark" ? C.kind.dark : r.name || C.kind[r.kind];
    const cell = svg2(
      "g",
      { class: cellClass(r, opts.sel), role: "button", tabindex: 0, "aria-label": label2, "data-testid": "map-cell", "data-x": r.x, "data-y": r.y, "data-k": `mapc${r.x},${r.y}` },
      svg2("title", {}, label2),
      svg2("rect", { class: "hit", x: cx(r.x) - PX / 2, y: cy(r.y) - PY / 2, width: PX, height: PY }),
      svg2("rect", { class: "box", x: cx(r.x) - W / 2, y: cy(r.y) - H / 2, width: W, height: H }),
      svg2("text", { x: cx(r.x), y: cy(r.y) + 1 }, cellText(r))
    );
    const pick = () => openCell(ctx, g, r.x, r.y);
    cell.addEventListener("click", pick);
    cell.addEventListener("keydown", (e) => {
      const k = e.key;
      if (k === "Enter" || k === " ") {
        e.preventDefault();
        pick();
      }
    });
    root.append(cell);
  }
  if (opts.sel) root.append(svg2("rect", { class: "halo", x: cx(opts.sel.x) - W / 2 - 4, y: cy(opts.sel.y) - H / 2 - 4, width: W + 8, height: H + 8 }));
  let y0 = 0, rows2 = 2 * N + 1;
  if (opts.crop && g.rooms.length) {
    const ys = g.rooms.map((r) => r.y + N);
    y0 = Math.min(...ys);
    rows2 = Math.max(...ys) - y0 + 1;
  }
  root.setAttribute("viewBox", `0 ${y0 * PY - 2} ${PX * (2 * N + 1)} ${PY * rows2 + 4}`);
  root.setAttribute("preserveAspectRatio", "xMidYMin meet");
  root.style.aspectRatio = `${PX * (2 * N + 1)} / ${PY * rows2 + 4}`;
  return root;
}
function openCell(ctx, g, x, y) {
  const t = ctx.top();
  if (t?.screen === "cell") ctx.replace("cell", { x, y, g });
  else ctx.push("cell", { x, y, g });
}
function nearest(g, f) {
  return g.rooms.filter(f).sort((a, b) => Math.max(Math.abs(a.x), Math.abs(a.y)) - Math.max(Math.abs(b.x), Math.abs(b.y)) || Math.abs(a.y) - Math.abs(b.y))[0] ?? null;
}
var tile = (kit, t, cls = "") => kit.h("span", { class: `map-tile ${cls}`.trim(), "aria-hidden": "true" }, t);
function scanKey(ctx, kit, v, label2 = C.scan) {
  const busy = !!v?.pending;
  return kit.h("button", {
    ...kit.key("mapscan"),
    class: "pill map-scan",
    type: "button",
    "data-testid": "map-scan",
    disabled: busy,
    "aria-busy": busy ? "true" : void 0,
    onclick: () => {
      const s = v ?? scanViews(ctx).at(-1);
      if (s) {
        scan(ctx, s);
        ctx.redraw();
      }
    }
  }, label2);
}
function head(ctx, kit, v) {
  const el = kit.head(C.title, "map");
  el.append(scanKey(ctx, kit, v));
  return el;
}
function summary(ctx, kit, g, v) {
  let right = "";
  const fix = !!g && !g.state;
  if (v?.pending) right = `${C.scanning}\u2026`;
  else if (g?.state === "static") right = C.noFix;
  else if (g && fix) {
    let clock = null;
    try {
      clock = ctx.status().clock;
    } catch {
    }
    right = clock ? C.scanned(hhmm(icNow(clock, g.at))) : "";
  }
  return kit.h(
    "div",
    { class: "map-sum", "data-testid": "map-sum" },
    kit.h("span", { class: `lamp${fix ? "" : " off"}`, "aria-hidden": "true" }),
    kit.h("b", { "data-testid": "map-area" }, fix ? g.area : ""),
    kit.h("span", { class: "r", role: "status" }, right)
  );
}
function legendRows(ctx, kit, g) {
  const { h: h2 } = kit;
  const row = (k, t, name, cls, pick) => h2("button", { ...kit.key(`mapl${k}`), type: "button", class: cls, "data-testid": "map-leg", disabled: !pick, onclick: () => {
    if (pick) openCell(ctx, g, pick.x, pick.y);
  } }, t, h2("span", { class: "nm" }, name));
  const here = g.rooms.find((r) => r.here) ?? null;
  const rows2 = [row("you", tile(kit, "()", "you"), C.youAreHere, "you", here)];
  g.legend.forEach((l, i) => {
    if (l.kind === "crew") rows2.push(row(`c${i}`, tile(kit, l.icon, "crew"), l.name, "crew", nearest(g, (r) => r.mark === "crew" && r.n === l.n)));
    else rows2.push(row(`r${i}`, tile(kit, l.icon, l.kind === "outdoor" || l.kind === "edge" ? "out" : ""), l.name, l.kind, nearest(g, (r) => !r.here && r.name === l.name && (r.icon === l.icon || !!r.mark))));
  });
  if (g.job) rows2.push(row("job", tile(kit, "XX", "job"), C.yourJob, "job", nearest(g, (r) => r.mark === "job")));
  return h2("div", { class: "map-leg", "data-testid": "map-legend" }, ...rows2);
}
function renderScan(ctx, kit, v) {
  const { h: h2 } = kit;
  const g = ctx.sid ? grids.get(ctx.sid) ?? null : null;
  const bar = [kit.statusBar(), head(ctx, kit, v), summary(ctx, kit, g, v)];
  const foot2 = (why) => h2("div", { class: "map-foot" }, h2("span", {}, why), scanKey(ctx, kit, v, C.scanAgain));
  if (v.refused) {
    return [...bar, h2("div", { class: "body", "data-testid": "map-refused" }, kit.state("", v.err, "map-refusal")), foot2(C.refusedFoot)];
  }
  if (!g && v.pending) return [...bar, h2("div", { class: "body", "data-testid": "map-scan-screen" }, kit.state(C.scanning, "", "map-wait", !ctx.steady()))];
  if (!g) return [...bar, h2("div", { class: "body", "data-testid": "map-scan-screen" }, kit.state("", C.noScan, "map-noscan")), foot2("")];
  if (g.state === "static") {
    return [...bar, h2(
      "div",
      { class: "body map-body", "data-testid": "map-static" },
      h2("div", { class: `map-static${ctx.steady() ? "" : " snow"}`, role: "img", "aria-label": C.staticLabel }, h2("span", { class: "say", "data-testid": "map-static-text" }, g.text)),
      h2("p", { class: "fine" }, C.staticWhy)
    ), foot2(C.staticFoot)];
  }
  if (g.state === "waiting" || g.state === "elsewhere") {
    return [...bar, h2("div", { class: "body", "data-testid": `map-${g.state}` }, kit.state("", g.state === "waiting" ? C.waiting : C.elsewhere, `map-${g.state}-state`)), foot2("")];
  }
  return [...bar, h2(
    "div",
    { class: "body map-body", "data-testid": "map-scan-screen" },
    gridSvg(ctx, g),
    kit.sec(C.legend, C.thisDeck),
    legendRows(ctx, kit, g)
  )];
}
function renderCell(ctx, kit, v) {
  const { h: h2 } = kit;
  const g = v.g;
  const r = g.rooms.find((c2) => c2.x === v.x && c2.y === v.y);
  const sv = scanViews(ctx).at(-1) ?? null;
  if (!r) return [kit.statusBar(), head(ctx, kit, sv), h2("div", { class: "body" }, kit.state("", C.offScan))];
  const crew = r.mark === "crew" ? g.legend.filter((l) => l.kind === "crew" && l.n === r.n).map((l) => l.name).filter(Boolean) : [];
  const facts = [
    r.here ? C.youAreHere : whereOf(r.x, r.y),
    r.kind !== "room" || r.here ? C.kind[r.kind] : C.kind.room,
    r.mark === "job" ? C.jobHere : "",
    crew.length ? C.crewHere(crew.join(", ")) : ""
  ].filter(Boolean);
  const exits = exitsOf(g, r.x, r.y);
  const name = r.kind === "dark" ? C.kind.dark : r.name || C.kind[r.kind];
  return [
    kit.statusBar(),
    head(ctx, kit, sv),
    summary(ctx, kit, g, null),
    h2(
      "div",
      { class: "body map-body", "data-testid": "map-cell-screen" },
      gridSvg(ctx, g, { sel: { x: r.x, y: r.y }, crop: true }),
      h2(
        "div",
        { class: "map-sel" },
        tile(kit, cellText(r), `big ${cellClass(r).replace("cell", "").trim()}`),
        h2("span", { class: "t" }, h2("b", { "data-testid": "map-cell-name" }, name), ...facts.map((f) => h2("small", { "data-testid": "map-cell-fact" }, f)))
      ),
      kit.sec(C.waysOut, exits.length),
      ...exits.map((e) => h2(
        "button",
        { ...kit.key(`mapx${e.dir}`), class: "map-exit", type: "button", "data-testid": "map-exit", disabled: !e.to, onclick: () => {
          if (e.to) openCell(ctx, g, e.to.x, e.to.y);
        } },
        h2("span", { class: "d" }, e.dir),
        h2("span", { class: `k${e.door ? " door" : ""}` }, e.door ? C.door : C.open),
        h2("span", { class: "to" }, !e.to ? h2("i", {}, C.offScan) : e.to.here ? h2("i", {}, C.you) : e.to.kind === "dark" ? C.kind.dark : e.to.name || C.kind[e.to.kind])
      ))
    )
  ];
}
function stoppedScreen(ctx, kit, a) {
  const { h: h2 } = kit;
  let st2 = null;
  try {
    st2 = ctx.status();
  } catch {
  }
  const others = (st2?.apps ?? []).filter((x) => x.state === "running" && x.key !== a.key);
  return [
    kit.statusBar(),
    kit.head(C.title, "map"),
    h2(
      "div",
      { class: "body", "data-testid": "map-stopped" },
      kit.state(C.stopped, C.stoppedWhy(a.title || C.title), "map-stopped-state"),
      kit.sec(C.runningNow, others.length || void 0),
      ...others.length ? others.map((o) => h2(
        "div",
        { class: "item" },
        kit.icon(glyphOf(o.key)),
        h2("span", { class: "grow" }, o.title),
        h2("button", { ...kit.key(`mapstop-${o.key}`), class: "pill ghost", type: "button", "data-testid": "map-stop", "aria-label": `${C.stop} ${o.title}`, onclick: () => ctx.runStop(o.key, false) }, C.stop)
      )) : [h2("p", { class: "fine" }, C.nothingRunning)]
    ),
    h2("div", { class: "map-foot" }, h2("span", {}), h2("button", { ...kit.key("maprun"), class: "pill", type: "button", "data-testid": "map-run", onclick: () => ctx.runStop(a.key, true) }, C.run(a.title || C.title)))
  ];
}
var CSS = `
.wp .map-scan{margin-left:auto;flex:none}
.wp .map-scan:disabled{opacity:.55}
.wp .map-sum{display:flex;align-items:center;gap:8px;min-height:30px;padding:0 12px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim);border-bottom:1px dashed var(--wp-faint);flex:none}
.wp .map-sum b{font-weight:400;color:var(--wp-lcd-hi);letter-spacing:.06em;text-transform:none;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.wp .map-sum .r{margin-left:auto;white-space:nowrap}
.wp .map-sum .lamp{width:8px;height:8px;flex:none;background:var(--wp-lcd-hi);box-shadow:0 0 6px var(--wp-lcd-hi)}
.wp .map-sum .lamp.off{background:none;border:1px solid var(--wp-dim);box-shadow:none}
.wp .map-body{padding-top:6px}
.wp .map-grid{display:block;width:100%;max-width:352px;height:auto;margin:0 auto;font-family:var(--wp-mono)}
.wp .map-grid .ln{stroke:var(--wp-dim);stroke-width:1.6;fill:none}
.wp .map-grid .dr{stroke:var(--wp-lcd-hi);stroke-width:1.8}
.wp .map-grid .dot{fill:var(--wp-faint);opacity:.45}
.wp .map-grid .cell{cursor:pointer;outline:none}
.wp .map-grid .cell .hit{fill:transparent;stroke:none}
.wp .map-grid .cell .box{fill:var(--wp-lcd-bg2);stroke:var(--wp-dim);stroke-width:1}
.wp .map-grid .cell text{fill:var(--wp-lcd-hi);font-size:14px;white-space:pre;text-anchor:middle;dominant-baseline:central;pointer-events:none}
.wp .map-grid .cell.out .box{stroke-dasharray:2 2}
.wp .map-grid .cell.dark text{fill:var(--wp-faint)}
.wp .map-grid .cell.you .box{fill:var(--wp-lcd-hi);stroke:var(--wp-lcd-hi)}
.wp .map-grid .cell.you text{fill:var(--wp-lcd-bg)}
.wp .map-grid .cell.job .box{fill:var(--wp-lcd);stroke:var(--wp-lcd-hi)}
.wp .map-grid .cell.job text{fill:var(--wp-lcd-bg)}
.wp .map-grid .cell.crew .box{stroke:var(--wp-lcd-hi);stroke-width:2;stroke-dasharray:3 2}
.wp .map-grid .cell.sel .box{stroke:var(--wp-lcd-hi);stroke-width:2.4}
.wp .map-grid .cell:hover .box,.wp .map-grid .cell:focus-visible .box{stroke:var(--wp-lcd-hi);stroke-width:2.4}
.wp .map-grid .halo{fill:none;stroke:var(--wp-lcd-hi);stroke-width:1;stroke-dasharray:2 3;pointer-events:none}
.wp .map-leg{display:grid;grid-template-columns:1fr 1fr;column-gap:10px}
.wp .map-leg button{display:flex;align-items:center;gap:8px;min-height:44px;border-bottom:1px dashed var(--wp-faint);min-width:0;font-size:13px;text-align:left}
.wp .map-leg .nm{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.wp .map-leg .you .nm,.wp .map-leg .job .nm{color:var(--wp-lcd-hi);letter-spacing:.08em;text-transform:uppercase;font-size:12px}
.wp .map-tile{flex:none;width:30px;height:22px;display:grid;place-items:center;border:1px solid var(--wp-dim);background:var(--wp-lcd-bg2);color:var(--wp-lcd-hi);font-family:var(--wp-mono);font-size:14px;white-space:pre;line-height:1}
.wp .map-tile.you{background:var(--wp-lcd-hi);color:var(--wp-lcd-bg);border-color:var(--wp-lcd-hi)}
.wp .map-tile.job{background:var(--wp-lcd);color:var(--wp-lcd-bg);border-color:var(--wp-lcd-hi)}
.wp .map-tile.crew{border:2px dashed var(--wp-lcd-hi)}
.wp .map-tile.out{border-style:dashed}
.wp .map-tile.dark{color:var(--wp-faint)}
.wp .map-tile.big{width:52px;height:38px;font-size:22px}
.wp .map-sel{display:flex;align-items:center;gap:12px;padding:10px 0 4px}
.wp .map-sel .t{display:flex;flex-direction:column;min-width:0}
.wp .map-sel b{font-weight:400;font-size:18px;color:var(--wp-lcd-hi);letter-spacing:.04em;overflow-wrap:anywhere}
.wp .map-sel small{font-size:13px;color:var(--wp-dim)}
.wp .map-exit{display:grid;grid-template-columns:92px 54px 1fr;gap:6px;align-items:center;min-height:44px;border-bottom:1px dashed var(--wp-faint);font-size:13px;text-align:left;width:100%}
.wp .map-exit .d{color:var(--wp-lcd-hi);text-transform:uppercase;letter-spacing:.08em;font-size:12px}
.wp .map-exit .k{font-size:12px;color:var(--wp-dim)}
.wp .map-exit .k.door{color:var(--wp-lcd-hi)}
.wp .map-exit .to{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .map-exit .to i{font-style:normal;color:var(--wp-faint)}
.wp .map-foot{flex:none;display:flex;gap:8px;align-items:center;justify-content:space-between;padding:8px 12px;border-top:1px solid var(--wp-dim);font-size:12px;color:var(--wp-dim)}
.wp .map-static{position:relative;width:100%;max-width:352px;aspect-ratio:352/274;margin:0 auto;border:1px solid var(--wp-faint);overflow:hidden;
  background:repeating-linear-gradient(0deg,color-mix(in srgb,var(--wp-lcd) 16%,transparent) 0 1px,transparent 1px 3px),
    repeating-linear-gradient(90deg,color-mix(in srgb,var(--wp-lcd) 9%,transparent) 0 2px,transparent 2px 5px,color-mix(in srgb,var(--wp-lcd) 6%,transparent) 5px 6px,transparent 6px 11px)}
.wp .map-static::before{content:"";position:absolute;inset:-40px;background:
    radial-gradient(1px 1px at 20% 30%,var(--wp-lcd-hi),transparent),radial-gradient(1px 1px at 70% 60%,var(--wp-lcd),transparent),
    radial-gradient(1.5px 1px at 40% 80%,var(--wp-lcd-hi),transparent),radial-gradient(1px 1.5px at 85% 20%,var(--wp-lcd),transparent),
    radial-gradient(1px 1px at 55% 45%,var(--wp-lcd-hi),transparent);background-size:23px 19px,31px 27px,17px 29px,29px 13px,13px 17px;opacity:.55}
.wp .map-static.snow::before{animation:wpmapsnow .35s steps(4) infinite}
@keyframes wpmapsnow{0%{transform:translate(0,0)}25%{transform:translate(-7px,5px)}50%{transform:translate(4px,-9px)}75%{transform:translate(-11px,-3px)}}
@media (prefers-reduced-motion:reduce){.wp .map-static.snow::before{animation:none}}
.wp .map-static .say{position:absolute;left:24px;right:24px;top:50%;transform:translateY(-50%);padding:12px 14px;background:var(--wp-lcd-bg2);border:1px solid var(--wp-lcd-hi);font-size:16px;color:var(--wp-lcd-hi);text-align:center;white-space:pre-wrap}
`;
var app = {
  keys: ["map"],
  title: C.title,
  inbound: ["Wristpad.MapGrid"],
  actions: ["mapscan"],
  css: CSS,
  restorable: true,
  open(ctx, a) {
    const v = { pending: false, err: "", refused: false, asked: false };
    ctx.push("scan", v);
    const top = ctx.top();
    if (a.state !== "stopped" && top?.screen === "scan") scan(ctx, top);
    return true;
  },
  render(ctx, kit, view) {
    const v = view;
    const a = appOf2(ctx);
    if (a?.state === "stopped") return stoppedScreen(ctx, kit, a);
    if (v.screen === "cell") return renderCell(ctx, kit, v);
    if (!v.asked && !v.pending) scan(ctx, v);
    return renderScan(ctx, kit, v);
  },
  receive(ctx, pkg, data) {
    const sid = ctx.sid;
    if (!sid || pkg.toLowerCase() !== "wristpad.mapgrid") return;
    const g = gridOf(data);
    if (!g) return;
    clearWait(sid);
    grids.set(sid, g);
    for (const s of scanViews(ctx)) {
      s.pending = false;
      s.asked = true;
      s.refused = false;
      s.err = "";
    }
    ctx.redraw();
  },
  result(ctx, r) {
    if (r.action !== "mapscan") return false;
    const sid = ctx.sid;
    if (sid) clearWait(sid);
    const vs = scanViews(ctx);
    for (const s of vs) {
      s.pending = false;
      s.asked = true;
      s.refused = !!r.text;
      s.err = r.text;
    }
    if (!vs.length) return !r.text;
    ctx.redraw();
    return true;
  }
};

// src/apps/spacebook.ts
var KEY = "spacebook";
var PFX = "spacebook-";
var c = (s) => `${PFX}${s}`;
var BLURB_MAX = 49;
var NOTE_MAX = 200;
var SB_TIMING = { busyMs: 5e3 };
var SB_COPY = {
  title: "Spacebook",
  people: "People",
  feed: "Feed",
  views: "Spacebook views",
  requestsKey: "Requests and search",
  isPublic: "Public",
  isPrivate: "Private",
  friendsShared: "Friends shared",
  friendsHidden: "Friends hidden",
  noBlurb: "No blurb yet",
  editProfile: "Your profile: edit",
  /** (game) "<name> wants to be your buddy." */
  wants: "wants to be your buddy",
  buddies: "Buddies",
  noBuddies: "No buddies yet.",
  known: "Known by name",
  noKnown: "Nobody else you know by name is on Spacebook.",
  seeAll: "See all",
  waitingOnYou: "Waiting on you",
  accept: "Accept",
  more: "More",
  decline: "Decline",
  lately: "Lately",
  noLately: "Nothing has changed lately.",
  better: "Warmer",
  worse: "Cooler",
  contact: "Contact",
  privateProfile: "Private profile: no blurb or whereabouts.",
  addNote: "Add note",
  addBuddy: "Add buddy",
  isBuddy: "Buddy",
  removeBuddy: "Remove buddy",
  /** (game) "Removed <name> from your Spacebook." */
  removeAsk: (name) => `Remove ${name} from your Spacebook?`,
  remove: "Remove",
  cancel: "Cancel",
  changePhoto: "Change your photo",
  whatYouKnow: "What you know",
  knowNothing: "Nothing learned yet.",
  source: { told: "they told you", gift: "from a gift", delivery: "from a delivery" },
  yourNotes: "Your notes",
  noNotes: "No notes yet.",
  edit: "Edit",
  delete: "Delete",
  save: "Save",
  deleteAsk: "Delete this note?",
  edited: "edited",
  noteLabel: "Note",
  notePlaceholder: "a note only you can see",
  requests: "Requests",
  askingYou: "Asking you",
  noRequests: "No requests waiting.",
  declineAsk: (name) => `Decline ${name}'s request?`,
  findSomeone: "Find someone",
  searchLabel: "Search public profiles",
  search: "Search",
  results: (n, term) => n === 1 ? `1 public profile matches "${term}".` : `${n} public profiles match "${term}".`,
  noResults: (term) => `No public profiles match "${term}".`,
  searchFine: "Private profiles never show up. You can also add someone standing with you.",
  add: "Add",
  addLabel: (name) => `Send ${name} a buddy request`,
  yourProfile: "Your profile",
  howSeen: "How buddies see you",
  blurb: "Blurb",
  shownUnder: "Shown under your name",
  saveBlurb: "Save blurb",
  clear: "Clear",
  whoCanSee: "Who can see you",
  publicProfile: "Public profile",
  publicOn: "Anyone can find you in a search.",
  publicOff: "Only you and your buddies can open it.",
  share: "Share friends",
  shareOn: "Your buddies can see who you know.",
  shareOff: "Nobody sees who you know.",
  openPanel: "Open in its own panel",
  noPanel: "The Spacebook panel is not installed.",
  loading: "Loading",
  noSignal: "No signal",
  cached: (ago) => `Cached \xB7 ${ago === "now" ? "just now" : `${ago} ago`}`,
  /** (game) the GMCP handler's refusal off-net. */
  offNet: "Spacebook needs a NetSat carrier. Dock, or =sync at a bladeframe, and try again.",
  /** (game) the GMCP handler's refusal on a borrowed pad. */
  borrowed: "That wristpad is signed in to someone else's Spacebook: the panel is read-only. Use the sb commands on the pad.",
  sending: "Sending",
  noAnswer: "Nothing changed here. Check the main window for the game's answer.",
  stoppedBig: "Program stopped",
  /** (game) "The Spacebook program is stopped." */
  stoppedWhy: "The Spacebook program is stopped.",
  run: "Run Spacebook",
  runningNow: "Running now",
  nothingRunning: "Nothing else is running.",
  stop: "Stop",
  compute: (used, total) => `${used} of ${total} cu in use`,
  status: { online: "online", offline: "offline", deceased: "deceased", unknown: "unknown" }
};
var T2 = SB_COPY;
var str2 = (v) => typeof v === "string" ? v : "";
var num2 = (v) => typeof v === "number" && Number.isFinite(v) ? v : 0;
var arr = (v) => Array.isArray(v) ? v : [];
var obj = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : {};
function cardOf(v) {
  const o = obj(v);
  const key = str2(o.key), name = str2(o.name);
  if (!key && !name) return null;
  return { key, name, role: str2(o.role), status: str2(o.status) || "unknown", acquaintance: str2(o.acquaintance), location: str2(o.location), blurb: str2(o.blurb), buddy: o.buddy === true, viewable: o.viewable === true, photo: str2(o.photo) };
}
function contactOf(v) {
  const card2 = cardOf(v);
  if (!card2) return null;
  const o = obj(v);
  return {
    ...card2,
    learned: arr(o.learned).map(obj).filter((l) => str2(l.value)).map((l) => ({ field: str2(l.field), label: str2(l.label), value: str2(l.value), source: str2(l.source), time: num2(l.time) })),
    notes: arr(o.notes).map(obj).filter((n) => typeof n.id === "number").map((n) => ({ id: num2(n.id), text: str2(n.text), time: num2(n.time), edited: num2(n.edited) })),
    lately: arr(o.lately).map(obj).filter((l) => str2(l.effect)).map((l) => ({ cause: str2(l.cause), effect: str2(l.effect), when: str2(l.when), time: num2(l.time) }))
  };
}
function listOf(v) {
  const o = obj(v);
  if (!o.self || !Array.isArray(o.pending) || !Array.isArray(o.buddies)) return null;
  const s = obj(o.self);
  const cards = (a) => a.map(cardOf).filter((x) => !!x);
  return { self: { name: str2(s.name), blurb: str2(s.blurb), public: s.public === true, share_friends: s.share_friends === true, photo: str2(s.photo) }, pending: cards(o.pending), buddies: cards(o.buddies).map((b) => ({ ...b, buddy: true })), error: str2(o.error), cached: num2(o.cached) };
}
function moodOf(effect) {
  let score = 0;
  const re = /((?:likes|dislikes|trusts|fears|respects)(?:(?:,\s*(?:and\s+)?|\s+and\s+)(?:likes|dislikes|trusts|fears|respects))*)\s+you\b[^,]*?\b(more|less)\b/g;
  for (let m = re.exec(effect); m; m = re.exec(effect)) {
    const dir = m[2] === "more" ? 1 : -1;
    for (const v of m[1].match(/likes|dislikes|trusts|fears|respects/g) ?? []) score += (v === "dislikes" || v === "fears" ? -1 : 1) * dir;
  }
  return score > 0 ? 1 : score < 0 ? -1 : 0;
}
function feedOf(contacts) {
  return contacts.flatMap((k) => k.lately.map((l) => ({ ...l, key: k.key, name: k.name }))).sort((a, b) => b.time - a.time);
}
var HOSTILE = /bad terms|rival|adversary|enemy|nemesis|disliked|feared|dreaded|terrifying|menacing|intimidating|unnerving/i;
var initials = (name) => {
  const w = name.trim().split(/\s+/).filter(Boolean);
  return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] ?? "?").slice(0, 2)).toUpperCase();
};
var cap = (s) => s ? s[0].toUpperCase() + s.slice(1) : s;
var states = /* @__PURE__ */ new WeakMap();
var st = (ctx) => {
  let s = states.get(ctx);
  if (!s) {
    s = { list: null, contacts: null, contactsError: "", profiles: /* @__PURE__ */ new Map(), results: null, busy: /* @__PURE__ */ new Map(), missed: "", panel: null, asked: false };
    states.set(ctx, s);
  }
  return s;
};
var ask = (ctx, s) => {
  s.asked = true;
  void ctx.sendRaw("Spacebook.Get", {});
  void ctx.sendRaw("Spacebook.GetContacts", {});
};
var clearBusy = (s) => {
  for (const b of s.busy.values()) clearTimeout(b.timer);
  s.busy.clear();
};
var act = (ctx, s, id, pkg, data) => {
  if (s.busy.has(id)) return;
  s.missed = "";
  void ctx.sendRaw(pkg, data);
  const timer7 = setTimeout(() => {
    if (s.busy.get(id)?.timer !== timer7) return;
    s.busy.delete(id);
    s.missed = T2.noAnswer;
    if (ctx.top()) ctx.redraw();
  }, SB_TIMING.busyMs);
  timer7.unref?.();
  s.busy.set(id, { timer: timer7 });
  if (ctx.top()) ctx.redraw();
};
var appOf3 = (st0) => st0.apps.find((a) => a.key === KEY) ?? null;
var readOnly = (ctx, s) => {
  const pad = ctx.status();
  if (!pad.account.mine) return T2.borrowed;
  if (s.list && s.list.cached || pad.carrier.state !== "linked") return T2.offNet;
  return "";
};
var NS3 = "http://www.w3.org/2000/svg";
var GLYPH = {
  pen: "M4 20h4L19 9l-4-4L4 16zm9-13 4 4",
  check: "m5 12 4 4 10-10",
  x: "M6 6l12 12M18 6 6 18",
  note: "M5 4h10l4 4v12H5zM8 11h8M8 15h6",
  up: "M12 19V6M6 12l6-6 6 6",
  down: "M12 5v13M6 12l6 6 6-6",
  flat: "M5 12h14",
  plus: "M12 5v14M5 12h14",
  find: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 20 20",
  chev: "m9 6 6 6-6 6",
  panel: "M4 5h16v14H4zM14 5v14"
};
var glyph = (id) => {
  const s = document.createElementNS(NS3, "svg");
  s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("class", "ic");
  s.setAttribute("aria-hidden", "true");
  s.setAttribute("focusable", "false");
  const p = document.createElementNS(NS3, "path");
  p.setAttribute("d", GLYPH[id] ?? GLYPH.chev);
  s.append(p);
  return s;
};
function draw(ctx, kit, view) {
  const { h: h2 } = kit;
  const s = st(ctx);
  const pad = ctx.status();
  const app12 = appOf3(pad);
  const k = kit.key;
  const btn = (key, attrs, ...kids) => h2("button", { type: "button", ...k(key), ...attrs }, ...kids);
  const busy = (id) => s.busy.has(id);
  const label2 = (id, text) => busy(id) ? T2.sending : text;
  const ro = readOnly(ctx, s);
  const head5 = (title, extra = null) => {
    const el = kit.head(title, "spacebook");
    if (extra) el.append(extra);
    return el;
  };
  const findKey = () => btn("sb-find", { class: c("hbtn"), "aria-label": T2.requestsKey, title: T2.requestsKey, "data-testid": "sb-find", onclick: () => go2("requests") }, glyph("find"));
  const go2 = (screen, state = {}) => {
    s.missed = "";
    ctx.push(screen, state);
  };
  const tabs2 = (on) => h2(
    "div",
    { class: c("seg"), role: "tablist", "aria-label": T2.views },
    ...["feed", "people"].map((t) => btn(`sb-tab-${t}`, { role: "tab", class: t === on ? "on" : "", "aria-selected": String(t === on), "data-testid": `sb-tab-${t}`, onclick: () => {
      if (t !== on) {
        s.missed = "";
        ctx.replace(t);
      }
    } }, t === "feed" ? T2.feed : T2.people))
  );
  const face = (name, status, key, photo, big = false) => {
    const u = photo ? ctx.photo(key, photo) : null;
    return h2("span", { class: `${c("av")}${big ? " big" : ""}${status === "deceased" ? " dead" : ""}${u ? " ph" : ""}`, "aria-hidden": "true" }, u ? h2("img", { src: u, alt: "", draggable: "false" }) : initials(name));
  };
  const av = (p) => face(p.name, p.status ?? "", p.key ?? "", p.photo ?? "");
  const meFace = (me) => face(me.name, "online", "", me.photo, true);
  const plate = (status) => h2("span", { class: `plate${status === "online" ? " on" : ""} ${c("plate")}` }, T2.status[status] ?? status);
  const conn = (w) => w ? h2("span", { class: `${c("conn")}${HOSTILE.test(w) ? " bad" : ""}` }, w) : null;
  const line = (...parts) => {
    const kids = parts.filter((p) => !!p);
    return kids.flatMap((p, i) => i ? [" \xB7 ", p] : [p]);
  };
  const fine = (text, testid = "") => h2("p", { class: `fine ${c("fine")}`, ...testid ? { "data-testid": testid } : {} }, text);
  const banner = () => [
    ro ? fine(ro, "sb-readonly") : null,
    s.list?.cached ? fine(T2.cached(kit.ago(s.list.cached)), "sb-cached") : null,
    s.missed ? h2("p", { class: `fine ${c("missed")}`, role: "status", "data-testid": "sb-missed" }, s.missed) : null
  ];
  const openContact = (key, card2 = null) => {
    if (!key) return;
    const known = s.contacts?.find((x) => x.key === key);
    if (!known && card2?.viewable) void ctx.sendRaw("Spacebook.GetProfile", { key });
    go2("contact", { key, card: card2 });
  };
  const personRow = (p, sub, extra, testid) => btn(
    `sb-p-${testid}-${p.key}`,
    { class: `${c("row")} ${p.status}`, "data-testid": `sb-${testid}`, "data-key": p.key, "aria-label": `${p.name}, ${T2.status[p.status] ?? p.status}`, onclick: () => openContact(p.key, p) },
    av(p),
    h2("span", { class: c("rb") }, h2("b", {}, p.name), h2("small", {}, ...line(...sub)), extra),
    plate(p.status)
  );
  if (app12 && app12.state !== "running") {
    if (app12.state === "stopped") {
      s.asked = false;
      const others2 = pad.apps.filter((a) => a.state === "running");
      return [kit.statusBar(), head5(T2.title), h2(
        "div",
        { class: `body ${c("body")}`, "data-testid": "sb-stopped" },
        h2(
          "div",
          { class: c("stopped"), role: "status" },
          h2("span", { class: c("big") }, T2.stoppedBig),
          h2("span", {}, T2.stoppedWhy),
          pad.compute ? h2("span", { class: c("cu") }, kit.meter(pad.compute.total ? pad.compute.used / pad.compute.total : 0), T2.compute(pad.compute.used, pad.compute.total)) : null
        ),
        btn("sb-run", { class: `pill ${c("wide")}`, "data-testid": "sb-run", onclick: () => ctx.runStop(KEY, true) }, T2.run),
        kit.sec(T2.runningNow, others2.length || void 0),
        ...others2.length ? others2.map((a) => h2(
          "div",
          { class: "item", "data-testid": "sb-running" },
          h2("span", { class: "grow" }, a.title),
          btn(`sb-stop-${a.key}`, { class: "pill ghost", "aria-label": `${T2.stop} ${a.title}`, onclick: () => ctx.runStop(a.key, false) }, T2.stop)
        )) : [fine(T2.nothingRunning)]
      )];
    }
    return [kit.statusBar(), head5(T2.title), h2("div", { class: "body" }, kit.state(T2.title, app12.why, "sb-blocked"))];
  }
  if (!s.asked) ask(ctx, s);
  const l = s.list;
  if (!l) return [kit.statusBar(), head5(T2.title), h2("div", { class: "body" }, kit.state(T2.loading, "", "sb-loading", true))];
  if (l.error) return [kit.statusBar(), head5(T2.title), h2("div", { class: "body" }, kit.state(T2.noSignal, l.error, "sb-error"))];
  const contacts = s.contacts ?? [];
  const others = contacts.filter((x) => !x.buddy && !l.buddies.some((b) => b.key === x.key));
  const tally = (x) => [x.notes.length ? `${x.notes.length} note${x.notes.length === 1 ? "" : "s"}` : "", x.learned.length ? `${x.learned.length} known` : ""].filter(Boolean).join(" \xB7 ");
  const knownRow = (x) => personRow(x, [conn(x.acquaintance), x.role || null], tally(x) ? h2("small", { class: c("tally") }, tally(x)) : null, "known");
  const askRow = (text, yes, onYes, testid) => h2(
    "div",
    { class: c("ask"), role: "group", "aria-label": text, "data-testid": testid },
    h2("span", {}, text),
    h2(
      "span",
      { class: c("btns") },
      btn(`${testid}-yes`, { class: "pill", "data-testid": `${testid}-yes`, onclick: () => {
        view.ask = null;
        onYes();
      } }, yes),
      btn(`${testid}-no`, { class: "pill ghost", "data-testid": `${testid}-no`, onclick: () => {
        view.ask = null;
        ctx.redraw();
      } }, T2.cancel)
    )
  );
  const askIs = (kind, key, id = 0) => {
    const a = view.ask;
    return !!a && a.kind === kind && a.key === key && (a.id ?? 0) === id;
  };
  const setAsk = (kind, key, id = 0) => {
    view.ask = { kind, key, id };
    ctx.redraw();
  };
  const pendingBlock = (p, testid, full) => h2(
    "div",
    { class: c(full ? "reqcard" : "req"), "data-testid": testid, "data-key": p.key },
    h2("div", { class: c("rq") }, av(p), h2("span", { class: c("rb") }, h2("b", {}, p.name), h2("small", {}, full ? p.blurb || T2.wants : T2.wants)), full ? plate(p.status) : null),
    askIs("decline", p.key) ? askRow(T2.declineAsk(p.name), T2.decline, () => act(ctx, s, `remove:${p.key}`, "Spacebook.Remove", { key: p.key }), "sb-decline-ask") : ro ? null : h2(
      "div",
      { class: c("btns") },
      btn(`sb-accept-${p.key}`, { class: "pill", "data-testid": "sb-accept", "aria-busy": busy(`accept:${p.key}`) ? "true" : null, onclick: () => act(ctx, s, `accept:${p.key}`, "Spacebook.Accept", { key: p.key }) }, glyph("check"), label2(`accept:${p.key}`, T2.accept)),
      full ? btn(`sb-decline-${p.key}`, { class: "pill ghost", "data-testid": "sb-decline", onclick: () => setAsk("decline", p.key) }, glyph("x"), label2(`remove:${p.key}`, T2.decline)) : btn("sb-more", { class: "pill ghost", "data-testid": "sb-more", onclick: () => go2("requests") }, T2.more)
    )
  );
  switch (view.screen) {
    case "feed": {
      const rows2 = feedOf(contacts);
      return [kit.statusBar(), head5(T2.title, findKey()), tabs2("feed"), h2(
        "div",
        { class: `body ${c("body")}`, "data-testid": "sb-feed" },
        ...banner(),
        l.pending.length ? kit.sec(T2.waitingOnYou, l.pending.length) : null,
        l.pending[0] ? pendingBlock(l.pending[0], "sb-req", false) : null,
        kit.sec(T2.lately),
        s.contacts === null ? fine(T2.loading) : rows2.length ? h2("ol", { class: c("feed") }, ...rows2.map((r, i) => {
          const mood = moodOf(r.effect);
          return h2("li", {}, btn(
            `sb-ev${i}`,
            { class: `${c("ev")}${mood < 0 ? " bad" : ""}`, "data-testid": "sb-ev", onclick: () => openContact(r.key) },
            av({ name: r.name, key: r.key, photo: s.contacts?.find((x) => x.key === r.key)?.photo ?? "" }),
            h2("span", { class: c("evb") }, h2("span", { class: c("evt") }, h2("b", {}, r.name), ` ${r.effect}`), h2("small", {}, r.cause)),
            h2("span", { class: c("when") }, h2("span", { class: c("mood"), role: "img", "aria-label": mood > 0 ? T2.better : mood < 0 ? T2.worse : "" }, glyph(mood > 0 ? "up" : mood < 0 ? "down" : "flat")), h2("span", {}, r.when))
          ));
        })) : fine(s.contactsError || T2.noLately)
      )];
    }
    case "known":
      return [kit.statusBar(), head5(T2.known), h2(
        "div",
        { class: `body ${c("body")}`, "data-testid": "sb-known-all" },
        ...banner(),
        kit.sec(T2.known, others.length),
        ...others.length ? others.map(knownRow) : [fine(s.contactsError || T2.noKnown)]
      )];
    case "contact": {
      const key = String(view.key ?? "");
      const contact = s.contacts?.find((x) => x.key === key) ?? null;
      const prof = s.profiles.get(key) ?? null;
      const p = contact ?? prof ?? (view.card ? { ...view.card, learned: [], notes: [], lately: [] } : null);
      if (!p) return [kit.statusBar(), head5(T2.contact), h2("div", { class: "body" }, kit.state(T2.loading, "", "sb-loading", true))];
      const isBuddy = p.buddy || l.buddies.some((b) => b.key === key);
      const pending2 = l.pending.find((x) => x.key === key) ?? null;
      const edit3 = view.edit;
      const canNote = !ro && !!contact;
      const editor = (id, text) => {
        const n = h2("span", { class: "n" }, `${text.length} / ${NOTE_MAX}`);
        const ta = h2("textarea", {
          rows: "3",
          maxlength: String(NOTE_MAX),
          "aria-label": T2.noteLabel,
          placeholder: T2.notePlaceholder,
          "data-testid": "sb-note-text",
          ...k(`sb-note-ed-${id ?? "new"}`),
          oninput: (e) => {
            const v = e.target.value;
            if (edit3) edit3.text = v;
            n.textContent = `${v.length} / ${NOTE_MAX}`;
          }
        }, text);
        const was = id === null ? "" : p.notes.find((x) => x.id === id)?.text ?? "";
        return h2(
          "div",
          { class: c("field") },
          ta,
          h2("span", { class: c("cnt") }, h2("span", {}, T2.noteLabel), n),
          h2(
            "div",
            { class: c("btns") },
            btn("sb-note-save", { class: "pill", "data-testid": "sb-note-save", onclick: () => {
              const t = (edit3?.text ?? "").trim().slice(0, NOTE_MAX);
              view.edit = null;
              if (!t || t === was.trim()) {
                ctx.redraw();
                return;
              }
              if (id === null) act(ctx, s, `note:${key}`, "Spacebook.AddNote", { key, text: t });
              else act(ctx, s, `note:${key}`, "Spacebook.EditNote", { key, id, text: t });
            } }, glyph("check"), T2.save),
            btn("sb-note-cancel", { class: "pill ghost", "data-testid": "sb-note-cancel", onclick: () => {
              view.edit = null;
              ctx.redraw();
            } }, T2.cancel)
          )
        );
      };
      return [kit.statusBar(), head5(T2.contact), h2(
        "div",
        { class: `body ${c("body")}`, "data-testid": "sb-contact", "data-key": key },
        ...banner(),
        h2(
          "section",
          { class: c("card") },
          face(p.name, p.status, key, p.photo, true),
          h2(
            "span",
            { class: c("mb") },
            h2("span", { class: c("nm") }, h2("b", { "data-testid": "sb-contact-name" }, p.name), plate(p.status)),
            p.role ? h2("span", {}, p.role) : null,
            conn(p.acquaintance),
            p.location ? h2("span", { class: c("dim") }, p.location) : null
          )
        ),
        prof?.error && !contact ? fine(prof.error, "sb-profile-error") : p.blurb ? h2("p", { class: c("blurb") }, p.blurb) : !p.viewable ? fine(T2.privateProfile) : null,
        h2(
          "div",
          { class: c("btns") },
          canNote && !edit3 ? btn("sb-addnote", { class: "pill", "data-testid": "sb-addnote", onclick: () => {
            view.edit = { id: null, text: "" };
            ctx.redraw();
          } }, glyph("note"), label2(`note:${key}`, T2.addNote)) : null,
          isBuddy ? h2("span", { class: `plate ${c("plate")}` }, T2.isBuddy) : pending2 && !ro ? btn(`sb-accept-${key}`, { class: "pill ghost", "data-testid": "sb-accept", onclick: () => act(ctx, s, `accept:${key}`, "Spacebook.Accept", { key }) }, glyph("check"), label2(`accept:${key}`, T2.accept)) : !ro ? btn("sb-addbuddy", { class: "pill ghost", "data-testid": "sb-addbuddy", onclick: () => act(ctx, s, `add:${key}`, "Spacebook.Add", { key }) }, glyph("plus"), label2(`add:${key}`, T2.addBuddy)) : null
        ),
        edit3 && edit3.id === null ? editor(null, edit3.text) : null,
        kit.sec(T2.whatYouKnow),
        ...p.learned.length ? p.learned.map((x) => h2("div", { class: c("kv"), "data-testid": "sb-learned" }, h2("span", { class: "k" }, x.label || cap(x.field)), h2("span", { class: "v" }, x.value, T2.source[x.source] ? h2("small", {}, T2.source[x.source]) : null))) : [fine(T2.knowNothing)],
        p.lately.length ? kit.sec(T2.lately, p.lately.length) : null,
        p.lately.length ? h2("ol", { class: `${c("feed")} tight` }, ...p.lately.map((x) => {
          const mood = moodOf(x.effect);
          return h2("li", { "data-testid": "sb-lately" }, h2(
            "div",
            { class: `${c("ev")}${mood < 0 ? " bad" : ""}` },
            h2("span", { class: c("evb") }, h2("span", { class: c("evt") }, cap(x.effect)), h2("small", {}, x.cause)),
            h2("span", { class: c("when") }, h2("span", { class: c("mood"), role: "img", "aria-label": mood > 0 ? T2.better : mood < 0 ? T2.worse : "" }, glyph(mood > 0 ? "up" : mood < 0 ? "down" : "flat")), h2("span", {}, x.when))
          ));
        })) : null,
        contact ? kit.sec(T2.yourNotes, p.notes.length) : null,
        ...contact ? p.notes.length ? p.notes.map((n) => edit3 && edit3.id === n.id ? editor(n.id, edit3.text) : h2(
          "div",
          { class: c("note"), "data-testid": "sb-note", "data-id": String(n.id) },
          h2("p", {}, n.text),
          askIs("delnote", key, n.id) ? askRow(T2.deleteAsk, T2.delete, () => act(ctx, s, `note:${key}`, "Spacebook.DeleteNote", { key, id: n.id }), "sb-delnote-ask") : h2(
            "div",
            { class: c("nf") },
            h2("span", { class: c("dim") }, [kit.ago(n.time) ? `${kit.ago(n.time) === "now" ? "just now" : `${kit.ago(n.time)} ago`}` : "", n.edited ? T2.edited : ""].filter(Boolean).join(" \xB7 ")),
            canNote && !edit3 ? h2(
              "span",
              {},
              btn(`sb-edit-${n.id}`, { class: "txt", "data-testid": "sb-note-edit", onclick: () => {
                view.edit = { id: n.id, text: n.text };
                ctx.redraw();
              } }, T2.edit),
              btn(`sb-del-${n.id}`, { class: "txt", "data-testid": "sb-note-delete", onclick: () => setAsk("delnote", key, n.id) }, T2.delete)
            ) : null
          )
        )) : [fine(T2.noNotes)] : [],
        isBuddy && !ro ? askIs("remove", key) ? askRow(T2.removeAsk(p.name), T2.remove, () => act(ctx, s, `remove:${key}`, "Spacebook.Remove", { key }), "sb-remove-ask") : btn("sb-remove", { class: `txt ${c("remove")}`, "data-testid": "sb-remove", onclick: () => setAsk("remove", key) }, label2(`remove:${key}`, T2.removeBuddy)) : null
      )];
    }
    case "requests": {
      const term = String(view.term ?? "");
      const res = s.results;
      const search = () => {
        const t = String(view.term ?? "").trim();
        if (t) {
          s.missed = "";
          void ctx.sendRaw("Spacebook.Search", { term: t });
        }
      };
      return [kit.statusBar(), head5(T2.requests), h2(
        "div",
        { class: `body ${c("body")}`, "data-testid": "sb-requests" },
        ...banner(),
        kit.sec(T2.askingYou, l.pending.length),
        ...l.pending.length ? l.pending.map((p) => pendingBlock(p, "sb-reqcard", true)) : [fine(T2.noRequests)],
        kit.sec(T2.findSomeone),
        h2(
          "div",
          { class: c("search"), role: "search" },
          glyph("find"),
          h2("input", {
            type: "search",
            value: term,
            "aria-label": T2.searchLabel,
            placeholder: T2.searchLabel,
            "data-testid": "sb-term",
            ...k("sb-term"),
            oninput: (e) => {
              view.term = e.target.value;
            },
            onkeydown: (e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                search();
              }
            }
          }),
          btn("sb-search", { class: "pill", "data-testid": "sb-search", onclick: () => search() }, T2.search)
        ),
        res ? fine(res.results.length ? T2.results(res.results.length, res.term) : T2.noResults(res.term), "sb-results") : null,
        ...res ? res.results.map((r) => h2(
          "div",
          { class: `${c("res")} ${r.status}`, "data-testid": "sb-result", "data-key": r.key },
          btn(`sb-r-${r.key}`, { class: c("resopen"), "aria-label": r.name, onclick: () => openContact(r.key, r) }, av(r), h2("span", { class: c("rb") }, h2("b", {}, r.name), h2("small", {}, r.blurb || r.role))),
          r.buddy ? h2("span", { class: `plate ${c("plate")}` }, T2.isBuddy) : ro ? null : btn(`sb-add-${r.key}`, { class: "pill ghost", "data-testid": "sb-add", "aria-label": T2.addLabel(r.name), onclick: () => act(ctx, s, `add:${r.key}`, "Spacebook.Add", { key: r.key }) }, glyph("plus"), label2(`add:${r.key}`, T2.add))
        )) : [],
        fine(T2.searchFine)
      )];
    }
    case "compose": {
      const me = l.self;
      const draft = typeof view.draft === "string" ? view.draft : me.blurb;
      const prev = h2("span", { class: c("blurb") }, draft || T2.noBlurb);
      const n = h2("span", { class: "n" }, `${draft.length} / ${BLURB_MAX}`);
      const sw = (id, on, title, yes, no, pkg, field5) => btn(
        `sb-sw-${id}`,
        { class: c("sw"), role: "switch", "aria-checked": String(on), "data-testid": `sb-sw-${id}`, disabled: ro ? true : null, "aria-busy": busy(id) ? "true" : null, onclick: () => {
          if (!ro) act(ctx, s, id, pkg, { [field5]: !on });
        } },
        h2("span", { class: c("rb") }, h2("b", {}, title), h2("small", {}, busy(id) ? T2.sending : on ? yes : no)),
        h2("span", { class: `${c("tog")}${on ? " on" : ""}`, "aria-hidden": "true" }, h2("i", {}))
      );
      return [kit.statusBar(), head5(T2.yourProfile), h2(
        "div",
        { class: `body ${c("body")}`, "data-testid": "sb-compose" },
        ...banner(),
        kit.sec(T2.howSeen),
        h2("section", { class: `${c("card")} prev` }, ro ? meFace(me) : btn("sb-photo", { class: c("phbtn"), "data-testid": "sb-photo", "aria-label": T2.changePhoto, title: T2.changePhoto, onclick: () => ctx.pickPhoto() }, meFace(me), h2("span", { class: c("phcam"), "aria-hidden": "true" }, kit.icon("camera"))), h2("span", { class: c("mb") }, h2("span", { class: c("nm") }, h2("b", {}, me.name), plate("online")), prev)),
        kit.sec(T2.blurb),
        h2(
          "label",
          { class: c("field") },
          h2("textarea", {
            rows: "2",
            maxlength: String(BLURB_MAX),
            "aria-label": T2.blurb,
            "data-testid": "sb-blurb",
            disabled: ro ? true : null,
            ...k("sb-blurb"),
            oninput: (e) => {
              const v = e.target.value;
              view.draft = v;
              n.textContent = `${v.length} / ${BLURB_MAX}`;
              prev.textContent = v || T2.noBlurb;
            }
          }, draft),
          h2("span", { class: c("cnt") }, h2("span", {}, T2.shownUnder), n)
        ),
        ro ? null : h2(
          "div",
          { class: c("btns") },
          btn("sb-blurb-save", { class: "pill", "data-testid": "sb-blurb-save", onclick: () => {
            const t = String(view.draft ?? me.blurb).trim().slice(0, BLURB_MAX);
            if (t !== me.blurb) act(ctx, s, "blurb", "Spacebook.SetBlurb", { blurb: t });
          } }, glyph("check"), label2("blurb", T2.saveBlurb)),
          btn("sb-blurb-clear", { class: "pill ghost", "data-testid": "sb-blurb-clear", onclick: () => {
            view.draft = "";
            if (me.blurb) act(ctx, s, "blurb", "Spacebook.SetBlurb", { blurb: "" });
            else ctx.redraw();
          } }, T2.clear)
        ),
        kit.sec(T2.whoCanSee),
        sw("public", me.public, T2.publicProfile, T2.publicOn, T2.publicOff, "Spacebook.SetPublic", "public"),
        sw("share", me.share_friends, T2.share, T2.shareOn, T2.shareOff, "Spacebook.SetShareFriends", "share")
      )];
    }
    default: {
      const me = l.self;
      const first = l.pending[0];
      const known = others.slice(0, 3);
      return [kit.statusBar(), head5(T2.title, findKey()), tabs2("people"), h2(
        "div",
        { class: `body ${c("body")}`, "data-testid": "sb-people" },
        ...banner(),
        btn(
          "sb-me",
          { class: c("me"), "data-testid": "sb-me", "aria-label": T2.editProfile, onclick: () => go2("compose", { draft: me.blurb }) },
          meFace(me),
          h2(
            "span",
            { class: c("mb") },
            h2("b", {}, me.name),
            h2("span", { class: c("plates") }, h2("span", { class: `plate ${c("plate")}` }, me.public ? T2.isPublic : T2.isPrivate), h2("span", { class: `plate ${c("plate")}` }, me.share_friends ? T2.friendsShared : T2.friendsHidden)),
            h2("span", { class: c("dim") }, me.blurb || T2.noBlurb)
          ),
          h2("span", { class: c("go") }, glyph("pen"))
        ),
        first ? btn(
          "sb-strip",
          { class: c("strip"), "data-testid": "sb-strip", onclick: () => go2("requests") },
          av(first),
          h2("span", { class: c("rb") }, h2("b", {}, first.name), h2("small", {}, T2.wants)),
          h2("span", { class: c("count") }, String(l.pending.length)),
          glyph("chev")
        ) : null,
        kit.sec(T2.buddies, l.buddies.length),
        ...l.buddies.length ? l.buddies.map((b) => personRow(b, [conn(b.acquaintance), b.location || b.role || null], null, "buddy")) : [fine(T2.noBuddies)],
        kit.sec(T2.known, s.contacts ? others.length : void 0),
        ...s.contacts === null ? [fine(T2.loading)] : known.length ? known.map(knownRow) : [fine(s.contactsError || T2.noKnown)],
        others.length > known.length ? btn("sb-seeall", { class: `txt ${c("more")}`, "data-testid": "sb-seeall", onclick: () => go2("known") }, T2.seeAll) : null,
        s.panel === false ? null : btn("sb-panel", { class: `txt ${c("panel")}`, "data-testid": "sb-panel", onclick: () => {
          void ctx.openPanel(KEY).then((ok) => {
            if (!ok) {
              s.panel = false;
              ctx.toast(T2.title, T2.noPanel);
              if (ctx.top()) ctx.redraw();
            } else s.panel = true;
          });
        } }, glyph("panel"), T2.openPanel)
      )];
    }
  }
}
var CSS2 = `
.wp .spacebook-body{padding-top:6px}
.wp .spacebook-body .sec:first-child{margin-top:4px}
.wp .spacebook-hbtn{width:44px;height:44px;display:grid;place-items:center;flex:none}
.wp .spacebook-seg{display:flex;flex:none;border-bottom:1px solid var(--wp-dim)}
.wp .spacebook-seg button{flex:1;min-height:44px;text-align:center;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .spacebook-seg button.on{color:var(--wp-lcd-hi);box-shadow:inset 0 -2px 0 var(--wp-lcd-hi)}
.wp .spacebook-fine{margin:6px 0 0}
.wp .spacebook-missed{font-size:12px;margin:6px 0 0;color:var(--wp-lcd-hi)}
.wp .spacebook-dim{color:var(--wp-dim);font-size:12px}
.wp .spacebook-av{width:38px;height:38px;flex:none;display:grid;place-items:center;border:1px solid var(--wp-dim);font-size:13px;letter-spacing:.04em;color:var(--wp-lcd-hi);background:repeating-linear-gradient(0deg,color-mix(in srgb,var(--wp-lcd) 10%,transparent) 0 2px,transparent 2px 4px)}
.wp .spacebook-av.big{width:56px;height:56px;font-size:17px}
.wp .spacebook-av.ph{padding:0;overflow:hidden}
.wp .spacebook-av.ph img{width:100%;height:100%;object-fit:cover;display:block;filter:sepia(.35) saturate(.8) contrast(1.05)}
.wp .spacebook-phbtn{position:relative;flex:none;display:block;padding:0}
.wp .spacebook-phbtn:hover .spacebook-av,.wp .spacebook-phbtn:focus-visible .spacebook-av{border-color:var(--wp-lcd)}
.wp .spacebook-phcam{position:absolute;right:-4px;bottom:-4px;width:22px;height:22px;display:grid;place-items:center;color:var(--wp-lcd-hi);background:var(--wp-lcd-bg2);border:1px solid var(--wp-dim)}
.wp .spacebook-phcam .ic{width:14px;height:14px}
.wp .spacebook-av.dead{text-decoration:line-through;opacity:.6}
.wp .spacebook-plate{flex:none}
.wp .spacebook-conn{color:var(--wp-lcd-hi)}
.wp .spacebook-conn.bad{color:var(--wp-led-r1)}
.wp .spacebook-row{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:5px 0;border-bottom:1px dashed var(--wp-faint);text-align:left}
.wp .spacebook-row.offline .spacebook-av,.wp .spacebook-row.offline b,.wp .spacebook-row.unknown b{opacity:.7}
.wp .spacebook-rb{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.wp .spacebook-rb b{font-weight:400;font-size:14px;color:var(--wp-lcd-hi);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wp .spacebook-rb small{font-size:12px;color:var(--wp-dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wp .spacebook-tally{color:var(--wp-faint)!important}
.wp .spacebook-me{display:flex;align-items:center;gap:12px;width:100%;min-height:68px;padding:8px 10px;border:1px solid var(--wp-faint);text-align:left}
.wp .spacebook-mb{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;font-size:13px}
.wp .spacebook-me .spacebook-mb>b{font-weight:500;font-size:15px;color:var(--wp-lcd-hi)}
.wp .spacebook-plates{display:flex;gap:6px;flex-wrap:wrap}
.wp .spacebook-go{width:44px;height:44px;display:grid;place-items:center;flex:none;color:var(--wp-lcd-hi)}
.wp .spacebook-strip{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;margin-top:8px;padding:6px 8px;border:1px solid var(--wp-lcd-hi);background:color-mix(in srgb,var(--wp-lcd-hi) 8%,transparent);text-align:left}
.wp .spacebook-strip small{color:var(--wp-lcd-hi)!important}
.wp .spacebook-count{min-width:22px;height:22px;display:grid;place-items:center;flex:none;background:var(--wp-lcd-hi);color:var(--wp-lcd-bg);font-size:12px;text-shadow:none}
.wp .spacebook-more,.wp .spacebook-panel{display:flex;align-items:center;gap:6px;margin-top:4px}
.wp .spacebook-panel{margin-top:12px}
.wp .spacebook-req,.wp .spacebook-reqcard{display:flex;flex-direction:column;gap:6px;padding:8px;margin-top:6px;border:1px solid var(--wp-lcd-hi);background:color-mix(in srgb,var(--wp-lcd-hi) 8%,transparent)}
.wp .spacebook-rq{display:flex;align-items:center;gap:10px}
.wp .spacebook-btns{display:flex;gap:8px;margin-top:8px;align-items:center}
.wp .spacebook-btns .pill{flex:1}
.wp .spacebook-req .spacebook-btns,.wp .spacebook-reqcard .spacebook-btns{margin-top:0}
.wp .spacebook-ask{display:flex;flex-direction:column;gap:6px;padding:8px 0;font-size:13px;color:var(--wp-lcd-hi)}
.wp .spacebook-ask .spacebook-btns{margin-top:0}
.wp .spacebook-feed{list-style:none;margin:0;padding:0}
.wp .spacebook-feed li{border-bottom:1px dashed var(--wp-faint)}
.wp .spacebook-ev{display:grid;grid-template-columns:38px 1fr auto;gap:10px;align-items:start;width:100%;min-height:52px;padding:7px 0;text-align:left}
.wp .spacebook-feed.tight .spacebook-ev{grid-template-columns:1fr auto;min-height:44px;padding:5px 0}
.wp .spacebook-evb{display:flex;flex-direction:column;gap:2px;min-width:0}
.wp .spacebook-evt{font-size:13px;line-height:1.3}
.wp .spacebook-evt b{font-weight:500;color:var(--wp-lcd-hi)}
.wp .spacebook-evb small{font-size:12px;color:var(--wp-dim)}
.wp .spacebook-when{display:flex;flex-direction:column;align-items:flex-end;gap:2px;font-size:12px;color:var(--wp-faint);white-space:nowrap}
.wp .spacebook-mood{display:grid;place-items:center;color:var(--wp-lcd-hi)}
.wp .spacebook-mood .ic{width:14px;height:14px}
.wp .spacebook-ev.bad .spacebook-mood{color:var(--wp-led-r1)}
.wp .spacebook-card{display:flex;gap:12px;align-items:center;padding:10px;border:1px solid var(--wp-faint)}
.wp .spacebook-nm{display:flex;align-items:center;gap:8px;justify-content:space-between}
.wp .spacebook-nm b{font-weight:500;font-size:17px;color:var(--wp-lcd-hi);text-transform:uppercase;letter-spacing:.06em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wp .spacebook-blurb{font-size:13px;overflow-wrap:anywhere}
.wp p.spacebook-blurb{margin:8px 0 0}
.wp .spacebook-kv{display:grid;grid-template-columns:76px 1fr;gap:8px;padding:6px 0;font-size:13px;border-bottom:1px dashed var(--wp-faint)}
.wp .spacebook-kv .k{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim);padding-top:1px}
.wp .spacebook-kv .v small{display:block;font-size:12px;color:var(--wp-faint)}
.wp .spacebook-note{border:1px dashed var(--wp-dim);padding:8px 10px 0;margin-top:4px}
.wp .spacebook-note p{margin:0;font-size:14px;white-space:pre-wrap;overflow-wrap:anywhere}
.wp .spacebook-nf{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:44px}
.wp .spacebook-remove{margin-top:12px}
.wp .spacebook-search{display:flex;align-items:center;gap:8px;min-height:46px;padding:0 0 0 10px;border:1px solid var(--wp-dim)}
.wp .spacebook-search input{flex:1;min-width:0;min-height:44px;background:none;border:0;color:var(--wp-lcd-hi);font:inherit;font-size:15px;outline:none;padding:0}
.wp .spacebook-search .pill{border-width:0 0 0 1px}
.wp .spacebook-search .ic{width:18px;height:18px;color:var(--wp-dim)}
.wp .spacebook-res{display:flex;align-items:center;gap:8px;border-bottom:1px dashed var(--wp-faint)}
.wp .spacebook-resopen{flex:1;min-width:0;display:flex;align-items:center;gap:10px;min-height:52px;text-align:left}
.wp .spacebook-res.offline .spacebook-av,.wp .spacebook-res.offline b{opacity:.65}
.wp .spacebook-field{display:flex;flex-direction:column;margin-top:6px;padding:8px 10px 6px;border:1px solid var(--wp-lcd-hi)}
.wp .spacebook-field textarea{resize:none;background:none;border:0;color:var(--wp-lcd-hi);font:inherit;font-size:15px;line-height:1.35;outline:none;padding:0;caret-color:var(--wp-lcd-hi)}
.wp .spacebook-cnt{display:flex;justify-content:space-between;margin-top:4px;padding-top:4px;border-top:1px dashed var(--wp-faint);font-size:12px;color:var(--wp-faint)}
.wp .spacebook-cnt .n{color:var(--wp-dim);font-variant-numeric:tabular-nums}
.wp .spacebook-sw{display:flex;align-items:center;gap:10px;width:100%;min-height:56px;padding:6px 0;border-bottom:1px dashed var(--wp-faint);text-align:left}
.wp .spacebook-sw:disabled{opacity:.6}
.wp .spacebook-tog{width:46px;height:24px;flex:none;display:flex;padding:2px;border:1px solid var(--wp-dim)}
.wp .spacebook-tog i{display:block;width:18px;height:18px;background:var(--wp-faint)}
.wp .spacebook-tog.on{justify-content:flex-end;border-color:var(--wp-lcd-hi)}
.wp .spacebook-tog.on i{background:var(--wp-lcd-hi);box-shadow:0 0 6px var(--wp-lcd-hi)}
.wp .spacebook-stopped{display:flex;flex-direction:column;gap:6px;padding:16px 4px;font-size:13px;text-align:center;align-items:center}
.wp .spacebook-big{font-size:20px;letter-spacing:.2em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .spacebook-cu{font-size:12px;color:var(--wp-dim)}
.wp .spacebook-wide{width:100%}
.wp .spacebook-body .pill .ic,.wp .spacebook-body .txt .ic{width:16px;height:16px}
`;
var app2 = {
  keys: [KEY],
  title: "Spacebook",
  supports: ["Spacebook 1"],
  inbound: ["Spacebook.List", "Spacebook.Contacts", "Spacebook.Contact", "Spacebook.Profile", "Spacebook.Results"],
  actions: [],
  css: CSS2,
  restorable: true,
  open(ctx) {
    const s = st(ctx);
    s.missed = "";
    s.asked = false;
    ctx.push("people");
    return true;
  },
  render: (ctx, kit, view) => draw(ctx, kit, view),
  receive(ctx, pkg, data) {
    const s = st(ctx);
    switch (pkg) {
      case "Spacebook.List": {
        const l = listOf(data);
        if (!l) return;
        const keys = (x) => x ? x.buddies.map((b) => b.key).sort().join("|") : "";
        const changed = !!s.list && keys(s.list) !== keys(l);
        s.list = l;
        clearBusy(s);
        if (changed && s.contacts) void ctx.sendRaw("Spacebook.GetContacts", {});
        break;
      }
      case "Spacebook.Contacts": {
        const o = obj(data);
        s.contacts = arr(o.contacts).map(contactOf).filter((x) => !!x);
        s.contactsError = str2(o.error);
        break;
      }
      case "Spacebook.Contact": {
        const k = contactOf(data);
        if (!k) return;
        if (s.contacts) {
          const i = s.contacts.findIndex((x) => x.key === k.key);
          if (i >= 0) s.contacts[i] = k;
          else s.contacts.push(k);
        }
        if (s.profiles.has(k.key)) s.profiles.set(k.key, { ...k, error: "" });
        clearBusy(s);
        break;
      }
      case "Spacebook.Profile": {
        const k = contactOf(data);
        if (!k) return;
        s.profiles.set(k.key, { ...k, error: str2(obj(data).error) });
        break;
      }
      case "Spacebook.Results": {
        const o = obj(data);
        s.results = { term: str2(o.term), results: arr(o.results).map(cardOf).filter((x) => !!x) };
        break;
      }
      default:
        return;
    }
    if (ctx.top()) ctx.redraw();
  }
};

// src/apps/board.ts
var TITLE_MAX = 200;
var BODY_MAX = 4096;
var obj2 = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : null;
var str3 = (v) => typeof v === "string" ? v : typeof v === "number" ? String(v) : "";
var int3 = (v) => typeof v === "number" && Number.isFinite(v) ? Math.floor(v) : 0;
var bool2 = (v) => v === true || v === 1;
var arr2 = (v, f) => Array.isArray(v) ? v.map(f).filter((x) => x !== null) : [];
var STATUSES = /* @__PURE__ */ new Set(["held", "sent", "delivered", "bounced"]);
function postOf(v) {
  const d = obj2(v);
  if (!d || int3(d.topic) <= 0 || int3(d.row) <= 0) return null;
  return {
    topic: int3(d.topic),
    row: int3(d.row),
    board: str3(d.board),
    board_title: str3(d.board_title) || "Mesh",
    title: str3(d.title),
    handle: str3(d.handle) || "someone",
    text: str3(d.text),
    clipped: bool2(d.clipped),
    when: str3(d.when),
    edited: bool2(d.edited),
    starter: bool2(d.starter),
    deleted: bool2(d.deleted),
    mine: bool2(d.mine),
    yours: bool2(d.yours),
    new: bool2(d.new)
  };
}
var boardOf = (v) => {
  const d = obj2(v);
  return d && str3(d.key) ? { key: str3(d.key), title: str3(d.title) || str3(d.key), description: str3(d.description), topics: int3(d.topics), last: int3(d.last), last_when: str3(d.last_when) } : null;
};
var entryOf = (v) => {
  const d = obj2(v);
  if (!d || !STATUSES.has(str3(d.status))) return null;
  return { id: int3(d.id), kind: str3(d.kind) === "start" ? "start" : "reply", board_title: str3(d.board_title) || "Mesh", topic: int3(d.topic), title: str3(d.title), text: str3(d.text), status: str3(d.status), when: str3(d.when), arrives_when: str3(d.arrives_when), note: str3(d.note) };
};
function feedOf2(data) {
  const d = obj2(data);
  if (!d || !("available" in d)) return null;
  return {
    available: bool2(d.available),
    live: bool2(d.live),
    handle: str3(d.handle),
    unread: int3(d.unread),
    boards: arr2(d.boards, boardOf),
    posts: arr2(d.posts, postOf),
    outbox: arr2(d.outbox, entryOf),
    error: str3(d.error).trim(),
    cached: int3(d.cached),
    cached_when: str3(d.cached_when)
  };
}
var topicRowOf = (v) => {
  const d = obj2(v);
  return d && int3(d.topic) > 0 ? { topic: int3(d.topic), title: str3(d.title), handle: str3(d.handle) || "someone", when: str3(d.when), last: int3(d.last), last_when: str3(d.last_when), replies: int3(d.replies), new: bool2(d.new), mine: bool2(d.mine) } : null;
};
function boardPageOf(data) {
  const d = obj2(data);
  if (!d || !str3(d.board)) return null;
  return { board: str3(d.board), title: str3(d.title) || str3(d.board), description: str3(d.description), page: Math.max(1, int3(d.page)), pages: Math.max(1, int3(d.pages)), total: int3(d.total), live: bool2(d.live), topics: arr2(d.topics, topicRowOf), error: str3(d.error) };
}
var pendingOf = (v) => {
  const d = obj2(v);
  return d && STATUSES.has(str3(d.status)) ? { id: int3(d.id), status: str3(d.status), handle: str3(d.handle), text: str3(d.text), when: str3(d.when) } : null;
};
function topicOf(data) {
  const d = obj2(data);
  if (!d || int3(d.topic) <= 0) return null;
  return {
    topic: int3(d.topic),
    board: str3(d.board),
    board_title: str3(d.board_title) || "Mesh",
    title: str3(d.title),
    page: Math.max(1, int3(d.page)),
    pages: Math.max(1, int3(d.pages)),
    total: int3(d.total),
    first: int3(d.first),
    live: bool2(d.live),
    posts: arr2(d.posts, postOf),
    pending: arr2(d.pending, pendingOf),
    error: str3(d.error)
  };
}
function meshResultOf(data) {
  const d = obj2(data);
  if (!d || !str3(d.action)) return null;
  return { action: str3(d.action), ok: bool2(d.ok), text: str3(d.text), status: str3(d.status), topic: int3(d.topic), row: int3(d.row), gone: bool2(d.gone), ref: str3(d.ref) };
}
var lengthOf = (s) => [...s].length;
var feeds = /* @__PURE__ */ new Map();
var asked = /* @__PURE__ */ new Map();
var retries = /* @__PURE__ */ new Map();
var panelMissing = false;
var refSeq = 0;
var nextRef = () => `wp${Date.now().toString(36)}${(++refSeq).toString(36)}`;
var ASK = { retry: 2500, stale: 5e3 };
var C2 = {
  title: "Mesh Board",
  latest: "Latest",
  boardsLabel: "Boards",
  /** The strip's short names (the canvas design); any other board shows its own title. */
  short: { ads: "Ads" },
  live: "Live",
  as: "as",
  noCarrier: "No carrier",
  lastSync: "last sync",
  offLine: (when) => `No carrier. Showing what your last sync brought down, ${when}.`,
  liveOnly: "Editing and taking down a post need the Mesh live.",
  postingAs: (h2) => `Posting as ${h2}`,
  waitOnPad: "Posts wait on the pad",
  newTopic: "New topic",
  newN: (n) => `${n} new`,
  outbox: "Outbox",
  status: { held: "Held", sent: "Sending", delivered: "Up", bounced: "Bounced" },
  landsAround: (w) => `lands around ${w}`,
  nextSync: "goes up at your next sync",
  re: (t) => `Re: ${t}`,
  tagNew: "New",
  tagMine: "Yours",
  tagToYou: "Reply to you",
  takenDown: "Taken down",
  edited: "edited",
  replies: (n) => n === 1 ? "1 reply" : `${n} replies`,
  by: (h2) => `by ${h2}`,
  topicN: (n) => `topic ${n}`,
  pageOf: (p, of) => `page ${p} of ${of}`,
  prev: "Prev",
  next: "Next",
  noPosts: "Nothing on the boards yet",
  noTopics: "No topics on this board yet",
  markRead: "Mark all read",
  ownPanel: "Open in its own panel",
  noPanel: "The Mesh panel is not installed. Find it under Extensions.",
  loading: "Loading",
  noSignal: "No signal",
  notSynced: "Only the part of this topic your last sync brought down is shown.",
  reply: "Reply",
  replyTo: (n) => `Reply to topic ${n}`,
  send: "Send",
  post: "Post",
  hold: "Hold for sync",
  save: "Save",
  cancel: "Cancel",
  sending: "Sending",
  edit: "Edit",
  takeDown: "Take down",
  drop: "Drop",
  board: "Board",
  topicTitle: "Title",
  body: "Post",
  titleHint: "What is it about",
  bodyHint: "Say what you're after, what you'll pay, and where to find you.",
  len: (n, max) => `${n} / ${max}`,
  offNetNote: "No carrier: this waits on your wristpad and goes up at your next sync.",
  editHead: (row) => `Edit post #${row}`,
  takeDownQ: (row) => `Take down post #${row}?`,
  takeDownWhy: "Its number stays in the topic; the text is gone for good.",
  dropQ: "Drop this post?",
  dropWhy: "It never went out. It comes off the pad.",
  // the game's own refusals (gmcp_mesh)
  needTitle: "A topic needs a title.",
  needBody: "There's nothing to post.",
  tooLong: (max) => `That's over ${max} characters.`,
  stopped: "Program stopped",
  stoppedWhy: (t) => `The ${t} program is stopped.`,
  run: (t) => `Run ${t}`,
  runningNow: "Running now",
  stop: "Stop",
  nothingRunning: "Nothing else is running."
};
var short = (b) => C2.short[b.key] ?? b.title;
var timer2 = (f, ms) => {
  const t = setTimeout(f, ms);
  t.unref?.();
  return t;
};
var tries = /* @__PURE__ */ new Map();
function ask2(ctx, again = false) {
  const sid = ctx.sid;
  if (!sid) return;
  if (!again) tries.set(sid, 0);
  const now = Date.now(), last = asked.get(sid) ?? 0;
  const t0 = retries.get(sid);
  if (t0) {
    clearTimeout(t0);
    retries.delete(sid);
  }
  if (now - last < 2100) {
    retries.set(sid, timer2(() => {
      retries.delete(sid);
      ask2(ctx, true);
    }, 2100 - (now - last)));
    return;
  }
  asked.set(sid, now);
  void ctx.sendRaw("Mesh.Get", {});
  const n = (tries.get(sid) ?? 0) + 1;
  tries.set(sid, n);
  if (n < 3) retries.set(sid, timer2(() => {
    retries.delete(sid);
    if (!feeds.has(sid) && ctx.views().length) ask2(ctx, true);
  }, ASK.retry));
}
var list2 = (ctx, board, page = 1) => void ctx.sendRaw("Mesh.List", { board, page });
var read = (ctx, topic, page = 0) => void ctx.sendRaw("Mesh.Read", page ? { topic, page } : { topic });
var feedFor = (ctx) => ctx.sid ? feeds.get(ctx.sid) ?? null : null;
var appOf4 = (ctx, keys) => {
  try {
    return ctx.status().apps.find((a) => keys.includes(a.key)) ?? null;
  } catch {
    return null;
  }
};
var isTop = (ctx, v) => ctx.top() === v;
var openTopic = (ctx, topic, title) => {
  ctx.push("topic", { topic, title, page: 0, data: null, draft: "", ref: "", sending: false, err: "" });
  read(ctx, topic);
};
var openTab = (ctx, v, tab) => {
  v.tab = tab;
  v.page = 1;
  v.data = null;
  if (tab !== "latest") list2(ctx, tab, 1);
  ctx.redraw();
};
var caret = null;
function field(kit, tag2, k, value, attrs, onInput, onSend) {
  const el = kit.h(tag2, { ...kit.key(k), class: `mb-field${tag2 === "textarea" ? " tall" : ""}`, ...attrs });
  el.value = value;
  el.addEventListener("input", () => {
    onInput(el.value);
    caret = { k, at: el.selectionStart ?? el.value.length };
  });
  el.addEventListener("keyup", () => {
    caret = { k, at: el.selectionStart ?? el.value.length };
  });
  if (onSend) el.addEventListener("keydown", (e) => {
    const ev = e;
    if (ev.key === "Enter" && (ev.ctrlKey || ev.metaKey)) {
      ev.preventDefault();
      onSend();
    }
  });
  if (caret?.k === k) {
    const at = caret.at;
    queueMicrotask(() => {
      if (el.ownerDocument.activeElement === el) try {
        el.setSelectionRange(at, at);
      } catch {
      }
    });
  }
  return el;
}
function linkLine(kit, f, label2) {
  const { h: h2 } = kit;
  return h2(
    "div",
    { class: "mb-link", "data-testid": "mb-link", "data-live": f.live ? "live" : "off" },
    h2("span", { class: `lamp${f.live ? "" : " off"}` }),
    h2("span", {}, label2 ?? (f.live ? C2.live : C2.noCarrier)),
    f.live ? f.handle ? h2("span", { class: "r" }, `${C2.as} `, h2("b", {}, f.handle)) : null : f.cached_when ? h2("span", { class: "r" }, `${C2.lastSync} `, h2("b", {}, f.cached_when)) : null
  );
}
function headWith(ctx, kit, f, board = "") {
  const head5 = kit.head(C2.title, "mesh");
  if (f && !f.error && f.boards.length) {
    head5.append(kit.h("button", { ...kit.key("mb-new"), class: "mb-hb", type: "button", "data-testid": "mb-new", "aria-label": C2.newTopic, title: C2.newTopic, onclick: () => newTopic(ctx, board) }, kit.h("span", { class: "mb-plus", "aria-hidden": "true" }, "+")));
  }
  return head5;
}
var newTopic = (ctx, board = "") => {
  const f = feedFor(ctx);
  ctx.push("new", { board: board || f?.boards[0]?.key || "", title: "", body: "", ref: "", sending: false, err: "" });
};
var tags = (kit, p) => [
  p.new ? kit.h("span", { class: "mb-tag", "data-testid": "mb-tag" }, C2.tagNew) : null,
  p.yours && p.new && !p.mine ? kit.h("span", { class: "mb-tag y", "data-testid": "mb-tag" }, C2.tagToYou) : null,
  p.mine ? kit.h("span", { class: "mb-tag m", "data-testid": "mb-tag" }, C2.tagMine) : null
];
var postBtn = (ctx, kit, p, i) => kit.h(
  "button",
  { ...kit.key(`mbp${i}`), class: `mb-post${p.new ? " unread" : ""}`, type: "button", "data-testid": "mb-post", "data-topic": String(p.topic), "data-row": String(p.row), onclick: () => openTopic(ctx, p.topic, p.title) },
  kit.h("span", { class: "meta" }, ...tags(kit, p), kit.h("span", { class: "n" }, String(p.topic)), kit.h("span", {}, p.board_title), kit.h("span", { class: "when" }, p.when)),
  kit.h("span", { class: "h4" }, p.starter ? p.title : C2.re(p.title)),
  p.deleted ? kit.h("span", { class: "p gone" }, C2.takenDown) : kit.h("span", { class: "p" }, kit.h("b", {}, `${p.handle}:`), ` ${p.clipped ? `${p.text}\u2026` : p.text}`)
);
function outboxRows(ctx, kit, f) {
  const open = f.outbox.filter((e) => e.status !== "delivered");
  if (!open.length) return [];
  return [kit.sec(C2.outbox, open.length), ...open.map((e) => kit.h(
    "div",
    { class: "mb-box", "data-testid": "mb-outbox", "data-status": e.status },
    kit.h("span", { class: `st ${e.status}` }, C2.status[e.status] ?? e.status),
    kit.h(
      "span",
      { class: "tx" },
      kit.h("span", {}, e.kind === "start" ? e.title : C2.re(e.title)),
      kit.h("small", {}, [e.board_title, e.status === "sent" && e.arrives_when ? C2.landsAround(e.arrives_when) : e.status === "held" ? C2.nextSync : e.status === "bounced" ? e.note : ""].filter(Boolean).join(" \xB7 "))
    ),
    e.status === "held" ? kit.h("button", { ...kit.key(`mbdrop${e.id}`), class: "pill ghost", type: "button", "data-testid": "mb-drop", onclick: () => ctx.push("confirm", { what: "drop", id: e.id, topic: 0, row: 0, title: e.title, text: e.text, ref: "", sending: false, err: "" }) }, C2.drop) : null
  ))];
}
function stoppedScreen2(ctx, kit, a) {
  const { h: h2 } = kit;
  let st2 = null;
  try {
    st2 = ctx.status();
  } catch {
  }
  const others = (st2?.apps ?? []).filter((x) => x.state === "running" && x.key !== a.key);
  return [
    kit.statusBar(),
    kit.head(C2.title, "mesh"),
    h2(
      "div",
      { class: "body", "data-testid": "mb-stopped" },
      kit.state(C2.stopped, C2.stoppedWhy(a.title || C2.title), "mb-stopped-state"),
      kit.sec(C2.runningNow, others.length || void 0),
      ...others.length ? others.map((o) => h2(
        "div",
        { class: "item" },
        kit.icon(glyphOf(o.key)),
        h2("span", { class: "grow" }, o.title),
        h2("button", { ...kit.key(`mbstop-${o.key}`), class: "pill ghost", type: "button", "data-testid": "mb-stop", "aria-label": `${C2.stop} ${o.title}`, onclick: () => ctx.runStop(o.key, false) }, C2.stop)
      )) : [h2("p", { class: "fine" }, C2.nothingRunning)]
    ),
    h2("div", { class: "mb-foot" }, h2("span", { class: "grow" }), h2("button", { ...kit.key("mbrun"), class: "pill", type: "button", "data-testid": "mb-run", onclick: () => ctx.runStop(a.key, true) }, C2.run(a.title || C2.title)))
  ];
}
function ownPanel(ctx, kit) {
  if (panelMissing) return null;
  return kit.h("button", { ...kit.key("mbpanel"), class: "txt mb-own", type: "button", "data-testid": "mb-own-panel", onclick: async () => {
    const ok = await ctx.openPanel("mesh");
    if (!ok) {
      panelMissing = true;
      ctx.toast(C2.title, C2.noPanel);
      ctx.redraw();
    }
  } }, C2.ownPanel);
}
function renderFeed(ctx, kit, v, f) {
  const { h: h2 } = kit;
  const tabs2 = [{ key: "latest", label: C2.latest }, ...f.boards.map((b) => ({ key: b.key, label: short(b) }))];
  if (v.tab !== "latest" && !f.boards.some((b) => b.key === v.tab)) v.tab = "latest";
  const strip2 = h2(
    "div",
    { class: "mb-seg", role: "tablist", "aria-label": C2.boardsLabel },
    ...tabs2.map((t) => h2("button", { ...kit.key(`mbtab-${t.key}`), type: "button", role: "tab", class: t.key === v.tab ? "on" : "", "aria-selected": String(t.key === v.tab), "data-testid": "mb-tab", "data-tab": t.key, onclick: () => openTab(ctx, v, t.key) }, t.label))
  );
  const body2 = [];
  if (!f.live) body2.push(h2("p", { class: "mb-note", "data-testid": "mb-offline" }, C2.offLine(f.cached_when)));
  if (v.tab === "latest") {
    body2.push(...outboxRows(ctx, kit, f));
    body2.push(kit.sec(C2.latest, f.unread ? C2.newN(f.unread) : f.posts.length || void 0));
    if (!f.posts.length) body2.push(h2("p", { class: "fine" }, C2.noPosts));
    f.posts.forEach((p, i) => body2.push(postBtn(ctx, kit, p, i)));
    if (f.unread > 0 && f.live) body2.push(h2("div", { class: "mb-acts" }, h2("button", { ...kit.key("mbseen"), class: "txt", type: "button", "data-testid": "mb-mark-read", onclick: () => void ctx.sendRaw("Mesh.Seen", { all: true }) }, C2.markRead)));
  } else {
    const b = f.boards.find((x) => x.key === v.tab);
    const d = v.data;
    if (b.description) body2.push(h2("p", { class: "mb-note" }, b.description));
    if (!d) body2.push(kit.state(C2.loading, "", "mb-loading", true));
    else if (d.error) body2.push(kit.state(C2.noSignal, d.error, "mb-board-error"));
    else {
      body2.push(kit.sec(d.title || b.title, d.total));
      if (!d.topics.length) body2.push(h2("p", { class: "fine" }, C2.noTopics));
      d.topics.forEach((t, i) => body2.push(h2(
        "button",
        { ...kit.key(`mbt${i}`), class: `mb-post${t.new ? " unread" : ""}`, type: "button", "data-testid": "mb-topic-row", "data-topic": String(t.topic), onclick: () => openTopic(ctx, t.topic, t.title) },
        h2("span", { class: "meta" }, ...tags(kit, t), h2("span", { class: "n" }, String(t.topic)), h2("span", {}, C2.replies(t.replies)), h2("span", { class: "when" }, t.replies ? t.last_when : t.when)),
        h2("span", { class: "h4" }, t.title),
        h2("span", { class: "p" }, C2.by(t.handle))
      )));
      body2.push(pager(kit, "mbbp", d.page, d.pages, (p) => {
        v.page = p;
        v.data = null;
        list2(ctx, v.tab, p);
        ctx.redraw();
      }));
    }
  }
  if (!f.live) body2.push(h2("p", { class: "mb-note" }, C2.liveOnly));
  body2.push(ownPanel(ctx, kit));
  return [
    kit.statusBar(),
    headWith(ctx, kit, f, v.tab === "latest" ? "" : v.tab),
    linkLine(kit, f),
    strip2,
    h2("div", { class: `body${f.live ? "" : " mb-old"}`, "data-testid": "mb-feed" }, ...body2),
    h2(
      "div",
      { class: "mb-foot" },
      h2("span", { class: "faint" }, f.live ? f.handle ? C2.postingAs(f.handle) : "" : C2.waitOnPad),
      f.boards.length ? h2("button", { ...kit.key("mbnewf"), class: "pill", type: "button", "data-testid": "mb-new-foot", onclick: () => newTopic(ctx, v.tab === "latest" ? "" : v.tab) }, C2.newTopic) : null
    )
  ];
}
function pager(kit, k, page, pages, go2) {
  if (pages <= 1) return null;
  return kit.h(
    "div",
    { class: "mb-pager", "data-testid": "mb-pager" },
    kit.h("button", { ...kit.key(`${k}-prev`), class: "pill ghost", type: "button", disabled: page <= 1 ? true : void 0, "data-testid": "mb-prev", onclick: () => go2(page - 1) }, C2.prev),
    kit.h("span", { class: "grow" }, C2.pageOf(page, pages)),
    kit.h("button", { ...kit.key(`${k}-next`), class: "pill ghost", type: "button", disabled: page >= pages ? true : void 0, "data-testid": "mb-next", onclick: () => go2(page + 1) }, C2.next)
  );
}
function renderTopic(ctx, kit, v, f) {
  const { h: h2 } = kit;
  const d = v.data;
  const head5 = headWith(ctx, kit, f, d?.board ?? "");
  if (!d) return [kit.statusBar(), head5, h2("div", { class: "body" }, kit.state(C2.loading, "", "mb-loading", true))];
  if (d.error) return [kit.statusBar(), head5, h2("div", { class: "body" }, kit.state(C2.noSignal, d.error, "mb-topic-error"))];
  const live = d.live && f.live;
  const goPage = (p) => {
    v.page = p;
    v.data = null;
    read(ctx, v.topic, p);
    ctx.redraw();
  };
  const rows2 = [];
  if (d.first > 1) rows2.push(h2("p", { class: "mb-note" }, C2.notSynced));
  for (const p of d.posts) {
    rows2.push(h2(
      "div",
      { class: `mb-row${p.new ? " unread" : ""}`, "data-testid": "mb-topic-post", "data-row": String(p.row) },
      h2("div", { class: "h" }, h2("span", { class: "num" }, `#${p.row}`), h2("span", { class: "who" }, p.handle), ...tags(kit, { ...p, yours: false }), h2("span", { class: "when" }, p.edited ? `${p.when} \xB7 ${C2.edited}` : p.when)),
      p.deleted ? h2("p", { class: "gone" }, C2.takenDown) : h2("p", {}, p.text),
      p.mine && !p.deleted && live ? h2(
        "div",
        { class: "own" },
        h2("button", { ...kit.key(`mbedit${p.row}`), class: "txt", type: "button", "data-testid": "mb-edit", onclick: () => ctx.push("edit", { topic: v.topic, row: p.row, title: d.title, body: p.text, was: p.text, ref: "", sending: false, err: "" }) }, C2.edit),
        h2("button", { ...kit.key(`mbdel${p.row}`), class: "txt", type: "button", "data-testid": "mb-take-down", onclick: () => ctx.push("confirm", { what: "delete", topic: v.topic, row: p.row, id: 0, title: d.title, text: p.text, ref: "", sending: false, err: "" }) }, C2.takeDown)
      ) : null
    ));
  }
  if (d.page === d.pages) for (const e of d.pending) {
    rows2.push(h2(
      "div",
      { class: "mb-row pend", "data-testid": "mb-pending", "data-status": e.status },
      h2("div", { class: "h" }, h2("span", { class: "mb-tag" }, C2.status[e.status] ?? e.status), h2("span", { class: "who" }, e.handle), h2("span", { class: "when" }, e.when)),
      h2("p", {}, e.text)
    ));
  }
  rows2.push(pager(kit, "mbtp", d.page, d.pages, goPage));
  const sendIt = () => sendReply(ctx, v);
  const ta = field(kit, "textarea", `mbreply${v.topic}`, v.draft, { name: "reply", rows: "2", placeholder: C2.replyTo(v.topic), "aria-label": C2.replyTo(v.topic), "data-testid": "mb-reply-text", disabled: v.sending ? true : void 0 }, (x) => {
    v.draft = x;
  }, sendIt);
  return [
    kit.statusBar(),
    head5,
    h2(
      "div",
      { class: "mb-th", "data-testid": "mb-topic-head" },
      h2("span", { class: "k" }, h2("span", {}, d.board_title), h2("span", {}, C2.topicN(d.topic)), d.pages > 1 ? h2("span", { class: "r" }, C2.pageOf(d.page, d.pages)) : null),
      h2("span", { class: "h3", role: "heading", "aria-level": "3", "data-testid": "mb-topic-title" }, d.title)
    ),
    h2("div", { class: "body", "data-testid": "mb-topic" }, ...rows2),
    h2(
      "div",
      { class: "mb-reply", "data-testid": "mb-reply" },
      v.err ? h2("p", { class: "mb-err", role: "alert", "data-testid": "mb-reply-error" }, v.err) : null,
      live ? null : h2("p", { class: "mb-note" }, C2.offNetNote),
      h2("div", { class: "mb-rl" }, ta, h2("button", { ...kit.key("mbsend"), class: "pill", type: "button", "data-testid": "mb-reply-send", disabled: v.sending ? true : void 0, onclick: sendIt }, v.sending ? C2.sending : live ? C2.send : C2.hold))
    )
  ];
}
function sendReply(ctx, v) {
  if (v.sending) return;
  const body2 = v.draft.trim();
  v.err = !body2 ? C2.needBody : lengthOf(body2) > BODY_MAX ? C2.tooLong(BODY_MAX) : "";
  if (!v.err) {
    v.ref = nextRef();
    v.sending = true;
    void ctx.sendRaw("Mesh.Reply", { topic: v.topic, body: body2, ref: v.ref });
  }
  ctx.redraw();
}
function renderNew(ctx, kit, v, f) {
  const { h: h2 } = kit;
  if (!f.boards.some((b) => b.key === v.board)) v.board = f.boards[0]?.key ?? "";
  const n = lengthOf(v.title);
  const count = h2("span", { "data-testid": "mb-title-len" }, C2.len(n, TITLE_MAX));
  const submit = () => sendNew(ctx, v);
  const title = field(
    kit,
    "input",
    "mbtitle",
    v.title,
    { name: "title", type: "text", maxlength: String(TITLE_MAX), placeholder: C2.titleHint, "aria-label": C2.topicTitle, autocomplete: "off", "data-testid": "mb-new-title", disabled: v.sending ? true : void 0 },
    (x) => {
      v.title = x;
      count.textContent = C2.len(lengthOf(x), TITLE_MAX);
    }
  );
  const body2 = field(kit, "textarea", "mbbody", v.body, { name: "body", rows: "6", placeholder: C2.bodyHint, "aria-label": C2.body, "data-testid": "mb-new-body", disabled: v.sending ? true : void 0 }, (x) => {
    v.body = x;
  }, submit);
  return [
    kit.statusBar(),
    kit.head(C2.title, "mesh"),
    linkLine(kit, f, C2.newTopic),
    h2(
      "div",
      { class: "body", "data-testid": "mb-new-form" },
      h2("div", { class: "mb-lab" }, h2("span", {}, C2.board)),
      h2("div", { class: "mb-pick", role: "radiogroup", "aria-label": C2.board }, ...f.boards.map((b) => h2(
        "button",
        { ...kit.key(`mbpick-${b.key}`), type: "button", role: "radio", "aria-checked": String(b.key === v.board), class: b.key === v.board ? "on" : "", "data-testid": "mb-pick", "data-board": b.key, onclick: () => {
          v.board = b.key;
          ctx.redraw();
        } },
        h2("i", {}),
        h2("span", {}, h2("b", {}, b.title), b.description ? h2("small", {}, b.description) : null)
      ))),
      h2("div", { class: "mb-lab" }, h2("span", {}, C2.topicTitle), count),
      title,
      h2("div", { class: "mb-lab" }, h2("span", {}, C2.body)),
      body2,
      v.err ? h2("p", { class: "mb-err", role: "alert", "data-testid": "mb-new-error" }, v.err) : null,
      f.live ? null : h2("p", { class: "mb-note" }, C2.offNetNote)
    ),
    h2(
      "div",
      { class: "mb-foot" },
      h2("span", { class: "grow" }),
      h2("button", { ...kit.key("mbcancel"), class: "pill ghost", type: "button", "data-testid": "mb-cancel", onclick: () => ctx.back() }, C2.cancel),
      h2("button", { ...kit.key("mbpost"), class: "pill", type: "button", "data-testid": "mb-post-send", disabled: v.sending ? true : void 0, onclick: submit }, v.sending ? C2.sending : f.live ? C2.post : C2.hold)
    )
  ];
}
function sendNew(ctx, v) {
  if (v.sending) return;
  const title = v.title.trim(), body2 = v.body.trim();
  v.err = !title ? C2.needTitle : lengthOf(title) > TITLE_MAX ? C2.tooLong(TITLE_MAX) : !body2 ? C2.needBody : lengthOf(body2) > BODY_MAX ? C2.tooLong(BODY_MAX) : "";
  if (!v.err) {
    v.ref = nextRef();
    v.sending = true;
    void ctx.sendRaw("Mesh.Post", { board: v.board, title, body: body2, ref: v.ref });
  }
  ctx.redraw();
}
function renderEdit(ctx, kit, v, f) {
  const { h: h2 } = kit;
  const submit = () => sendEdit(ctx, v);
  const body2 = field(kit, "textarea", "mbeditbody", v.body, { name: "body", rows: "8", "aria-label": C2.body, "data-testid": "mb-edit-body", disabled: v.sending ? true : void 0 }, (x) => {
    v.body = x;
  }, submit);
  return [
    kit.statusBar(),
    kit.head(C2.title, "mesh"),
    linkLine(kit, f, C2.editHead(v.row)),
    h2(
      "div",
      { class: "body", "data-testid": "mb-edit-form" },
      h2("div", { class: "mb-lab" }, h2("span", {}, v.title)),
      body2,
      v.err ? h2("p", { class: "mb-err", role: "alert", "data-testid": "mb-edit-error" }, v.err) : null,
      f.live ? null : h2("p", { class: "mb-note" }, C2.liveOnly)
    ),
    h2(
      "div",
      { class: "mb-foot" },
      h2("span", { class: "grow" }),
      h2("button", { ...kit.key("mbcancel"), class: "pill ghost", type: "button", "data-testid": "mb-cancel", onclick: () => ctx.back() }, C2.cancel),
      h2("button", { ...kit.key("mbsave"), class: "pill", type: "button", "data-testid": "mb-save", disabled: v.sending || !f.live ? true : void 0, onclick: submit }, v.sending ? C2.sending : C2.save)
    )
  ];
}
function sendEdit(ctx, v) {
  if (v.sending) return;
  const body2 = v.body.trim();
  if (body2 && body2 === v.was.trim()) {
    ctx.back();
    return;
  }
  v.err = !body2 ? C2.needBody : lengthOf(body2) > BODY_MAX ? C2.tooLong(BODY_MAX) : "";
  if (!v.err) {
    v.ref = nextRef();
    v.sending = true;
    void ctx.sendRaw("Mesh.Edit", { topic: v.topic, row: v.row, body: body2, ref: v.ref });
  }
  ctx.redraw();
}
function renderConfirm(ctx, kit, v) {
  const { h: h2 } = kit;
  const go2 = () => {
    if (v.sending) return;
    v.ref = nextRef();
    v.sending = true;
    v.err = "";
    if (v.what === "delete") void ctx.sendRaw("Mesh.Delete", { topic: v.topic, row: v.row, ref: v.ref });
    else void ctx.sendRaw("Mesh.Drop", { id: v.id, ref: v.ref });
    ctx.redraw();
  };
  const word2 = v.what === "delete" ? C2.takeDown : C2.drop;
  return [
    kit.statusBar(),
    kit.head(C2.title, "mesh"),
    h2(
      "div",
      { class: "body", "data-testid": "mb-confirm", "data-what": v.what },
      kit.sec(v.what === "delete" ? C2.takeDownQ(v.row) : C2.dropQ),
      h2("div", { class: "mb-quote" }, h2("b", {}, v.title), h2("p", {}, v.text)),
      h2("p", { class: "mb-note" }, v.what === "delete" ? C2.takeDownWhy : C2.dropWhy),
      v.err ? h2("p", { class: "mb-err", role: "alert", "data-testid": "mb-confirm-error" }, v.err) : null
    ),
    h2(
      "div",
      { class: "mb-foot" },
      h2("span", { class: "grow" }),
      h2("button", { ...kit.key("mbcancel"), class: "pill ghost", type: "button", "data-testid": "mb-cancel", onclick: () => ctx.back() }, C2.cancel),
      h2("button", { ...kit.key("mbconfirm"), class: "pill", type: "button", "data-testid": "mb-confirm-go", disabled: v.sending ? true : void 0, onclick: go2 }, v.sending ? C2.sending : word2)
    )
  ];
}
var CSS3 = `
.wp .mb-link{display:flex;align-items:center;gap:8px;min-height:30px;padding:0 12px;flex:none;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim);border-bottom:1px dashed var(--wp-faint)}
.wp .mb-link b{font-weight:400;color:var(--wp-lcd-hi);letter-spacing:.08em;text-transform:none}
.wp .mb-link .r{margin-left:auto;letter-spacing:.04em;text-transform:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.wp .mb-hb{width:44px;height:44px;display:grid;place-items:center;flex:none}
.wp .mb-plus{font-size:22px;line-height:1;color:var(--wp-lcd-hi)}
.wp .mb-seg{display:flex;gap:4px;padding:8px 12px 6px;flex:none;overflow-x:auto;scrollbar-width:none}
.wp .mb-seg button{flex:1 0 auto;min-height:44px;padding:0 6px;font-size:12px;text-align:center;text-transform:uppercase;letter-spacing:.04em;border:1px solid var(--wp-faint);white-space:nowrap}
.wp .mb-seg button.on{background:var(--wp-lcd);color:var(--wp-lcd-bg);border-color:var(--wp-lcd);text-shadow:none}
.wp .mb-box{display:flex;align-items:center;gap:10px;margin:6px 0 2px;padding:6px 10px;min-height:44px;border:1px dashed var(--wp-lcd-hi);font-size:13px}
.wp .mb-box .st{flex:none;font-size:12px;letter-spacing:.12em;text-transform:uppercase;padding:1px 5px;border:1px solid currentColor}
.wp .mb-box .st.held,.wp .mb-box .st.bounced{color:var(--wp-dim)}
.wp .mb-box .tx{flex:1;min-width:0;display:flex;flex-direction:column}
.wp .mb-box .tx span,.wp .mb-box .tx small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .mb-box .tx small{font-size:12px;color:var(--wp-dim)}
.wp .mb-post{display:block;width:100%;min-height:44px;padding:8px 0 9px;border-bottom:1px dashed var(--wp-faint);text-align:left}
.wp .mb-post.unread{box-shadow:inset 3px 0 0 var(--wp-lcd-hi);padding-left:8px}
.wp .mb-post .meta{display:flex;gap:7px;align-items:center;font-size:12px;color:var(--wp-dim);min-width:0}
.wp .mb-post .meta .n{color:var(--wp-lcd-hi);font-variant-numeric:tabular-nums}
.wp .mb-post .meta .when{margin-left:auto;font-variant-numeric:tabular-nums;white-space:nowrap}
.wp .mb-post .h4{display:block;margin:3px 0 1px;font-size:15px;color:var(--wp-lcd-hi);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .mb-old .mb-post .h4{color:var(--wp-lcd)}
.wp .mb-post .p{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13px;color:var(--wp-dim);overflow-wrap:anywhere}
.wp .mb-post .p b{font-weight:400;color:var(--wp-lcd)}
.wp .mb-post .p.gone,.wp .mb-row p.gone{font-style:italic;color:var(--wp-faint)}
.wp .mb-tag{flex:none;font-size:12px;letter-spacing:.12em;text-transform:uppercase;padding:0 5px;background:var(--wp-lcd-hi);color:var(--wp-lcd-bg);text-shadow:none}
.wp .mb-tag.y{background:none;color:var(--wp-lcd-hi);border:1px solid var(--wp-lcd-hi)}
.wp .mb-tag.m{background:none;color:var(--wp-dim);border:1px dashed var(--wp-dim)}
.wp .mb-th{flex:none;padding:8px 12px 6px;border-bottom:1px solid var(--wp-dim)}
.wp .mb-th .k{display:flex;gap:8px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-dim)}
.wp .mb-th .k .r{margin-left:auto;letter-spacing:.04em;text-transform:none}
.wp .mb-th .h3{display:block;margin:2px 0 0;font-size:18px;color:var(--wp-lcd-hi);letter-spacing:.02em;overflow-wrap:anywhere}
.wp .mb-row{padding:8px 0;border-bottom:1px dashed var(--wp-faint)}
.wp .mb-row .h{display:flex;gap:8px;align-items:center;min-height:22px;font-size:12px;color:var(--wp-dim)}
.wp .mb-row .h .num{min-width:22px;color:var(--wp-lcd-hi);font-variant-numeric:tabular-nums}
.wp .mb-row .h .who{color:var(--wp-lcd);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.wp .mb-row .h .when{margin-left:auto;font-variant-numeric:tabular-nums;white-space:nowrap}
.wp .mb-row p{margin:3px 0 0 30px;font-size:13px;line-height:1.38;white-space:pre-wrap;overflow-wrap:anywhere}
.wp .mb-row.unread .h .num::before{content:"";display:inline-block;width:5px;height:5px;margin-right:4px;vertical-align:2px;background:var(--wp-lcd-hi)}
.wp .mb-row .own{display:flex;gap:2px;margin:2px 0 -6px 24px}
.wp .mb-row.pend{border-bottom:0;border-left:2px solid var(--wp-lcd-hi);padding-left:8px;margin-top:6px}
.wp .mb-row.pend p{margin-left:0}
.wp .mb-reply{flex:none;display:flex;flex-direction:column;gap:6px;padding:8px 12px;border-top:1px solid var(--wp-dim)}
.wp .mb-rl{display:flex;gap:8px;align-items:stretch}
.wp .mb-field{flex:1;min-width:0;width:100%;min-height:44px;padding:6px 8px;font:inherit;font-size:13px;color:var(--wp-lcd);border:1px solid var(--wp-faint);border-radius:0;background:color-mix(in srgb,var(--wp-lcd-bg2) 70%,transparent);resize:none}
.wp .mb-field::placeholder{color:var(--wp-faint);opacity:1}
.wp .mb-field:focus{outline:none;border-color:var(--wp-lcd-hi)}
.wp .mb-field.tall{min-height:120px;resize:vertical}
.wp .mb-reply .mb-field.tall{min-height:44px;height:56px}
.wp .mb-field:disabled{opacity:.6}
.wp .mb-lab{display:flex;justify-content:space-between;margin:12px 0 4px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-dim)}
.wp .mb-lab span:last-child{letter-spacing:.04em;font-variant-numeric:tabular-nums}
.wp .mb-pick{display:flex;flex-direction:column;gap:6px}
.wp .mb-pick button{display:grid;grid-template-columns:18px 1fr;gap:8px;align-items:start;min-height:44px;padding:6px 8px;border:1px solid var(--wp-faint);text-align:left}
.wp .mb-pick button i{display:block;width:12px;height:12px;margin-top:3px;border:1px solid var(--wp-lcd)}
.wp .mb-pick button.on{border-color:var(--wp-lcd-hi)}
.wp .mb-pick button.on i{background:var(--wp-lcd-hi);box-shadow:0 0 5px var(--wp-lcd-hi)}
.wp .mb-pick b{font-weight:400;font-size:14px;color:var(--wp-lcd-hi)}
.wp .mb-pick small{display:block;font-size:12px;color:var(--wp-dim)}
.wp .mb-foot{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;font-size:12px;border-top:1px solid var(--wp-dim)}
.wp .mb-foot .grow{flex:1}
.wp .mb-foot .faint{color:var(--wp-faint);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.wp .mb-acts{display:flex;justify-content:flex-end}
.wp .mb-pager{display:flex;align-items:center;gap:8px;padding:8px 0;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .mb-pager .grow{flex:1;text-align:center}
.wp .mb-pager button:disabled{opacity:.4}
.wp .mb-note{margin:10px 0 0;font-size:12px;color:var(--wp-dim)}
.wp .mb-err{margin:6px 0 0;font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .mb-quote{margin:8px 0;padding:8px 10px;border-left:2px solid var(--wp-lcd-hi);font-size:13px}
.wp .mb-quote b{font-weight:400;color:var(--wp-lcd-hi)}
.wp .mb-quote p{margin:4px 0 0;white-space:pre-wrap;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
.wp .mb-own{display:block;margin:14px auto 0}
`;
function onFeed(ctx, wasLive) {
  const f = feedFor(ctx);
  const v = ctx.top();
  const back = !!f && !f.error && f.live && !wasLive;
  if (back && v?.screen === "topic" && v.data?.error) {
    v.data = null;
    read(ctx, v.topic, v.page);
  } else if (back && v?.screen === "feed" && v.tab !== "latest" && v.data?.error) {
    v.data = null;
    list2(ctx, v.tab, v.page);
  }
  if (f && !f.error && v?.screen === "topic" && v.data && !v.data.error && v.data.page === v.data.pages) {
    const d = v.data;
    const shown = Math.max(0, ...d.posts.map((p) => p.row));
    const newest = Math.max(0, ...f.posts.filter((p) => p.topic === v.topic).map((p) => p.row));
    const changed = f.posts.some((p) => p.topic === v.topic && d.posts.some((q) => q.row === p.row && (!p.clipped && q.text !== p.text || q.deleted !== p.deleted)));
    if (newest > shown || changed || d.live !== f.live) read(ctx, v.topic, v.page);
  } else if (f && !f.error && v?.screen === "feed" && v.tab !== "latest" && v.data && !v.data.error) {
    const b = f.boards.find((x) => x.key === v.tab);
    const last = Math.max(0, ...v.data.topics.map((t) => t.last));
    if (b && (b.last > last || b.topics !== v.data.total || v.data.live !== f.live)) list2(ctx, v.tab, v.page);
  }
  ctx.redraw();
}
function onResult(ctx, r) {
  const views = ctx.views();
  const v = r.ref ? views.find((x) => "ref" in x && x.ref === r.ref) : void 0;
  if (!v) {
    if (!r.ref && r.text && views.length) ctx.toast(C2.title, r.text);
    return;
  }
  v.sending = false;
  v.ref = "";
  if (!r.ok) {
    v.err = r.text || C2.noSignal;
    ctx.redraw();
    return;
  }
  v.err = "";
  if (r.text) ctx.toast(C2.title, r.text);
  if (v.screen === "topic") {
    v.draft = "";
    read(ctx, v.topic);
    ctx.redraw();
    return;
  }
  const onTop = isTop(ctx, v);
  if (v.screen === "new") {
    if (onTop) ctx.back();
    if (r.status === "posted" && r.topic) openTopic(ctx, r.topic, v.title.trim());
    return;
  }
  if (v.screen === "edit") {
    if (onTop) ctx.back();
    const t = ctx.top();
    if (t?.screen === "topic") read(ctx, t.topic, t.page);
    return;
  }
  if (v.screen === "confirm") {
    if (onTop) ctx.back();
    const t = ctx.top();
    if (v.what === "delete" && t?.screen === "topic" && t.topic === v.topic) {
      if (r.gone) ctx.back();
      else read(ctx, t.topic, t.page);
    }
  }
}
var KEYS = ["board", "mesh"];
var app3 = {
  keys: KEYS,
  title: C2.title,
  supports: ["Mesh 1"],
  inbound: ["Mesh.Feed", "Mesh.Board", "Mesh.Topic", "Mesh.Result"],
  css: CSS3,
  restorable: true,
  open(ctx) {
    ctx.push("feed", { tab: "latest", page: 1, data: null });
    ask2(ctx);
    return true;
  },
  render(ctx, kit, view) {
    const v = view;
    const a = appOf4(ctx, KEYS);
    if (a?.state === "stopped") return stoppedScreen2(ctx, kit, a);
    const f = feedFor(ctx);
    const sid = ctx.sid ?? "";
    if (!f || f.error) {
      if (sid && Date.now() - (asked.get(sid) ?? 0) > ASK.stale && !retries.has(sid)) ask2(ctx);
      const waiting2 = !f && (retries.has(sid) || (tries.get(sid) ?? 0) < 3);
      return [kit.statusBar(), kit.head(C2.title, "mesh"), kit.h(
        "div",
        { class: "body", "data-testid": "mb-feed" },
        f ? kit.state(C2.noSignal, f.error, "mb-reason") : kit.state(waiting2 ? C2.loading : C2.noSignal, "", "mb-waiting", waiting2),
        ownPanel(ctx, kit)
      )];
    }
    if (v.screen === "topic") return renderTopic(ctx, kit, v, f);
    if (v.screen === "new") return renderNew(ctx, kit, v, f);
    if (v.screen === "edit") return renderEdit(ctx, kit, v, f);
    if (v.screen === "confirm") return renderConfirm(ctx, kit, v);
    return renderFeed(ctx, kit, v, f);
  },
  receive(ctx, pkg, data) {
    const sid = ctx.sid;
    if (!sid) return;
    const p = pkg.toLowerCase();
    if (p === "mesh.feed") {
      const f = feedOf2(data);
      if (!f) return;
      const wasLive = feeds.get(sid)?.live ?? false;
      feeds.set(sid, f);
      const t = retries.get(sid);
      if (t) {
        clearTimeout(t);
        retries.delete(sid);
      }
      if (ctx.views().length) onFeed(ctx, wasLive);
    } else if (p === "mesh.board") {
      const b = boardPageOf(data);
      if (!b) return;
      const v = [...ctx.views()].reverse().find((x) => x.screen === "feed" && x.tab === b.board);
      if (v) {
        v.data = b;
        v.page = b.page;
        if (isTop(ctx, v)) ctx.redraw();
      }
    } else if (p === "mesh.topic") {
      const t = topicOf(data);
      if (!t) return;
      const v = [...ctx.views()].reverse().find((x) => x.screen === "topic" && x.topic === t.topic);
      if (v) {
        v.data = t;
        v.page = t.page;
        v.title = t.title || v.title;
        if (isTop(ctx, v)) ctx.redraw();
      }
    } else if (p === "mesh.result") {
      const r = meshResultOf(data);
      if (r) onResult(ctx, r);
    }
  }
};

// src/apps/radio.ts
var isObj3 = (x) => !!x && typeof x === "object" && !Array.isArray(x);
var str4 = (x) => typeof x === "string" ? x : typeof x === "number" ? String(x) : "";
var num3 = (x) => typeof x === "number" && Number.isFinite(x) ? x : Number(x) || 0;
var bool3 = (x) => x === true || x === 1;
var CIPHERS = ["none", "standard", "advanced", "military"];
var cipherOf = (x) => CIPHERS.includes(x) ? x : "none";
function stateOf(d) {
  if (!isObj3(d) || typeof d.tuned !== "string") return null;
  return {
    handle: str4(d.handle),
    module: str4(d.module),
    channels: Math.max(1, Math.floor(num3(d.channels)) || 1),
    encryption: cipherOf(d.encryption),
    tuned: str4(d.tuned),
    listen: Array.isArray(d.listen) ? d.listen.filter(isObj3).map((l) => ({ freq: str4(l.freq), live: bool3(l.live) })).filter((l) => l.freq) : [],
    common: Array.isArray(d.common) ? d.common.map(str4).filter(Boolean) : [],
    keys: Array.isArray(d.keys) ? d.keys.filter(isObj3).map((k) => ({
      key: str4(k.key),
      label: str4(k.label),
      cipher: cipherOf(k.cipher),
      heard: k.heard === "garbled" || k.heard === "static" ? k.heard : "clear",
      send: k.send === void 0 ? true : bool3(k.send)
    })).filter((k) => k.key) : [],
    linked: d.linked === void 0 ? true : bool3(d.linked),
    nameCost: str4(d.name_cost)
  };
}
function lineOf(d) {
  if (!isObj3(d)) return null;
  const text = str4(d.text).replace(/[\u0000-\u001f]+/g, " ");
  if (!text.trim() || !str4(d.freq)) return null;
  const how = d.how === "faint" || d.how === "garbled" || d.how === "static" ? d.how : "clear";
  return { freq: str4(d.freq), from: str4(d.from).replace(/[\u0000-\u001f]+/g, " "), text, how, me: bool3(d.me), when: num3(d.when) || Math.floor(Date.now() / 1e3) };
}
var C3 = {
  title: "Radio",
  loading: "Loading",
  noAnswer: "Your wristpad doesn't answer.",
  noApp: "Your wristpad has no radio module fitted.",
  // main
  onAir: "On air as",
  noLink: "No NetSat link",
  shortRange: "short range only",
  enc: (c2) => c2 === "none" ? "No encryption" : `${c2[0].toUpperCase()}${c2.slice(1)} encryption`,
  chan: (i) => `Ch ${i}`,
  tx: "TX",
  rx: "RX",
  free: "free",
  channelsLabel: (used, total) => `Channels ${used} of ${total} in use. Open the frequency list`,
  keysHeard: "Keys, always heard:",
  heard: "Heard",
  nothingHeard: "Nothing heard yet. Live radio is never stored: lines show here as your pad picks them up.",
  pm: "PM",
  you: "you",
  how: { faint: "breaking up", garbled: "partly garbled", static: "static" },
  transmitOn: (f) => `Transmit on ${f}`,
  say: "Say something",
  send: "Send",
  sending: "Sending",
  cantEncode: (k) => `Your pad can't encode ${k}. Tune to another frequency to transmit.`,
  frequencies: "Frequencies",
  command: "Radio command",
  offFine: "Live radio is never stored. Off NetSat a signal only carries so far, and it breaks up with distance.",
  // tune
  channels: "Channels",
  common: "Common",
  tuned: "Tuned",
  listening: "Listening",
  saved: "Saved",
  savedWhy: "Saved, no free channel",
  tune: "Tune",
  listen: "Listen",
  drop: "Drop",
  encrypted: "Encrypted",
  noKeys: "No encrypted frequencies. Make one with newfreq, or have someone share theirs.",
  open: "Open",
  heardWord: { clear: "Clear", garbled: "Partly garbled", static: "Static" },
  tuneFine: "You transmit only on the tuned frequency. A multi-channel module listens to several common frequencies at once; your encrypted keys are always heard and never take up a channel.",
  // key
  encFreq: "Encrypted frequency",
  cipher: "Cipher",
  yourPad: "Your pad",
  hearsAs: "You hear it",
  noEncode: (k, heard) => `Your pad can't encode ${k}, and you hear it ${heard === "static" ? "as static" : "partly garbled"}. A better encryption module clears it.`,
  lastHeard: "Last heard",
  nothingOnKey: "Nothing heard on it yet.",
  share: "Share",
  forget: "Forget",
  shareTo: (k) => `Share ${k} to`,
  shareHint: "Their on-air name or radio id. The key goes to them as mail.",
  needWho: "Who do you want to share it with?",
  keyFine: "Sharing gives someone the key; they still need the hardware to hear it clearly.",
  forgetQ: (k) => `Forget the ${k} key?`,
  forgetWhy: "Your pad stops hearing it. Only someone sharing it again brings it back.",
  cancel: "Cancel",
  gone: "You no longer hold this key.",
  // command field
  commandHint: "Typed on your pad as a Radio command. Its reply shows in the main window.",
  commandEx: [
    ["pm <name> = <words>", "A private line to one person, live only."],
    ["newfreq <name>", "An encrypted frequency of your own, at your pad's encryption."],
    ["name <new name>", "Change the name you go on air as."]
  ],
  nameFree: "Your first change of on-air name is free.",
  nameCost: (c2) => `Changing your on-air name costs ${c2}; the game asks you to confirm.`,
  typed: "Typed on your pad. Its reply is in the main window.",
  needLine: "Type a Radio command.",
  type: "Type it",
  // stopped
  stopped: "Program stopped",
  stoppedWhy: (t) => `The ${t} program is stopped.`,
  run: (t) => `Run ${t}`,
  runningNow: "Running now",
  stop: "Stop",
  nothingRunning: "Nothing else is running."
};
var states2 = /* @__PURE__ */ new Map();
var errors = /* @__PURE__ */ new Map();
var logs = /* @__PURE__ */ new Map();
var asked2 = /* @__PURE__ */ new Map();
var follow = /* @__PURE__ */ new Map();
var runs = /* @__PURE__ */ new Map();
var later = /* @__PURE__ */ new Map();
var timer3 = (f, ms) => {
  const t = setTimeout(f, ms);
  t.unref?.();
  return t;
};
var LOG_MAX = 60;
var WINDOW = 2100;
var ACTION_WAIT = 45e3;
function ask3(ctx) {
  const sid = ctx.sid;
  if (!sid) return;
  const was = later.get(sid);
  if (was) {
    clearTimeout(was);
    later.delete(sid);
  }
  const wait2 = WINDOW - (Date.now() - (asked2.get(sid) ?? 0));
  if (wait2 > 0) {
    later.set(sid, timer3(() => {
      later.delete(sid);
      if (ctx.views().length) ask3(ctx);
    }, wait2));
    return;
  }
  asked2.set(sid, Date.now());
  void ctx.send("RadioGet", {});
}
var pending = /* @__PURE__ */ new WeakMap();
var waits = /* @__PURE__ */ new WeakMap();
function sent(ctx, v, action) {
  pending.set(v, action);
  const t0 = waits.get(v);
  if (t0) clearTimeout(t0);
  waits.set(v, timer3(() => {
    if (pending.get(v)) {
      pending.delete(v);
      clear(v);
      v.err = C3.noAnswer;
      if (ctx.top() === v) ctx.redraw();
    }
  }, ACTION_WAIT));
}
function clear(v) {
  if (v.screen === "radio" || v.screen === "radio-cmd") v.sending = false;
  else v.sending = "";
}
var appOf5 = (ctx) => {
  try {
    return ctx.status().apps.find((a) => a.key === "radio") ?? null;
  } catch {
    return null;
  }
};
var liveListen = (s) => s.listen.filter((l) => l.live).map((l) => l.freq);
var keyOf = (s, k) => s.keys.find((x) => x.key.toLowerCase() === k.toLowerCase()) ?? null;
var carets = /* @__PURE__ */ new Map();
function field2(kit, id, value, set, go2, attrs = {}) {
  const input = kit.h("input", { ...kit.key(id), id, class: "rd-input", type: "text", autocomplete: "off", spellcheck: "false", "data-testid": id, ...attrs });
  input.value = value;
  input.addEventListener("input", () => {
    set(input.value);
    carets.set(id, input.selectionStart ?? input.value.length);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      go2();
    }
  });
  const at = carets.get(id);
  if (at !== void 0) queueMicrotask(() => {
    if (input.ownerDocument.activeElement === input) try {
      input.setSelectionRange(at, at);
    } catch {
    }
  });
  return input;
}
function header(ctx, kit, title = C3.title, keys = ["tune", "cmd"]) {
  const head5 = kit.head(title, glyphOf("radio"));
  for (const k of keys) {
    const label2 = k === "tune" ? C3.frequencies : C3.command;
    head5.append(kit.h("button", {
      ...kit.key(`rd-h-${k}`),
      class: "rd-hb",
      type: "button",
      "data-testid": `rd-${k}-key`,
      "aria-label": label2,
      title: label2,
      onclick: () => k === "tune" ? ctx.push("radio-tune", { sending: "", err: "" }) : openCmd(ctx, "")
    }, k === "tune" ? kit.icon("list") : kit.h("span", { class: "rd-plus", "aria-hidden": "true" }, "+")));
  }
  return head5;
}
var openCmd = (ctx, line) => ctx.push("radio-cmd", { line, sending: false, err: "", done: "" });
function summary2(kit, s) {
  const { h: h2 } = kit;
  return s.linked ? h2("div", { class: "rd-sum", "data-testid": "rd-sum" }, h2("span", { class: "rd-lamp", "aria-hidden": "true" }), h2("span", {}, C3.onAir), h2("b", { "data-testid": "rd-handle" }, s.handle), h2("span", { class: "rd-r", "data-testid": "rd-enc" }, C3.enc(s.encryption))) : h2("div", { class: "rd-sum", "data-testid": "rd-sum" }, h2("span", { class: "rd-lamp off", "aria-hidden": "true" }), h2("span", { "data-testid": "rd-nolink" }, C3.noLink), h2("span", { class: "rd-r" }, C3.shortRange));
}
function strip(ctx, kit, s) {
  const { h: h2 } = kit;
  const slots = [s.tuned, ...liveListen(s)].slice(0, s.channels);
  while (slots.length < s.channels) slots.push("");
  const used = slots.filter(Boolean).length;
  return h2(
    "div",
    { class: "rd-chan", role: "group", "aria-label": C3.channelsLabel(used, s.channels), "data-testid": "rd-chan", style: `--rd-n:${Math.min(4, s.channels)}` },
    ...slots.map((f, i) => h2("button", {
      ...kit.key(`rd-ch${i}`),
      type: "button",
      class: `rd-slot${i === 0 ? " tx" : ""}${f ? "" : " free"}`,
      "data-testid": "rd-slot",
      onclick: () => ctx.push("radio-tune", { sending: "", err: "" })
    }, h2("span", { class: "rd-c" }, C3.chan(i + 1), h2("i", {}, i === 0 ? C3.tx : f ? C3.rx : "")), h2("b", {}, f || C3.free)))
  );
}
function heardItems(ctx, sid, only = "") {
  const lines = (logs.get(sid) ?? []).filter((l) => !only || l.freq.toLowerCase() === only.toLowerCase());
  let pms = [];
  if (!only) {
    try {
      pms = ctx.notes().filter((n) => n.kind === "pm").map((n) => ({ freq: C3.pm, from: "", text: noteBody({ kind: "pm", text: n.text }), how: "clear", me: false, when: n.when }));
    } catch {
    }
  }
  return [...lines, ...pms].sort((a, b) => a.when - b.when);
}
function logList(kit, items, testid = "rd-log") {
  const { h: h2 } = kit;
  return h2("ul", { class: "rd-log", "data-testid": testid, "aria-live": "off" }, ...items.map((l) => h2(
    "li",
    {
      class: `rd-li${l.me ? " me" : ""}${l.how !== "clear" ? " lost" : ""}${l.freq === C3.pm ? " pm" : ""}`,
      "data-testid": "rd-line",
      "data-how": l.how
    },
    h2("span", { class: `rd-f${l.freq.startsWith("$") ? " e" : ""}` }, `[${l.freq}]`),
    h2("span", { class: "rd-m" }, l.from ? h2("b", {}, l.from) : null, l.from ? ": " : "", l.text),
    h2("span", { class: "rd-ago" }, [l.me ? C3.you : "", C3.how[l.how] ?? "", l.when ? kit.ago(l.when) : ""].filter(Boolean).join(" \xB7 "))
  )));
}
function renderMain(ctx, kit, v, s) {
  const { h: h2 } = kit;
  const sid = ctx.sid ?? "";
  const items = heardItems(ctx, sid).slice(-LOG_MAX);
  const k = s.tuned.startsWith("$") ? keyOf(s, s.tuned) : null;
  const blocked = k && !k.send ? C3.cantEncode(k.key) : "";
  const go2 = () => {
    if (v.sending || blocked) return;
    const t = v.draft.trim();
    if (!t) return;
    v.sending = true;
    v.err = "";
    void ctx.send("RadioSay", { text: t });
    sent(ctx, v, "radiosay");
    ctx.redraw();
  };
  const input = field2(kit, "rd-say", v.draft, (x) => {
    v.draft = x;
  }, go2, { maxlength: "1000", placeholder: C3.say, "aria-label": C3.transmitOn(s.tuned) });
  const body2 = h2(
    "div",
    { class: "body rd-body", "data-testid": "rd-main" },
    kit.sec(C3.heard, items.length || void 0),
    items.length ? logList(kit, items) : h2("p", { class: "rd-fine", "data-testid": "rd-quiet" }, C3.nothingHeard),
    !s.linked ? h2("p", { class: "rd-fine" }, C3.offFine) : null
  );
  body2.addEventListener("scroll", () => {
    follow.set(sid, body2.scrollTop + body2.clientHeight >= body2.scrollHeight - 12);
  });
  queueMicrotask(() => {
    if (follow.get(sid) !== false) body2.scrollTop = body2.scrollHeight;
  });
  return [
    kit.statusBar(),
    header(ctx, kit),
    summary2(kit, s),
    strip(ctx, kit, s),
    s.keys.length ? h2("div", { class: "rd-keys", "data-testid": "rd-keys" }, h2("span", {}, C3.keysHeard), ...s.keys.map((x) => h2("button", {
      ...kit.key(`rd-k-${x.key}`),
      type: "button",
      class: "rd-k",
      "data-testid": "rd-key-chip",
      onclick: () => openKey(ctx, x.key)
    }, x.key))) : null,
    body2,
    v.err || blocked ? h2("p", { class: "rd-err", role: "alert", "data-testid": "rd-error" }, v.err || blocked) : null,
    h2(
      "div",
      { class: "rd-tx" },
      h2("label", { class: "rd-field", for: "rd-say" }, h2("small", {}, C3.transmitOn(s.tuned)), input),
      h2("button", { ...kit.key("rd-send"), class: "pill rd-send", type: "button", "data-testid": "rd-send", disabled: v.sending || !!blocked ? true : void 0, onclick: go2 }, v.sending ? `${C3.sending}\u2026` : C3.send)
    )
  ].filter((x) => !!x);
}
function renderTune(ctx, kit, v, s) {
  const { h: h2 } = kit;
  const live = liveListen(s);
  const idle = s.listen.filter((l) => !l.live).map((l) => l.freq);
  const used = 1 + live.length;
  const free = s.channels - used;
  const tune = (freq, mode) => {
    if (v.sending) return;
    v.sending = `${mode}:${freq}`;
    v.err = "";
    void ctx.send("RadioTune", { freq, mode });
    sent(ctx, v, "radiotune");
    ctx.redraw();
  };
  const busy = !!v.sending;
  const pill = (label2, freq, mode, ghost = true) => h2("button", {
    ...kit.key(`rd-${mode}-${freq}`),
    class: `pill${ghost ? " ghost" : ""} rd-p`,
    type: "button",
    "data-testid": `rd-${mode}`,
    "data-freq": freq,
    "aria-label": `${label2} ${freq}`,
    disabled: busy ? true : void 0,
    onclick: () => tune(freq, mode)
  }, v.sending === `${mode}:${freq}` ? `${label2}\u2026` : label2);
  const rows2 = s.common.map((f) => {
    const tx = f === s.tuned, rx = live.includes(f), saved = idle.includes(f);
    const badge = tx ? h2("span", { class: "rd-st tx" }, C3.tuned) : rx ? h2("span", { class: "rd-st" }, C3.listening) : saved ? h2("span", { class: "rd-st warn", title: C3.savedWhy }, C3.saved) : null;
    const acts = [];
    if (!tx) {
      if (rx || saved) acts.push(pill(C3.drop, f, "drop"));
      else if (s.channels > 1 && free > 0) acts.push(pill(C3.listen, f, "listen"));
      acts.push(pill(C3.tune, f, "tune"));
    }
    return h2(
      "div",
      { class: `rd-freq${tx ? " cur" : ""}`, "data-testid": "rd-freq", "data-freq": f, "data-state": tx ? "tuned" : rx ? "listening" : saved ? "saved" : "off" },
      h2("span", { class: "rd-nm" }, h2("span", {}, f), badge),
      h2("span", { class: "rd-acts" }, ...acts)
    );
  });
  return [
    kit.statusBar(),
    header(ctx, kit, C3.frequencies, ["cmd"]),
    h2("div", { class: "rd-sum" }, h2("span", {}, s.module || C3.title), h2("span", { class: "rd-r" }, `${C3.channels} `, h2("b", { "data-testid": "rd-used" }, `${used} / ${s.channels}`))),
    h2(
      "div",
      { class: "body rd-body", "data-testid": "rd-tune" },
      v.err ? h2("p", { class: "rd-err", role: "alert", "data-testid": "rd-error" }, v.err) : null,
      kit.sec(C3.common, s.common.length),
      h2("div", { class: "rd-list" }, ...rows2),
      kit.sec(C3.encrypted, s.keys.length || void 0),
      ...s.keys.length ? s.keys.map((k) => h2(
        "div",
        { class: `rd-freq${k.key === s.tuned ? " cur" : ""}`, "data-testid": "rd-keyrow", "data-freq": k.key },
        h2(
          "span",
          { class: "rd-nm" },
          h2("span", {}, k.key),
          k.label ? h2("small", {}, k.label) : null,
          k.key === s.tuned ? h2("span", { class: "rd-st tx" }, C3.tuned) : null,
          h2("span", { class: `rd-st${k.heard === "clear" ? "" : " warn"}` }, C3.heardWord[k.heard])
        ),
        h2("span", { class: "rd-acts" }, h2("button", { ...kit.key(`rd-open-${k.key}`), class: "pill ghost rd-p", type: "button", "data-testid": "rd-open", "aria-label": `${C3.open} ${k.key}`, onclick: () => openKey(ctx, k.key) }, C3.open))
      )) : [h2("p", { class: "rd-fine", "data-testid": "rd-nokeys" }, C3.noKeys)],
      h2("p", { class: "rd-fine" }, C3.tuneFine)
    )
  ].filter((x) => !!x);
}
var openKey = (ctx, key) => ctx.push("radio-key", { key, who: "", sharing: false, forgetting: false, sending: "", err: "", done: "" });
function renderKey(ctx, kit, v, s) {
  const { h: h2 } = kit;
  const k = keyOf(s, v.key);
  if (!k) return [kit.statusBar(), header(ctx, kit, C3.encFreq, []), h2("div", { class: "body rd-body", "data-testid": "rd-key" }, kit.state(C3.gone, "", "rd-gone"))];
  const busy = !!v.sending;
  const cmd = (line, what) => {
    if (busy) return;
    v.sending = what;
    v.err = "";
    v.done = "";
    void ctx.send("RadioCommand", { line });
    sent(ctx, v, "radiocommand");
    ctx.redraw();
  };
  const share = () => {
    const who = v.who.trim();
    if (!who) {
      v.err = C3.needWho;
      ctx.redraw();
      return;
    }
    cmd(`share ${k.key} to ${who}`, "share");
  };
  const tune = () => {
    if (busy) return;
    v.sending = "tune";
    v.err = "";
    v.done = "";
    void ctx.send("RadioTune", { freq: k.key, mode: "tune" });
    sent(ctx, v, "radiotune");
    ctx.redraw();
  };
  const last = heardItems(ctx, ctx.sid ?? "", k.key).slice(-3);
  const act3 = (id, label2, icon2, on, f, dis = false) => h2("button", {
    ...kit.key(`rd-a-${id}`),
    type: "button",
    class: `rd-act${on ? " on" : ""}`,
    "data-testid": `rd-${id}`,
    disabled: busy || dis ? true : void 0,
    onclick: f
  }, kit.icon(icon2), v.sending === id ? `${label2}\u2026` : label2);
  const out = [kit.statusBar(), header(ctx, kit, C3.encFreq, []), h2(
    "div",
    { class: "body rd-body", "data-testid": "rd-key" },
    h2("section", { class: "rd-kc" }, h2("span", { class: "rd-s" }, C3.encFreq), h2("span", { class: "rd-kk", "data-testid": "rd-key-name" }, k.key), k.label ? h2("span", { class: "rd-s" }, k.label) : null),
    h2(
      "dl",
      { class: "rd-kv" },
      h2("div", {}, h2("dt", {}, C3.cipher), h2("dd", { "data-testid": "rd-cipher" }, C3.enc(k.cipher))),
      h2("div", {}, h2("dt", {}, C3.yourPad), h2("dd", { class: k.send ? "" : "bad", "data-testid": "rd-pad" }, C3.enc(s.encryption))),
      h2("div", {}, h2("dt", {}, C3.hearsAs), h2("dd", { "data-testid": "rd-heard" }, C3.heardWord[k.heard]))
    ),
    !k.send ? h2("div", { class: "rd-warn", "data-testid": "rd-warn" }, kit.icon("lock"), h2("span", {}, C3.noEncode(k.key, k.heard))) : null,
    kit.sec(C3.lastHeard),
    last.length ? logList(kit, last, "rd-keylog") : h2("p", { class: "rd-fine" }, C3.nothingOnKey),
    v.err ? h2("p", { class: "rd-err", role: "alert", "data-testid": "rd-error" }, v.err) : null,
    v.done ? h2("p", { class: "rd-done", role: "status", "data-testid": "rd-done" }, v.done) : null,
    v.forgetting ? h2(
      "div",
      { class: "rd-confirm", "data-testid": "rd-forget-confirm" },
      h2("p", { class: "rd-q" }, C3.forgetQ(k.key)),
      h2("p", { class: "rd-fine" }, C3.forgetWhy),
      h2(
        "div",
        { class: "rd-two" },
        h2("button", { ...kit.key("rd-fcancel"), class: "pill ghost", type: "button", "data-testid": "rd-forget-cancel", onclick: () => {
          v.forgetting = false;
          ctx.redraw();
        } }, C3.cancel),
        h2("button", { ...kit.key("rd-fgo"), class: "pill", type: "button", "data-testid": "rd-forget-go", disabled: busy ? true : void 0, onclick: () => cmd(`forget ${k.key}`, "forget") }, v.sending === "forget" ? `${C3.forget}\u2026` : C3.forget)
      )
    ) : h2(
      "div",
      { class: "rd-acts3" },
      act3("tune-key", C3.tune, "radio", k.key === s.tuned, tune, k.key === s.tuned),
      act3("share", C3.share, "send", v.sharing, () => {
        v.sharing = !v.sharing;
        v.err = "";
        ctx.redraw();
      }),
      act3("forget", C3.forget, "back", false, () => {
        v.forgetting = true;
        v.sharing = false;
        ctx.redraw();
      })
    ),
    h2("p", { class: "rd-fine" }, C3.keyFine)
  )];
  if (v.sharing && !v.forgetting) {
    const input = field2(kit, "rd-who", v.who, (x) => {
      v.who = x;
    }, share, { maxlength: "40", "aria-describedby": "rd-who-hint" });
    out.push(h2(
      "div",
      { class: "rd-tx" },
      h2("label", { class: "rd-field", for: "rd-who" }, h2("small", {}, C3.shareTo(k.key)), input),
      h2("button", { ...kit.key("rd-share-go"), class: "pill rd-send", type: "button", "data-testid": "rd-share-go", disabled: busy ? true : void 0, onclick: share }, v.sending === "share" ? `${C3.sending}\u2026` : C3.share)
    ));
    out.push(h2("p", { class: "rd-hint", id: "rd-who-hint" }, C3.shareHint));
  }
  return out.filter((x) => !!x);
}
function renderCmd(ctx, kit, v, s) {
  const { h: h2 } = kit;
  const go2 = () => {
    if (v.sending) return;
    const line = v.line.trim();
    if (!line) {
      v.err = C3.needLine;
      ctx.redraw();
      return;
    }
    v.sending = true;
    v.err = "";
    v.done = "";
    void ctx.send("RadioCommand", { line });
    sent(ctx, v, "radiocommand");
    ctx.redraw();
  };
  const input = field2(kit, "rd-cmd", v.line, (x) => {
    v.line = x;
  }, go2, { maxlength: "1000", "aria-describedby": "rd-cmd-hint" });
  return [kit.statusBar(), header(ctx, kit, C3.command, ["tune"]), h2(
    "div",
    { class: "body rd-body", "data-testid": "rd-cmdform" },
    h2("label", { class: "sec", for: "rd-cmd" }, C3.command),
    h2("div", { class: "rd-fld" }, h2("span", { class: "rd-eq", "aria-hidden": "true" }, "="), input),
    h2("p", { class: "rd-hint", id: "rd-cmd-hint" }, C3.commandHint),
    v.err ? h2("p", { class: "rd-err", role: "alert", "data-testid": "rd-error" }, v.err) : null,
    v.done ? h2("p", { class: "rd-done", role: "status", "data-testid": "rd-done" }, v.done) : null,
    h2("button", { ...kit.key("rd-cmd-go"), class: "pill rd-go", type: "button", "data-testid": "rd-cmd-go", disabled: v.sending ? true : void 0, onclick: go2 }, v.sending ? `${C3.sending}\u2026` : C3.type),
    h2("ul", { class: "rd-ex" }, ...C3.commandEx.map(([ex, why], i) => h2(
      "li",
      {},
      h2("button", { ...kit.key(`rd-ex${i}`), type: "button", class: "rd-exb", "data-testid": "rd-example", onclick: () => {
        v.line = ex.replace(/<[^>]*>.*$/, "");
        carets.delete("rd-cmd");
        ctx.redraw();
      } }, ex),
      h2("span", {}, why)
    ))),
    h2("p", { class: "rd-fine", "data-testid": "rd-namecost" }, s.nameCost ? C3.nameCost(s.nameCost) : C3.nameFree)
  )];
}
function stoppedScreen3(ctx, kit, a) {
  const { h: h2 } = kit;
  let others = [];
  try {
    others = ctx.status().apps.filter((x) => x.state === "running" && x.key !== a.key);
  } catch {
  }
  return [
    kit.statusBar(),
    kit.head(C3.title, glyphOf("radio")),
    h2(
      "div",
      { class: "body rd-body", "data-testid": "rd-stopped" },
      kit.state(C3.stopped, C3.stoppedWhy(a.title || C3.title), "rd-stopped-state"),
      kit.sec(C3.runningNow, others.length || void 0),
      ...others.length ? others.map((o) => h2(
        "div",
        { class: "item" },
        kit.icon(glyphOf(o.key)),
        h2("span", { class: "grow" }, o.title),
        h2("button", { ...kit.key(`rd-stop-${o.key}`), class: "pill ghost", type: "button", "data-testid": "rd-stop", "aria-label": `${C3.stop} ${o.title}`, onclick: () => ctx.runStop(o.key, false) }, C3.stop)
      )) : [h2("p", { class: "rd-fine" }, C3.nothingRunning)]
    ),
    h2("div", { class: "rd-foot" }, h2("button", { ...kit.key("rd-run"), class: "pill", type: "button", "data-testid": "rd-run", onclick: () => ctx.runStop(a.key, true) }, C3.run(a.title || C3.title)))
  ];
}
var CSS4 = `
.wp .rd-hb{width:44px;height:44px;display:grid;place-items:center;flex:none}
.wp .rd-hb .ic{width:18px;height:18px}
.wp .rd-plus{font-size:24px;line-height:1;color:var(--wp-lcd-hi)}
.wp .rd-sum{display:flex;align-items:center;gap:8px;min-height:30px;padding:0 12px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim);border-bottom:1px dashed var(--wp-faint);flex:none;min-width:0}
.wp .rd-sum b{font-weight:400;color:var(--wp-lcd-hi);letter-spacing:.06em;text-transform:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.wp .rd-r{margin-left:auto;white-space:nowrap}
.wp .rd-lamp{width:8px;height:8px;flex:none;background:var(--wp-lcd-hi);box-shadow:0 0 6px var(--wp-lcd-hi)}
.wp .rd-lamp.off{background:none;border:1px solid var(--wp-dim);box-shadow:none}
.wp .rd-chan{display:grid;grid-template-columns:repeat(var(--rd-n,4),1fr);gap:5px;padding:8px 12px 6px;flex:none}
.wp .rd-slot{min-height:52px;border:1px solid var(--wp-faint);display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:4px 6px;gap:1px;text-align:left;min-width:0}
.wp .rd-c{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-dim);display:flex;gap:4px;width:100%}
.wp .rd-c i{font-style:normal;margin-left:auto}
.wp .rd-slot b{font-weight:400;font-size:14px;color:var(--wp-lcd-hi);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.wp .rd-slot.tx{border:2px solid var(--wp-lcd-hi)}
.wp .rd-slot.tx .rd-c i{color:var(--wp-lcd-hi)}
.wp .rd-slot.free b{color:var(--wp-faint)}
.wp .rd-keys{display:flex;align-items:center;gap:6px;padding:0 12px 6px;font-size:12px;color:var(--wp-dim);flex:none;flex-wrap:wrap}
.wp .rd-k{min-height:44px;color:var(--wp-lcd-hi);border:1px dashed var(--wp-lcd-hi);padding:0 8px;font-size:12px}
.wp .rd-body{min-height:0}
.wp .rd-log{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.wp .rd-li{display:grid;grid-template-columns:auto 1fr;gap:2px 8px;padding:6px 0;border-bottom:1px dashed var(--wp-faint);font-size:13px;line-height:1.35}
.wp .rd-f{font-size:12px;color:var(--wp-dim);letter-spacing:.04em;padding-top:1px;min-width:64px}
.wp .rd-f.e{color:var(--wp-lcd-hi)}
.wp .rd-m{min-width:0;overflow-wrap:anywhere}
.wp .rd-m b{font-weight:400;color:var(--wp-lcd-hi)}
.wp .rd-li.me .rd-m b{color:var(--wp-lcd);text-decoration:underline;text-underline-offset:3px}
.wp .rd-li.lost .rd-m{color:var(--wp-faint);letter-spacing:.02em;word-break:break-all}
.wp .rd-li.pm .rd-f{color:var(--wp-lcd-hi)}
.wp .rd-ago{grid-column:2;font-size:11px;color:var(--wp-faint)}
.wp .rd-ago:empty{display:none}
.wp .rd-tx{flex:none;display:flex;gap:8px;align-items:stretch;padding:8px 12px;border-top:1px solid var(--wp-dim)}
.wp .rd-field{flex:1;min-height:44px;border:1px solid var(--wp-lcd);padding:4px 8px;display:flex;flex-direction:column;justify-content:center;min-width:0;cursor:text}
.wp .rd-field small{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-dim)}
.wp .rd-input{width:100%;min-width:0;background:none;border:0;outline:0;padding:0;color:var(--wp-lcd-hi);font:inherit;font-size:14px}
.wp .rd-input::placeholder{color:var(--wp-faint)}
.wp .rd-send{min-width:64px}
.wp .rd-err{margin:6px 12px 0;font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere;flex:none}
.wp .rd-body .rd-err{margin:6px 0}
.wp .rd-done{margin:6px 0;font-size:13px;color:var(--wp-dim);overflow-wrap:anywhere}
.wp .rd-fine{font-size:12px;color:var(--wp-dim);margin:10px 0 0;line-height:1.4}
.wp .rd-hint{font-size:12px;color:var(--wp-faint);margin:4px 12px 6px;flex:none}
.wp .rd-body .rd-hint{margin:4px 0 0}
.wp .rd-list{display:flex;flex-direction:column}
.wp .rd-freq{display:flex;gap:6px;align-items:center;justify-content:space-between;min-height:48px;border-bottom:1px dashed var(--wp-faint);font-size:14px}
.wp .rd-nm{display:flex;gap:8px;align-items:center;min-width:0;flex-wrap:wrap}
.wp .rd-nm small{font-size:12px;color:var(--wp-dim)}
.wp .rd-freq.cur .rd-nm>span:first-child{color:var(--wp-lcd-hi)}
.wp .rd-st{font-size:11px;letter-spacing:.12em;text-transform:uppercase;padding:1px 5px;border:1px solid currentColor}
.wp .rd-st.tx{background:var(--wp-lcd-hi);color:var(--wp-lcd-bg);border-color:var(--wp-lcd-hi)}
.wp .rd-st.warn{border-style:dashed;color:var(--wp-dim)}
.wp .rd-acts{display:flex;gap:6px;flex:none}
.wp .rd-p{min-height:44px;padding:0 10px;font-size:12px}
.wp .rd-kc{border:2px solid var(--wp-lcd);padding:12px;margin-top:8px;display:flex;flex-direction:column;gap:4px}
.wp .rd-kk{font-size:28px;color:var(--wp-lcd-hi);line-height:1;overflow-wrap:anywhere}
.wp .rd-s{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .rd-kv{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0 0}
.wp .rd-kv div{border:1px dashed var(--wp-faint);padding:6px 8px;min-width:0}
.wp .rd-kv dt{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-dim)}
.wp .rd-kv dd{margin:2px 0 0;font-size:14px}
.wp .rd-kv dd.bad{color:var(--wp-lcd-hi)}
.wp .rd-warn{display:flex;gap:8px;align-items:flex-start;margin:8px 0 4px;padding:8px 10px;border:1px solid var(--wp-lcd-hi);font-size:13px}
.wp .rd-warn .ic{width:16px;height:16px;color:var(--wp-lcd-hi);margin-top:1px}
.wp .rd-acts3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:10px}
.wp .rd-act{min-height:52px;border:1px solid var(--wp-faint);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:12px;text-transform:uppercase;letter-spacing:.06em}
.wp .rd-act.on{border-color:var(--wp-lcd-hi);color:var(--wp-lcd-hi)}
.wp .rd-act:disabled{opacity:.55}
.wp .rd-confirm{margin-top:10px;padding:10px;border:1px solid var(--wp-lcd-hi)}
.wp .rd-q{font-size:15px;color:var(--wp-lcd-hi);margin:0 0 4px;overflow-wrap:anywhere}
.wp .rd-two{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px}
.wp .rd-fld{display:flex;align-items:center;gap:6px;min-height:52px;padding:0 12px;margin-top:6px;border:1px solid var(--wp-lcd)}
.wp .rd-fld .rd-input{font-size:16px}
.wp .rd-eq{color:var(--wp-dim);font-size:16px}
.wp .rd-go{width:100%;min-height:52px;margin-top:12px;font-size:15px;letter-spacing:.08em}
.wp .rd-ex{list-style:none;margin:12px 0 0;padding:0}
.wp .rd-ex li{display:flex;flex-direction:column;gap:2px;padding:4px 0;border-bottom:1px dashed var(--wp-faint);font-size:12px;color:var(--wp-dim)}
.wp .rd-exb{min-height:44px;text-align:left;font-size:14px;color:var(--wp-lcd-hi);font-family:var(--wp-mono)}
.wp .rd-foot{display:flex;justify-content:flex-end;padding:6px 12px 10px;flex:none}
`;
function onResult2(ctx, action, ok, text) {
  const sid = ctx.sid ?? "";
  if (action === "radioget") {
    if (ok) return true;
    states2.delete(sid);
    errors.set(sid, text || C3.noAnswer);
    ctx.redraw();
    return true;
  }
  const vs = [...ctx.views()].reverse();
  const v = vs.find((x) => pending.get(x) === action);
  if (!v) {
    if (!ok && text) ctx.toast(C3.title, text);
    return true;
  }
  pending.delete(v);
  const t = waits.get(v);
  if (t) {
    clearTimeout(t);
    waits.delete(v);
  }
  const what = v.screen === "radio-key" ? v.sending : "";
  clear(v);
  if (!ok) {
    v.err = text || C3.noAnswer;
    if (ctx.top() === v) ctx.redraw();
    return true;
  }
  v.err = "";
  if (v.screen === "radio") {
    v.draft = "";
    carets.delete("rd-say");
  } else if (v.screen === "radio-cmd") {
    v.line = "";
    carets.delete("rd-cmd");
    v.done = text || C3.typed;
  } else if (v.screen === "radio-key") {
    if (what === "share") {
      v.who = "";
      v.sharing = false;
      carets.delete("rd-who");
    }
    if (what === "forget") v.forgetting = false;
    if (what !== "tune") v.done = text || C3.typed;
  }
  if (ctx.views().length) ctx.redraw();
  return true;
}
var app4 = {
  keys: ["radio"],
  title: C3.title,
  inbound: ["Wristpad.RadioState", "Wristpad.RadioLine"],
  actions: ["radioget", "radiotune", "radiosay", "radiocommand"],
  css: CSS4,
  restorable: true,
  open(ctx) {
    if (ctx.sid) {
      errors.delete(ctx.sid);
      follow.delete(ctx.sid);
    }
    ctx.push("radio", { draft: "", sending: false, err: "" });
    ask3(ctx);
    return true;
  },
  render(ctx, kit, view) {
    const v = view;
    const a = appOf5(ctx);
    if (!a || a.state === "nomodule") return [kit.statusBar(), kit.head(C3.title, glyphOf("radio")), kit.h("div", { class: "body rd-body", "data-testid": "rd-missing" }, kit.state(a?.why || C3.noApp, "", "rd-reason"))];
    const sid = ctx.sid ?? "";
    const was = runs.get(sid);
    runs.set(sid, a.state);
    if (a.state === "stopped") return stoppedScreen3(ctx, kit, a);
    if (was === "stopped") {
      errors.delete(sid);
      ask3(ctx);
    }
    const s = states2.get(sid) ?? null;
    const err = errors.get(sid) ?? "";
    if (!s) {
      if (err && Date.now() - (asked2.get(sid) ?? 0) > 1e4) {
        errors.delete(sid);
        ask3(ctx);
      } else if (!err && Date.now() - (asked2.get(sid) ?? 0) > 1e4) ask3(ctx);
      return [kit.statusBar(), kit.head(C3.title, glyphOf("radio")), kit.h(
        "div",
        { class: "body rd-body", "data-testid": "rd-wait" },
        err ? kit.state(err, "", "rd-reason") : kit.state(C3.loading, "", "rd-waiting", !ctx.steady())
      )];
    }
    if (v.screen === "radio-tune") return renderTune(ctx, kit, v, s);
    if (v.screen === "radio-key") return renderKey(ctx, kit, v, s);
    if (v.screen === "radio-cmd") return renderCmd(ctx, kit, v, s);
    return renderMain(ctx, kit, v, s);
  },
  receive(ctx, pkg, data) {
    const sid = ctx.sid;
    if (!sid) return;
    const p = pkg.toLowerCase();
    if (p === "wristpad.radiostate") {
      const s = stateOf(data);
      if (!s) return;
      states2.set(sid, s);
      errors.delete(sid);
    } else if (p === "wristpad.radioline") {
      const l = lineOf(data);
      if (!l) return;
      const log = logs.get(sid) ?? [];
      log.push(l);
      if (log.length > LOG_MAX) log.splice(0, log.length - LOG_MAX);
      logs.set(sid, log);
      const t = ctx.top();
      if (!t || t.screen !== "radio" && t.screen !== "radio-key") return;
    } else return;
    if (ctx.views().length) ctx.redraw();
  },
  result(ctx, r) {
    return onResult2(ctx, r.action, r.ok, typeof r.text === "string" ? r.text : "");
  }
};

// src/apps/bankcorp.ts
var T3 = {
  title: "BankCorp",
  primary: "Primary",
  transfer: "Transfer",
  statement: "Statement",
  advances: "Advances",
  accounts: "Accounts",
  total: "Total",
  latest: "Latest",
  fullStatement: "Full statement",
  makePrimary: "Make primary",
  setting: "Setting",
  access: (a) => a ? `access: ${a}` : "",
  loading: "Loading",
  noAccounts: "You have access to no accounts. Open one with =open.",
  noStatement: "No transactions recorded.",
  bankNote: "Deposits and withdrawals need cash in hand at a BankCorp terminal.",
  latestN: (n) => `Latest ${n} ${n === 1 ? "entry" : "entries"}.`,
  earlier: (n) => `(${n} earlier entries not shown)`,
  more: "More",
  from: "From",
  toAcct: "To account",
  toHint: "Any BankCorp account number.",
  amount: "Amount",
  cats: "cats",
  all: (bal) => `All ${bal}`,
  sendLabel: (amt) => amt ? `Transfer ${Number(amt).toLocaleString("en-US")} cats` : "Transfer",
  checking: "Checking",
  confirm: "Confirm",
  cancel: "Cancel",
  typing: "Typing it in",
  typingWhy: "Your wristpad shows the rest.",
  done: "Done",
  again: "Another transfer",
  noTransfer: (n) => `You lack 'transfer' access on account #${n}.`,
  noAdvances: "No open advances. Apply at a bank branch's terminal.",
  branchOnly: "Advances are written at a bank branch's own terminal.",
  openAdvances: "Open advances",
  balance: "Balance",
  daily: "Daily",
  nextDraw: "Next draw",
  inArrears: "In arrears",
  payDown: "Pay down",
  pay: "Pay",
  payAll: (bal) => `Pay all ${bal}`,
  payFrom: (num8, label2, bal) => `From #${num8}${label2 ? ` ${label2}` : ""}, your primary account. Balance ${bal}.`,
  payConfirm: (amt, ref, ticker, num8, label2) => `Pay ${amt} toward ${ref}${ticker ? ` ${ticker}` : ""} from #${num8}${label2 ? ` "${label2}"` : ""}?`,
  stopped: "Program stopped",
  stoppedWhy: (title) => `The ${title} program is stopped.`,
  computeOf: (used, total) => `${used} of ${total} cu in use`,
  runningNow: "Running now",
  run: (title) => `Run ${title}`,
  stop: "Stop"
};
var isObj4 = (v) => !!v && typeof v === "object" && !Array.isArray(v);
var str5 = (v) => typeof v === "string" ? v : typeof v === "number" ? String(v) : "";
var int4 = (v) => typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0;
var arr3 = (v) => Array.isArray(v) ? v.filter(isObj4) : [];
var rowOf = (r) => ({ date: str5(r.date), time: str5(r.time), text: str5(r.text), amount: str5(r.amount), balance: str5(r.balance) });
var digits = (s) => s.replace(/[^0-9]/g, "");
var bankOf2 = (d) => isObj4(d) && Array.isArray(d.accounts) ? { accounts: arr3(d.accounts).map((a) => ({ number: str5(a.number), label: str5(a.label), balance: str5(a.balance), primary: a.primary === true })), log: arr3(d.log).map(rowOf) } : null;
var accessOf = (d) => {
  if (!isObj4(d) || !Array.isArray(d.accounts)) return null;
  const by = /* @__PURE__ */ new Map();
  for (const a of arr3(d.accounts)) by.set(str5(a.number), { access: str5(a.access), transfer: a.transfer === true, withdraw: a.withdraw === true });
  return { by, total: str5(d.total) };
};
var stmtOf = (d) => isObj4(d) && Array.isArray(d.rows) ? { number: str5(d.number), label: str5(d.label), balance: str5(d.balance), access: str5(d.access), primary: d.primary === true, offset: int4(d.offset), rows: arr3(d.rows).map(rowOf), more: d.more === true, shown: int4(d.shown), earlier: int4(d.earlier) } : null;
var advancesOf = (d) => {
  if (!isObj4(d) || !Array.isArray(d.advances)) return null;
  const p = isObj4(d.primary) ? { number: str5(d.primary.number), label: str5(d.primary.label), balance: str5(d.primary.balance) } : null;
  return { advances: arr3(d.advances).map((a) => ({ ref: str5(a.ref), house: str5(a.house), ticker: str5(a.ticker), balance: str5(a.balance), daily: str5(a.daily), next: str5(a.next), arrears: a.arrears === true })).filter((a) => a.ref), primary: p };
};
var confirmOf = (d) => isObj4(d) && typeof d.text === "string" && str5(d.to) ? { amount: int4(d.amount), from: str5(d.from), to: str5(d.to), label: str5(d.label), text: d.text } : null;
var states3 = /* @__PURE__ */ new WeakMap();
var stateOf2 = (ctx) => {
  let s = states3.get(ctx);
  if (!s) {
    s = { bank: null, access: null, error: "", note: "", primaryPending: "", adv: null, advError: "", retry: null };
    states3.set(ctx, s);
  }
  return s;
};
var KEY2 = "bankcorp";
var appOf6 = (st2) => st2.apps.find((a) => a.key === KEY2) ?? null;
var sorted = (s) => s.bank ? [...s.bank.accounts].sort((a, b) => Number(b.primary) - Number(a.primary)) : [];
var primaryOf = (s) => s.bank?.accounts.find((a) => a.primary) ?? s.bank?.accounts[0] ?? null;
var accessWord = (s, n) => s.access?.by.get(n)?.access ?? "";
var sources = (s) => sorted(s).filter((a) => !s.access || s.access.by.get(a.number)?.transfer);
var fetchHome = (ctx) => {
  const s = stateOf2(ctx);
  void ctx.send("Bank", {});
  void ctx.send("BankGet", {});
  if (s.retry) clearTimeout(s.retry);
  s.retry = setTimeout(() => {
    s.retry = null;
    if (!s.bank && !s.error && ctx.views().length) void ctx.send("Bank", {});
  }, 2600);
  s.retry.unref?.();
};
var askPage = (ctx, v, offset) => {
  v.loading = true;
  v.error = "";
  void ctx.send("BankPage", { account: v.account, offset });
};
var openStatement = (ctx, account) => {
  ctx.push("statement", { account, data: null, error: "", loading: true });
  const v = ctx.top();
  if (v) askPage(ctx, v, 0);
};
var openTransfer = (ctx) => {
  const s = stateOf2(ctx);
  const src = sources(s);
  ctx.push("transfer", { from: src[0]?.number ?? "", to: "", amount: "", stage: "form", confirm: null, error: "", text: "" });
};
var openAdvances = (ctx) => {
  const s = stateOf2(ctx);
  s.advError = "";
  ctx.push("advances", { amounts: {}, stage: "form", pick: null, error: "", text: "" });
  void ctx.send("BankLoanGet", {});
};
var ledger = (kit, rows2, testid = "wp-ledger") => kit.h(
  "ul",
  { class: "ledger bankcorp-ledger", "data-testid": testid },
  ...rows2.map((r) => kit.h(
    "li",
    { "data-dir": r.amount.startsWith("-") ? "dr" : r.amount.startsWith("+") ? "cr" : "" },
    kit.h("span", { class: "ld" }, r.date, kit.h("small", {}, r.time)),
    kit.h("span", { class: "ln" }, r.text),
    kit.h("span", { class: "la" }, r.amount, kit.h("small", {}, r.balance))
  ))
);
var errorScreen = (kit, title, text, testid) => [kit.statusBar(), kit.head(title, "bank"), kit.h("div", { class: "body" }, kit.state("", text, testid))];
var loadingScreen = (kit, title) => [kit.statusBar(), kit.head(title, "bank"), kit.h("div", { class: "body" }, kit.state(T3.loading, "", "wp-app-state", true))];
function renderStopped(ctx, kit, app12) {
  const { h: h2 } = kit;
  const st2 = ctx.status();
  const running2 = st2.apps.filter((a) => a.state === "running" && a.key !== KEY2);
  const c2 = st2.compute;
  return [kit.statusBar(), kit.head(app12.title || T3.title, "bank"), h2(
    "div",
    { class: "body bankcorp-body", "data-testid": "wp-bank-stopped" },
    h2(
      "div",
      { class: "bankcorp-blocked", role: "status" },
      h2("span", { class: "bankcorp-ttl" }, T3.stopped),
      h2("span", {}, app12.why || T3.stoppedWhy(app12.title || T3.title)),
      c2 ? h2("span", { class: "bankcorp-cu" }, kit.meter(c2.total ? c2.used / c2.total : 0), T3.computeOf(c2.used, c2.total)) : null
    ),
    running2.length ? kit.sec(T3.runningNow, running2.length) : null,
    ...running2.map((a) => h2(
      "div",
      { class: "item", "data-testid": "wp-bank-running" },
      kit.icon("chip"),
      h2("span", { class: "grow" }, a.title),
      h2("button", { ...kit.key(`bk-stop-${a.key}`), class: "pill ghost", type: "button", "aria-label": `${T3.stop} ${a.title}`, onclick: () => ctx.runStop(a.key, false) }, T3.stop)
    )),
    h2("button", { ...kit.key("bk-run"), class: "pill bankcorp-go", type: "button", "data-testid": "wp-bank-run", onclick: () => ctx.runStop(KEY2, true) }, T3.run(app12.title || T3.title))
  )];
}
function renderHome(ctx, kit) {
  const { h: h2 } = kit;
  const s = stateOf2(ctx);
  if (s.error) return errorScreen(kit, T3.title, s.error, "wp-bank-error");
  if (!s.bank) return loadingScreen(kit, T3.title);
  const accts = sorted(s);
  const p = primaryOf(s);
  if (!accts.length || !p) return [kit.statusBar(), kit.head(T3.title, "bank"), h2("div", { class: "body", "data-testid": "wp-bank" }, kit.state("", T3.noAccounts, "wp-bank-none"))];
  const pa = accessWord(s, p.number);
  return [kit.statusBar(), kit.head(T3.title, "bank"), h2(
    "div",
    { class: "body bankcorp-body", "data-testid": "wp-bank" },
    h2(
      "section",
      { class: "acct bankcorp-card", "data-testid": "wp-bank-primary", "aria-label": `${T3.primary}: #${p.number}` },
      h2("span", { class: "al" }, h2("span", {}, p.label || T3.title), h2("span", {}, p.number ? `#${p.number}` : "")),
      h2("span", { class: "bal" }, h2("span", { class: "amt" }, p.balance)),
      h2("span", { class: "bankcorp-plates" }, p.primary ? h2("span", { class: "plate on" }, T3.primary) : null, pa ? h2("span", { class: "plate" }, pa) : null)
    ),
    h2(
      "div",
      { class: "bankcorp-acts" },
      h2("button", { ...kit.key("bk-xfer"), class: "bankcorp-act", type: "button", "data-testid": "wp-bank-transfer", onclick: () => openTransfer(ctx) }, kit.icon("send"), h2("span", {}, T3.transfer)),
      h2("button", { ...kit.key("bk-stmt"), class: "bankcorp-act", type: "button", "data-testid": "wp-bank-statement", onclick: () => openStatement(ctx, p.number) }, kit.icon("list"), h2("span", {}, T3.statement)),
      h2("button", { ...kit.key("bk-adv"), class: "bankcorp-act", type: "button", "data-testid": "wp-bank-advances", onclick: () => openAdvances(ctx) }, kit.icon("bank"), h2("span", {}, T3.advances))
    ),
    kit.sec(T3.accounts, accts.length),
    ...accts.map((a) => h2(
      "div",
      { class: "bankcorp-arow", "data-testid": "wp-acct", "data-n": a.number },
      h2("span", { class: "bankcorp-an" }, h2("b", {}, a.number ? `#${a.number}` : ""), a.label),
      h2("span", { class: "bankcorp-ab" }, a.balance),
      h2("small", {}, T3.access(accessWord(s, a.number))),
      h2("span", { class: "bankcorp-side" }, a.primary ? h2("span", { class: "plate on" }, T3.primary) : h2("button", {
        ...kit.key(`bk-pri-${a.number}`),
        class: "pill ghost",
        type: "button",
        "data-testid": "wp-bank-make-primary",
        disabled: !!s.primaryPending,
        "aria-label": `${T3.makePrimary}: #${a.number}`,
        onclick: () => {
          s.primaryPending = a.number;
          s.note = "";
          void ctx.send("BankPrimary", { account: a.number });
          ctx.redraw();
        }
      }, s.primaryPending === a.number ? T3.setting : T3.makePrimary))
    )),
    s.note ? h2("p", { class: "bankcorp-err", role: "status", "data-testid": "wp-bank-note" }, s.note) : null,
    s.access?.total ? h2("div", { class: "bankcorp-tot", "data-testid": "wp-bank-total" }, h2("span", {}, T3.total), h2("b", {}, s.access.total)) : null,
    kit.sec(T3.latest, p.number ? `#${p.number}` : void 0),
    s.bank.log.length ? ledger(kit, s.bank.log.slice(0, 3)) : h2("p", { class: "fine" }, T3.noStatement),
    s.bank.log.length ? h2("div", { class: "bankcorp-more" }, h2("button", { ...kit.key("bk-full"), class: "txt", type: "button", onclick: () => openStatement(ctx, p.number) }, T3.fullStatement)) : null,
    h2("p", { class: "fine" }, T3.bankNote)
  )];
}
function renderStatement(ctx, kit, v) {
  const { h: h2 } = kit;
  const s = stateOf2(ctx);
  const accts = sorted(s);
  const tabs2 = accts.length > 1 ? h2(
    "div",
    { class: "bankcorp-seg", role: "tablist", "aria-label": T3.accounts },
    ...accts.map((a) => h2("button", {
      ...kit.key(`bk-tab-${a.number}`),
      type: "button",
      role: "tab",
      "data-testid": "wp-bank-tab",
      "aria-selected": String(a.number === v.account),
      class: a.number === v.account ? "on" : "",
      onclick: () => {
        if (a.number === v.account) return;
        v.account = a.number;
        v.data = null;
        askPage(ctx, v, 0);
        ctx.redraw();
      }
    }, `#${a.number}`))
  ) : null;
  const head5 = [kit.statusBar(), kit.head(T3.statement, "bank")];
  if (v.error && !v.data) return [...head5, tabs2, h2("div", { class: "body" }, kit.state("", v.error, "wp-bank-stmt-error"))].filter(Boolean);
  if (!v.data) return [...head5, tabs2, h2("div", { class: "body" }, kit.state(T3.loading, "", "wp-app-state", true))].filter(Boolean);
  const d = v.data;
  return [...head5, tabs2, h2(
    "div",
    { class: "body bankcorp-body", "data-testid": "wp-bank-stmt" },
    h2("div", { class: "bankcorp-sum" }, h2("span", {}, [d.label, d.access].filter(Boolean).join(" \xB7 ")), h2("b", {}, d.balance)),
    d.rows.length ? ledger(kit, d.rows, "wp-bank-stmt-rows") : h2("p", { class: "fine" }, T3.noStatement),
    v.error ? h2("p", { class: "bankcorp-err", role: "status" }, v.error) : null,
    d.more ? h2("div", { class: "bankcorp-more" }, h2("button", {
      ...kit.key("bk-more"),
      class: "pill ghost",
      type: "button",
      "data-testid": "wp-bank-more",
      disabled: v.loading,
      onclick: () => {
        askPage(ctx, v, d.rows.length);
        ctx.redraw();
      }
    }, v.loading ? T3.loading : T3.more)) : null,
    h2("p", { class: "fine" }, [d.rows.length ? T3.latestN(d.rows.length) : "", d.earlier && !d.more ? T3.earlier(d.earlier) : ""].filter(Boolean).join(" ")),
    h2("p", { class: "fine" }, T3.bankNote)
  )].filter(Boolean);
}
function renderTransfer(ctx, kit, v) {
  const { h: h2 } = kit;
  const s = stateOf2(ctx);
  const head5 = [kit.statusBar(), kit.head(T3.transfer, "bank")];
  if (!s.bank) return loadingScreen(kit, T3.transfer);
  const src = sources(s);
  if (!src.length) {
    const p = primaryOf(s);
    return errorScreen(kit, T3.transfer, p ? T3.noTransfer(p.number) : T3.noAccounts, "wp-bank-xfer-error");
  }
  if (!src.some((a) => a.number === v.from)) v.from = src[0].number;
  if (v.stage === "confirm" && v.confirm) {
    const c2 = v.confirm;
    return [...head5, h2(
      "div",
      { class: "body bankcorp-body", "data-testid": "wp-bank-confirm" },
      kit.sec(T3.confirm),
      h2("p", { class: "bankcorp-q", "data-testid": "wp-bank-confirm-text" }, c2.text),
      h2(
        "div",
        { class: "bankcorp-row2" },
        h2("button", { ...kit.key("bk-cancel"), class: "pill ghost", type: "button", "data-testid": "wp-bank-cancel", onclick: () => {
          v.stage = "form";
          v.confirm = null;
          ctx.redraw();
        } }, T3.cancel),
        h2("button", {
          ...kit.key("bk-confirm"),
          class: "pill",
          type: "button",
          "data-testid": "wp-bank-confirm-go",
          onclick: () => {
            v.stage = "sending";
            void ctx.send("BankTransfer", { amount: String(c2.amount), from: c2.from, to: c2.to });
            ctx.redraw();
          }
        }, kit.icon("send"), T3.confirm)
      )
    )];
  }
  if (v.stage === "sending") return [...head5, h2("div", { class: "body" }, kit.state(T3.typing, T3.typingWhy, "wp-bank-sending", true))];
  if (v.stage === "done") return [...head5, h2(
    "div",
    { class: "body bankcorp-body", "data-testid": "wp-bank-done" },
    kit.state(T3.done, v.text, "wp-bank-done-text"),
    h2(
      "div",
      { class: "bankcorp-row2" },
      h2("button", { ...kit.key("bk-again"), class: "pill ghost", type: "button", onclick: () => {
        v.stage = "form";
        v.to = "";
        v.amount = "";
        v.text = "";
        ctx.redraw();
      } }, T3.again),
      h2("button", { ...kit.key("bk-home"), class: "pill", type: "button", onclick: () => ctx.back() }, T3.title)
    )
  )];
  const busy = v.stage === "checking";
  const go2 = h2("button", { ...kit.key("bk-go"), class: "pill bankcorp-go", type: "submit", "data-testid": "wp-bank-go", disabled: busy || !v.to || !v.amount }, kit.icon("send"), busy ? T3.checking : T3.sendLabel(v.amount));
  const sync = () => {
    go2.toggleAttribute("disabled", busy || !v.to || !v.amount);
    const t = go2.lastChild;
    if (t && !busy) t.textContent = T3.sendLabel(v.amount);
  };
  const field5 = (id, val, set, pre, suf, label2, testid) => {
    const inp = h2("input", {
      id,
      class: "bankcorp-in",
      inputmode: "numeric",
      autocomplete: "off",
      spellcheck: "false",
      maxlength: "9",
      "data-k": id,
      "data-testid": testid,
      "aria-label": label2,
      value: val,
      disabled: busy,
      oninput: (e) => {
        const el = e.target;
        const d = digits(el.value);
        if (d !== el.value) el.value = d;
        set(d);
        v.error = "";
        sync();
      }
    });
    return h2("div", { class: "bankcorp-fld" }, pre ? h2("span", { class: "bankcorp-pre", "aria-hidden": "true" }, pre) : null, inp, suf ? h2("span", { class: "bankcorp-suf" }, suf) : null);
  };
  const from = src.find((a) => a.number === v.from);
  const chip = (label2, amt, k) => h2("button", { ...kit.key(k), class: "pill ghost", type: "button", disabled: busy, onclick: () => {
    v.amount = amt;
    v.error = "";
    ctx.redraw();
  } }, label2);
  const fromId = `bkfrom-${Math.random().toString(36).slice(2, 7)}`;
  return [...head5, h2(
    "form",
    {
      class: "body bankcorp-body",
      "data-testid": "wp-bank-xfer",
      novalidate: true,
      onsubmit: (e) => {
        e.preventDefault();
        if (busy || !v.to || !v.amount) return;
        v.stage = "checking";
        v.error = "";
        void ctx.send("BankCheck", { amount: v.amount, from: v.from, to: v.to });
        ctx.redraw();
      }
    },
    h2(
      "fieldset",
      { class: "bankcorp-fs" },
      h2("legend", { class: "sec" }, T3.from),
      ...src.map((a) => h2(
        "label",
        { class: "bankcorp-opt" },
        h2("input", { type: "radio", name: fromId, value: a.number, "data-k": `bkfrom-${a.number}`, "data-testid": "wp-bank-from", checked: a.number === v.from, disabled: busy, onchange: () => {
          v.from = a.number;
          v.error = "";
          ctx.redraw();
        } }),
        h2("span", { class: "bankcorp-on" }, `#${a.number} ${a.label}`, h2("small", {}, T3.access(accessWord(s, a.number)))),
        h2("span", { class: "bankcorp-ob" }, a.balance)
      ))
    ),
    h2("label", { class: "sec", for: "bkto" }, T3.toAcct),
    field5("bkto", v.to, (x) => {
      v.to = x;
    }, "#", "", T3.toAcct, "wp-bank-to"),
    h2("p", { class: "bankcorp-hint" }, T3.toHint),
    h2("label", { class: "sec", for: "bkamt" }, T3.amount),
    field5("bkamt", v.amount, (x) => {
      v.amount = x;
    }, "", T3.cats, T3.amount, "wp-bank-amount"),
    h2("div", { class: "bankcorp-chips" }, chip("100", "100", "bk-c100"), chip("500", "500", "bk-c500"), digits(from.balance) && digits(from.balance) !== "0" ? chip(T3.all(from.balance), digits(from.balance), "bk-call") : null),
    v.error ? h2("p", { class: "bankcorp-err", role: "alert", "data-testid": "wp-bank-xfer-error" }, v.error) : null,
    go2,
    h2("p", { class: "fine" }, T3.bankNote)
  )];
}
function renderAdvances(ctx, kit, v) {
  const { h: h2 } = kit;
  const s = stateOf2(ctx);
  const head5 = [kit.statusBar(), kit.head(T3.advances, "bank")];
  if (s.advError && !s.adv) return errorScreen(kit, T3.advances, s.advError, "wp-bank-adv-error");
  if (!s.adv) return loadingScreen(kit, T3.advances);
  const a = s.adv;
  const p = a.primary;
  if (v.stage === "confirm" && v.pick) {
    const pk = v.pick;
    return [...head5, h2(
      "div",
      { class: "body bankcorp-body", "data-testid": "wp-bank-confirm" },
      kit.sec(T3.confirm),
      h2("p", { class: "bankcorp-q", "data-testid": "wp-bank-confirm-text" }, pk.text),
      h2(
        "div",
        { class: "bankcorp-row2" },
        h2("button", { ...kit.key("bk-cancel"), class: "pill ghost", type: "button", "data-testid": "wp-bank-cancel", onclick: () => {
          v.stage = "form";
          v.pick = null;
          ctx.redraw();
        } }, T3.cancel),
        h2("button", {
          ...kit.key("bk-confirm"),
          class: "pill",
          type: "button",
          "data-testid": "wp-bank-confirm-go",
          onclick: () => {
            v.stage = "sending";
            void ctx.send("BankLoanPay", { amount: pk.amount, house: pk.ticker });
            ctx.redraw();
          }
        }, T3.confirm)
      )
    )];
  }
  if (v.stage === "sending") return [...head5, h2("div", { class: "body" }, kit.state(T3.typing, T3.typingWhy, "wp-bank-sending", true))];
  const pick = (adv, amount) => {
    if (!p) return;
    const shown = amount === "all" ? adv.balance : `${Number(amount).toLocaleString("en-US")} cats`;
    v.pick = { ref: adv.ref, ticker: adv.ticker, amount, text: T3.payConfirm(shown, adv.ref, adv.ticker, p.number, p.label) };
    v.stage = "confirm";
    v.error = "";
    ctx.redraw();
  };
  return [...head5, h2(
    "div",
    { class: "body bankcorp-body", "data-testid": "wp-bank-adv" },
    v.text ? h2("p", { class: "bankcorp-ok", role: "status", "data-testid": "wp-bank-done-text" }, v.text) : null,
    a.advances.length ? kit.sec(T3.openAdvances, a.advances.length) : null,
    a.advances.length ? null : h2("p", { class: "fine", "data-testid": "wp-bank-adv-none" }, T3.noAdvances),
    ...a.advances.flatMap((adv) => {
      const amt = v.amounts[adv.ref] ?? "";
      const btn = h2("button", { ...kit.key(`bk-pay-${adv.ref}`), class: "pill", type: "button", "data-testid": "wp-bank-pay", disabled: !amt || !p, onclick: () => pick(adv, v.amounts[adv.ref] ?? "") }, T3.pay);
      return [
        h2(
          "section",
          { class: "bankcorp-adv", "data-testid": "wp-bank-advance" },
          h2("div", { class: "bankcorp-ah" }, h2("b", {}, adv.ref), h2("span", {}, adv.ticker)),
          adv.house ? h2("div", { class: "bankcorp-hs" }, adv.house) : null,
          h2(
            "dl",
            {},
            h2("div", {}, h2("dt", {}, T3.balance), h2("dd", { class: "hi" }, adv.balance)),
            h2("div", {}, h2("dt", {}, T3.daily), h2("dd", {}, adv.daily)),
            h2("div", {}, h2("dt", {}, T3.nextDraw), h2("dd", {}, adv.arrears ? T3.inArrears : adv.next))
          )
        ),
        h2("label", { class: "sec", for: `bkpay-${adv.ref}` }, T3.payDown),
        h2(
          "div",
          { class: "bankcorp-pay" },
          h2(
            "div",
            { class: "bankcorp-fld" },
            h2("input", {
              id: `bkpay-${adv.ref}`,
              class: "bankcorp-in",
              inputmode: "numeric",
              autocomplete: "off",
              maxlength: "9",
              "data-k": `bkpay-${adv.ref}`,
              "data-testid": "wp-bank-pay-amount",
              value: amt,
              oninput: (e) => {
                const el = e.target;
                const d = digits(el.value);
                if (d !== el.value) el.value = d;
                v.amounts[adv.ref] = d;
                btn.toggleAttribute("disabled", !d || !p);
              }
            }),
            h2("span", { class: "bankcorp-suf" }, T3.cats)
          ),
          btn
        ),
        h2("div", { class: "bankcorp-chips" }, h2("button", { ...kit.key(`bk-payall-${adv.ref}`), class: "pill ghost", type: "button", "data-testid": "wp-bank-pay-all", disabled: !p, onclick: () => pick(adv, "all") }, T3.payAll(adv.balance)))
      ];
    }),
    a.advances.length && p ? h2("p", { class: "bankcorp-hint" }, T3.payFrom(p.number, p.label, p.balance)) : null,
    v.error ? h2("p", { class: "bankcorp-err", role: "alert", "data-testid": "wp-bank-adv-error" }, v.error) : null,
    h2("p", { class: "fine" }, T3.branchOnly)
  )].filter(Boolean);
}
var CSS5 = `
.wp .bankcorp-body .bankcorp-card{gap:2px;padding:12px 14px}
.wp .bankcorp-card .al span:last-child{color:var(--wp-lcd-hi)}
.wp .bankcorp-plates{display:flex;gap:6px;align-items:center;margin-top:2px;flex-wrap:wrap}
.wp .bankcorp-acts{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}
.wp .bankcorp-act{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:58px;border:1px solid var(--wp-lcd);font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--wp-lcd)}
.wp .bankcorp-act:focus-visible,.wp .bankcorp-opt:focus-within,.wp .bankcorp-seg button:focus-visible{outline:1px solid var(--wp-lcd-hi);outline-offset:2px}
.wp .bankcorp-arow{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:center;min-height:56px;padding:6px 0;border-bottom:1px dashed var(--wp-faint)}
.wp .bankcorp-an{font-size:14px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .bankcorp-an b{font-weight:400;color:var(--wp-lcd-hi);margin-right:6px}
.wp .bankcorp-ab{text-align:right;font-variant-numeric:tabular-nums;font-size:15px}
.wp .bankcorp-arow small{font-size:12px;color:var(--wp-dim)}
.wp .bankcorp-side{grid-row:2;grid-column:2;justify-self:end}
.wp .bankcorp-tot{display:flex;justify-content:space-between;padding:8px 0 0;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .bankcorp-tot b{font-weight:400;color:var(--wp-lcd-hi);letter-spacing:0;font-variant-numeric:tabular-nums}
.wp .bankcorp-more{display:flex;justify-content:flex-end;margin-top:6px}
.wp .bankcorp-ledger li[data-dir=cr] .la{color:var(--wp-lcd-hi)}
.wp .bankcorp-sum{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:8px 0 4px;font-size:13px;color:var(--wp-dim)}
.wp .bankcorp-sum span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wp .bankcorp-sum b{font-weight:400;font-size:22px;color:var(--wp-lcd-hi);font-variant-numeric:tabular-nums;white-space:nowrap}
.wp .bankcorp-seg{display:flex;gap:4px;padding:8px 12px 4px;flex:none;overflow-x:auto}
.wp .bankcorp-seg button{flex:1;min-height:44px;min-width:64px;border:1px solid var(--wp-faint);color:var(--wp-dim);font-size:13px;font-variant-numeric:tabular-nums;text-align:center}
.wp .bankcorp-seg button.on{border-color:var(--wp-lcd-hi);color:var(--wp-lcd-hi)}
.wp .bankcorp-fs{border:0;margin:0;padding:0;min-width:0}
.wp .bankcorp-fs legend{padding:0;width:100%}
.wp .bankcorp-opt{display:grid;grid-template-columns:22px 1fr auto;gap:10px;align-items:center;min-height:52px;padding:4px 10px;margin-top:6px;cursor:pointer;border:1px solid var(--wp-faint)}
.wp .bankcorp-opt:has(input:checked){border-color:var(--wp-lcd-hi)}
.wp .bankcorp-opt input{appearance:none;-webkit-appearance:none;margin:0;width:18px;height:18px;border:1px solid var(--wp-lcd);display:grid;place-items:center;background:none}
.wp .bankcorp-opt input:checked::after{content:"";width:10px;height:10px;background:var(--wp-lcd-hi)}
.wp .bankcorp-on{font-size:14px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wp .bankcorp-on small{display:block;font-size:12px;color:var(--wp-dim)}
.wp .bankcorp-ob{font-variant-numeric:tabular-nums;font-size:14px;white-space:nowrap}
.wp .bankcorp-fld{display:flex;align-items:center;gap:8px;min-height:52px;padding:0 12px;margin-top:6px;border:1px solid var(--wp-lcd);min-width:0}
.wp .bankcorp-fld:focus-within{border-color:var(--wp-lcd-hi)}
.wp .bankcorp-pre{color:var(--wp-faint);font-size:20px}
.wp .bankcorp-in{flex:1;min-width:0;background:none;border:0;outline:0;padding:0;color:var(--wp-lcd-hi);font:inherit;font-size:22px;font-variant-numeric:tabular-nums}
.wp .bankcorp-suf{font-size:13px;text-transform:uppercase;color:var(--wp-dim)}
.wp .bankcorp-hint{font-size:12px;color:var(--wp-faint);margin:4px 0 0}
.wp .bankcorp-chips{display:flex;gap:6px;margin-top:6px}
.wp .bankcorp-chips .pill{flex:1}
.wp .bankcorp-go{width:100%;min-height:52px;font-size:15px;margin-top:14px;letter-spacing:.08em}
.wp .bankcorp-go[disabled],.wp .bankcorp-body .pill[disabled]{opacity:.5;cursor:default}
.wp .bankcorp-err{font-size:13px;color:var(--wp-lcd-hi);margin:10px 0 0;overflow-wrap:anywhere}
.wp .bankcorp-ok{font-size:13px;color:var(--wp-lcd);margin:8px 0 0;overflow-wrap:anywhere}
.wp .bankcorp-q{font-size:16px;line-height:1.35;color:var(--wp-lcd-hi);margin:8px 0 0;overflow-wrap:anywhere}
.wp .bankcorp-row2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}
.wp .bankcorp-adv{padding:10px 12px;margin-top:6px;border:2px solid var(--wp-lcd)}
.wp .bankcorp-ah{display:flex;justify-content:space-between;align-items:baseline;font-size:13px;letter-spacing:.1em;text-transform:uppercase}
.wp .bankcorp-ah b{font-weight:400;color:var(--wp-lcd-hi)}
.wp .bankcorp-hs{font-size:14px;margin-top:2px}
.wp .bankcorp-adv dl{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:10px 0 0}
.wp .bankcorp-adv dt{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .bankcorp-adv dd{margin:2px 0 0;font-size:15px;font-variant-numeric:tabular-nums}
.wp .bankcorp-adv dd.hi{color:var(--wp-lcd-hi);font-size:20px}
.wp .bankcorp-pay{display:grid;grid-template-columns:1fr auto;gap:6px;margin-top:6px}
.wp .bankcorp-pay .bankcorp-fld{margin-top:0}
.wp .bankcorp-pay .pill{min-height:52px;padding:0 18px}
.wp .bankcorp-blocked{display:flex;flex-direction:column;gap:8px;padding:14px;margin-top:8px;border:2px solid var(--wp-lcd);font-size:13px;color:var(--wp-lcd)}
.wp .bankcorp-ttl{font-size:17px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .bankcorp-cu{color:var(--wp-dim);font-variant-numeric:tabular-nums}
`;
var RESULT_ACTIONS = ["bank", "bankget", "bankpage", "bankcheck", "banktransfer", "bankprimary", "bankloanget", "bankloanpay"];
var app5 = {
  keys: [KEY2],
  title: T3.title,
  inbound: ["Wristpad.Bank", "Wristpad.BankAccess", "Wristpad.BankStatement", "Wristpad.BankConfirm", "Wristpad.BankAdvances"],
  actions: RESULT_ACTIONS,
  restorable: true,
  css: CSS5,
  open(ctx, a) {
    const s = stateOf2(ctx);
    s.error = "";
    s.note = "";
    const top = ctx.top();
    if (top && top.screen === "home") ctx.redraw();
    else ctx.push("home", {});
    if (a.state !== "stopped") fetchHome(ctx);
    return true;
  },
  render(ctx, kit, view) {
    const st2 = ctx.status();
    const a = appOf6(st2);
    if (a?.state === "stopped") {
      view.wasStopped = true;
      return renderStopped(ctx, kit, a);
    }
    if (view.wasStopped) {
      view.wasStopped = false;
      queueMicrotask(() => fetchHome(ctx));
    }
    switch (view.screen) {
      case "statement":
        return renderStatement(ctx, kit, view);
      case "transfer":
        return renderTransfer(ctx, kit, view);
      case "advances":
        return renderAdvances(ctx, kit, view);
      default:
        return renderHome(ctx, kit);
    }
  },
  receive(ctx, pkg, data) {
    const s = stateOf2(ctx);
    const p = pkg.toLowerCase();
    if (p === "wristpad.bank") {
      const b = bankOf2(data);
      if (!b) return;
      s.bank = b;
      s.error = "";
      s.primaryPending = "";
      if (s.retry) {
        clearTimeout(s.retry);
        s.retry = null;
      }
    } else if (p === "wristpad.bankaccess") {
      const x = accessOf(data);
      if (!x) return;
      s.access = x;
    } else if (p === "wristpad.bankstatement") {
      const d = stmtOf(data);
      if (!d) return;
      for (const v of ctx.views()) {
        if (v.screen !== "statement" || v.account && v.account !== d.number) continue;
        if (!v.account) v.account = d.number;
        v.loading = false;
        v.error = "";
        if (d.offset === 0 || !v.data) v.data = d;
        else if (d.offset === v.data.rows.length) v.data = { ...d, rows: [...v.data.rows, ...d.rows], offset: 0 };
      }
    } else if (p === "wristpad.bankconfirm") {
      const c2 = confirmOf(data);
      if (!c2) return;
      for (const v of ctx.views()) if (v.screen === "transfer" && v.stage === "checking") {
        v.confirm = c2;
        v.stage = "confirm";
      }
    } else if (p === "wristpad.bankadvances") {
      const a = advancesOf(data);
      if (!a) return;
      s.adv = a;
      s.advError = "";
    } else return;
    if (ctx.top()) ctx.redraw();
  },
  result(ctx, r) {
    const s = stateOf2(ctx);
    const views = ctx.views();
    const mine = !!ctx.top();
    switch (r.action) {
      case "bank":
        if (r.ok) return true;
        s.error = r.text;
        break;
      case "bankget":
        return true;
      case "bankpage":
        if (r.ok) return true;
        for (const v of views) if (v.screen === "statement" && v.loading) {
          v.loading = false;
          v.error = r.text;
        }
        break;
      case "bankcheck":
        if (r.ok) return true;
        for (const v of views) if (v.screen === "transfer" && v.stage === "checking") {
          v.stage = "form";
          v.error = r.text;
        }
        break;
      case "banktransfer":
        for (const v of views) if (v.screen === "transfer" && (v.stage === "sending" || v.stage === "confirm")) {
          if (r.ok) {
            v.stage = "done";
            v.text = r.text;
          } else {
            v.stage = "form";
            v.error = r.text;
            v.confirm = null;
          }
        }
        if (!mine && r.text) ctx.toast(T3.title, r.text);
        if (r.ok) void ctx.send("BankGet", {});
        break;
      case "bankprimary":
        s.primaryPending = "";
        if (r.ok) {
          s.note = "";
          if (r.text) ctx.toast(T3.title, r.text);
        } else s.note = r.text;
        break;
      case "bankloanget":
        if (r.ok) return true;
        s.advError = r.text;
        break;
      case "bankloanpay":
        for (const v of views) if (v.screen === "advances" && (v.stage === "sending" || v.stage === "confirm")) {
          v.stage = "form";
          v.pick = null;
          if (r.ok) {
            v.text = r.text;
            v.error = "";
            v.amounts = {};
          } else {
            v.error = r.text;
            v.text = "";
          }
        }
        if (!mine && r.text) ctx.toast(T3.title, r.text);
        if (r.ok) void ctx.send("BankGet", {});
        break;
      default:
        return false;
    }
    if (mine) ctx.redraw();
    else if (!r.ok && r.text && r.action !== "banktransfer" && r.action !== "bankloanpay") ctx.toast(T3.title, r.text);
    return true;
  }
};

// src/apps/outfit.ts
var isObj5 = (x) => !!x && typeof x === "object" && !Array.isArray(x);
var str6 = (x) => typeof x === "string" ? x : typeof x === "number" ? String(x) : "";
var num4 = (x) => typeof x === "number" && Number.isFinite(x) ? x : Number(x) || 0;
var bool4 = (x) => x === true || x === 1;
var arr4 = (x, f) => Array.isArray(x) ? x.filter(isObj5).map(f) : [];
var rowOf2 = (o) => ({ label: str6(o.label), value: str6(o.value) });
function stateOf3(d) {
  if (!isObj5(d)) return null;
  const o = isObj5(d.outfit) ? d.outfit : null;
  const can = isObj5(d.can) ? d.can : {};
  return {
    member: bool4(d.member) && !!o,
    invites: arr4(d.invites, (i) => ({ outfit: str6(i.outfit), ticker: str6(i.ticker), by: str6(i.by), role: str6(i.role), sent: str6(i.sent), when: num4(i.when) })),
    outfit: o ? {
      name: str6(o.name),
      ticker: str6(o.ticker),
      founder: str6(o.founder),
      role: str6(o.role),
      registered: str6(o.registered),
      formed: o.formed === void 0 ? true : bool4(o.formed),
      members: num4(o.members),
      cap: num4(o.cap),
      full: bool4(o.full),
      ladder: arr4(o.ladder, rowOf2),
      invitesOut: num4(o.invites_out),
      operations: str6(o.operations)
    } : null,
    can: { invite: bool4(can.invite), kick: bool4(can.kick) },
    roster: arr4(d.roster, (m) => ({ name: str6(m.name), role: str6(m.role), founder: bool4(m.founder), me: bool4(m.me) })),
    out: arr4(d.out, (v) => ({ name: str6(v.name), role: str6(v.role), by: str6(v.by), when: num4(v.when) })),
    roles: Array.isArray(d.roles) ? d.roles.map(str6).filter(Boolean) : []
  };
}
function moneyOf(d) {
  if (!isObj5(d)) return null;
  return {
    member: bool4(d.member),
    purse: str6(d.purse),
    total: str6(d.total),
    accounts: arr4(d.accounts, (a) => ({ number: str6(a.number), label: str6(a.label), balance: str6(a.balance), access: bool4(a.access) })),
    money: arr4(d.money, rowOf2),
    fleet: arr4(d.fleet, (f) => ({ name: str6(f.name), where: str6(f.where), rows: arr4(f.rows, rowOf2) }))
  };
}
var C4 = {
  title: "Outfit",
  loading: "Loading",
  noAnswer: "Your wristpad doesn't answer.",
  noApp: "Your wristpad has no Outfit app installed.",
  // =outfit
  founded: (who, reg) => [who ? `Founded by ${who}` : "", reg === "charter in review" ? reg : reg ? `registered ${reg}` : ""].filter(Boolean).join(" \xB7 "),
  members: "Members",
  charter: "Charter",
  operations: "Operations",
  invitesOut: "Invitations out",
  finances: "Finances",
  purse: "Purse",
  noAccess: "no access",
  total: "Accounts total",
  fleet: "Fleet",
  noHulls: "No hulls on the outfit's title.",
  ofCap: (n, cap2) => cap2 > 0 ? `${n} of ${cap2}` : String(n),
  // =roster
  roster: "Roster",
  rosterOf: (t) => `${t} roster`,
  seats: (n, cap2) => cap2 > 0 ? `${n} of ${cap2} members` : `${n} ${n === 1 ? "member" : "members"}`,
  seatsLeft: (k) => k > 0 ? `${k} ${k === 1 ? "seat" : "seats"} left` : "FULL",
  you: "you",
  remove: "Remove",
  withdraw: "Withdraw",
  outLine: (role, by, ago) => [role || "member", [by ? `from ${by}` : "", ago === "now" ? "just now" : ago ? `${ago} ago` : ""].filter(Boolean).join(", ")].filter(Boolean).join(" \xB7 "),
  noOut: "No invitations out.",
  rosterFine: "\u2605 founder. The founder can't be removed. To leave the outfit, use an outfit terminal.",
  // =invite
  invite: "Invite",
  inviteSomeone: "Invite someone",
  who: "Who",
  whoHint: "Someone who doesn't already belong to an outfit.",
  as: "As",
  send: "Send invitation",
  sending: "Sending",
  needWho: "Who do you want to invite?",
  oneWord: "Their given name, one word.",
  inviteFine: "They answer from their own pad or at an outfit terminal. New roles are set up at an outfit terminal.",
  notYet: "Your outfit is still being registered; you cannot invite members yet.",
  // =invites, =accept, =decline
  none: "No outfit",
  noneWhy: "You don't belong to an outfit. Outfits are founded at an outfit terminal.",
  invitations: "Invitations",
  noInvites: "You have no pending invitations.",
  invitedBy: (who) => `Invited by ${who}`,
  role: "Role",
  sent: "Sent",
  ticker: "Ticker",
  accept: "Accept",
  decline: "Decline",
  noneFine: "You can belong to only one outfit at a time. Joining takes a free seat on its charter.",
  // confirm steps (DRAFT)
  cancel: "Cancel",
  kickQ: (who) => `Remove ${who} from the outfit?`,
  kickWhy: "They lose their role and their seat on the charter. Only a new invitation brings them back.",
  withdrawQ: (who) => `Withdraw ${who}'s invitation?`,
  withdrawWhy: "They can't accept it after this. They're told it was withdrawn.",
  acceptQ: (o) => `Join ${o}?`,
  acceptWhy: "You can belong to only one outfit at a time. Joining takes a free seat on its charter, and your other invitations are dropped.",
  declineQ: (o) => `Decline the invitation to join ${o}?`,
  declineWhy: "It can't be taken back; they would have to invite you again.",
  // stopped
  stopped: "Program stopped",
  stoppedWhy: (t) => `The ${t} program is stopped.`,
  run: (t) => `Run ${t}`,
  runningNow: "Running now",
  stop: "Stop",
  nothingRunning: "Nothing else is running."
};
var states4 = /* @__PURE__ */ new Map();
var moneys = /* @__PURE__ */ new Map();
var errors2 = /* @__PURE__ */ new Map();
var asked3 = /* @__PURE__ */ new Map();
var later2 = /* @__PURE__ */ new Map();
var timer4 = (f, ms) => {
  const t = setTimeout(f, ms);
  t.unref?.();
  return t;
};
var WINDOW2 = 2100;
var ACTION_WAIT2 = 45e3;
function ask4(ctx) {
  const sid = ctx.sid;
  if (!sid) return;
  const was = later2.get(sid);
  if (was) {
    clearTimeout(was);
    later2.delete(sid);
  }
  const wait2 = WINDOW2 - (Date.now() - (asked3.get(sid) ?? 0));
  if (wait2 > 0) {
    later2.set(sid, timer4(() => {
      later2.delete(sid);
      if (ctx.views().length) ask4(ctx);
    }, wait2));
    return;
  }
  asked3.set(sid, Date.now());
  void ctx.send("OutfitGet", {});
}
var ACTION = { kick: "outfitkick", withdraw: "outfituninvite", accept: "outfitaccept", decline: "outfitdecline", invite: "outfitinvite" };
var waits2 = /* @__PURE__ */ new WeakMap();
var wait = (ctx, v) => {
  const t0 = waits2.get(v);
  if (t0) clearTimeout(t0);
  waits2.set(v, timer4(() => {
    if (v.sending) {
      v.sending = false;
      v.err = C4.noAnswer;
      if (ctx.top() === v) ctx.redraw();
    }
  }, ACTION_WAIT2));
};
var appOf7 = (ctx) => {
  try {
    return ctx.status().apps.find((a) => a.key === "outfit") ?? null;
  } catch {
    return null;
  }
};
var initials2 = (name) => name.split(/\s+/).filter(Boolean).map((w) => w[0].toUpperCase()).join("").slice(0, 2) || "?";
function header2(ctx, kit, s, title = C4.title, actions = []) {
  const head5 = kit.head(title, glyphOf("outfit"));
  for (const a of actions) {
    if (a === "invite" && !(s?.can.invite && s.outfit?.formed)) continue;
    head5.append(kit.h("button", {
      ...kit.key(`of-h-${a}`),
      class: "of-hb",
      type: "button",
      "data-testid": `of-${a}-key`,
      "aria-label": a === "roster" ? C4.roster : C4.inviteSomeone,
      title: a === "roster" ? C4.roster : C4.inviteSomeone,
      onclick: () => a === "roster" ? ctx.push("roster", {}) : openInvite(ctx, s)
    }, a === "roster" ? kit.icon("list") : kit.h("span", { class: "of-plus", "aria-hidden": "true" }, "+")));
  }
  return head5;
}
var openInvite = (ctx, s) => ctx.push("invite", { who: "", role: s?.roles[0] ?? "member", sending: false, err: "" });
function seatsLine(kit, o, text) {
  return kit.h("div", { class: "of-seats", "data-testid": "of-seats" }, o.cap > 0 ? kit.meter(Math.min(1, o.members / o.cap)) : null, kit.h("span", {}, text));
}
var tickerBox = (kit, t) => kit.h("span", { class: "of-tick", "aria-hidden": "true" }, t);
function renderMain2(ctx, kit, s, m) {
  const { h: h2 } = kit;
  const o = s.outfit;
  const charter = o.ladder.find((r) => r.label === "Charter");
  const rest = o.ladder.filter((r) => r !== charter);
  const tiles = [
    [C4.members, h2("span", {}, o.cap > 0 ? kit.meter(Math.min(1, o.members / o.cap)) : null, C4.ofCap(o.members, o.cap))]
  ];
  if (charter) tiles.push([C4.charter, charter.value]);
  if (o.operations) tiles.push([C4.operations, o.operations]);
  const finances = [];
  if (!m) finances.push(kit.h("p", { class: "fine of-wait", "data-testid": "of-money-wait" }, `${C4.loading}\u2026`));
  else {
    const pairs = [[C4.purse, m.purse]];
    for (const a of m.accounts) pairs.push([[a.number, a.label].filter(Boolean).join(" "), a.access ? a.balance : C4.noAccess]);
    if (m.total) pairs.push([C4.total, m.total]);
    for (const r of m.money) pairs.push([r.label, r.value]);
    finances.push(rows(kit, pairs, "of-finances"));
  }
  const fleet = !m ? [] : m.fleet.length ? m.fleet.flatMap((f) => [h2("div", { class: "of-hull", "data-testid": "of-hull" }, h2("b", {}, f.name), h2("span", {}, f.where)), rows(kit, f.rows.map((r) => [r.label, r.value]), "", true)]) : [h2("p", { class: "fine" }, C4.noHulls)];
  return [kit.statusBar(), header2(ctx, kit, s, C4.title, ["roster", "invite"]), h2(
    "div",
    { class: "body of-body", "data-testid": "of-main" },
    h2("section", { class: "of-card" }, tickerBox(kit, o.ticker), h2(
      "span",
      { class: "of-ob" },
      h2("b", { "data-testid": "of-name" }, o.name),
      h2("small", {}, C4.founded(o.founder, o.registered)),
      o.role ? h2("span", { class: "of-rl" }, h2("span", { class: "plate on", "data-testid": "of-role" }, o.role)) : null
    )),
    h2("dl", { class: "of-stats" }, ...tiles.map(([k, v]) => h2("div", {}, h2("dt", {}, k), h2("dd", {}, v)))),
    rows(kit, [...rest.map((r) => [r.label, r.value]), [C4.invitesOut, String(o.invitesOut)]], "of-ladder"),
    kit.sec(C4.finances),
    ...finances,
    m ? kit.sec(C4.fleet, m.fleet.length || void 0) : null,
    ...fleet
  )].filter((x) => !!x);
}
function rows(kit, pairs, testid = "", sub = false) {
  return kit.h(
    "ul",
    { class: `of-kv${sub ? " sub" : ""}`, ...testid ? { "data-testid": testid } : {} },
    ...pairs.filter(([, v]) => v !== "").map(([k, v]) => kit.h("li", {}, kit.h("span", {}, k), kit.h("b", {}, v)))
  );
}
function renderNone(ctx, kit, s) {
  const { h: h2 } = kit;
  return [kit.statusBar(), header2(ctx, kit, s), h2(
    "div",
    { class: "body of-body", "data-testid": "of-none" },
    h2("div", { class: "of-none" }, kit.icon("outfit"), h2("span", { class: "big" }, C4.none), h2("span", { class: "why" }, C4.noneWhy)),
    kit.sec(C4.invitations, s.invites.length || void 0),
    ...s.invites.length ? s.invites.map((v, i) => h2(
      "section",
      { class: "of-inv", "data-testid": "of-invite", "data-ticker": v.ticker },
      h2("div", { class: "of-ih" }, tickerBox(kit, v.ticker), h2("span", { class: "of-ob" }, h2("b", {}, v.outfit), h2("small", {}, C4.invitedBy(v.by)))),
      h2("dl", {}, h2("div", {}, h2("dt", {}, C4.role), h2("dd", {}, v.role || "member")), h2("div", {}, h2("dt", {}, C4.sent), h2("dd", {}, v.sent || kit.ago(v.when))), h2("div", {}, h2("dt", {}, C4.ticker), h2("dd", {}, v.ticker))),
      h2(
        "div",
        { class: "of-two" },
        h2("button", { ...kit.key(`of-acc${i}`), class: "pill", type: "button", "data-testid": "of-accept", onclick: () => confirm(ctx, "accept", { ticker: v.ticker, outfit: v.outfit }) }, C4.accept),
        h2("button", { ...kit.key(`of-dec${i}`), class: "pill ghost", type: "button", "data-testid": "of-decline", onclick: () => confirm(ctx, "decline", { ticker: v.ticker, outfit: v.outfit }) }, C4.decline)
      )
    )) : [h2("p", { class: "fine", "data-testid": "of-no-invites" }, C4.noInvites)],
    h2("p", { class: "fine" }, C4.noneFine)
  )];
}
function renderRoster(ctx, kit, s) {
  const { h: h2 } = kit;
  const o = s.outfit;
  const left = o.cap > 0 ? o.cap - o.members : -1;
  return [kit.statusBar(), header2(ctx, kit, s, C4.rosterOf(o.ticker), ["invite"]), h2(
    "div",
    { class: "body of-body", "data-testid": "of-roster" },
    seatsLine(kit, o, [C4.seats(o.members, o.cap), left >= 0 ? C4.seatsLeft(left) : ""].filter(Boolean).join(" \xB7 ")),
    kit.sec(C4.members, s.roster.length),
    ...s.roster.map((p, i) => h2(
      "div",
      { class: "item of-mem", "data-testid": "of-member" },
      h2("span", { class: "of-av", "aria-hidden": "true" }, initials2(p.name)),
      h2("span", { class: "grow" }, h2("b", {}, p.name, p.founder ? h2("span", { class: "of-star", "aria-label": "founder" }, " \u2605") : null, p.me ? h2("span", { class: "of-me" }, C4.you) : null), h2("small", {}, p.role || "member")),
      s.can.kick && !p.founder && !p.me ? h2("button", { ...kit.key(`of-kick${i}`), class: "pill ghost", type: "button", "data-testid": "of-remove", "aria-label": `${C4.remove} ${p.name}`, onclick: () => confirm(ctx, "kick", { name: p.name, n: i + 1 }) }, C4.remove) : null
    )),
    kit.sec(C4.invitesOut, s.out.length || void 0),
    ...s.out.length ? s.out.map((v, i) => h2(
      "div",
      { class: "item of-mem", "data-testid": "of-out" },
      h2("span", { class: "of-av", "aria-hidden": "true" }, initials2(v.name)),
      h2("span", { class: "grow" }, h2("b", {}, v.name), h2("small", { class: "of-wrap" }, C4.outLine(v.role, v.by, kit.ago(v.when)))),
      s.can.invite ? h2("button", { ...kit.key(`of-wd${i}`), class: "pill ghost", type: "button", "data-testid": "of-withdraw", "aria-label": `${C4.withdraw} ${v.name}`, onclick: () => confirm(ctx, "withdraw", { name: v.name, n: i + 1 }) }, C4.withdraw) : null
    )) : [h2("p", { class: "fine" }, C4.noOut)],
    h2("p", { class: "fine" }, C4.rosterFine)
  )];
}
var caret2 = null;
function renderInvite(ctx, kit, v, s) {
  const { h: h2 } = kit;
  const o = s.outfit;
  const left = o.cap > 0 ? o.cap - o.members : -1;
  const roles = s.roles.length ? s.roles : ["member"];
  if (!roles.includes(v.role)) v.role = roles[0];
  const go2 = () => {
    if (v.sending) return;
    const who = v.who.trim();
    if (!who) {
      v.err = C4.needWho;
      ctx.redraw();
      return;
    }
    if (/\s/.test(who)) {
      v.err = C4.oneWord;
      ctx.redraw();
      return;
    }
    v.sending = true;
    v.err = "";
    void ctx.send("OutfitInvite", { name: who, role: v.role });
    wait(ctx, v);
    ctx.redraw();
  };
  const input = h2("input", { ...kit.key("of-who"), id: "of-who", class: "of-input", type: "text", autocomplete: "off", spellcheck: "false", maxlength: "40", "data-testid": "of-who", "aria-describedby": "of-who-hint" });
  input.value = v.who;
  input.addEventListener("input", () => {
    v.who = input.value;
    caret2 = input.selectionStart;
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      go2();
    }
  });
  if (caret2 !== null) {
    const at = caret2;
    queueMicrotask(() => {
      if (input.ownerDocument.activeElement === input) try {
        input.setSelectionRange(at, at);
      } catch {
      }
    });
  }
  const blocked = !o.formed ? C4.notYet : "";
  return [kit.statusBar(), header2(ctx, kit, s, C4.invite), h2(
    "div",
    { class: "body of-body", "data-testid": "of-invite-form" },
    left >= 0 ? seatsLine(kit, o, left > 0 ? `${C4.seatsLeft(left)} on the charter` : C4.seatsLeft(0)) : null,
    h2("label", { class: "sec", for: "of-who" }, C4.who),
    h2("div", { class: "of-fld" }, input),
    h2("p", { class: "of-hint", id: "of-who-hint" }, C4.whoHint),
    h2(
      "fieldset",
      { class: "of-fs" },
      h2("legend", { class: "sec" }, C4.as),
      h2("div", { class: "of-roles", role: "radiogroup" }, ...roles.map((r, i) => {
        const radio = h2("input", { type: "radio", name: "of-role", value: r, "data-testid": "of-role-opt", ...kit.key(`of-role${i}`) });
        radio.checked = r === v.role;
        radio.addEventListener("change", () => {
          if (radio.checked) {
            v.role = r;
          }
        });
        return h2("label", { class: "of-ropt" }, radio, h2("span", {}, r));
      }))
    ),
    v.err || blocked ? h2("p", { class: "of-err", role: "alert", "data-testid": "of-error" }, v.err || blocked) : null,
    h2("button", { ...kit.key("of-send"), class: "pill of-go", type: "button", "data-testid": "of-send", disabled: v.sending || !!blocked ? true : void 0, onclick: go2 }, v.sending ? `${C4.sending}\u2026` : C4.send),
    h2("p", { class: "fine" }, C4.inviteFine)
  )];
}
function confirm(ctx, what, p) {
  ctx.push("confirm", { what, name: p.name ?? "", n: p.n ?? 0, ticker: p.ticker ?? "", outfit: p.outfit ?? "", sending: false, err: "" });
}
function renderConfirm2(ctx, kit, v, s) {
  const { h: h2 } = kit;
  const q = v.what === "kick" ? C4.kickQ(v.name) : v.what === "withdraw" ? C4.withdrawQ(v.name) : v.what === "accept" ? C4.acceptQ(v.outfit) : C4.declineQ(v.outfit);
  const why = v.what === "kick" ? C4.kickWhy : v.what === "withdraw" ? C4.withdrawWhy : v.what === "accept" ? C4.acceptWhy : C4.declineWhy;
  const word2 = v.what === "kick" ? C4.remove : v.what === "withdraw" ? C4.withdraw : v.what === "accept" ? C4.accept : C4.decline;
  const go2 = () => {
    if (v.sending) return;
    v.sending = true;
    v.err = "";
    if (v.what === "kick") void ctx.send("OutfitKick", { name: v.name, n: v.n });
    else if (v.what === "withdraw") void ctx.send("OutfitUninvite", { name: v.name, n: v.n });
    else void ctx.send(v.what === "accept" ? "OutfitAccept" : "OutfitDecline", { ticker: v.ticker });
    wait(ctx, v);
    ctx.redraw();
  };
  return [kit.statusBar(), header2(ctx, kit, s), h2(
    "div",
    { class: "body of-body", "data-testid": "of-confirm", "data-what": v.what },
    h2("p", { class: "of-q" }, q),
    h2("p", { class: "of-why" }, why),
    v.err ? h2("p", { class: "of-err", role: "alert", "data-testid": "of-error" }, v.err) : null,
    h2(
      "div",
      { class: "of-two" },
      h2("button", { ...kit.key("of-cancel"), class: "pill ghost", type: "button", "data-testid": "of-cancel", onclick: () => ctx.back() }, C4.cancel),
      h2("button", { ...kit.key("of-go"), class: "pill", type: "button", "data-testid": "of-go", disabled: v.sending ? true : void 0, onclick: go2 }, v.sending ? `${C4.sending}\u2026` : word2)
    )
  )];
}
function stoppedScreen4(ctx, kit, a) {
  const { h: h2 } = kit;
  let others = [];
  try {
    others = ctx.status().apps.filter((x) => x.state === "running" && x.key !== a.key);
  } catch {
  }
  return [
    kit.statusBar(),
    kit.head(C4.title, glyphOf("outfit")),
    h2(
      "div",
      { class: "body of-body", "data-testid": "of-stopped" },
      kit.state(C4.stopped, C4.stoppedWhy(a.title || C4.title), "of-stopped-state"),
      kit.sec(C4.runningNow, others.length || void 0),
      ...others.length ? others.map((o) => h2(
        "div",
        { class: "item" },
        kit.icon(glyphOf(o.key)),
        h2("span", { class: "grow" }, o.title),
        h2("button", { ...kit.key(`of-stop-${o.key}`), class: "pill ghost", type: "button", "data-testid": "of-stop", "aria-label": `${C4.stop} ${o.title}`, onclick: () => ctx.runStop(o.key, false) }, C4.stop)
      )) : [h2("p", { class: "fine" }, C4.nothingRunning)]
    ),
    h2("div", { class: "of-foot" }, h2("button", { ...kit.key("of-run"), class: "pill", type: "button", "data-testid": "of-run", onclick: () => ctx.runStop(a.key, true) }, C4.run(a.title || C4.title)))
  ];
}
var CSS6 = `
.wp .of-hb{width:44px;height:44px;display:grid;place-items:center;flex:none}
.wp .of-hb .ic{width:18px;height:18px}
.wp .of-plus{font-size:24px;line-height:1;color:var(--wp-lcd-hi)}
.wp .of-card{display:flex;gap:12px;align-items:center;padding:12px 0 8px}
.wp .of-tick{display:grid;place-items:center;flex:none;width:52px;height:52px;border:2px solid var(--wp-lcd);font-size:15px;letter-spacing:.08em;color:var(--wp-lcd-hi)}
.wp .of-ob{display:flex;flex-direction:column;min-width:0;gap:2px}
.wp .of-ob b{font-weight:400;font-size:15px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .of-ob small{font-size:12px;color:var(--wp-dim)}
.wp .of-rl{display:flex;gap:6px;margin-top:4px;flex-wrap:wrap}
.wp .of-stats{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0 0}
.wp .of-stats div{padding:6px 8px;border:1px solid var(--wp-faint);min-width:0}
.wp .of-stats dt{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .of-stats dd{margin:2px 0 0;font-size:14px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .of-kv{list-style:none;margin:6px 0 0;padding:0}
.wp .of-kv li{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:baseline;min-height:30px;padding:5px 0;font-size:13px;border-bottom:1px dashed var(--wp-faint)}
.wp .of-kv li span{min-width:0;overflow-wrap:anywhere}
.wp .of-kv li b{font-weight:400;font-variant-numeric:tabular-nums;text-align:right;color:var(--wp-lcd-hi)}
.wp .of-kv.sub li{padding-left:12px;color:var(--wp-dim)}
.wp .of-hull{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:8px 0 2px;font-size:14px}
.wp .of-hull b{font-weight:400;color:var(--wp-lcd-hi)}
.wp .of-hull span{font-size:12px;color:var(--wp-dim)}
.wp .of-seats{display:flex;align-items:center;gap:8px;font-size:13px;padding:8px 0;color:var(--wp-dim)}
.wp .of-av{display:grid;place-items:center;flex:none;width:36px;height:36px;border:1px solid var(--wp-faint);font-size:13px;letter-spacing:.06em;color:var(--wp-dim)}
.wp .of-mem .grow b{font-weight:400;display:flex;align-items:center;gap:6px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .of-star{color:var(--wp-lcd-hi)}
.wp .of-me{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim);border:1px solid var(--wp-faint);padding:0 5px}
.wp .of-wrap{white-space:normal}
.wp .of-fld{display:flex;align-items:center;min-height:52px;padding:0 12px;margin-top:6px;border:1px solid var(--wp-lcd)}
.wp .of-input{flex:1;min-width:0;background:none;border:0;outline:0;padding:0;color:var(--wp-lcd-hi);font:inherit;font-size:18px}
.wp .of-hint{font-size:12px;color:var(--wp-faint);margin:4px 0 0}
.wp .of-fs{border:0;margin:0;padding:0;min-width:0}
.wp .of-fs legend{padding:0;width:100%}
.wp .of-roles{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px}
.wp .of-ropt{display:flex;align-items:center;gap:10px;min-height:48px;padding:0 10px;cursor:pointer;font-size:14px;border:1px solid var(--wp-faint);min-width:0}
.wp .of-ropt span{overflow-wrap:anywhere}
.wp .of-ropt:has(input:checked){border-color:var(--wp-lcd-hi);color:var(--wp-lcd-hi)}
.wp .of-ropt input{appearance:none;margin:0;width:16px;height:16px;border:1px solid var(--wp-lcd);display:grid;place-items:center;flex:none}
.wp .of-ropt input:checked::after{content:"";width:8px;height:8px;background:var(--wp-lcd-hi)}
.wp .of-ropt input:focus-visible{outline:1px solid var(--wp-lcd-hi);outline-offset:2px}
.wp .of-go{width:100%;min-height:52px;margin-top:14px;font-size:15px;letter-spacing:.08em}
.wp .of-err{margin:10px 0 0;font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .of-none{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:18px 12px 8px}
.wp .of-none .big{font-size:18px;letter-spacing:.18em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .of-none .why{font-size:13px;color:var(--wp-dim);max-width:30ch}
.wp .of-none .ic{width:44px;height:44px;opacity:.6}
.wp .of-inv{padding:10px 12px;margin-top:6px;border:2px solid var(--wp-lcd)}
.wp .of-ih{display:flex;gap:10px;align-items:center}
.wp .of-inv .of-tick{width:48px;height:48px}
.wp .of-inv dl{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:10px 0 0}
.wp .of-inv dt{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .of-inv dd{margin:2px 0 0;font-size:14px;overflow-wrap:anywhere}
.wp .of-two{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px}
.wp .of-q{font-size:16px;color:var(--wp-lcd-hi);margin:16px 0 6px;overflow-wrap:anywhere}
.wp .of-why{font-size:13px;color:var(--wp-dim);margin:0}
.wp .of-foot{display:flex;justify-content:flex-end;padding:6px 12px 10px;flex:none}
`;
function onResult3(ctx, action, ok, text) {
  const sid = ctx.sid ?? "";
  if (action === "outfitget") {
    if (ok) return true;
    states4.delete(sid);
    moneys.delete(sid);
    errors2.set(sid, text || C4.noAnswer);
    ctx.redraw();
    return true;
  }
  const vs = [...ctx.views()].reverse();
  const v = vs.find((x) => (x.screen === "invite" || x.screen === "confirm") && x.sending && ACTION[x.screen === "invite" ? "invite" : x.what] === action);
  if (!v) {
    if (text) ctx.toast(C4.title, text);
    return true;
  }
  const t = waits2.get(v);
  if (t) {
    clearTimeout(t);
    waits2.delete(v);
  }
  v.sending = false;
  if (!ok) {
    v.err = text || C4.noAnswer;
    if (ctx.top() === v) ctx.redraw();
    return true;
  }
  v.err = "";
  if (text) ctx.toast(C4.title, text);
  if (ctx.top() === v) ctx.back();
  else ctx.redraw();
  return true;
}
var app6 = {
  keys: ["outfit"],
  title: C4.title,
  inbound: ["Wristpad.OutfitState", "Wristpad.OutfitMoney"],
  actions: ["outfitget", "outfitinvite", "outfituninvite", "outfitkick", "outfitaccept", "outfitdecline"],
  css: CSS6,
  restorable: true,
  open(ctx) {
    if (ctx.sid) errors2.delete(ctx.sid);
    ctx.push("outfit", {});
    ask4(ctx);
    return true;
  },
  render(ctx, kit, view) {
    const v = view;
    const a = appOf7(ctx);
    if (!a) return [kit.statusBar(), kit.head(C4.title, glyphOf("outfit")), kit.h("div", { class: "body of-body", "data-testid": "of-missing" }, kit.state(C4.noApp, "", "of-reason"))];
    if (a.state === "stopped") return stoppedScreen4(ctx, kit, a);
    const sid = ctx.sid ?? "";
    const s = states4.get(sid) ?? null;
    const err = errors2.get(sid) ?? "";
    if (!s) {
      if (err && Date.now() - (asked3.get(sid) ?? 0) > 1e4) {
        errors2.delete(sid);
        ask4(ctx);
      }
      return [kit.statusBar(), kit.head(C4.title, glyphOf("outfit")), kit.h(
        "div",
        { class: "body of-body", "data-testid": "of-wait" },
        err ? kit.state(err, "", "of-reason") : kit.state(C4.loading, "", "of-waiting", true)
      )];
    }
    if (v.screen === "confirm") return renderConfirm2(ctx, kit, v, s);
    if (!s.member || !s.outfit) return renderNone(ctx, kit, s);
    if (v.screen === "roster") return renderRoster(ctx, kit, s);
    if (v.screen === "invite") return renderInvite(ctx, kit, v, s);
    return renderMain2(ctx, kit, s, moneys.get(sid) ?? null);
  },
  receive(ctx, pkg, data) {
    const sid = ctx.sid;
    if (!sid) return;
    const p = pkg.toLowerCase();
    if (p === "wristpad.outfitstate") {
      const s = stateOf3(data);
      if (!s) return;
      const was = states4.get(sid);
      states4.set(sid, s);
      errors2.delete(sid);
      if (!s.member) moneys.delete(sid);
      else if (was?.outfit?.ticker !== s.outfit?.ticker) moneys.delete(sid);
      if (was && was.member !== s.member) {
        let t = ctx.top();
        while (t && (t.screen === "roster" || t.screen === "invite" && !t.sending)) {
          ctx.back();
          t = ctx.top();
        }
      }
    } else if (p === "wristpad.outfitmoney") {
      const m = moneyOf(data);
      if (!m) return;
      if (m.member) moneys.set(sid, m);
      else moneys.delete(sid);
    } else return;
    if (ctx.views().length) ctx.redraw();
  },
  result(ctx, r) {
    return onResult3(ctx, r.action, r.ok, typeof r.text === "string" ? r.text : "");
  }
};

// src/apps/messages.ts
var KEY3 = "messages";
var LIMIT = { text: 280, mail: 2e3 };
var PENDING_MS = 3e4;
var T4 = {
  title: "Messages",
  mailbox: "Mailbox",
  storedUnread: (stored, unread) => `${stored} stored \xB7 ${unread} unread`,
  noMessages: "No messages.",
  // (game) "No messages. Send one with =msg text <name> = <message>."
  carrier: { linked: "NetSat carrier", black: "In the black", nosignal: "No signal" },
  synced: (ago) => !ago ? "Not synced" : ago === "now" ? "Synced just now" : `Synced ${ago} ago`,
  held: (n) => `${n} held`,
  free: (u) => `${u.toLocaleString("en-US")}u free`,
  status: { held: "Held", sent: "Sent", delivered: "Delivered", bounced: "Bounced" },
  newPlate: "New",
  kindTag: (k) => k === "mail" ? "MAIL" : "TEXT",
  kindWord: (k) => k === "mail" ? "Mail" : "Text",
  toWho: (who) => who ? `To ${who}` : "",
  fromWho: (who) => `From ${who}`,
  nOf: (n, of) => `${n} of ${of}`,
  ago: (a) => a === "now" ? "Just now" : a ? `${a} ago` : "",
  heldNote: "Held messages go out the next time a ship's computer syncs with a NetSat relay. Nothing arrives faster than light can carry it.",
  newMsg: "New",
  newMsgLabel: "New message",
  reply: "Reply",
  del: "Delete",
  delLabel: "Delete this message",
  delAsk: "Delete this message? It frees space on this pad only.",
  delRead: "Delete read",
  delReadAsk: "Delete every message you have read? It frees space on this pad only.",
  cancel: "Cancel",
  loading: "Loading",
  kind: "Kind",
  to: "To",
  toHint: "Their on-air name in full, or a radio id",
  body: "Message",
  bodyHint: (k) => k === "mail" ? "A mail holds 2000 characters" : "A text holds 280 characters",
  count: (n, max) => `${n} / ${max}`,
  replyingTo: "Replying to",
  routeLinked: "On NetSat: it goes out as soon as you send it.",
  routeBlack: "Held: no NetSat carrier -- goes out on your next =sync.",
  // (game) cmd_text's held line
  send: (k) => k === "mail" ? "Send mail" : "Send text",
  sending: "Sending",
  pendingSend: "Typing it on your pad. It shows here once it is in.",
  pendingDelete: "Deleting it on your pad.",
  stopped: "Stopped",
  stoppedWhy: "The Messages program is stopped.",
  // (game) why_cant_run_program
  runIt: "Run Messages",
  runningNow: "Running now",
  nothingRunning: "Nothing else is running.",
  compute: (used, total) => `Compute: ${used} of ${total} cu in use`,
  stop: "Stop"
};
var states5 = /* @__PURE__ */ new WeakMap();
var stateOf4 = (ctx) => states5.get(ctx) ?? states5.set(ctx, { mail: null, asked: false, error: "", pending: "", pendingAt: 0, confirmRead: false, mark: "" }).get(ctx);
var fields = /* @__PURE__ */ new WeakMap();
var appOf8 = (ctx) => ctx.status()?.apps.find((a) => a.key === KEY3) ?? null;
var running = (ctx) => appOf8(ctx)?.state === "running";
var askMail = (ctx) => {
  const s = stateOf4(ctx);
  s.asked = true;
  void ctx.send("Mail", {});
};
var toList = (ctx) => {
  let guard = 12;
  while (guard-- > 0 && ctx.top() && ctx.top().screen !== "list" && ctx.views().length > 1) ctx.back();
  if (ctx.top()?.screen !== "list") ctx.replace("list");
};
var setPending = (ctx, what) => {
  const s = stateOf4(ctx);
  s.pending = what;
  s.pendingAt = Date.now();
  const t = setTimeout(() => {
    if (s.pending === what && Date.now() - s.pendingAt >= PENDING_MS) {
      s.pending = "";
      ctx.redraw();
    }
  }, PENDING_MS);
  t.unref?.();
};
function linkLine2(kit, st2) {
  const { h: h2 } = kit;
  const c2 = st2.carrier;
  const right = [c2.held ? T4.held(c2.held) : "", T4.synced(kit.ago(c2.synced))].filter(Boolean).join(" \xB7 ");
  return h2(
    "div",
    { class: `messages-link${c2.state === "linked" ? "" : " blk"}`, "data-testid": "wp-mail-link" },
    h2("i", { class: `lamp${c2.state === "linked" ? "" : " off"}`, "aria-hidden": "true" }),
    h2("span", {}, T4.carrier[c2.state] ?? ""),
    h2("span", { class: "sp" }),
    h2("span", {}, right)
  );
}
function plateOf(kit, r) {
  const { h: h2 } = kit;
  if (r.unread) return h2("span", { class: "plate on", "data-testid": "wp-mail-plate" }, T4.newPlate);
  const w = r.dir === "out" ? T4.status[r.status] : "";
  if (!w) return null;
  return h2("span", { class: `plate${r.status === "held" || r.status === "bounced" ? " messages-warn" : r.status === "delivered" ? " messages-dim" : ""}`, "data-testid": "wp-mail-plate" }, w);
}
function renderList(ctx, kit) {
  const { h: h2 } = kit;
  const st2 = ctx.status();
  const s = stateOf4(ctx);
  const head5 = kit.head(T4.title, "messages");
  if (s.error && !s.mail) return [kit.statusBar(), head5, h2("div", { class: "body" }, kit.state("", s.error, "wp-mail-error"))];
  if (!s.mail) {
    if (!s.asked) askMail(ctx);
    return [kit.statusBar(), head5, h2("div", { class: "body" }, kit.state(T4.loading, "", "wp-mail-loading", true))];
  }
  const mark = `${appOf8(ctx)?.badge ?? 0}|${st2.carrier.held}|${st2.carrier.synced}`;
  if (s.mark && s.mark !== mark && !s.asked) askMail(ctx);
  s.mark = mark;
  const m = s.mail;
  const rows2 = [...m.rows].sort((a, b) => b.n - a.n);
  const anyRead = m.rows.some((r) => !r.unread);
  const anyHeld = m.rows.some((r) => r.dir === "out" && r.status === "held");
  const row = (r) => h2(
    "button",
    {
      ...kit.key(`mail${r.n}`),
      class: "messages-row",
      type: "button",
      "data-testid": "wp-mail-row",
      "data-n": String(r.n),
      ...r.unread ? { "data-unread": "" } : {},
      "aria-label": [r.dir === "out" ? T4.toWho(r.to) : r.from, T4.kindWord(r.kind), r.unread ? T4.newPlate : T4.status[r.status] ?? "", r.subject].filter(Boolean).join(". "),
      onclick: () => openMessage(ctx, r.n)
    },
    kit.icon(r.dir === "out" ? "send" : "messages"),
    h2("span", { class: "g" }, h2("b", {}, r.subject || (r.dir === "out" ? r.to : r.from)), h2("small", {}, r.dir === "out" ? T4.toWho(r.to) : r.from)),
    h2("span", { class: "r" }, h2("span", { class: "kd" }, T4.kindTag(r.kind)), plateOf(kit, r) ?? h2("span", {}, kit.ago(r.when)))
  );
  const confirm2 = s.confirmRead ? h2(
    "div",
    { class: "messages-ask", role: "group", "data-testid": "wp-mail-ask" },
    h2("p", {}, T4.delReadAsk),
    h2(
      "div",
      { class: "messages-acts" },
      h2("button", { ...kit.key("mreadno"), class: "pill ghost", type: "button", "data-testid": "wp-mail-ask-no", onclick: () => {
        s.confirmRead = false;
        ctx.redraw();
      } }, T4.cancel),
      h2("button", { ...kit.key("mreadyes"), class: "pill", type: "button", "data-testid": "wp-mail-ask-yes", onclick: () => {
        s.confirmRead = false;
        s.error = "";
        void ctx.send("MailDelete", { which: "read" });
        setPending(ctx, "delete");
        ctx.redraw();
      } }, T4.delRead)
    )
  ) : null;
  return [
    kit.statusBar(),
    head5,
    h2(
      "div",
      { class: "body", "data-testid": "wp-mail" },
      linkLine2(kit, st2),
      s.pending ? h2("p", { class: "messages-pending", role: "status", "data-testid": "wp-mail-pending" }, s.pending === "send" ? T4.pendingSend : T4.pendingDelete) : null,
      s.error ? h2("p", { class: "messages-err", role: "alert", "data-testid": "wp-mail-error" }, s.error) : null,
      kit.sec(T4.mailbox, T4.storedUnread(m.stored, m.unread)),
      ...rows2.length ? rows2.map(row) : [h2("p", { class: "fine" }, T4.noMessages)],
      st2.carrier.state !== "linked" && anyHeld ? h2("p", { class: "fine" }, T4.heldNote) : null,
      anyRead && !confirm2 ? h2("button", { ...kit.key("mdelread"), class: "txt messages-delread", type: "button", "data-testid": "wp-mail-delread", onclick: () => {
        s.confirmRead = true;
        ctx.redraw();
      } }, T4.delRead) : null,
      confirm2
    ),
    h2(
      "div",
      { class: "messages-foot" },
      h2("span", { "data-testid": "wp-mail-free" }, st2.storage ? T4.free(st2.storage.free) : ""),
      h2("button", { ...kit.key("mnew"), class: "pill", type: "button", "data-testid": "wp-mail-new", "aria-label": T4.newMsgLabel, onclick: () => compose(ctx, {}) }, kit.icon("send"), T4.newMsg)
    )
  ];
}
function openMessage(ctx, n) {
  ctx.push("read", { n, data: null, error: "", confirm: false, busy: false });
  void ctx.send("Read", { n });
}
function renderRead(ctx, kit, v) {
  const { h: h2 } = kit;
  const head5 = kit.head(T4.title, "messages");
  if (v.error && !v.data) return [kit.statusBar(), head5, h2("div", { class: "body" }, kit.state("", v.error, "wp-msg-error"))];
  if (!v.data) return [kit.statusBar(), head5, h2("div", { class: "body" }, kit.state(T4.loading, "", "wp-msg-loading", true))];
  const d = v.data;
  const of = stateOf4(ctx).mail?.stored ?? 0;
  const out = d.dir === "out";
  const who = out ? [T4.toWho(d.to), T4.status[d.status] ?? ""].filter(Boolean).join(" \xB7 ") : T4.fromWho(d.from);
  const acts = v.confirm ? h2(
    "div",
    { class: "messages-ask", role: "group", "data-testid": "wp-msg-ask" },
    h2("p", {}, T4.delAsk),
    h2(
      "div",
      { class: "messages-acts" },
      h2("button", { ...kit.key("mdelno"), class: "pill ghost", type: "button", "data-testid": "wp-msg-ask-no", onclick: () => {
        v.confirm = false;
        ctx.redraw();
      } }, T4.cancel),
      h2("button", { ...kit.key("mdelyes"), class: "pill", type: "button", "data-testid": "wp-msg-ask-yes", disabled: v.busy, onclick: () => {
        v.busy = true;
        v.error = "";
        void ctx.send("MailDelete", { n: d.n, when: d.when });
        ctx.redraw();
      } }, v.busy ? T4.sending : T4.del)
    )
  ) : h2(
    "div",
    { class: "messages-acts" },
    h2("button", { ...kit.key("mdel"), class: "pill ghost", type: "button", "data-testid": "wp-msg-delete", "aria-label": T4.delLabel, onclick: () => {
      v.confirm = true;
      v.error = "";
      ctx.redraw();
    } }, T4.del),
    out ? null : h2("button", { ...kit.key("mreply"), class: "pill", type: "button", "data-testid": "wp-msg-reply", onclick: () => compose(ctx, { mk: d.kind === "mail" ? "mail" : "text", to: d.from, reply: d.n, when: d.when, quote: d.body }) }, T4.reply)
  );
  return [
    kit.statusBar(),
    head5,
    h2(
      "div",
      { class: "body", "data-testid": "wp-message" },
      h2(
        "div",
        { class: "messages-h" },
        h2("span", { class: "kd" }, h2("span", {}, T4.kindWord(d.kind)), of ? h2("span", { class: "n" }, T4.nOf(d.n, of)) : null),
        h2("b", { "data-testid": "wp-msg-subject" }, out ? d.to : d.from),
        h2("small", { "data-testid": "wp-msg-who" }, who),
        h2("small", {}, T4.ago(kit.ago(d.when)))
      ),
      h2("p", { class: "messages-b", "data-testid": "wp-msg-body" }, d.body),
      v.error ? h2("p", { class: "messages-err", role: "alert", "data-testid": "wp-msg-error" }, v.error) : null
    ),
    acts
  ];
}
function compose(ctx, o) {
  ctx.push("compose", { mk: o.mk ?? "text", to: o.to ?? "", text: "", reply: o.reply ?? 0, when: o.when ?? 0, quote: (o.quote ?? "").slice(0, 160), error: "", busy: false });
}
function renderCompose(ctx, kit, v) {
  const { h: h2 } = kit;
  const st2 = ctx.status();
  const max = LIMIT[v.mk];
  let f = fields.get(v);
  const canSend = () => !v.busy && !!v.to.trim() && !!v.text.trim() && v.text.length <= max;
  const sync = () => {
    if (!f) return;
    f.count.textContent = T4.count(v.text.length, LIMIT[v.mk]);
    if (v.text.length > LIMIT[v.mk]) f.count.setAttribute("data-over", "");
    else f.count.removeAttribute("data-over");
    f.send.disabled = !canSend();
  };
  if (!f) {
    const to = h2("input", { ...kit.key("mto"), id: "messages-to", class: "messages-in", "data-testid": "wp-mail-to", autocomplete: "off", spellcheck: "false", maxlength: "120" });
    const body2 = h2("textarea", { ...kit.key("mbody"), id: "messages-body", class: "messages-in", "data-testid": "wp-mail-body", rows: "6" });
    const count = h2("span", { "data-testid": "wp-mail-count" });
    const send = h2("button", { ...kit.key("msend"), class: "pill", type: "button", "data-testid": "wp-mail-send", onclick: () => doSend(ctx, v) });
    to.value = v.to;
    body2.value = v.text;
    const keep = (el) => {
      let sel = null;
      const save = () => {
        sel = [el.selectionStart ?? el.value.length, el.selectionEnd ?? el.value.length];
      };
      el.addEventListener("keyup", save);
      el.addEventListener("click", save);
      el.addEventListener("blur", save);
      el.addEventListener("focus", () => {
        if (sel) {
          try {
            el.setSelectionRange(sel[0], sel[1]);
          } catch {
          }
        }
      });
      return save;
    };
    const saveTo = keep(to), saveBody = keep(body2);
    to.addEventListener("input", () => {
      v.to = to.value;
      saveTo();
      sync();
    });
    body2.addEventListener("input", () => {
      v.text = body2.value;
      saveBody();
      sync();
    });
    f = { to, body: body2, count, send };
    fields.set(v, f);
  }
  f.send.replaceChildren(kit.icon("send"), v.busy ? T4.sending : T4.send(v.mk));
  sync();
  const tab = (k) => h2("button", {
    ...kit.key(`mkind-${k}`),
    class: v.mk === k ? "on" : "",
    type: "button",
    role: "tab",
    "aria-selected": String(v.mk === k),
    "data-testid": `wp-mail-kind-${k}`,
    onclick: () => {
      if (v.mk !== k) {
        v.mk = k;
        v.error = "";
        ctx.redraw();
      }
    }
  }, T4.kindWord(k));
  return [
    kit.statusBar(),
    kit.head(T4.title, "messages"),
    h2(
      "div",
      { class: "body", "data-testid": "wp-mail-compose" },
      h2("div", { class: "messages-seg", role: "tablist", "aria-label": T4.kind }, tab("text"), tab("mail")),
      h2("div", { class: "messages-f" }, h2("label", { for: "messages-to" }, T4.to), f.to, h2("span", { class: "hint" }, h2("span", {}, T4.toHint))),
      h2("div", { class: "messages-f" }, h2("label", { for: "messages-body" }, T4.body), f.body, h2("span", { class: "hint" }, h2("span", {}, T4.bodyHint(v.mk)), f.count)),
      v.quote ? h2("div", { class: "messages-quote" }, h2("b", {}, T4.replyingTo), v.quote) : null,
      h2("div", { class: "messages-route" }, h2("i", { class: `lamp${st2.carrier.state === "linked" ? "" : " off"}`, "aria-hidden": "true" }), h2("span", {}, st2.carrier.state === "linked" ? T4.routeLinked : T4.routeBlack)),
      v.error ? h2("p", { class: "messages-err", role: "alert", "data-testid": "wp-mail-send-error" }, v.error) : null
    ),
    h2(
      "div",
      { class: "messages-send" },
      h2("button", { ...kit.key("mcancel"), class: "pill ghost", type: "button", "data-testid": "wp-mail-cancel", onclick: () => ctx.back() }, T4.cancel),
      f.send
    )
  ];
}
function doSend(ctx, v) {
  if (v.busy || !v.to.trim() || !v.text.trim() || v.text.length > LIMIT[v.mk]) return;
  v.busy = true;
  v.error = "";
  const data = { kind: v.mk, to: v.to.trim(), text: v.text.trim() };
  if (v.reply) {
    data.reply = v.reply;
    data.when = v.when;
  }
  void ctx.send("MailSend", data).then((ok) => {
    if (!ok && v.busy) {
      v.busy = false;
      ctx.redraw();
    }
  });
  ctx.redraw();
}
function renderStopped2(ctx, kit) {
  const { h: h2 } = kit;
  const st2 = ctx.status();
  const others = st2.apps.filter((a) => a.state === "running" && a.key !== KEY3);
  return [
    kit.statusBar(),
    kit.head(appOf8(ctx)?.title || T4.title, "messages"),
    h2(
      "div",
      { class: "body", "data-testid": "wp-mail-stopped" },
      kit.state(T4.stopped, T4.stoppedWhy, "wp-mail-stopped-state"),
      st2.compute ? h2("p", { class: "fine messages-cu" }, kit.meter(st2.compute.total ? st2.compute.used / st2.compute.total : 0), T4.compute(st2.compute.used, st2.compute.total)) : null,
      kit.sec(T4.runningNow, others.length || void 0),
      ...others.length ? others.map((a) => h2(
        "div",
        { class: "item", "data-testid": "wp-mail-running", "data-app": a.key },
        h2("span", { class: "grow" }, a.title),
        h2("button", { ...kit.key(`mstop-${a.key}`), class: "pill ghost", type: "button", "aria-label": `${T4.stop} ${a.title}`, onclick: () => ctx.runStop(a.key, false) }, T4.stop)
      )) : [h2("p", { class: "fine" }, T4.nothingRunning)]
    ),
    h2(
      "div",
      { class: "messages-foot" },
      h2("span", {}),
      h2("button", { ...kit.key("mrun"), class: "pill", type: "button", "data-testid": "wp-mail-run", onclick: () => ctx.runStop(KEY3, true) }, T4.runIt)
    )
  ];
}
var CSS7 = `
.wp .messages-link{display:flex;align-items:center;gap:8px;min-height:32px;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--wp-dim);border-bottom:1px dashed var(--wp-faint)}
.wp .messages-link .sp{flex:1}
.wp .messages-link.blk{color:var(--wp-lcd-hi)}
.wp .messages-row{display:grid;grid-template-columns:22px 1fr auto;gap:8px;align-items:center;width:100%;min-height:56px;padding:6px 2px;border-bottom:1px dashed var(--wp-faint);text-align:left}
.wp .messages-row .ic{width:16px;height:16px;color:var(--wp-dim)}
.wp .messages-row .g{display:flex;flex-direction:column;min-width:0;gap:1px}
.wp .messages-row .g b{font-weight:400;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .messages-row .g small{font-size:12px;color:var(--wp-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .messages-row .r{display:flex;flex-direction:column;align-items:flex-end;gap:3px;font-size:12px;color:var(--wp-faint);font-variant-numeric:tabular-nums}
.wp .messages-row .kd{font-size:12px;letter-spacing:.1em;color:var(--wp-faint)}
.wp .messages-row[data-unread]{box-shadow:inset 3px 0 0 var(--wp-lcd-hi);padding-left:8px}
.wp .messages-row[data-unread] .g b,.wp .messages-row[data-unread] .ic{color:var(--wp-lcd-hi)}
.wp .messages-row .plate.messages-warn{color:var(--wp-lcd-hi);border-style:dashed}
.wp .messages-row .plate.messages-dim{color:var(--wp-dim)}
.wp .messages-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;flex:none;font-size:12px;border-top:1px solid var(--wp-dim);color:var(--wp-dim);font-variant-numeric:tabular-nums}
.wp .messages-foot .ic{width:16px;height:16px}
.wp .messages-pending{margin:8px 0 0;font-size:12px;color:var(--wp-lcd-hi)}
.wp .messages-err{margin:10px 0 0;padding:8px 10px;border:1px dashed var(--wp-lcd-hi);font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .messages-delread{margin-top:6px}
.wp .messages-h{padding:12px 0 10px;border-bottom:1px dashed var(--wp-faint);display:flex;flex-direction:column;gap:3px}
.wp .messages-h .kd{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-dim);display:flex;gap:8px}
.wp .messages-h .kd .n{margin-left:auto;font-variant-numeric:tabular-nums}
.wp .messages-h b{font-weight:400;font-size:20px;color:var(--wp-lcd-hi);letter-spacing:.04em;overflow-wrap:anywhere}
.wp .messages-h small{font-size:12px;color:var(--wp-dim)}
.wp .messages-b{white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;line-height:1.5;margin:14px 0 0}
.wp .messages-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 12px;flex:none;border-top:1px solid var(--wp-dim)}
.wp .messages-acts .pill{min-height:44px;justify-content:center}
.wp .messages-ask{flex:none;border-top:1px solid var(--wp-dim)}
.wp .messages-ask p{margin:0;padding:10px 12px 0;font-size:13px;color:var(--wp-lcd-hi)}
.wp .messages-ask .messages-acts{border-top:0}
.wp .body .messages-ask{border:1px dashed var(--wp-faint);margin-top:10px}
.wp .messages-seg{display:grid;grid-template-columns:1fr 1fr;gap:0;padding:8px 0 0}
.wp .messages-seg button{min-height:44px;border:1px solid var(--wp-faint);font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--wp-dim)}
.wp .messages-seg button.on{border-color:var(--wp-lcd-hi);color:var(--wp-lcd-bg);background:var(--wp-lcd-hi);text-shadow:none}
.wp .messages-f{display:flex;flex-direction:column;gap:4px;margin-top:12px}
.wp .messages-f label{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .messages-in{font:inherit;font-size:15px;color:var(--wp-lcd-hi);background:var(--wp-lcd-bg2);border:1px solid var(--wp-dim);border-radius:0;padding:10px;min-height:44px;width:100%;box-sizing:border-box;text-shadow:inherit;outline:none;caret-color:var(--wp-lcd-hi)}
.wp textarea.messages-in{min-height:150px;resize:none;line-height:1.45}
.wp .messages-in:focus{border-color:var(--wp-lcd-hi);box-shadow:0 0 0 1px var(--wp-lcd-hi)}
.wp .messages-f .hint{font-size:12px;color:var(--wp-faint);display:flex;justify-content:space-between;gap:8px;font-variant-numeric:tabular-nums}
.wp .messages-f .hint [data-over]{color:var(--wp-lcd-hi);text-decoration:underline}
.wp .messages-quote{margin:14px 0 0;padding:8px 10px;border:1px dashed var(--wp-faint);font-size:13px;color:var(--wp-dim);overflow-wrap:anywhere}
.wp .messages-quote b{display:block;font-weight:400;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--wp-faint);margin-bottom:2px}
.wp .messages-route{display:flex;gap:8px;align-items:center;margin-top:12px;font-size:12px;color:var(--wp-dim)}
.wp .messages-send{display:flex;gap:8px;padding:10px 12px;flex:none;border-top:1px solid var(--wp-dim)}
.wp .messages-send .pill{min-height:44px;justify-content:center}
.wp .messages-send .pill:first-child{flex:1}.wp .messages-send .pill:last-child{flex:2}
.wp .messages-send .pill:disabled{opacity:.5}
.wp .messages-cu{display:flex;align-items:center}
`;
var app7 = {
  keys: [KEY3],
  title: T4.title,
  inbound: ["Wristpad.Mail", "Wristpad.Message"],
  actions: ["mail", "read", "mailsend", "maildelete"],
  css: CSS7,
  restorable: true,
  open(ctx, a) {
    const s = stateOf4(ctx);
    s.error = "";
    s.confirmRead = false;
    if (a.state === "running") askMail(ctx);
    else s.asked = false;
    ctx.push("list");
    return true;
  },
  render(ctx, kit, view) {
    if (!running(ctx)) return renderStopped2(ctx, kit);
    if (view.screen === "read") return renderRead(ctx, kit, view);
    if (view.screen === "compose") return renderCompose(ctx, kit, view);
    return renderList(ctx, kit);
  },
  receive(ctx, pkg, data) {
    const s = stateOf4(ctx);
    if (pkg.toLowerCase() === "wristpad.mail") {
      const m = mailOf(data);
      if (!m) return;
      s.mail = m;
      s.asked = false;
      s.error = "";
      s.pending = "";
      if (ctx.top()) ctx.redraw();
      return;
    }
    const msg = messageOf(data);
    if (!msg) return;
    const v = [...ctx.views()].reverse().find((x) => x.screen === "read" && x.n === msg.n);
    if (!v) return;
    v.data = msg;
    v.error = "";
    if (ctx.top() === v) ctx.redraw();
  },
  result(ctx, r) {
    const s = stateOf4(ctx);
    const top = ctx.top();
    if (r.action === "mail") {
      if (r.ok) return false;
      s.asked = false;
      s.error = r.text;
      if (top) ctx.redraw();
      return !!top;
    }
    if (r.action === "read") {
      if (r.ok) return false;
      const v = [...ctx.views()].reverse().find((x) => x.screen === "read");
      if (!v) return false;
      v.error = r.text;
      if (top === v) ctx.redraw();
      return top === v;
    }
    if (r.action === "mailsend") {
      const v = [...ctx.views()].reverse().find((x) => x.screen === "compose" && x.busy);
      if (r.ok) {
        if (v) {
          fields.delete(v);
          toList(ctx);
        }
        setPending(ctx, "send");
        ctx.redraw();
        return true;
      }
      if (!v) return false;
      v.busy = false;
      v.error = r.text;
      if (top === v) ctx.redraw();
      return top === v;
    }
    if (r.action === "maildelete") {
      const v = [...ctx.views()].reverse().find((x) => x.screen === "read" && x.busy);
      if (r.ok) {
        if (v) toList(ctx);
        setPending(ctx, "delete");
        ctx.redraw();
        return true;
      }
      s.pending = "";
      if (v) {
        v.busy = false;
        v.confirm = false;
        v.error = r.text;
        if (top === v) ctx.redraw();
        return top === v;
      }
      if (top?.screen === "list") {
        s.error = r.text;
        ctx.redraw();
        return true;
      }
      return false;
    }
    return false;
  }
};

// src/apps/gigs.ts
var isObj6 = (v) => !!v && typeof v === "object" && !Array.isArray(v);
var txt2 = (v) => clean(typeof v === "string" || typeof v === "number" ? String(v) : "").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim();
var int5 = (v) => typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0;
function rowOf3(v) {
  if (!isObj6(v)) return null;
  const label2 = txt2(v.label), value = txt2(v.value);
  return label2 || value ? { label: label2, value } : null;
}
function tallyOf(v, rows2 = []) {
  if (isObj6(v) && int5(v.total) > 0) return { label: txt2(v.label), done: Math.min(int5(v.done), int5(v.total)), total: int5(v.total) };
  for (const r of rows2) {
    const m = /^(\d+) \/ (\d+)$/.exec(r.value);
    if (m && Number(m[2]) > 0) return { label: r.label, done: Math.min(Number(m[1]), Number(m[2])), total: Number(m[2]) };
  }
  return null;
}
function claimOf(v) {
  if (!isObj6(v)) return null;
  const ref = txt2(v.ref).toUpperCase();
  if (!ref) return null;
  const rows2 = (Array.isArray(v.rows) ? v.rows : []).map(rowOf3).filter((r) => !!r);
  return { ref, name: txt2(v.name) || ref, state: txt2(v.state) === "carrying" ? "carrying" : "claimed", rows: rows2, urgent: v.urgent === true, warning: txt2(v.warning), tally: tallyOf(v.tally, rows2) };
}
function introOf(v) {
  if (!isObj6(v)) return null;
  const title = txt2(v.title);
  const paras = (Array.isArray(v.paras) ? v.paras : []).map(txt2).filter(Boolean);
  if (!title && !paras.length) return null;
  const kind = txt2(v.kind) === "word" || /^My word: /.test(title) ? "word" : "introduction";
  const name = txt2(v.name) || title.replace(/^[^:]*: /, "");
  return { title: title || name, kind, name, paras };
}
function listOf2(data) {
  if (!isObj6(data) || !Array.isArray(data.claims)) return null;
  const mine = data.mine !== false;
  return {
    mine,
    terminal: mine && data.terminal === true,
    claims: data.claims.map(claimOf).filter((c2) => !!c2),
    intros: (Array.isArray(data.intros) ? data.intros : []).map(introOf).filter((i) => !!i)
  };
}
function placeOf(value) {
  const m = /^(.*?) @ (.*?)(?: \[([^\]]+)\])?$/.exec(value);
  if (!m) return { who: value, where: "" };
  return { who: m[1], where: [m[2], m[3]].filter(Boolean).join(" \xB7 ") };
}
var WHERE_CLAIMED = ["Pick up from", "Reports to", "Report to", "Site", "Where", "Deliver to"];
function whereOf2(c2) {
  const find = (labels) => {
    for (const l of labels) {
      const r2 = c2.rows.find((x) => x.label.toLowerCase() === l.toLowerCase());
      if (r2) return r2;
    }
    return null;
  };
  if (c2.state === "carrying") {
    const r2 = find(["Deliver to", "Return to", "Bring to"]);
    if (r2) return `${r2.label} ${placeOf(r2.value).who}`;
  }
  const r = find(WHERE_CLAIMED);
  if (!r) return "";
  const p = placeOf(r.value);
  return p.where ? p.where.split(" \xB7 ")[0] : p.who;
}
var rowVal = (c2, label2) => c2.rows.find((r) => r.label.toLowerCase() === label2.toLowerCase())?.value ?? "";
function introLine(i) {
  const last = i.paras.at(-1) ?? "";
  return /^[^.]*\./.exec(last)?.[0] ?? last;
}
var C5 = {
  title: "Gigs",
  claims: "Claims",
  intros: "Introductions",
  none: "Nothing outstanding",
  noneWhy: "You hold no claims right now. Gig terminals list open work.",
  footList: "New work is listed on gig terminals, or comes from people who ask. Drop a claim at a terminal.",
  footEmpty: "Claims you take at a terminal show up here, with who wants it done and how far along you are.",
  footTerminal: "You are at a gig terminal: open a claim to drop it here.",
  footClaim: "To walk out on it, go to a gig terminal. It tells you what dropping it costs first.",
  footOthers: "This pad is set to someone else's account: these are their gigs.",
  footOthersClaim: "Only they can walk out on it.",
  loading: "Loading",
  refusedFoot: "Your pad didn't answer",
  noAnswer: "Your pad didn't answer. Your main window says why.",
  retry: "Try again",
  plate: { claimed: "claimed", carrying: "carrying" },
  introKind: { introduction: "Introduction", word: "My word" },
  judged: "being judged",
  abandon: "Abandon",
  abandonHead: (ref) => `Abandon ${ref}`,
  freeDrop: "Dropping this one costs you nothing.",
  goAnyway: "Walk away anyway",
  keep: "Keep it",
  dropping: "Typing at the terminal",
  dropFailed: "It didn't go through. Your main window says why.",
  gone: "That claim is no longer yours.",
  stopped: "Program stopped",
  stoppedWhy: (t) => `The ${t} program is stopped.`,
  run: (t) => `Run ${t}`,
  runningNow: "Running now",
  stop: "Stop",
  nothingRunning: "Nothing else is running.",
  tallyLabel: (t) => `${t.label}: ${t.done} of ${t.total}`
};
var sessions = /* @__PURE__ */ new Map();
var timers2 = /* @__PURE__ */ new Map();
var dropTimers = /* @__PURE__ */ new Map();
var lastSent2 = /* @__PURE__ */ new Map();
var WAIT2 = { gap: 2100, giveUp: 15e3, dropGiveUp: 3e4 };
var timer5 = (fn, ms) => {
  const t = setTimeout(fn, ms);
  t.unref?.();
  return t;
};
var sessOf = (sid) => sessions.get(sid) ?? sessions.set(sid, { list: null, pending: false, err: "", refused: false, asked: false, badge: -1 }).get(sid);
var appOf9 = (ctx) => {
  try {
    return ctx.status().apps.find((a) => a.key === "gigs") ?? null;
  } catch {
    return null;
  }
};
function ask5(ctx) {
  const sid = ctx.sid;
  if (!sid) return;
  const s = sessOf(sid);
  if (s.pending) return;
  s.pending = true;
  s.asked = true;
  const was = timers2.get(sid);
  if (was) clearTimeout(was);
  const go2 = () => {
    lastSent2.set(sid, Date.now());
    void ctx.send("GigsGet", {});
    timers2.set(sid, timer5(() => {
      timers2.delete(sid);
      s.pending = false;
      ctx.redraw();
    }, WAIT2.giveUp));
  };
  const wait2 = WAIT2.gap - (Date.now() - (lastSent2.get(sid) ?? 0));
  if (wait2 > 0) timers2.set(sid, timer5(go2, wait2));
  else go2();
}
function expect(ctx) {
  const sid = ctx.sid;
  if (!sid) return;
  const s = sessOf(sid);
  s.pending = true;
  s.asked = true;
  const was = timers2.get(sid);
  if (was) clearTimeout(was);
  timers2.set(sid, timer5(() => {
    timers2.delete(sid);
    s.pending = false;
    ctx.redraw();
  }, WAIT2.giveUp));
}
function settle(sid) {
  const t = timers2.get(sid);
  if (t) {
    clearTimeout(t);
    timers2.delete(sid);
  }
}
var SVG = "http://www.w3.org/2000/svg";
var GLYPH2 = {
  pin: "M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z M14.2 10a2.2 2.2 0 1 1-4.4 0a2.2 2.2 0 1 1 4.4 0",
  hand: "M4 12h4l3-3h4l-2 3h3l3 3-4 4H8l-4-3z",
  book: "M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4z M20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z",
  term: "M3 4h18v13H3z M7 9l3 2-3 2 M12 13h4 M9 21h6"
};
function glyph2(k) {
  const s = document.createElementNS(SVG, "svg");
  s.setAttribute("class", "ic");
  s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("aria-hidden", "true");
  const p = document.createElementNS(SVG, "path");
  p.setAttribute("d", GLYPH2[k] ?? "");
  s.append(p);
  return s;
}
function tallyBar(kit, t) {
  const { h: h2 } = kit;
  const segs = t.total <= 12;
  return h2(
    "span",
    { class: "gigs-tally", "data-testid": "gigs-tally", role: "img", "aria-label": C5.tallyLabel(t) },
    segs ? h2("span", { class: "bar", "aria-hidden": "true" }, ...Array.from({ length: t.total }, (_, i) => h2("i", { class: i < t.done ? "on" : "" }))) : kit.meter(t.done / t.total),
    h2("span", { "aria-hidden": "true" }, `${t.done} / ${t.total} ${t.label.toLowerCase()}`)
  );
}
function card(ctx, kit, c2) {
  const { h: h2 } = kit;
  const where = whereOf2(c2), pay = rowVal(c2, "Pay"), left = rowVal(c2, "Status");
  return h2(
    "button",
    {
      ...kit.key(`gig-${c2.ref}`),
      class: `gigs-card${c2.state === "carrying" ? " carry" : ""}`,
      type: "button",
      "data-testid": "gigs-card",
      "data-ref": c2.ref,
      onclick: () => ctx.push("claim", { ref: c2.ref })
    },
    h2("span", { class: "t" }, h2("b", {}, c2.name), h2("span", { class: "ref" }, c2.ref), h2("span", { class: `plate${c2.state === "carrying" ? " on" : ""}` }, C5.plate[c2.state])),
    where ? h2("span", { class: "l" }, glyph2(c2.state === "carrying" ? "hand" : "pin"), h2("span", {}, where)) : null,
    c2.tally ? tallyBar(kit, c2.tally) : null,
    pay || left ? h2("span", { class: "m" }, pay ? h2("span", { class: "pay" }, pay) : null, left ? h2("span", { class: `left${c2.urgent ? " hot" : ""}`, "data-testid": "gigs-left" }, left) : null) : null
  );
}
var foot = (kit, text, ...extra) => kit.h("div", { class: "gigs-foot", "data-testid": "gigs-foot" }, glyph2("term"), kit.h("span", {}, text), ...extra);
function renderList2(ctx, kit) {
  const { h: h2 } = kit;
  const s = ctx.sid ? sessOf(ctx.sid) : null;
  const L = s?.list ?? null;
  const bar = [kit.statusBar(), kit.head(C5.title, "gigs")];
  const retry = h2("button", { ...kit.key("gigsretry"), class: "pill", type: "button", "data-testid": "gigs-retry", disabled: !!s?.pending, onclick: () => {
    ask5(ctx);
    ctx.redraw();
  } }, C5.retry);
  if (s?.refused) return [...bar, h2("div", { class: "body", "data-testid": "gigs-refused" }, kit.state("", s.err, "gigs-refusal")), foot(kit, C5.refusedFoot, retry)];
  if (!L && s?.pending) return [...bar, h2("div", { class: "body", "data-testid": "gigs-list" }, kit.state(C5.loading, "", "gigs-wait", !ctx.steady()))];
  if (!L) return [...bar, h2("div", { class: "body", "data-testid": "gigs-list" }, kit.state("", C5.noAnswer, "gigs-noanswer")), foot(kit, "", retry)];
  const intros = L.intros.length ? [kit.sec(C5.intros, L.intros.length), ...L.intros.map((i, n) => h2(
    "button",
    { ...kit.key(`intro-${n}`), class: "gigs-intro", type: "button", "data-testid": "gigs-intro", onclick: () => ctx.push("intro", { i: n }) },
    glyph2("book"),
    h2("span", {}, h2("b", {}, i.title), h2("small", {}, introLine(i)))
  ))] : [];
  const footText = !L.mine ? C5.footOthers : L.terminal && L.claims.length ? C5.footTerminal : L.claims.length ? C5.footList : C5.footEmpty;
  if (!L.claims.length) {
    return [...bar, h2(
      "div",
      { class: "body gigs-body", "data-testid": "gigs-list" },
      h2("div", { class: "gigs-none", "data-testid": "gigs-empty" }, kit.icon("gigs"), h2("span", { class: "big" }, C5.none), h2("p", {}, C5.noneWhy)),
      ...intros
    ), foot(kit, footText)];
  }
  return [...bar, h2(
    "div",
    { class: "body", "data-testid": "gigs-list" },
    kit.sec(C5.claims, L.claims.length),
    ...L.claims.map((c2) => card(ctx, kit, c2)),
    ...intros
  ), foot(kit, footText)];
}
function rowsOf(kit, c2) {
  const { h: h2 } = kit;
  return h2("dl", { class: "gigs-rows", "data-testid": "gigs-rows" }, ...c2.rows.map((r) => {
    const p = placeOf(r.value);
    const hi = r.label.toLowerCase() === "pay" || !!c2.tally && r.label === c2.tally.label;
    return h2("div", {}, h2("dt", {}, r.label), h2("dd", { class: hi ? "hi" : "" }, p.where ? [p.who, h2("small", {}, p.where)] : r.value));
  }));
}
function claimHead(kit, c2, kind) {
  const { h: h2 } = kit;
  return h2("div", { class: "gigs-h" }, h2("span", { class: "kd" }, h2("span", {}, kind), h2("span", { class: `plate${c2.state === "carrying" ? " on" : ""}` }, C5.plate[c2.state])), h2("b", {}, c2.name));
}
function renderClaim(ctx, kit, v) {
  const { h: h2 } = kit;
  const L = ctx.sid ? sessOf(ctx.sid).list : null;
  const c2 = L?.claims.find((x) => x.ref === v.ref) ?? null;
  const bar = [kit.statusBar(), kit.head(C5.title, "gigs")];
  if (!c2) return [...bar, h2("div", { class: "body", "data-testid": "gigs-claim" }, kit.state("", C5.gone, "gigs-gone"))];
  const drop = L.terminal ? h2("button", { ...kit.key("gigsdrop"), class: "pill ghost", type: "button", "data-testid": "gigs-abandon", "aria-label": `${C5.abandon} ${c2.ref}`, onclick: () => ctx.push("drop", { ref: c2.ref, pending: false, err: "" }) }, C5.abandon) : null;
  return [
    ...bar,
    h2("div", { class: "body", "data-testid": "gigs-claim" }, claimHead(kit, c2, c2.ref), c2.tally ? tallyBar(kit, c2.tally) : null, rowsOf(kit, c2)),
    L.mine ? drop ? foot(kit, C5.footTerminal, drop) : foot(kit, C5.footClaim) : foot(kit, C5.footOthersClaim)
  ];
}
function renderDrop(ctx, kit, v) {
  const { h: h2 } = kit;
  const L = ctx.sid ? sessOf(ctx.sid).list : null;
  const c2 = L?.claims.find((x) => x.ref === v.ref) ?? null;
  const bar = [kit.statusBar(), kit.head(C5.title, "gigs")];
  if (!c2 && !v.pending) return [...bar, h2("div", { class: "body", "data-testid": "gigs-drop" }, kit.state("", v.err || C5.gone, "gigs-gone"))];
  const go2 = () => {
    if (v.pending || !ctx.sid) return;
    v.pending = true;
    v.err = "";
    const sid = ctx.sid;
    void ctx.send("GigsAbandon", { ref: v.ref });
    const was = dropTimers.get(sid);
    if (was) clearTimeout(was);
    dropTimers.set(sid, timer5(() => {
      dropTimers.delete(sid);
      if (v.pending) {
        v.pending = false;
        v.err = C5.dropFailed;
        ctx.redraw();
      }
    }, WAIT2.dropGiveUp));
    ctx.redraw();
  };
  return [...bar, h2(
    "div",
    { class: "body", "data-testid": "gigs-drop" },
    h2("div", { class: "gigs-h" }, h2("span", { class: "kd" }, h2("span", {}, C5.abandonHead(v.ref))), h2("b", {}, c2?.name ?? v.ref)),
    h2("p", { class: "gigs-warn", "data-testid": "gigs-warning" }, c2?.warning || C5.freeDrop),
    v.err ? h2("p", { class: "gigs-err", role: "alert", "data-testid": "gigs-drop-err" }, v.err) : null,
    v.pending ? kit.state(C5.dropping, "", "gigs-dropping", !ctx.steady()) : null,
    h2(
      "div",
      { class: "gigs-keys" },
      h2("button", { ...kit.key("gigskeep"), class: "pill ghost", type: "button", "data-testid": "gigs-keep", disabled: v.pending, onclick: () => ctx.back() }, C5.keep),
      h2("button", { ...kit.key("gigsgo"), class: "pill", type: "button", "data-testid": "gigs-confirm", disabled: v.pending || !c2, "aria-busy": v.pending ? "true" : void 0, onclick: go2 }, C5.goAnyway)
    )
  )];
}
function renderIntro(ctx, kit, v) {
  const { h: h2 } = kit;
  const L = ctx.sid ? sessOf(ctx.sid).list : null;
  const i = L?.intros[v.i] ?? null;
  const bar = [kit.statusBar(), kit.head(C5.title, "gigs")];
  if (!i) return [...bar, h2("div", { class: "body", "data-testid": "gigs-intro-screen" }, kit.state("", "", "gigs-gone"))];
  return [...bar, h2(
    "div",
    { class: "body", "data-testid": "gigs-intro-screen" },
    h2("div", { class: "gigs-h" }, h2("span", { class: "kd" }, h2("span", {}, C5.introKind[i.kind]), h2("span", { class: "plate dim" }, C5.judged)), h2("b", {}, i.name)),
    h2("div", { class: "gigs-j" }, ...i.paras.map((p, n) => h2("p", { class: n === i.paras.length - 1 ? "due" : "" }, p)))
  )];
}
function stoppedScreen5(ctx, kit, a) {
  const { h: h2 } = kit;
  let others = [];
  try {
    others = ctx.status().apps.filter((x) => x.state === "running" && x.key !== a.key);
  } catch {
  }
  return [
    kit.statusBar(),
    kit.head(C5.title, "gigs"),
    h2(
      "div",
      { class: "body", "data-testid": "gigs-stopped" },
      kit.state(C5.stopped, C5.stoppedWhy(a.title || C5.title), "gigs-stopped-state"),
      kit.sec(C5.runningNow, others.length || void 0),
      ...others.length ? others.map((o) => h2(
        "div",
        { class: "item" },
        kit.icon(glyphOf(o.key)),
        h2("span", { class: "grow" }, o.title),
        h2("button", { ...kit.key(`gigsstop-${o.key}`), class: "pill ghost", type: "button", "data-testid": "gigs-stop", "aria-label": `${C5.stop} ${o.title}`, onclick: () => ctx.runStop(o.key, false) }, C5.stop)
      )) : [h2("p", { class: "fine" }, C5.nothingRunning)]
    ),
    h2("div", { class: "gigs-foot" }, h2("span", {}), h2("button", { ...kit.key("gigsrun"), class: "pill", type: "button", "data-testid": "gigs-run", onclick: () => ctx.runStop(a.key, true) }, C5.run(a.title || C5.title)))
  ];
}
var CSS8 = `
.wp .gigs-card{display:flex;flex-direction:column;gap:4px;width:100%;padding:10px 2px 10px 10px;border-bottom:1px dashed var(--wp-faint);text-align:left;min-height:44px;box-shadow:inset 2px 0 0 var(--wp-faint)}
.wp .gigs-card:hover,.wp .gigs-intro:hover{background:color-mix(in srgb,var(--wp-lcd) 12%,transparent)}
.wp .gigs-card.carry{box-shadow:inset 3px 0 0 var(--wp-lcd-hi)}
.wp .gigs-card .t{display:flex;align-items:center;gap:8px}
.wp .gigs-card .t b{font-weight:400;font-size:15px;color:var(--wp-lcd-hi);flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .gigs-card .ref{font-size:12px;letter-spacing:.12em;color:var(--wp-faint);font-variant-numeric:tabular-nums}
.wp .gigs-card .l{display:flex;gap:7px;align-items:center;font-size:13px;color:var(--wp-dim);min-width:0}
.wp .gigs-card .l .ic{width:14px;height:14px}
.wp .gigs-card .l span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .gigs-card .m{display:flex;flex-direction:column;gap:1px;font-size:13px;font-variant-numeric:tabular-nums}
.wp .gigs-card .m .pay{color:var(--wp-lcd)}
.wp .gigs-card .m .left{color:var(--wp-dim)}
.wp .gigs-card .m .left.hot{color:var(--wp-lcd-hi)}
.wp .gigs-tally{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--wp-dim)}
.wp .gigs-tally .bar{display:flex;gap:2px;flex-wrap:wrap}
.wp .gigs-tally .bar i{display:block;width:14px;height:7px;border:1px solid var(--wp-dim)}
.wp .gigs-tally .bar i.on{background:var(--wp-lcd-hi);border-color:var(--wp-lcd-hi)}
.wp .gigs-tally .meter{flex:0 0 96px}
.wp .gigs-h + .gigs-tally{padding:8px 0 0}
.wp .gigs-intro{display:flex;gap:10px;align-items:flex-start;width:100%;padding:10px 2px;border-bottom:1px dashed var(--wp-faint);text-align:left;min-height:44px}
.wp .gigs-intro .ic{width:18px;height:18px;color:var(--wp-lcd-hi);margin-top:2px}
.wp .gigs-intro b{display:block;font-weight:400;font-size:14px;color:var(--wp-lcd-hi)}
.wp .gigs-intro small{display:block;font-size:12px;color:var(--wp-dim);margin-top:2px}
.wp .gigs-h{padding:12px 0 10px;border-bottom:1px dashed var(--wp-faint);display:flex;flex-direction:column;gap:4px}
.wp .gigs-h .kd{display:flex;gap:8px;align-items:center;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--wp-dim)}
.wp .gigs-h .kd .plate{margin-left:auto}
.wp .gigs-h .kd .plate.dim{color:var(--wp-faint)}
.wp .gigs-h b{font-weight:400;font-size:21px;color:var(--wp-lcd-hi);letter-spacing:.04em;overflow-wrap:anywhere}
.wp .gigs-rows{margin:0;padding:0}
.wp .gigs-rows div{display:grid;grid-template-columns:96px 1fr;gap:10px;padding:9px 0;border-bottom:1px dashed var(--wp-faint);align-items:start}
.wp .gigs-rows dt{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim);padding-top:2px}
.wp .gigs-rows dd{margin:0;font-size:14px;overflow-wrap:anywhere}
.wp .gigs-rows dd small{display:block;font-size:12px;color:var(--wp-dim);margin-top:1px}
.wp .gigs-rows dd.hi{color:var(--wp-lcd-hi)}
.wp .gigs-foot{display:flex;align-items:center;gap:10px;padding:8px 12px;min-height:44px;flex:none;border-top:1px solid var(--wp-dim);font-size:12px;color:var(--wp-dim)}
.wp .gigs-foot > span{flex:1;min-width:0}
.wp .gigs-foot .ic{width:18px;height:18px;color:var(--wp-dim)}
.wp .gigs-foot .pill{flex:none}
.wp .gigs-j{margin:14px 0 0;display:flex;flex-direction:column;gap:12px}
.wp .gigs-j p{margin:0;font-size:15px;line-height:1.5;text-wrap:pretty}
.wp .gigs-j p.due{color:var(--wp-lcd-hi)}
.wp .gigs-body{display:flex;flex-direction:column}
.wp .gigs-none{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;flex:1}
.wp .gigs-none .ic{width:44px;height:44px;color:var(--wp-faint);stroke-width:1.4}
.wp .gigs-none .big{font-size:20px;letter-spacing:.2em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .gigs-none p{margin:0;font-size:14px;color:var(--wp-dim);max-width:30ch}
.wp .gigs-warn{margin:14px 0 0;font-size:15px;line-height:1.5;color:var(--wp-lcd)}
.wp .gigs-err{margin:12px 0 0;font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .gigs-keys{display:flex;gap:8px;justify-content:flex-end;margin-top:18px}
.wp .gigs-keys .pill:disabled,.wp .gigs-foot .pill:disabled{opacity:.55}
`;
var app8 = {
  keys: ["gigs"],
  title: C5.title,
  inbound: ["Wristpad.GigsList"],
  actions: ["gigsget", "gigsabandon"],
  css: CSS8,
  restorable: true,
  open(ctx, a) {
    ctx.push("list", {});
    if (a.state !== "stopped") ask5(ctx);
    return true;
  },
  render(ctx, kit, view) {
    const v = view;
    const a = appOf9(ctx);
    if (a?.state === "stopped") return stoppedScreen5(ctx, kit, a);
    const s = ctx.sid ? sessOf(ctx.sid) : null;
    if (s && a && !s.pending) {
      if (!s.asked) ask5(ctx);
      else if (s.badge >= 0 && a.badge !== s.badge && s.list) ask5(ctx);
    }
    if (s && a) s.badge = a.badge;
    if (v.screen === "claim") return renderClaim(ctx, kit, v);
    if (v.screen === "intro") return renderIntro(ctx, kit, v);
    if (v.screen === "drop") return renderDrop(ctx, kit, v);
    return renderList2(ctx, kit);
  },
  receive(ctx, pkg, data) {
    const sid = ctx.sid;
    if (!sid || pkg.toLowerCase() !== "wristpad.gigslist") return;
    const L = listOf2(data);
    if (!L) return;
    settle(sid);
    const s = sessOf(sid);
    s.list = L;
    s.pending = false;
    s.err = "";
    s.refused = false;
    s.asked = true;
    ctx.redraw();
  },
  result(ctx, r) {
    const sid = ctx.sid;
    if (!sid) return false;
    const views = ctx.views();
    if (r.action === "gigsget") {
      settle(sid);
      const s = sessOf(sid);
      s.pending = false;
      s.asked = true;
      if (!r.ok) {
        s.refused = !!r.text;
        s.err = r.text;
      }
      if (!views.length) return !r.text;
      ctx.redraw();
      return true;
    }
    if (r.action !== "gigsabandon") return false;
    const t = dropTimers.get(sid);
    if (t) {
      clearTimeout(t);
      dropTimers.delete(sid);
    }
    const drop = [...views].reverse().find((x) => x.screen === "drop") ?? null;
    if (r.ok) {
      if (drop) drop.pending = false;
      if (r.text) ctx.toast(C5.title, r.text);
      while (ctx.top() && ctx.top().screen !== "list") ctx.back();
      const s = sessOf(sid);
      if (s.list && drop) s.list = { ...s.list, claims: s.list.claims.filter((c2) => c2.ref !== drop.ref) };
      expect(ctx);
      ctx.redraw();
      return true;
    }
    if (!drop) return !r.text;
    drop.pending = false;
    drop.err = r.text || C5.dropFailed;
    ctx.redraw();
    return true;
  }
};

// src/apps/nya.ts
var isObj7 = (x) => !!x && typeof x === "object" && !Array.isArray(x);
var str7 = (x) => typeof x === "string" ? x : typeof x === "number" ? String(x) : "";
var num5 = (x) => typeof x === "number" && Number.isFinite(x) ? x : Number(x) || 0;
var bool5 = (x) => x === true || x === 1;
var arr5 = (x, f) => Array.isArray(x) ? x.filter(isObj7).map(f) : [];
var bountyOf = (o) => ({ n: num5(o.n), sponsor: str7(o.sponsor), ask: str7(o.ask), pay: str7(o.pay), left: str7(o.left) });
function channelOf(d) {
  if (!isObj7(d)) return null;
  return {
    named: bool5(d.named) && !!str7(d.handle),
    none: str7(d.none),
    online: d.online === void 0 ? true : bool5(d.online),
    playing: num5(d.playing),
    handle: str7(d.handle),
    subs: num5(d.subs),
    views: num5(d.views),
    counting: num5(d.counting),
    hint: str7(d.hint),
    recent: arr5(d.recent, (u) => ({ id: num5(u.id), title: str7(u.title), stats: str7(u.stats), bonus: bool5(u.bonus) })),
    ledger: arr5(d.ledger, (l) => ({ when: str7(l.when), kind: str7(l.kind), what: str7(l.what), amount: str7(l.amount), unpaid: str7(l.unpaid) })),
    outbox: Array.isArray(d.outbox) ? d.outbox.map(str7).filter(Boolean) : []
  };
}
function boardOf2(d) {
  if (!isObj7(d)) return null;
  return { cached: bool5(d.cached), rows: arr5(d.rows, bountyOf), held: arr5(d.held, bountyOf), holds: num5(d.holds) };
}
function feedOf3(d) {
  if (!isObj7(d)) return null;
  return {
    fresh: bool5(d.fresh),
    page: Math.max(1, num5(d.page)),
    pages: Math.max(1, num5(d.pages)),
    rows: arr5(d.rows, (u) => ({ id: num5(u.id), title: str7(u.title), handle: str7(u.handle), seen: bool5(u.seen), stats: str7(u.stats), edited: bool5(u.edited) }))
  };
}
function viddyOf(d) {
  if (!isObj7(d) || !num5(d.id)) return null;
  return {
    id: num5(d.id),
    title: str7(d.title),
    handle: str7(d.handle),
    stats: str7(d.stats),
    edited: bool5(d.edited),
    length: str7(d.length),
    down: bool5(d.down),
    mine: bool5(d.mine),
    named: bool5(d.named),
    watched: bool5(d.watched),
    rated: num5(d.rated),
    commentsLeft: num5(d.comments_left),
    playing: bool5(d.playing),
    comments: arr5(d.comments, (c2) => ({ handle: str7(c2.handle), text: str7(c2.text) }))
  };
}
function clipsOf(d) {
  if (!isObj7(d)) return null;
  return { named: bool5(d.named), online: d.online === void 0 ? true : bool5(d.online), clips: arr5(d.clips, (c2) => ({ path: str7(c2.path), on: str7(c2.on), size: str7(c2.size), length: str7(c2.length), why: str7(c2.why) })).filter((c2) => c2.path) };
}
function msOf(tc) {
  const p = tc.split(":").map((x) => Number(x));
  if (!p.length || p.some((x) => !Number.isFinite(x))) return 0;
  return p.reduce((a, x) => a * 60 + x, 0) * 1e3;
}
var C6 = {
  title: "Niyanya",
  loading: "Loading",
  noAnswer: "Your wristpad doesn't answer.",
  noApp: "Your wristpad has no Niyanya app installed.",
  tabs: [["channel", "Channel"], ["board", "Board"], ["feed", "Feed"]],
  // =nya (profile)
  yourChannel: "Your channel",
  by: "by Mirai Global",
  subs: "Subscribers",
  views: "Views",
  counting: (n) => `${n.toLocaleString("en-US")} still counting`,
  recent: "Recent viddies",
  noRecent: "Nothing posted yet.",
  bonusOpen: "bonus open",
  earnings: "Earnings",
  notPaid: "not paid",
  outbox: "In the outbox",
  outboxFine: "These go up at the next sync.",
  streamingAs: (h2) => `Streaming as ${h2}`,
  upload: "Upload a viddy",
  rename: "Change name",
  noCarrierChannel: "No carrier. These are the numbers from your last sync.",
  // no channel yet
  none: "No channel yet",
  noneWhy: "You don't have a channel yet.",
  pickName: "Pick a streamer name",
  nameHint: "3 to 16 letters, digits, dots, dashes or underscores. Other streamers see it on everything you post.",
  badName: "A handle is 3 to 16 letters, digits, dots, dashes or underscores.",
  start: "Start my channel",
  newName: "New streamer name",
  renameFine: "Your old name is freed for anyone to take.",
  save: "Change it",
  sending: "Sending",
  // =nya board
  board: "Sponsor board",
  cached: "cached, no carrier",
  offers: (n) => `${n} ${n === 1 ? "offer" : "offers"}`,
  empty: "Nothing on the board right now.",
  take: "Take it",
  drop: "Drop",
  holding: (k, of) => `${k} of ${of}`,
  holdingLabel: "Holding",
  held0: "Nothing held. Take one, scroll it happening, then upload the clip. The sponsor pays if they can see it on screen.",
  boardFine: "Bounties go stale, so scroll fast. Only a clip you start recording after you take a bounty can pay it.",
  needName: "Pick a streamer name first.",
  toChannel: "Start a channel",
  // confirm steps (DRAFT)
  cancel: "Cancel",
  takeQ: "Hold this bounty?",
  takeWhy: (k) => `You can hold ${k} at once. Only clips you start recording from now on can pay it.`,
  dropQ: "Drop this bounty?",
  dropWhy: "It's gone, not put back on the board.",
  // =nya feed
  everything: "Everything",
  newToYou: "New to you",
  seen: "seen",
  edited: "[edited]",
  page: (p, of) => `Page ${p} of ${of}`,
  prev: "Previous",
  next: "Next page",
  caughtUp: "You're all caught up.",
  nothing: "Nothing posted yet.",
  // =nya watch / vote / comments
  scroll: "Scroll it",
  stop: "Stop",
  playing: "Playing on your wristpad's screen.",
  playsWhere: "It plays on your wristpad's screen.",
  takenDown: "That viddy has been taken down.",
  rateIt: "Rate it",
  rate: (n) => `Rate ${n} of 5`,
  rated: (n) => `You rated it ${n} out of 5. Tap another to change it.`,
  unrated: "You haven't rated it.",
  ownViddy: "You can't rate your own viddy.",
  watchFirst: "Watch most of it first.",
  comments: "Comments",
  noComments: "No comments yet.",
  commentAs: (h2) => `Comment as ${h2}`,
  post: "Post",
  tooLong: "That's too long for a comment.",
  noMore: "You can't comment on that one again.",
  nameToComment: "Pick a streamer name to comment.",
  // =nya upload
  uploadTitle: "Upload",
  clips: "Your clips",
  noClips: "No viddies on this wristpad or anything you carry.",
  titleLabel: "Title",
  titleHint: "Leave it empty to number it after your name.",
  uploadGo: "Upload",
  uploadFine: "Only clips you shot yourself go up. A clip pays a held bounty only if it shows what the sponsor asked for.",
  uploadOffline: "No carrier. It waits in the outbox and goes up at the next sync.",
  pickClip: "Pick a clip.",
  // stopped
  stopped: "Program stopped",
  stoppedWhy: (t) => `The ${t} program is stopped.`,
  run: (t) => `Run ${t}`,
  runningNow: "Running now",
  stopProg: "Stop",
  nothingRunning: "Nothing else is running."
};
var SEND = { nyaname: "NyaName", nyatake: "NyaTake", nyadrop: "NyaDrop", nyaupload: "NyaUpload", nyawatch: "NyaWatch", nyastop: "NyaStop", nyarate: "NyaRate", nyacomment: "NyaComment" };
var chans = /* @__PURE__ */ new Map();
var boards = /* @__PURE__ */ new Map();
var feeds2 = /* @__PURE__ */ new Map();
var viddies = /* @__PURE__ */ new Map();
var clipss = /* @__PURE__ */ new Map();
var errors3 = /* @__PURE__ */ new Map();
var lastAsk = /* @__PURE__ */ new Map();
var timers3 = /* @__PURE__ */ new Set();
var timer6 = (f, ms) => {
  const t = setTimeout(() => {
    timers3.delete(t);
    f();
  }, ms);
  t.unref?.();
  timers3.add(t);
  return t;
};
var ACTION_WAIT3 = 45e3;
var HANDLE = /^[a-zA-Z0-9_.-]{3,16}$/;
var COMMENT_MAX = 200;
function ask6(ctx, what, n = 0) {
  const sid = ctx.sid;
  if (!sid) return;
  lastAsk.set(sid, what);
  const e = errors3.get(sid);
  if (e && e.what === what) errors3.delete(sid);
  const data = { what };
  if (what === "viddy") data.id = n;
  else if ((what === "feed" || what === "new") && n > 1) data.page = n;
  void ctx.send("NyaGet", data);
}
var whatOf = (v) => {
  switch (v.screen) {
    case "board":
    case "confirm":
      return ["board", 0];
    case "feed":
      return [v.fresh ? "new" : "feed", v.page];
    case "viddy":
      return ["viddy", v.id];
    case "upload":
      return ["clips", 0];
    default:
      return ["channel", 0];
  }
};
var askFor = (ctx, v) => {
  const [w, n] = whatOf(v);
  ask6(ctx, w, n);
};
var waits3 = /* @__PURE__ */ new WeakMap();
function act2(ctx, v, action, data) {
  if (v.sending) return;
  v.sending = action;
  v.err = "";
  void ctx.send(SEND[action], data);
  const t0 = waits3.get(v);
  if (t0) clearTimeout(t0);
  waits3.set(v, timer6(() => {
    if (v.sending === action) {
      v.sending = "";
      v.err = C6.noAnswer;
      if (ctx.top() === v) ctx.redraw();
    }
  }, ACTION_WAIT3));
  ctx.redraw();
}
var appOf10 = (ctx) => {
  try {
    return ctx.status().apps.find((a) => a.key === "nya") ?? null;
  } catch {
    return null;
  }
};
var sidOf = (ctx) => ctx.sid ?? "";
var fresh = () => ({ sending: "", err: "" });
var head2 = (kit, title = C6.title) => kit.head(title, glyphOf("nya"));
function tabs(ctx, kit, on) {
  return kit.h("div", { class: "nya-seg", role: "tablist", "data-testid": "nya-tabs" }, ...C6.tabs.map(([id, label2]) => kit.h("button", {
    ...kit.key(`nya-tab-${id}`),
    type: "button",
    role: "tab",
    class: on === id ? "on" : void 0,
    "aria-selected": on === id ? "true" : "false",
    "data-testid": `nya-tab-${id}`,
    onclick: () => {
      if (on === id) return;
      go(ctx, id);
    }
  }, label2)));
}
function go(ctx, tab) {
  const v = tab === "feed" ? { ...fresh(), fresh: false, page: 1 } : tab === "channel" ? { ...fresh(), handle: "" } : fresh();
  ctx.replace(tab, v);
  askFor(ctx, ctx.top());
}
var errLine = (kit, text) => text ? kit.h("p", { class: "nya-err", role: "alert", "data-testid": "nya-error" }, text) : null;
var body = (kit, testid, ...kids) => kit.h("div", { class: "body nya-body", "data-testid": testid }, ...kids.filter((x) => !!x));
function waiting(ctx, kit, what, top) {
  const e = errors3.get(sidOf(ctx));
  return [...top, body(kit, "nya-wait", e && e.what === what ? kit.state(e.text, "", "nya-reason") : kit.state(C6.loading, "", "nya-waiting", true))];
}
var fmt = (n) => n.toLocaleString("en-US");
function vrow(ctx, kit, u, by, plate, testid) {
  const { h: h2 } = kit;
  return h2(
    "button",
    { ...kit.key(`nya-v${u.id}-${testid}`), type: "button", class: "nya-vrow", "data-testid": testid, "data-id": String(u.id), onclick: () => openViddy(ctx, u.id) },
    h2("span", { class: "nya-vn" }, `#${u.id}`),
    h2("span", { class: "nya-vt" }, h2("b", {}, u.title), by, h2("small", {}, u.stats)),
    plate ? h2("span", { class: "plate" }, plate) : h2("span", {})
  );
}
function openViddy(ctx, id) {
  ctx.push("viddy", { ...fresh(), id, text: "" });
  ask6(ctx, "viddy", id);
}
function nameForm(ctx, kit, v, button) {
  const { h: h2 } = kit;
  const send = () => {
    if (v.sending) return;
    const hd = v.handle.trim();
    if (!HANDLE.test(hd)) {
      v.err = C6.badName;
      ctx.redraw();
      return;
    }
    act2(ctx, v, "nyaname", { handle: hd });
  };
  const input = h2("input", { ...kit.key("nya-handle"), id: "nya-handle", class: "nya-input", type: "text", autocomplete: "off", spellcheck: "false", maxlength: "16", "data-testid": "nya-handle", "aria-describedby": "nya-handle-hint" });
  input.value = v.handle;
  input.addEventListener("input", () => {
    v.handle = input.value;
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      send();
    }
  });
  return [
    h2("label", { class: "sec", for: "nya-handle" }, v.screen === "name" ? C6.newName : C6.pickName),
    h2("div", { class: "nya-fld" }, input),
    h2("p", { class: "nya-hint", id: "nya-handle-hint" }, C6.nameHint),
    errLine(kit, v.err),
    h2("button", { ...kit.key("nya-name-go"), class: "pill nya-go", type: "button", "data-testid": "nya-name-go", disabled: v.sending ? true : void 0, onclick: send }, v.sending ? `${C6.sending}\u2026` : button)
  ].filter((x) => !!x);
}
function renderChannel(ctx, kit, v) {
  const { h: h2 } = kit;
  const top = [kit.statusBar(), head2(kit), tabs(ctx, kit, "channel")];
  const c2 = chans.get(sidOf(ctx));
  if (!c2) return waiting(ctx, kit, "channel", top);
  if (!c2.named) {
    return [...top, body(
      kit,
      "nya-none",
      h2("div", { class: "nya-none" }, kit.icon("nya"), h2("span", { class: "big" }, C6.none), h2("span", { class: "why" }, c2.none || C6.noneWhy)),
      ...nameForm(ctx, kit, v, C6.start)
    )];
  }
  return [
    ...top,
    body(
      kit,
      "nya-channel",
      h2(
        "section",
        { class: "nya-card" },
        h2("span", { class: "nya-ey" }, h2("span", {}, C6.yourChannel), h2("span", {}, C6.by)),
        h2("span", { class: "nya-hn", "data-testid": "nya-handle-shown" }, c2.handle),
        h2(
          "dl",
          { class: "nya-st" },
          h2("div", {}, h2("dt", {}, C6.subs), h2("dd", { "data-testid": "nya-subs" }, fmt(c2.subs))),
          h2("div", {}, h2("dt", {}, C6.views), h2("dd", { "data-testid": "nya-views" }, fmt(c2.views), c2.counting ? h2("small", {}, C6.counting(c2.counting)) : null))
        ),
        c2.hint ? h2("p", { class: "nya-hint2", "data-testid": "nya-audience" }, c2.hint) : null
      ),
      c2.online ? null : h2("p", { class: "fine nya-off", "data-testid": "nya-offline" }, C6.noCarrierChannel),
      c2.outbox.length ? kit.sec(C6.outbox, c2.outbox.length) : null,
      ...c2.outbox.map((t) => h2("div", { class: "item", "data-testid": "nya-outbox" }, h2("span", { class: "grow" }, t))),
      c2.outbox.length ? h2("p", { class: "fine" }, C6.outboxFine) : null,
      kit.sec(C6.recent, c2.recent.length || void 0),
      ...c2.recent.length ? c2.recent.map((u) => vrow(ctx, kit, u, null, u.bonus ? C6.bonusOpen : "", "nya-recent")) : [h2("p", { class: "fine" }, C6.noRecent)],
      c2.ledger.length ? kit.sec(C6.earnings) : null,
      c2.ledger.length ? h2("ul", { class: "ledger nya-ledger", "data-testid": "nya-ledger" }, ...c2.ledger.map((l) => h2(
        "li",
        {},
        h2("span", { class: "ld" }, l.when),
        h2("span", { class: `ln${l.amount ? "" : " nya-un"}` }, l.what, h2("small", {}, l.kind)),
        h2("span", { class: "la" }, l.amount ? h2("b", {}, l.amount) : h2("span", { class: "nya-unpaid" }, l.unpaid || C6.notPaid))
      ))) : null
    ),
    h2(
      "div",
      { class: "nya-foot" },
      h2("button", { ...kit.key("nya-rename"), class: "txt", type: "button", "data-testid": "nya-rename", onclick: () => ctx.push("name", { ...fresh(), handle: "" }) }, C6.rename),
      h2("button", { ...kit.key("nya-upload"), class: "pill", type: "button", "data-testid": "nya-upload", onclick: () => openUpload(ctx) }, C6.upload)
    )
  ];
}
function openUpload(ctx) {
  ctx.push("upload", { ...fresh(), path: "", title: "" });
  ask6(ctx, "clips");
}
function renderName(ctx, kit, v) {
  const c2 = chans.get(sidOf(ctx));
  return [kit.statusBar(), head2(kit, C6.rename), body(
    kit,
    "nya-name",
    c2?.handle ? kit.h("p", { class: "nya-was" }, C6.streamingAs(c2.handle)) : null,
    ...nameForm(ctx, kit, v, C6.save),
    kit.h("p", { class: "fine" }, C6.renameFine)
  )];
}
function needName(ctx, kit, top, text) {
  return [...top, body(
    kit,
    "nya-needname",
    kit.state(text, "", "nya-reason"),
    kit.h("div", { class: "nya-center" }, kit.h("button", { ...kit.key("nya-to-channel"), class: "pill", type: "button", "data-testid": "nya-to-channel", onclick: () => go(ctx, "channel") }, C6.toChannel))
  )];
}
var isNeedName = (t) => /^Pick a streamer name first/.test(t);
function bountyCard(ctx, kit, b, held, holdsFull) {
  const { h: h2 } = kit;
  return h2(
    "article",
    { class: `nya-bounty${held ? " held" : ""}`, "data-testid": held ? "nya-held" : "nya-bounty" },
    h2("span", { class: "nya-bsp" }, b.sponsor),
    h2("span", { class: "nya-left" }, b.left),
    h2("span", { class: "nya-ask" }, b.ask),
    h2(
      "span",
      { class: "nya-bfoot" },
      h2("span", { class: "nya-pay" }, b.pay),
      held ? h2("button", { ...kit.key(`nya-drop${b.n}`), class: "pill ghost", type: "button", "data-testid": "nya-drop", "aria-label": `${C6.drop}: ${b.ask}`, onclick: () => ctx.push("confirm", { ...fresh(), what: "drop", b }) }, C6.drop) : h2("button", { ...kit.key(`nya-take${b.n}`), class: "pill", type: "button", "data-testid": "nya-take", "aria-label": `${C6.take}: ${b.ask}`, disabled: holdsFull ? true : void 0, onclick: () => ctx.push("confirm", { ...fresh(), what: "take", b }) }, C6.take)
    )
  );
}
function renderBoard(ctx, kit) {
  const { h: h2 } = kit;
  const top = [kit.statusBar(), head2(kit), tabs(ctx, kit, "board")];
  const sid = sidOf(ctx);
  const b = boards.get(sid);
  const e = errors3.get(sid);
  if (!b) {
    if (e && e.what === "board" && isNeedName(e.text)) return needName(ctx, kit, top, C6.needName);
    const c2 = chans.get(sid);
    if (c2 && !c2.named && !e) return needName(ctx, kit, top, C6.needName);
    return waiting(ctx, kit, "board", top);
  }
  const full = b.held.length >= b.holds;
  return [...top, body(
    kit,
    "nya-board",
    h2("div", { class: "nya-bh" }, h2("b", {}, C6.board), h2("span", {}, b.cached ? C6.cached : C6.offers(b.rows.length))),
    ...b.rows.length ? b.rows.map((x) => bountyCard(ctx, kit, x, false, full)) : [h2("p", { class: "fine", "data-testid": "nya-board-empty" }, C6.empty)],
    kit.sec(C6.holdingLabel, C6.holding(b.held.length, b.holds)),
    ...b.held.length ? b.held.map((x) => bountyCard(ctx, kit, x, true, full)) : [h2("div", { class: "nya-held0" }, C6.held0)],
    h2("p", { class: "fine" }, C6.boardFine)
  )];
}
function renderConfirm3(ctx, kit, v) {
  const { h: h2 } = kit;
  const b = boards.get(sidOf(ctx));
  const take = v.what === "take";
  const send = () => act2(ctx, v, take ? "nyatake" : "nyadrop", { n: v.b.n, ask: v.b.ask });
  return [kit.statusBar(), head2(kit), body(
    kit,
    "nya-confirm",
    h2("p", { class: "nya-q" }, take ? C6.takeQ : C6.dropQ),
    bountyCardStatic(kit, v.b),
    h2("p", { class: "nya-why" }, take ? C6.takeWhy(b?.holds || 1) : C6.dropWhy),
    errLine(kit, v.err),
    h2(
      "div",
      { class: "nya-two" },
      h2("button", { ...kit.key("nya-cancel"), class: "pill ghost", type: "button", "data-testid": "nya-cancel", onclick: () => ctx.back() }, C6.cancel),
      h2("button", { ...kit.key("nya-go"), class: "pill", type: "button", "data-testid": "nya-go", "data-what": v.what, disabled: v.sending ? true : void 0, onclick: send }, v.sending ? `${C6.sending}\u2026` : take ? C6.take : C6.drop)
    )
  )];
}
var bountyCardStatic = (kit, b) => kit.h(
  "div",
  { class: "nya-bounty" },
  kit.h("span", { class: "nya-bsp" }, b.sponsor),
  kit.h("span", { class: "nya-left" }, b.left),
  kit.h("span", { class: "nya-ask" }, b.ask),
  kit.h("span", { class: "nya-bfoot" }, kit.h("span", { class: "nya-pay" }, b.pay))
);
function renderFeed2(ctx, kit, v) {
  const { h: h2 } = kit;
  const top = [kit.statusBar(), head2(kit), tabs(ctx, kit, "feed")];
  const which = h2("div", { class: "nya-seg2", role: "tablist" }, ...[[false, C6.everything], [true, C6.newToYou]].map(([f2, label2]) => h2("button", {
    ...kit.key(`nya-f${f2 ? 1 : 0}`),
    type: "button",
    role: "tab",
    class: v.fresh === f2 ? "on" : void 0,
    "aria-selected": v.fresh === f2 ? "true" : "false",
    "data-testid": f2 ? "nya-feed-new" : "nya-feed-all",
    onclick: () => {
      if (v.fresh === f2) return;
      v.fresh = f2;
      v.page = 1;
      feeds2.delete(sidOf(ctx));
      askFor(ctx, v);
      ctx.redraw();
    }
  }, label2)));
  const f = feeds2.get(sidOf(ctx));
  if (!f || f.fresh !== v.fresh) return waiting(ctx, kit, v.fresh ? "new" : "feed", [...top, which]);
  const turn = (p) => {
    v.page = p;
    askFor(ctx, v);
  };
  return [...top, which, body(
    kit,
    "nya-feed",
    ...f.rows.length ? f.rows.map((u) => vrow(ctx, kit, u, h2("span", { class: "nya-by" }, u.handle, u.edited ? h2("span", { class: "nya-ed" }, ` ${C6.edited}`) : null), u.seen ? C6.seen : "", "nya-row")) : [h2("p", { class: "fine", "data-testid": "nya-feed-empty" }, f.fresh ? C6.caughtUp : C6.nothing)],
    f.rows.length ? h2(
      "div",
      { class: "nya-pg" },
      f.page > 1 ? h2("button", { ...kit.key("nya-prev"), class: "txt", type: "button", "data-testid": "nya-prev", onclick: () => turn(f.page - 1) }, C6.prev) : h2("span", {}),
      h2("span", { "data-testid": "nya-page" }, C6.page(f.page, f.pages)),
      f.page < f.pages ? h2("button", { ...kit.key("nya-next"), class: "txt", type: "button", "data-testid": "nya-next", onclick: () => turn(f.page + 1) }, C6.next) : h2("span", {})
    ) : null
  )];
}
function renderViddy(ctx, kit, v) {
  const { h: h2 } = kit;
  const u = viddies.get(sidOf(ctx))?.get(v.id);
  const top = [kit.statusBar(), head2(kit, `#${v.id}`)];
  if (!u) return waiting(ctx, kit, "viddy", top);
  const busy = !!v.sending;
  const watchKey = u.down ? null : u.playing ? h2("button", { ...kit.key("nya-stop"), class: "pill ghost", type: "button", "data-testid": "nya-stop", disabled: busy ? true : void 0, onclick: () => act2(ctx, v, "nyastop", { id: u.id }) }, v.sending === "nyastop" ? `${C6.sending}\u2026` : C6.stop) : h2("button", { ...kit.key("nya-watch"), class: "pill", type: "button", "data-testid": "nya-watch", disabled: busy ? true : void 0, onclick: () => act2(ctx, v, "nyawatch", { id: u.id }) }, v.sending === "nyawatch" ? `${C6.sending}\u2026` : C6.scroll);
  const canRate = !u.mine && u.watched;
  const rateNote = u.mine ? C6.ownViddy : !u.watched ? C6.watchFirst : u.rated ? C6.rated(u.rated) : C6.unrated;
  const canComment = u.named && u.watched && u.commentsLeft > 0;
  const commentWhy = !u.named ? C6.nameToComment : !u.watched ? C6.watchFirst : u.commentsLeft <= 0 ? C6.noMore : "";
  const c2 = chans.get(sidOf(ctx));
  const out = [...top, body(
    kit,
    "nya-viddy",
    h2(
      "div",
      { class: "nya-screen", "data-testid": "nya-screen" },
      h2("span", { class: "nya-rec" }, `#${u.id}`),
      h2("p", { class: "nya-sc" }, u.down ? C6.takenDown : u.playing ? C6.playing : C6.playsWhere),
      u.length ? h2("p", { class: "nya-len" }, u.length) : null
    ),
    h2("div", { class: "nya-bar" }, watchKey),
    h2("h4", { class: "nya-wt", "data-testid": "nya-title" }, u.title),
    h2("span", { class: "nya-wby" }, [u.handle ? `by ${u.handle}` : "", u.stats].filter(Boolean).join(" \xB7 "), u.edited ? h2("span", { class: "nya-ed" }, ` ${C6.edited}`) : null),
    u.down ? null : kit.sec(C6.rateIt),
    u.down ? null : h2("div", { class: "nya-rate", role: "group", "aria-label": C6.rateIt }, ...[1, 2, 3, 4, 5].map((n) => h2("button", {
      ...kit.key(`nya-rate${n}`),
      type: "button",
      class: u.rated === n ? "on" : void 0,
      "data-testid": "nya-rate",
      "aria-label": C6.rate(n),
      "aria-pressed": u.rated === n ? "true" : "false",
      disabled: !canRate || busy ? true : void 0,
      onclick: () => act2(ctx, v, "nyarate", { id: u.id, score: n })
    }, String(n)))),
    u.down ? null : h2("p", { class: "nya-note", "data-testid": "nya-rate-note" }, rateNote),
    errLine(kit, v.err),
    kit.sec(C6.comments, u.comments.length || void 0),
    ...u.comments.length ? u.comments.map((m) => h2("div", { class: "nya-cm", "data-testid": "nya-comment" }, h2("b", {}, `${m.handle}:`), ` ${m.text}`)) : [h2("p", { class: "fine" }, C6.noComments)],
    !u.down && commentWhy ? h2("p", { class: "fine", "data-testid": "nya-comment-why" }, commentWhy) : null
  )];
  if (!u.down && canComment) {
    const send = () => {
      if (v.sending) return;
      const t = v.text.trim();
      if (!t) return;
      if (t.length > COMMENT_MAX) {
        v.err = C6.tooLong;
        ctx.redraw();
        return;
      }
      act2(ctx, v, "nyacomment", { id: u.id, text: t });
    };
    const label2 = C6.commentAs(c2?.handle || "");
    const input = h2("input", { ...kit.key("nya-cbox"), class: "nya-cin", type: "text", maxlength: String(COMMENT_MAX), placeholder: label2, "aria-label": label2, "data-testid": "nya-comment-box" });
    input.value = v.text;
    input.addEventListener("input", () => {
      v.text = input.value;
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        send();
      }
    });
    out.push(h2(
      "div",
      { class: "nya-ibar" },
      h2("label", { class: "nya-ilab" }, input),
      h2("button", { ...kit.key("nya-post"), class: "pill", type: "button", "data-testid": "nya-post", disabled: busy ? true : void 0, onclick: send }, v.sending === "nyacomment" ? `${C6.sending}\u2026` : C6.post)
    ));
  }
  return out;
}
function renderUpload(ctx, kit, v) {
  const { h: h2 } = kit;
  const top = [kit.statusBar(), head2(kit, C6.uploadTitle)];
  const cl = clipss.get(sidOf(ctx));
  if (!cl) return waiting(ctx, kit, "clips", top);
  if (!cl.named) return needName(ctx, kit, top, C6.needName);
  const send = () => {
    if (v.sending) return;
    if (!v.path) {
      v.err = C6.pickClip;
      ctx.redraw();
      return;
    }
    const data = { path: v.path };
    if (v.title.trim()) data.title = v.title.trim();
    act2(ctx, v, "nyaupload", data);
  };
  const title = h2("input", { ...kit.key("nya-utitle"), id: "nya-utitle", class: "nya-input", type: "text", maxlength: "60", autocomplete: "off", "data-testid": "nya-upload-title", "aria-describedby": "nya-utitle-hint" });
  title.value = v.title;
  title.addEventListener("input", () => {
    v.title = title.value;
  });
  return [...top, body(
    kit,
    "nya-upload-form",
    kit.sec(C6.clips, cl.clips.length || void 0),
    ...cl.clips.length ? cl.clips.map((c2, i) => {
      const radio = h2("input", { type: "radio", name: "nya-clip", value: c2.path, "data-testid": "nya-clip-opt", ...kit.key(`nya-clip${i}`), disabled: c2.why ? true : void 0 });
      radio.checked = c2.path === v.path;
      radio.addEventListener("change", () => {
        if (radio.checked) {
          v.path = c2.path;
          v.err = "";
        }
      });
      return h2(
        "label",
        { class: `nya-clip${c2.why ? " no" : ""}`, "data-testid": "nya-clip" },
        radio,
        h2("span", { class: "nya-ct" }, h2("b", {}, c2.path), h2("small", {}, [c2.on, c2.length, c2.size].filter(Boolean).join(" \xB7 ")), c2.why ? h2("small", { class: "nya-cwhy" }, c2.why) : null)
      );
    }) : [h2("p", { class: "fine", "data-testid": "nya-no-clips" }, C6.noClips)],
    h2("label", { class: "sec", for: "nya-utitle" }, C6.titleLabel),
    h2("div", { class: "nya-fld" }, title),
    h2("p", { class: "nya-hint", id: "nya-utitle-hint" }, C6.titleHint),
    cl.online ? null : h2("p", { class: "fine nya-off", "data-testid": "nya-offline" }, C6.uploadOffline),
    errLine(kit, v.err),
    h2("button", { ...kit.key("nya-upload-go"), class: "pill nya-go", type: "button", "data-testid": "nya-upload-go", disabled: v.sending || !cl.clips.some((c2) => !c2.why) ? true : void 0, onclick: send }, v.sending ? `${C6.sending}\u2026` : C6.uploadGo),
    h2("p", { class: "fine" }, C6.uploadFine)
  )];
}
function stoppedScreen6(ctx, kit, a) {
  const { h: h2 } = kit;
  let others = [];
  try {
    others = ctx.status().apps.filter((x) => x.state === "running" && x.key !== a.key);
  } catch {
  }
  return [
    kit.statusBar(),
    head2(kit),
    h2(
      "div",
      { class: "body nya-body", "data-testid": "nya-stopped" },
      kit.state(C6.stopped, C6.stoppedWhy(a.title || C6.title), "nya-stopped-state"),
      kit.sec(C6.runningNow, others.length || void 0),
      ...others.length ? others.map((o) => h2(
        "div",
        { class: "item" },
        kit.icon(glyphOf(o.key)),
        h2("span", { class: "grow" }, o.title),
        h2("button", { ...kit.key(`nya-stop-${o.key}`), class: "pill ghost", type: "button", "data-testid": "nya-stop-prog", "aria-label": `${C6.stopProg} ${o.title}`, onclick: () => ctx.runStop(o.key, false) }, C6.stopProg)
      )) : [h2("p", { class: "fine" }, C6.nothingRunning)]
    ),
    h2("div", { class: "nya-foot" }, h2("span", {}), h2("button", { ...kit.key("nya-run"), class: "pill", type: "button", "data-testid": "nya-run", onclick: () => ctx.runStop(a.key, true) }, C6.run(a.title || C6.title)))
  ];
}
var CSS9 = `
.wp .nya-seg{display:flex;gap:4px;padding:0 12px 6px;flex:none}
.wp .nya-seg button,.wp .nya-seg2 button{flex:1;min-height:44px;border:1px solid var(--wp-faint);font-size:12px;letter-spacing:.1em;text-transform:uppercase;text-align:center;color:var(--wp-dim)}
.wp .nya-seg button.on,.wp .nya-seg2 button.on{border-color:var(--wp-lcd-hi);color:var(--wp-lcd-hi)}
.wp .nya-seg2{display:flex;gap:4px;padding:0 12px 6px;flex:none}
.wp .nya-card{border:2px solid var(--wp-lcd);margin-top:8px;padding:12px;display:flex;flex-direction:column;gap:8px}
.wp .nya-ey{display:flex;justify-content:space-between;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .nya-hn{font-size:24px;line-height:1.1;color:var(--wp-lcd-hi);letter-spacing:.06em;overflow-wrap:anywhere}
.wp .nya-st{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0}
.wp .nya-st div{border:1px dashed var(--wp-faint);padding:6px 8px;min-width:0}
.wp .nya-st dt{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .nya-st dd{margin:2px 0 0;font-size:22px;color:var(--wp-lcd-hi);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.wp .nya-st dd small{display:block;font-size:12px;color:var(--wp-dim)}
.wp .nya-hint2{font-size:13px;margin:0;color:var(--wp-lcd)}
.wp .nya-vrow{display:grid;grid-template-columns:40px 1fr auto;gap:8px;align-items:start;padding:8px 0;min-height:44px;border-bottom:1px dashed var(--wp-faint);width:100%;text-align:left}
.wp .nya-vrow:hover{background:color-mix(in srgb,var(--wp-lcd) 12%,transparent)}
.wp .nya-vn{font-size:13px;color:var(--wp-dim);font-variant-numeric:tabular-nums;padding-top:1px}
.wp .nya-vt{display:flex;flex-direction:column;min-width:0;gap:1px}
.wp .nya-vt b{font-weight:400;color:var(--wp-lcd-hi);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wp .nya-vt small{font-size:12px;color:var(--wp-dim)}
.wp .nya-by{font-size:13px;color:var(--wp-lcd);overflow-wrap:anywhere}
.wp .nya-ed{color:var(--wp-faint)}
.wp .nya-vrow .plate{align-self:center}
.wp .nya-ledger .nya-un{color:var(--wp-dim)}
.wp .nya-unpaid{display:block;max-width:110px;font-size:12px;color:var(--wp-dim);white-space:normal;text-align:right}
.wp .nya-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 12px 10px;border-top:1px solid var(--wp-dim);flex:none}
.wp .nya-bh{display:flex;justify-content:space-between;align-items:baseline;font-size:13px;margin:6px 0 8px;color:var(--wp-dim)}
.wp .nya-bh b{font-weight:400;color:var(--wp-lcd-hi);letter-spacing:.1em;text-transform:uppercase}
.wp .nya-bounty{border:1px solid var(--wp-faint);padding:10px;display:grid;grid-template-columns:1fr auto;gap:6px 10px;margin-bottom:8px}
.wp .nya-bounty.held{border-color:var(--wp-lcd)}
.wp .nya-bsp{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .nya-left{font-size:12px;color:var(--wp-dim);align-self:center;text-align:right}
.wp .nya-ask{grid-column:1 / -1;font-size:14px;line-height:1.35;overflow-wrap:anywhere}
.wp .nya-bfoot{grid-column:1 / -1;display:flex;justify-content:space-between;align-items:center;gap:8px}
.wp .nya-pay{font-size:22px;color:var(--wp-lcd-hi);font-variant-numeric:tabular-nums}
.wp .nya-held0{border:1px dashed var(--wp-faint);padding:12px;font-size:13px;color:var(--wp-dim)}
.wp .nya-pg{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;color:var(--wp-dim);padding-top:6px}
.wp .nya-screen{position:relative;border:1px solid var(--wp-dim);background:var(--wp-lcd-bg2);padding:10px 10px 8px;margin-top:8px;font-size:13px;display:flex;flex-direction:column;gap:6px;min-height:64px;background-image:repeating-linear-gradient(0deg,color-mix(in srgb,var(--wp-lcd) 7%,transparent) 0 1px,transparent 1px 3px)}
.wp .nya-screen p{margin:0;padding-right:44px}
.wp .nya-sc{color:var(--wp-dim)}
.wp .nya-len{font-size:12px;font-variant-numeric:tabular-nums;color:var(--wp-dim)}
.wp .nya-rec{position:absolute;top:8px;right:8px;font-size:12px;letter-spacing:.14em;color:var(--wp-lcd-hi)}
.wp .nya-bar{display:flex;justify-content:flex-end;margin-top:6px}
.wp .nya-wt{margin:10px 0 0;font-size:16px;font-weight:400;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .nya-wby{font-size:13px;color:var(--wp-dim);overflow-wrap:anywhere}
.wp .nya-rate{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:6px}
.wp .nya-rate button{min-height:44px;border:1px solid var(--wp-faint);text-align:center;font-size:16px;font-variant-numeric:tabular-nums}
.wp .nya-rate button.on{background:var(--wp-lcd-hi);color:var(--wp-lcd-bg);border-color:var(--wp-lcd-hi);text-shadow:none}
.wp .nya-rate button:disabled{opacity:.45}
.wp .nya-note{font-size:12px;color:var(--wp-dim);margin:4px 0 0}
.wp .nya-cm{padding:6px 0;border-bottom:1px dashed var(--wp-faint);font-size:13px;overflow-wrap:anywhere}
.wp .nya-cm b{font-weight:400;color:var(--wp-lcd-hi)}
.wp .nya-ibar{display:flex;gap:8px;padding:8px 12px;border-top:1px solid var(--wp-dim);flex:none;align-items:center}
.wp .nya-ilab{flex:1;display:flex;min-height:44px;border:1px dashed var(--wp-faint);align-items:center;padding:0 10px;min-width:0}
.wp .nya-cin{flex:1;min-width:0;background:none;border:0;color:var(--wp-lcd);font:inherit;font-size:13px;outline:none}
.wp .nya-cin::placeholder{color:var(--wp-faint)}
.wp .nya-fld{display:flex;align-items:center;min-height:52px;padding:0 12px;margin-top:6px;border:1px solid var(--wp-lcd)}
.wp .nya-input{flex:1;min-width:0;background:none;border:0;outline:0;padding:0;color:var(--wp-lcd-hi);font:inherit;font-size:18px}
.wp .nya-hint{font-size:12px;color:var(--wp-faint);margin:4px 0 0}
.wp .nya-go{width:100%;min-height:52px;margin-top:14px;font-size:15px;letter-spacing:.08em}
.wp .nya-err{margin:10px 0 0;font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .nya-none{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:18px 12px 8px}
.wp .nya-none .big{font-size:18px;letter-spacing:.18em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .nya-none .why{font-size:13px;color:var(--wp-dim);max-width:30ch}
.wp .nya-none .ic{width:44px;height:44px;opacity:.6}
.wp .nya-center{display:flex;justify-content:center;margin-top:12px}
.wp .nya-was{font-size:13px;color:var(--wp-dim);margin:10px 0 0}
.wp .nya-q{font-size:16px;color:var(--wp-lcd-hi);margin:16px 0 8px}
.wp .nya-why{font-size:13px;color:var(--wp-dim);margin:0}
.wp .nya-two{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:12px}
.wp .nya-off{color:var(--wp-dim)}
.wp .nya-clip{display:flex;align-items:flex-start;gap:10px;min-height:48px;padding:8px 10px;margin-top:6px;cursor:pointer;border:1px solid var(--wp-faint);min-width:0}
.wp .nya-clip:has(input:checked){border-color:var(--wp-lcd-hi)}
.wp .nya-clip.no{cursor:default;color:var(--wp-dim)}
.wp .nya-clip input{appearance:none;margin:3px 0 0;width:16px;height:16px;border:1px solid var(--wp-lcd);display:grid;place-items:center;flex:none}
.wp .nya-clip input:checked::after{content:"";width:8px;height:8px;background:var(--wp-lcd-hi)}
.wp .nya-clip input:disabled{border-color:var(--wp-faint)}
.wp .nya-clip input:focus-visible{outline:1px solid var(--wp-lcd-hi);outline-offset:2px}
.wp .nya-ct{display:flex;flex-direction:column;min-width:0;gap:2px}
.wp .nya-ct b{font-weight:400;font-size:13px;overflow-wrap:anywhere;color:var(--wp-lcd-hi)}
.wp .nya-clip.no .nya-ct b{color:var(--wp-dim)}
.wp .nya-ct small{font-size:12px;color:var(--wp-dim)}
.wp .nya-cwhy{color:var(--wp-faint)}
`;
function onResult4(ctx, action, ok, text) {
  const sid = sidOf(ctx);
  if (action === "nyaget") {
    if (ok) return true;
    const what = lastAsk.get(sid) ?? "channel";
    errors3.set(sid, { what, text: text || C6.noAnswer });
    if (what === "board") boards.delete(sid);
    else if (what === "feed" || what === "new") feeds2.delete(sid);
    else if (what === "clips") clipss.delete(sid);
    else if (what === "channel") chans.delete(sid);
    if (ctx.views().length) ctx.redraw();
    return true;
  }
  const vs = [...ctx.views()].reverse();
  const v = vs.find((x) => x.sending === action);
  if (!v) {
    if (text) ctx.toast(C6.title, text);
    return true;
  }
  const t = waits3.get(v);
  if (t) {
    clearTimeout(t);
    waits3.delete(v);
  }
  v.sending = "";
  if (!ok) {
    v.err = text || C6.noAnswer;
    if (ctx.top() === v) ctx.redraw();
    return true;
  }
  v.err = "";
  if (text) ctx.toast(C6.title, text);
  if (v.screen === "viddy") {
    if (action === "nyacomment") v.text = "";
    if (action === "nyawatch") watchLater(ctx, v);
    ctx.redraw();
    return true;
  }
  if (v.screen === "channel") {
    v.handle = "";
    ctx.redraw();
    return true;
  }
  if (ctx.top() === v) ctx.back();
  else ctx.redraw();
  if (action === "nyaupload") {
    const top = ctx.top();
    if (top) askFor(ctx, top);
  }
  return true;
}
function watchLater(ctx, v) {
  const u = viddies.get(sidOf(ctx))?.get(v.id);
  const ms = msOf(u?.length ?? "");
  if (!ms) return;
  timer6(() => {
    if (ctx.top() === v) ask6(ctx, "viddy", v.id);
  }, Math.min(ms, 20 * 6e4) + 3e3);
}
var app9 = {
  keys: ["nya"],
  title: C6.title,
  inbound: ["Wristpad.NyaChannel", "Wristpad.NyaBoard", "Wristpad.NyaFeed", "Wristpad.NyaViddy", "Wristpad.NyaClips"],
  actions: ["nyaget", "nyaname", "nyatake", "nyadrop", "nyaupload", "nyawatch", "nyastop", "nyarate", "nyacomment"],
  css: CSS9,
  restorable: true,
  open(ctx) {
    if (ctx.sid) errors3.delete(ctx.sid);
    ctx.push("channel", { ...fresh(), handle: "" });
    ask6(ctx, "channel");
    return true;
  },
  render(ctx, kit, view) {
    const v = view;
    const a = appOf10(ctx);
    if (!a) return [kit.statusBar(), head2(kit), body(kit, "nya-missing", kit.state(C6.noApp, "", "nya-reason"))];
    if (a.state === "stopped") return stoppedScreen6(ctx, kit, a);
    switch (v.screen) {
      case "board":
        return renderBoard(ctx, kit);
      case "feed":
        return renderFeed2(ctx, kit, v);
      case "viddy":
        return renderViddy(ctx, kit, v);
      case "upload":
        return renderUpload(ctx, kit, v);
      case "name":
        return renderName(ctx, kit, v);
      case "confirm":
        return renderConfirm3(ctx, kit, v);
      default:
        return renderChannel(ctx, kit, v);
    }
  },
  receive(ctx, pkg, data) {
    const sid = ctx.sid;
    if (!sid) return;
    const p = pkg.toLowerCase();
    const clear2 = (what) => {
      const e = errors3.get(sid);
      if (e && what.includes(e.what)) errors3.delete(sid);
    };
    if (p === "wristpad.nyachannel") {
      const c2 = channelOf(data);
      if (!c2) return;
      chans.set(sid, c2);
      clear2(["channel"]);
      if (c2.named) {
        const e = errors3.get(sid);
        if (e && isNeedName(e.text)) errors3.delete(sid);
      }
    } else if (p === "wristpad.nyaboard") {
      const b = boardOf2(data);
      if (!b) return;
      boards.set(sid, b);
      clear2(["board"]);
    } else if (p === "wristpad.nyafeed") {
      const f = feedOf3(data);
      if (!f) return;
      feeds2.set(sid, f);
      clear2(["feed", "new"]);
      for (const v of ctx.views()) if (v.screen === "feed" && v.fresh === f.fresh) v.page = f.page;
    } else if (p === "wristpad.nyaviddy") {
      const u = viddyOf(data);
      if (!u) return;
      let m = viddies.get(sid);
      if (!m) {
        m = /* @__PURE__ */ new Map();
        viddies.set(sid, m);
      }
      m.set(u.id, u);
      clear2(["viddy"]);
    } else if (p === "wristpad.nyaclips") {
      const c2 = clipsOf(data);
      if (!c2) return;
      clipss.set(sid, c2);
      clear2(["clips"]);
      for (const v of ctx.views()) if (v.screen === "upload" && v.path && !c2.clips.some((x) => x.path === v.path && !x.why)) v.path = "";
    } else return;
    if (ctx.views().length) ctx.redraw();
  },
  result(ctx, r) {
    return onResult4(ctx, r.action, r.ok, typeof r.text === "string" ? r.text : "");
  }
};

// src/apps/vid.ts
var KEY4 = "vid";
var PAGE = 12;
var MAX_LINE = 1e3;
var PENDING_MS2 = 3e4;
var T5 = {
  title: "VidEd",
  open: "Open",
  noOpen: "No recording open.",
  // (game) =vid status
  recordings: "Recordings",
  noRecordings: "No finished recordings on the drives this pad can see.",
  openOne: "Open a recording",
  frames: (n) => `${n} frame${n === 1 ? "" : "s"}`,
  size: (u) => `${u}u`,
  known: (n) => `${n} edit${n === 1 ? "" : "s"} you know of`,
  // (game) "K edit(s) you know of"
  span: (a, b, of) => `Frames ${a}-${b} of ${of}`,
  earlier: "Earlier",
  later: "Later",
  edited: "edited",
  seam: "a seam in the timecode",
  // (game) =vid list, a mark you just spotted
  close: "Close",
  cut: "Cut",
  splice: "Splice",
  addLine: "Add line",
  saveAs: "Save as",
  frameOf: (n, of) => `Frame ${n} of ${of}`,
  stillLabel: (n) => `Frame ${n} as a still`,
  namesHeld: "The line, names held",
  prev: (n) => `Frame ${n}`,
  next: (n) => `Frame ${n}`,
  delFrame: "Delete frame",
  delAsk: (n) => `Take frame ${n} out? The frame after it carries the seam, and a careful eye may spot it.`,
  retype: "Retype line",
  retypeTitle: (n) => `Retype frame ${n}`,
  now: "Now",
  newLine: "New line ({1}, {2} keep the names)",
  retypeFine: "A small touch-up leaves no trace. Anything bigger takes forgery, and a careful eye scrubbing frame by frame may spot the seam. It is saved at once; copies made before stay as they were.",
  retypeAsk: (n, path) => `Retype frame ${n} of ${path}? It is saved at once.`,
  writeIt: "Write it",
  doRetype: "Retype",
  cancel: "Cancel",
  sending: "Typing",
  typing: "Typing it on your pad. It shows here once it is in.",
  loading: "Loading",
  addTitle: "Add a line",
  before: "Before frame",
  beforeHint: (last) => `1 to ${last}; ${last} puts it last`,
  lineText: "The line",
  addFine: "A new line is always an edit: it takes forgery, and a careful eye may spot it.",
  addAsk: (n) => `Put a new line in before frame ${n}?`,
  cutTitle: "Cut",
  from: "From frame",
  to: "To frame",
  asName: "Save as (empty: cut this recording)",
  asHint: "A new file name, e.g. clip-2.vid",
  cutFine: "Keeps only the frames between. A trimmed end is a seam a careful eye may spot.",
  cutAsk: (a, b) => `Keep frames ${a} to ${b} and drop the rest?`,
  spliceTitle: "Splice",
  spliceFile: "Recording to put in",
  spliceAt: "Before frame (empty: on the end)",
  spliceFine: "The picture cuts to the other recording and back. Each cut is a seam a careful eye may spot.",
  spliceAsk: (file) => `Splice ${file} into this recording?`,
  noOther: "No other recording on this pad to splice in.",
  saveTitle: "Save as",
  saveName: "New file name",
  saveFine: "A copy of every frame as a new file, which VidEd then opens. A whole copy leaves no seam.",
  go: { add: "Add line", cut: "Cut", splice: "Splice", saveas: "Save" },
  stopped: "Program stopped",
  splash: "VIDED",
  splashTag: "0.9b \xB7 cracked",
  runningNow: "Running now",
  nothingRunning: "Nothing else is running.",
  cu: (n) => `${n} cu`,
  computeLabel: (used, total) => `Compute: ${used} of ${total} cu in use`,
  stop: "Stop",
  run: (t) => `Run ${t}`
};
var isObj8 = (x) => !!x && typeof x === "object" && !Array.isArray(x);
var str8 = (x) => typeof x === "string" ? x : "";
var num6 = (x) => typeof x === "number" && Number.isFinite(x) ? x : 0;
var strs = (x) => Array.isArray(x) ? x.filter((y) => typeof y === "string") : [];
var objs = (x) => Array.isArray(x) ? x.filter(isObj8) : [];
function stateOfWire(d) {
  if (!isObj8(d)) return null;
  if (d.running === false) {
    return {
      running: false,
      why: str8(d.why),
      runWhy: str8(d.run_why),
      need: num6(d.need),
      used: num6(d.used),
      total: num6(d.total),
      programs: objs(d.programs).map((p) => ({ key: str8(p.key), title: str8(p.title), cu: num6(p.cu) })).filter((p) => p.key)
    };
  }
  if (d.running !== true) return null;
  const o = isObj8(d.open) && str8(d.open.path) ? { path: str8(d.open.path), frames: num6(d.open.frames), length: str8(d.open.length), size: num6(d.open.size), known: num6(d.open.known) } : null;
  return {
    running: true,
    title: str8(d.title),
    tag: str8(d.tag),
    open: o,
    files: objs(d.files).map((f) => ({ path: str8(f.path), frames: num6(f.frames), length: str8(f.length), size: num6(f.size), open: f.open === true })).filter((f) => f.path)
  };
}
function clipOf(d) {
  if (!isObj8(d) || !str8(d.path)) return null;
  return {
    path: str8(d.path),
    frames: num6(d.frames),
    length: str8(d.length),
    size: num6(d.size),
    known: num6(d.known),
    from: num6(d.from) || 1,
    to: num6(d.to),
    rows: objs(d.rows).map((r) => ({ n: num6(r.n), tc: str8(r.tc), kind: str8(r.kind), text: str8(r.text), edited: num6(r.edited) })).filter((r) => r.n > 0)
  };
}
function frameOf(d) {
  if (!isObj8(d) || !num6(d.n)) return null;
  return {
    path: str8(d.path),
    n: num6(d.n),
    of: num6(d.of),
    tc: str8(d.tc),
    kind: str8(d.kind),
    text: str8(d.text),
    edited: num6(d.edited),
    still: strs(d.still),
    extra: strs(d.extra),
    edit: str8(d.edit),
    names: objs(d.names).map((x) => ({ n: num6(x.n), name: str8(x.name) })).filter((x) => x.n > 0)
  };
}
var states6 = /* @__PURE__ */ new WeakMap();
var stateOf5 = (ctx) => states6.get(ctx) ?? states6.set(ctx, { st: null, clip: null, asked: false, err: "", note: "", pending: false, pendingAt: 0, mark: "", from: 1, busy: false, askedAt: 0 }).get(ctx);
var appOf11 = (ctx) => ctx.status()?.apps.find((a) => a.key === KEY4) ?? null;
var openOf = (s) => s.st?.running ? s.st.open : null;
var markOf = (ctx) => `${appOf11(ctx)?.state ?? ""}|${ctx.status()?.compute?.used ?? ""}`;
var asking = (s) => s.asked && Date.now() - s.askedAt < 5e3;
function ask7(ctx, from = stateOf5(ctx).from) {
  const s = stateOf5(ctx);
  s.asked = true;
  s.askedAt = Date.now();
  s.from = Math.max(1, from);
  s.mark = markOf(ctx);
  void ctx.send("VidGet", from > 1 ? { from } : {});
}
function setPending2(ctx) {
  const s = stateOf5(ctx);
  s.pending = true;
  s.pendingAt = Date.now();
  s.note = "";
  const t = setTimeout(() => {
    if (s.pending && Date.now() - s.pendingAt >= PENDING_MS2) {
      s.pending = false;
      ctx.redraw();
    }
  }, PENDING_MS2);
  t.unref?.();
}
function toMain(ctx) {
  let guard = 12;
  while (guard-- > 0 && ctx.top() && ctx.top().screen !== "main" && ctx.views().length > 1) ctx.back();
  if (ctx.top()?.screen !== "main") ctx.replace("main");
}
function edit(ctx, v, name, data) {
  if (v.busy) return;
  v.busy = true;
  v.err = "";
  void ctx.send(name, data).then((ok) => {
    if (!ok && v.busy) {
      v.busy = false;
      ctx.redraw();
    }
  });
  ctx.redraw();
}
var inputs = /* @__PURE__ */ new WeakMap();
function field3(kit, v, name, attrs, value, onInput, area = false) {
  let m = inputs.get(v);
  if (!m) inputs.set(v, m = /* @__PURE__ */ new Map());
  let el = m.get(name);
  if (!el) {
    el = kit.h(area ? "textarea" : "input", { ...kit.key(`vid-${name}`), id: `vid-${name}`, class: area ? "vid-in ta" : "vid-in", autocomplete: "off", spellcheck: "false", ...attrs });
    el.value = value;
    const e = el;
    e.addEventListener("input", () => onInput(e.value));
    m.set(name, el);
  }
  return el;
}
var label = (kit, name, text) => kit.h("label", { for: `vid-${name}` }, text);
function tag(kit, edited) {
  if (!edited) return null;
  return kit.h("span", { class: `vid-tag${edited > 1 ? " seam" : ""}`, "data-testid": "vid-edited" }, edited > 1 ? `${T5.edited} -- ${T5.seam}` : T5.edited);
}
function notes(kit, s) {
  const { h: h2 } = kit;
  return [
    s.pending ? h2("p", { class: "vid-pending", role: "status", "data-testid": "vid-pending" }, T5.typing) : null,
    s.note ? h2("p", { class: "vid-err", role: "alert", "data-testid": "vid-note" }, s.note) : null
  ];
}
var errLine2 = (kit, text, testid) => text ? kit.h("p", { class: "vid-err", role: "alert", "data-testid": testid }, text) : null;
function ackBox(kit, text, yes, busy, onNo, onYes, id) {
  const { h: h2 } = kit;
  return h2(
    "div",
    { class: "vid-ask", role: "group", "data-testid": `vid-${id}-ask` },
    h2("p", {}, text),
    h2(
      "div",
      { class: "vid-acts" },
      h2("button", { ...kit.key(`vid-${id}-no`), class: "pill ghost", type: "button", "data-testid": `vid-${id}-no`, onclick: onNo }, T5.cancel),
      h2("button", { ...kit.key(`vid-${id}-yes`), class: "pill", type: "button", "data-testid": `vid-${id}-yes`, disabled: busy, onclick: onYes }, busy ? T5.sending : yes)
    )
  );
}
function head3(ctx, kit, title) {
  const s = stateOf5(ctx);
  return kit.head(title ?? (s.st?.running && s.st.title || appOf11(ctx)?.title || T5.title), "vid");
}
function renderMain3(ctx, kit) {
  const { h: h2 } = kit;
  const s = stateOf5(ctx);
  if (s.mark !== markOf(ctx) && !asking(s)) ask7(ctx);
  if (!s.st || !s.st.running) {
    if (!asking(s) && !s.st) ask7(ctx);
    if (s.err) return [kit.statusBar(), head3(ctx, kit), h2("div", { class: "body" }, kit.state("", s.err, "vid-error"))];
    return [kit.statusBar(), head3(ctx, kit), h2("div", { class: "body" }, kit.state(T5.loading, "", "vid-loading", true))];
  }
  const st2 = s.st;
  const o = st2.open;
  if (!o) return renderNoFile(ctx, kit, st2);
  const clip = s.clip && s.clip.path === o.path ? s.clip : null;
  if (!clip && !asking(s)) ask7(ctx, 1);
  const body2 = h2(
    "div",
    { class: "body", "data-testid": "vid-main" },
    ...notes(kit, s),
    errLine2(kit, s.err, "vid-error"),
    h2(
      "section",
      { class: "vid-file", "data-testid": "vid-file" },
      h2("span", { class: "ey" }, h2("span", {}, T5.open), h2("span", {}, st2.tag)),
      h2("span", { class: "pth", "data-testid": "vid-path" }, o.path),
      h2(
        "span",
        { class: "meta" },
        h2("span", {}, T5.frames(o.frames)),
        h2("span", {}, o.length),
        h2("span", {}, T5.size(o.size)),
        o.known ? h2("span", { class: "ed", "data-testid": "vid-known" }, T5.known(o.known)) : null
      )
    ),
    h2(
      "div",
      { class: "vid-tools" },
      tool(ctx, kit, "cut", T5.cut, "list"),
      tool(ctx, kit, "splice", T5.splice, "send"),
      tool(ctx, kit, "add", T5.addLine, "vid"),
      tool(ctx, kit, "saveas", T5.saveAs, "chip")
    ),
    ...clip ? frameList(ctx, kit, clip) : [kit.state(T5.loading, "", "vid-clip-loading", true)]
  );
  return [
    kit.statusBar(),
    head3(ctx, kit),
    body2,
    h2(
      "div",
      { class: "vid-foot" },
      h2("button", { ...kit.key("vid-close"), class: "pill ghost", type: "button", "data-testid": "vid-close", disabled: s.busy, onclick: () => edit(ctx, s, "VidClose", { path: o.path }) }, T5.close),
      h2("button", { ...kit.key("vid-files"), class: "pill", type: "button", "data-testid": "vid-files", onclick: () => ctx.push("files", { busy: false, err: "", path: "" }) }, T5.recordings)
    )
  ];
}
function tool(ctx, kit, mode, text, glyph3) {
  return kit.h("button", { ...kit.key(`vid-tool-${mode}`), type: "button", "data-testid": `vid-tool-${mode}`, onclick: () => openTool(ctx, mode) }, kit.icon(glyph3), kit.h("span", {}, text));
}
function frameList(ctx, kit, c2) {
  const { h: h2 } = kit;
  const s = stateOf5(ctx);
  const sel = ctx.views().find((x) => x.screen === "frame")?.n ?? 0;
  return [
    h2("div", { class: "vid-tchd" }, h2("span", { "data-testid": "vid-span" }, T5.span(c2.from, c2.to, c2.frames))),
    h2("ul", { class: "vid-frames", "data-testid": "vid-frames" }, ...c2.rows.map((r) => h2(
      "li",
      { class: r.n === sel ? "sel" : "" },
      h2(
        "button",
        { ...kit.key(`vid-f${r.n}`), type: "button", "data-testid": "vid-row", "data-n": String(r.n), onclick: () => openFrame(ctx, r.n) },
        h2("span", { class: "fn" }, String(r.n)),
        h2("span", { class: "tc" }, r.tc),
        h2("span", { class: r.kind === "scene" ? "sc" : "" }, r.text, tag(kit, r.edited))
      )
    ))),
    c2.frames > PAGE ? h2(
      "div",
      { class: "vid-pager" },
      h2("button", { ...kit.key("vid-earlier"), class: "pill ghost", type: "button", "data-testid": "vid-earlier", disabled: c2.from <= 1, onclick: () => {
        ask7(ctx, Math.max(1, c2.from - PAGE));
        s.clip = null;
        ctx.redraw();
      } }, T5.earlier),
      h2("button", { ...kit.key("vid-later"), class: "pill ghost", type: "button", "data-testid": "vid-later", disabled: c2.to >= c2.frames, onclick: () => {
        ask7(ctx, c2.to + 1);
        s.clip = null;
        ctx.redraw();
      } }, T5.later)
    ) : null
  ];
}
function renderNoFile(ctx, kit, st2) {
  const { h: h2 } = kit;
  const s = stateOf5(ctx);
  return [
    kit.statusBar(),
    head3(ctx, kit),
    h2(
      "div",
      { class: "body", "data-testid": "vid-nofile" },
      ...notes(kit, s),
      errLine2(kit, s.err, "vid-error"),
      h2("div", { class: "vid-splash" }, h2("span", { class: "big" }, T5.splash), h2("span", {}, st2.tag), h2("span", { class: "gl" }, T5.noOpen)),
      ...fileRows(ctx, kit, st2, null)
    )
  ];
}
function fileRows(ctx, kit, st2, v) {
  const { h: h2 } = kit;
  return [
    kit.sec(T5.recordings, st2.files.length || void 0),
    ...st2.files.length ? st2.files.map((f) => h2("button", {
      ...kit.key(`vid-open-${f.path}`),
      class: `vid-clip${f.open ? " on" : ""}`,
      type: "button",
      "data-testid": "vid-clip",
      "data-path": f.path,
      disabled: (v ?? stateOf5(ctx)).busy,
      "aria-label": `${T5.openOne}: ${f.path}`,
      onclick: () => {
        if (v) v.path = f.path;
        edit(ctx, v ?? stateOf5(ctx), "VidOpen", { path: f.path });
      }
    }, kit.icon("vid"), h2("span", { class: "g" }, h2("b", {}, f.path), h2("small", {}, [T5.frames(f.frames), f.length].join(" \xB7 "))), h2("span", { class: "r" }, T5.size(f.size)))) : [h2("p", { class: "fine" }, T5.noRecordings)]
  ];
}
function renderFiles(ctx, kit, v) {
  const s = stateOf5(ctx);
  if (!s.st?.running) return renderMain3(ctx, kit);
  return [
    kit.statusBar(),
    head3(ctx, kit, T5.recordings),
    kit.h("div", { class: "body", "data-testid": "vid-files-screen" }, errLine2(kit, v.err, "vid-files-error"), ...fileRows(ctx, kit, s.st, v))
  ];
}
function openFrame(ctx, n) {
  const top = ctx.top();
  const st2 = { n, data: null, err: "", confirm: false, busy: false };
  if (top?.screen === "frame") ctx.replace("frame", st2);
  else ctx.push("frame", st2);
  void ctx.send("VidShow", { n });
}
function renderFrame(ctx, kit, v) {
  const { h: h2 } = kit;
  const s = stateOf5(ctx);
  const o = openOf(s);
  const of = v.data?.of || o?.frames || 0;
  const hd = head3(ctx, kit, of ? T5.frameOf(v.n, of) : T5.prev(v.n));
  if (!v.data) return [kit.statusBar(), hd, h2("div", { class: "body" }, v.err ? kit.state("", v.err, "vid-frame-error") : kit.state(T5.loading, "", "vid-frame-loading", true))];
  const d = v.data;
  const [rn, rd, ...rest] = d.still;
  const still = h2(
    "div",
    { class: "vid-still", role: "img", "aria-label": T5.stillLabel(d.n), "data-testid": "vid-still" },
    h2("span", { class: "tcov" }, d.tc),
    rn ? h2("p", { class: "rn" }, rn) : null,
    rd ? h2("p", { class: "rd" }, rd) : null,
    ...rest.map((l) => h2("p", {}, l))
  );
  const tok = d.kind === "line" && d.edit ? h2(
    "div",
    { class: "vid-tok", "data-testid": "vid-tok" },
    h2("span", { class: "k" }, T5.namesHeld),
    h2("code", {}, d.edit),
    d.names.length ? h2("span", { class: "fine" }, d.names.map((x) => `{${x.n}} ${x.name}`).join(", ")) : null
  ) : null;
  const acts = v.confirm ? ackBox(kit, T5.delAsk(d.n), T5.delFrame, v.busy, () => {
    v.confirm = false;
    ctx.redraw();
  }, () => edit(ctx, v, "VidDel", { path: d.path, a: d.n }), "del") : h2(
    "div",
    { class: "vid-foot" },
    h2("button", { ...kit.key("vid-del"), class: "pill ghost", type: "button", "data-testid": "vid-del", onclick: () => {
      v.confirm = true;
      v.err = "";
      ctx.redraw();
    } }, T5.delFrame),
    d.kind === "line" ? h2("button", { ...kit.key("vid-retype"), class: "pill", type: "button", "data-testid": "vid-retype", onclick: () => ctx.push("set", { n: d.n, text: d.edit, now: d.text, confirm: false, busy: false, err: "" }) }, T5.retype) : null
  );
  return [
    kit.statusBar(),
    hd,
    h2(
      "div",
      { class: "body", "data-testid": "vid-frame" },
      ...notes(kit, s),
      still,
      h2("p", { class: "vid-fline", "data-testid": "vid-fline" }, d.text, tag(kit, d.edited)),
      ...d.extra.map((l) => h2("p", { class: "fine" }, l)),
      tok,
      errLine2(kit, v.err, "vid-frame-err"),
      h2(
        "div",
        { class: "vid-fnav" },
        h2("button", { ...kit.key("vid-prev"), class: "pill ghost", type: "button", "data-testid": "vid-prev", disabled: d.n <= 1, onclick: () => openFrame(ctx, d.n - 1) }, T5.prev(d.n - 1)),
        h2("button", { ...kit.key("vid-next"), class: "pill ghost", type: "button", "data-testid": "vid-next", disabled: d.n >= d.of, onclick: () => openFrame(ctx, d.n + 1) }, T5.next(d.n + 1))
      )
    ),
    acts
  ];
}
function renderSet(ctx, kit, v) {
  const { h: h2 } = kit;
  const o = openOf(stateOf5(ctx));
  const frame = [...ctx.views()].reverse().find((x) => x.screen === "frame" && x.n === v.n);
  const names = frame?.data?.names ?? [];
  const box = field3(kit, v, "set", { "data-testid": "vid-set-text", rows: "4", maxlength: String(MAX_LINE) }, v.text, (val) => {
    v.text = val;
  }, true);
  const path = o?.path ?? frame?.data?.path ?? "";
  const can = () => !!v.text.trim() && !!path;
  const acts = v.confirm ? ackBox(kit, T5.retypeAsk(v.n, path), T5.doRetype, v.busy, () => {
    v.confirm = false;
    ctx.redraw();
  }, () => edit(ctx, v, "VidSet", { path, n: v.n, text: v.text.trim() }), "set") : h2(
    "div",
    { class: "vid-foot" },
    h2("button", { ...kit.key("vid-set-cancel"), class: "pill ghost", type: "button", "data-testid": "vid-set-cancel", onclick: () => ctx.back() }, T5.cancel),
    h2("button", { ...kit.key("vid-set-go"), class: "pill", type: "button", "data-testid": "vid-set-go", onclick: () => {
      if (can()) {
        v.confirm = true;
        v.err = "";
        ctx.redraw();
      }
    } }, T5.writeIt)
  );
  return [
    kit.statusBar(),
    head3(ctx, kit, T5.retypeTitle(v.n)),
    h2(
      "div",
      { class: "body", "data-testid": "vid-set" },
      h2("p", { class: "vid-orig" }, h2("span", { class: "k" }, T5.now), v.now),
      h2(
        "div",
        { class: "vid-f" },
        label(kit, "set", T5.newLine),
        box,
        names.length ? h2("span", { class: "hint" }, names.map((x) => `{${x.n}} ${x.name}`).join(", ")) : null
      ),
      h2("p", { class: "fine" }, T5.retypeFine),
      errLine2(kit, v.err, "vid-set-err")
    ),
    acts
  ];
}
function openTool(ctx, mode) {
  const o = openOf(stateOf5(ctx));
  const n = o?.frames ?? 0;
  ctx.push("tool", { mode, a: mode === "add" ? String(n + 1) : "1", b: String(n), at: "", file: "", as: "", text: "", confirm: false, busy: false, err: "" });
}
var int6 = (x) => /^\s*\d+\s*$/.test(x) ? Number(x) : 0;
var word = (x) => x.trim();
function toolPlan(ctx, v, path, N2) {
  if (v.mode === "add") {
    const n = int6(v.a);
    return n >= 1 && n <= N2 + 1 && v.text.trim() ? { question: T5.addAsk(n), send: () => edit(ctx, v, "VidAdd", { path, n, text: v.text.trim() }) } : { question: "", send: null };
  }
  if (v.mode === "cut") {
    const a = int6(v.a), b = int6(v.b), as2 = word(v.as);
    return a >= 1 && b >= a && b <= N2 && !/\s/.test(as2) ? { question: T5.cutAsk(a, b), send: () => edit(ctx, v, "VidCut", { path, a, b, ...as2 ? { as: as2 } : {} }) } : { question: "", send: null };
  }
  if (v.mode === "splice") {
    const at = int6(v.at), as2 = word(v.as);
    return v.file && (!v.at.trim() || at >= 1 && at <= N2 + 1) && !/\s/.test(as2) ? { question: T5.spliceAsk(v.file), send: () => edit(ctx, v, "VidSplice", { path, file: v.file, ...at ? { at } : {}, ...as2 ? { as: as2 } : {} }) } : { question: "", send: null };
  }
  const as = word(v.as);
  return { question: "", send: as && !/\s/.test(as) ? () => edit(ctx, v, "VidCut", { path, a: 1, b: N2, as }) : null };
}
function renderTool(ctx, kit, v) {
  const { h: h2 } = kit;
  const s = stateOf5(ctx);
  const st2 = s.st?.running ? s.st : null;
  const o = st2?.open;
  if (!st2 || !o) return renderMain3(ctx, kit);
  const N2 = o.frames;
  const numField = (name, hint) => field3(kit, v, name, { "data-testid": `vid-${name}`, inputmode: "numeric", ...hint ? { placeholder: hint } : {} }, v[name], (val) => {
    v[name] = val;
  });
  const asField = () => field3(kit, v, "as", { "data-testid": "vid-as", placeholder: T5.asHint, maxlength: "120" }, v.as, (val) => {
    v.as = val;
  });
  const rows2 = [];
  let fine = "", title = "";
  if (v.mode === "add") {
    title = T5.addTitle;
    fine = T5.addFine;
    rows2.push(
      h2("div", { class: "vid-f" }, label(kit, "a", T5.before), numField("a"), h2("span", { class: "hint" }, T5.beforeHint(N2 + 1))),
      h2("div", { class: "vid-f" }, label(kit, "text", T5.lineText), field3(kit, v, "text", { "data-testid": "vid-text", rows: "3", maxlength: String(MAX_LINE) }, v.text, (val) => {
        v.text = val;
      }, true))
    );
  } else if (v.mode === "cut") {
    title = T5.cutTitle;
    fine = T5.cutFine;
    rows2.push(
      h2("div", { class: "vid-f2" }, h2("div", { class: "vid-f" }, label(kit, "a", T5.from), numField("a")), h2("div", { class: "vid-f" }, label(kit, "b", T5.to), numField("b"))),
      h2("div", { class: "vid-f" }, label(kit, "as", T5.asName), asField())
    );
  } else if (v.mode === "splice") {
    title = T5.spliceTitle;
    fine = T5.spliceFine;
    const others = st2.files.filter((f) => f.path !== o.path);
    rows2.push(
      kit.sec(T5.spliceFile),
      ...others.length ? others.map((f) => h2("button", {
        ...kit.key(`vid-sp-${f.path}`),
        class: `vid-clip${v.file === f.path ? " on" : ""}`,
        type: "button",
        role: "radio",
        "aria-checked": String(v.file === f.path),
        "data-testid": "vid-splice-file",
        "data-path": f.path,
        onclick: () => {
          v.file = f.path;
          ctx.redraw();
        }
      }, kit.icon("vid"), h2("span", { class: "g" }, h2("b", {}, f.path), h2("small", {}, [T5.frames(f.frames), f.length].join(" \xB7 "))), h2("span", { class: "r" }, T5.size(f.size)))) : [h2("p", { class: "fine" }, T5.noOther)],
      h2("div", { class: "vid-f" }, label(kit, "at", T5.spliceAt), numField("at")),
      h2("div", { class: "vid-f" }, label(kit, "as", T5.asName), asField())
    );
  } else {
    title = T5.saveTitle;
    fine = T5.saveFine;
    rows2.push(h2("div", { class: "vid-f" }, label(kit, "as", T5.saveName), asField()));
  }
  const { question, send } = toolPlan(ctx, v, o.path, N2);
  const go2 = h2("button", {
    ...kit.key("vid-tool-go"),
    class: "pill",
    type: "button",
    "data-testid": "vid-tool-go",
    onclick: () => {
      const pl = toolPlan(ctx, v, o.path, N2);
      if (!pl.send) return;
      if (pl.question) {
        v.confirm = true;
        v.err = "";
        ctx.redraw();
      } else pl.send();
    }
  }, v.busy && !question ? T5.sending : T5.go[v.mode] ?? T5.writeIt);
  const acts = v.confirm && question && send ? ackBox(kit, question, T5.go[v.mode] ?? T5.writeIt, v.busy, () => {
    v.confirm = false;
    ctx.redraw();
  }, () => toolPlan(ctx, v, o.path, N2).send?.(), "tool") : h2("div", { class: "vid-foot" }, h2("button", { ...kit.key("vid-tool-cancel"), class: "pill ghost", type: "button", "data-testid": "vid-tool-cancel", onclick: () => ctx.back() }, T5.cancel), go2);
  return [
    kit.statusBar(),
    head3(ctx, kit, title),
    h2(
      "div",
      { class: "body", "data-testid": `vid-tool-${v.mode}-screen` },
      h2("p", { class: "vid-sub" }, o.path, " \xB7 ", T5.frames(N2)),
      ...rows2,
      h2("p", { class: "fine" }, fine),
      errLine2(kit, v.err, "vid-tool-err")
    ),
    acts
  ];
}
function renderStopped3(ctx, kit, a) {
  const { h: h2 } = kit;
  const s = stateOf5(ctx);
  const status = ctx.status();
  if (s.mark !== markOf(ctx) && !asking(s)) ask7(ctx);
  const gs = s.st && !s.st.running ? s.st : null;
  const progs = gs ? gs.programs.filter((p) => p.key !== KEY4) : status.apps.filter((x) => x.state === "running" && x.key !== KEY4).map((x) => ({ key: x.key, title: x.title }));
  const used = gs?.total ? gs.used : status.compute?.used ?? 0;
  const total = gs?.total || status.compute?.total || 0;
  const why = (gs?.why || "").replace(/\s*\(=run [^)]*\)\s*$/, "");
  return [
    kit.statusBar(),
    kit.head(a.title || T5.title, "vid"),
    h2(
      "div",
      { class: "body", "data-testid": "vid-stopped" },
      h2("div", { class: "vid-splash" }, h2("span", { class: "big" }, T5.splash), h2("span", {}, T5.splashTag)),
      h2(
        "div",
        { class: "vid-blocked", role: "status", "data-testid": "vid-stopped-state" },
        h2("span", { class: "ttl" }, T5.stopped),
        why ? h2("span", { "data-testid": "vid-stopped-why" }, why) : null,
        gs?.runWhy ? h2("span", { "data-testid": "vid-run-why" }, gs.runWhy) : null,
        total ? h2(
          "span",
          { class: "vid-cu", "aria-label": T5.computeLabel(used, total), "data-testid": "vid-cu" },
          ...Array.from({ length: Math.min(total, 24) }, (_, i) => h2("i", { class: i < used ? "on" : "" }))
        ) : null
      ),
      kit.sec(T5.runningNow, progs.length || void 0),
      ...progs.length ? progs.map((p) => h2(
        "div",
        { class: "item", "data-testid": "vid-running", "data-app": p.key },
        h2("span", { class: "grow" }, p.title, p.cu !== void 0 ? h2("small", {}, ` ${T5.cu(p.cu)}`) : null),
        h2("button", { ...kit.key(`vid-stop-${p.key}`), class: "pill ghost", type: "button", "data-testid": "vid-stop", "aria-label": `${T5.stop} ${p.title}`, onclick: () => ctx.runStop(p.key, false) }, T5.stop)
      )) : [h2("p", { class: "fine" }, T5.nothingRunning)]
    ),
    h2("div", { class: "vid-foot" }, h2("button", { ...kit.key("vid-run"), class: "pill", type: "button", "data-testid": "vid-run", onclick: () => ctx.runStop(KEY4, true) }, T5.run(a.title || T5.title)))
  ];
}
var CSS10 = `
.wp .vid-file{border:2px solid var(--wp-lcd);margin-top:8px;padding:10px 12px;display:grid;grid-template-columns:1fr auto;gap:4px 10px}
.wp .vid-file .ey{grid-column:1 / -1;display:flex;justify-content:space-between;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim)}
.wp .vid-file .pth{grid-column:1 / -1;font-size:16px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .vid-file .meta{grid-column:1 / -1;display:flex;gap:12px;font-size:13px;font-variant-numeric:tabular-nums;flex-wrap:wrap}
.wp .vid-file .meta .ed{color:var(--wp-lcd-hi)}
.wp .vid-tools{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}
.wp .vid-tools button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:54px;border:1px solid var(--wp-faint);font-size:12px;text-transform:uppercase}
.wp .vid-tools .ic{width:18px;height:18px}
.wp .vid-tchd{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--wp-dim);letter-spacing:.1em;text-transform:uppercase;margin-top:10px}
.wp .vid-frames{list-style:none;margin:0;padding:0}
.wp .vid-frames li button{display:grid;grid-template-columns:24px 42px 1fr;gap:6px;align-items:start;width:100%;min-height:44px;padding:6px 0 6px 4px;border-bottom:1px dashed var(--wp-faint);font-size:13px;text-align:left}
.wp .vid-frames .fn,.wp .vid-frames .tc{color:var(--wp-dim);font-variant-numeric:tabular-nums}
.wp .vid-frames .sc{color:var(--wp-dim)}
.wp .vid-frames li.sel button{box-shadow:inset 3px 0 0 var(--wp-lcd-hi)}
.wp .vid-tag{display:inline-block;margin-left:6px;padding:0 4px;border:1px solid var(--wp-lcd-hi);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--wp-lcd-hi);vertical-align:1px}
.wp .vid-tag.seam{background:var(--wp-lcd-hi);color:var(--wp-lcd-bg);text-shadow:none}
.wp .vid-pager{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}
.wp .vid-pager .pill,.wp .vid-fnav .pill{min-height:44px;justify-content:center}
.wp .vid-pager .pill:disabled,.wp .vid-fnav .pill:disabled{opacity:.45}
.wp .vid-splash{margin-top:8px;text-align:center;padding:18px 10px;border:1px solid var(--wp-faint);display:flex;flex-direction:column;gap:6px;font-size:13px}
.wp .vid-splash .big{font-size:30px;letter-spacing:.12em;color:var(--wp-lcd-hi)}
.wp .vid-splash .gl{font-size:12px;color:var(--wp-dim);letter-spacing:.14em;text-transform:uppercase}
.wp .vid-clip{display:grid;grid-template-columns:22px 1fr auto;gap:8px;align-items:center;width:100%;min-height:52px;border-bottom:1px dashed var(--wp-faint);text-align:left}
.wp .vid-clip .ic{width:18px;height:18px;color:var(--wp-dim)}
.wp .vid-clip .g{display:flex;flex-direction:column;min-width:0}
.wp .vid-clip .g b{font-weight:400;font-size:14px;overflow-wrap:anywhere}
.wp .vid-clip .g small,.wp .vid-clip .r{font-size:12px;color:var(--wp-dim);font-variant-numeric:tabular-nums}
.wp .vid-clip.on{box-shadow:inset 3px 0 0 var(--wp-lcd-hi);padding-left:6px}
.wp .vid-clip.on .g b,.wp .vid-clip.on .ic{color:var(--wp-lcd-hi)}
.wp .vid-still{position:relative;border:1px solid var(--wp-dim);margin-top:10px;padding:10px 10px 8px;font-size:13px;display:flex;flex-direction:column;gap:6px;
  background:var(--wp-lcd-bg2) repeating-linear-gradient(0deg,color-mix(in srgb,var(--wp-lcd) 7%,transparent) 0 1px,transparent 1px 3px)}
.wp .vid-still .tcov{position:absolute;top:-4px;right:-4px;padding:2px 6px;font-size:12px;background:var(--wp-lcd-hi);color:var(--wp-lcd-bg);text-shadow:none;font-variant-numeric:tabular-nums}
.wp .vid-still p{margin:0;overflow-wrap:anywhere}
.wp .vid-still .rn{color:var(--wp-lcd-hi);padding-right:48px}
.wp .vid-still .rd{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;color:var(--wp-dim)}
.wp .vid-fline{margin:10px 0 0;font-size:14px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .vid-tok{margin-top:8px;border:1px dashed var(--wp-faint);padding:8px 10px;font-size:13px;display:flex;flex-direction:column;gap:4px}
.wp .vid-tok .k,.wp .vid-orig .k{color:var(--wp-dim);font-size:12px;letter-spacing:.1em;text-transform:uppercase}
.wp .vid-tok code{font:inherit;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .vid-fnav{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px}
.wp .vid-foot{display:flex;gap:8px;padding:8px 12px;border-top:1px solid var(--wp-dim);flex:none}
.wp .vid-foot .pill{flex:1;min-height:44px;justify-content:center}
.wp .vid-foot .pill:disabled{opacity:.5}
.wp .vid-orig{display:flex;flex-direction:column;gap:2px;margin:10px 0 0;font-size:13px;color:var(--wp-dim);overflow-wrap:anywhere}
.wp .vid-sub{margin:8px 0 0;font-size:12px;color:var(--wp-dim);overflow-wrap:anywhere}
.wp .vid-f{display:flex;flex-direction:column;gap:4px;margin-top:10px;min-width:0}
.wp .vid-f2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.wp .vid-f label{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .vid-f .hint{font-size:12px;color:var(--wp-faint);overflow-wrap:anywhere}
.wp .vid-in{font:inherit;font-size:14px;color:var(--wp-lcd-hi);background:var(--wp-lcd-bg2);border:1px solid var(--wp-dim);border-radius:0;padding:10px;min-height:44px;width:100%;box-sizing:border-box;text-shadow:inherit;outline:none;caret-color:var(--wp-lcd-hi)}
.wp .vid-in.ta{min-height:88px;resize:none;line-height:1.4}
.wp .vid-in:focus{border-color:var(--wp-lcd-hi);box-shadow:0 0 0 1px var(--wp-lcd-hi)}
.wp .vid-ask{flex:none;border-top:1px solid var(--wp-dim)}
.wp .vid-ask p{margin:0;padding:10px 12px 0;font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .vid-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 12px}
.wp .vid-acts .pill{min-height:44px;justify-content:center}
.wp .vid-pending{margin:8px 0 0;font-size:12px;color:var(--wp-lcd-hi)}
.wp .vid-err{margin:10px 0 0;padding:8px 10px;border:1px dashed var(--wp-lcd-hi);font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .vid-blocked{margin-top:14px;border:2px dashed var(--wp-dim);padding:14px;display:flex;flex-direction:column;gap:10px;font-size:14px;overflow-wrap:anywhere}
.wp .vid-blocked .ttl{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .vid-cu{display:grid;grid-template-columns:repeat(auto-fill,minmax(18px,1fr));gap:4px}
.wp .vid-cu i{display:block;height:14px;border:1px solid var(--wp-dim)}
.wp .vid-cu i.on{background:var(--wp-lcd);border-color:var(--wp-lcd)}
.wp .body .item small{color:var(--wp-dim);font-size:12px}
`;
var app10 = {
  keys: [KEY4],
  title: T5.title,
  inbound: ["Wristpad.VidState", "Wristpad.VidClip", "Wristpad.VidFrame"],
  actions: ["vidget", "vidshow", "vidopen", "vidclose", "vidset", "vidadd", "viddel", "vidcut", "vidsplice"],
  css: CSS10,
  restorable: true,
  open(ctx) {
    const s = stateOf5(ctx);
    s.err = "";
    s.note = "";
    ask7(ctx, 1);
    ctx.push("main");
    return true;
  },
  render(ctx, kit, view) {
    const a = appOf11(ctx);
    if (a && a.state !== "running") return renderStopped3(ctx, kit, a);
    if (view.screen === "frame") return renderFrame(ctx, kit, view);
    if (view.screen === "set") return renderSet(ctx, kit, view);
    if (view.screen === "tool") return renderTool(ctx, kit, view);
    if (view.screen === "files") return renderFiles(ctx, kit, view);
    return renderMain3(ctx, kit);
  },
  receive(ctx, pkg, data) {
    const s = stateOf5(ctx);
    const p = pkg.toLowerCase();
    if (p === "wristpad.vidstate") {
      const st2 = stateOfWire(data);
      if (!st2) return;
      const was = openOf(s)?.path ?? "";
      s.st = st2;
      s.err = "";
      s.pending = false;
      s.mark = markOf(ctx);
      const now = openOf(s)?.path ?? "";
      if (now !== was) {
        s.clip = null;
        s.from = 1;
      }
      s.asked = !!now && !(s.clip && s.clip.path === now);
      if (was && now !== was && ctx.top() && ctx.top().screen !== "main" && ctx.top().screen !== "files") toMain(ctx);
      if (ctx.top()) ctx.redraw();
      return;
    }
    if (p === "wristpad.vidclip") {
      const c2 = clipOf(data);
      if (!c2) return;
      s.clip = c2;
      s.from = c2.from;
      s.asked = false;
      if (ctx.top()) ctx.redraw();
      return;
    }
    if (p === "wristpad.vidframe") {
      const f = frameOf(data);
      if (!f) return;
      const v = [...ctx.views()].reverse().find((x) => x.screen === "frame" && x.n === f.n);
      if (!v) return;
      v.data = f;
      v.err = "";
      if (ctx.top() === v) ctx.redraw();
    }
  },
  result(ctx, r) {
    const s = stateOf5(ctx);
    const top = ctx.top();
    if (r.action === "vidget") {
      if (r.ok) return false;
      s.asked = false;
      s.err = r.text;
      if (top) ctx.redraw();
      return !!top;
    }
    if (r.action === "vidshow") {
      if (r.ok) return false;
      const v = [...ctx.views()].reverse().find((x) => x.screen === "frame");
      if (!v) return false;
      v.err = r.text;
      if (top === v) ctx.redraw();
      return top === v;
    }
    const busy = [...ctx.views()].reverse().find((x) => x.busy);
    const mainBusy = s.busy ? s : null;
    if (r.ok) {
      if (mainBusy) mainBusy.busy = false;
      if (busy) {
        busy.busy = false;
        inputs.delete(busy);
        if (r.action === "vidset") {
          while (ctx.top() && ctx.top().screen === "set") ctx.back();
        } else toMain(ctx);
      }
      if (r.action === "vidopen" || r.action === "vidclose") s.clip = null;
      setPending2(ctx);
      if (top) ctx.redraw();
      return !!top;
    }
    s.pending = false;
    if (mainBusy) {
      mainBusy.busy = false;
      mainBusy.err = "";
    }
    if (busy) {
      busy.busy = false;
      busy.err = r.text;
      if ("confirm" in busy) busy.confirm = false;
      if (top) ctx.redraw();
      return top === busy;
    }
    s.note = r.text;
    if (top) ctx.redraw();
    return !!top;
  }
};

// src/apps/texed.ts
var KEY5 = "texed";
var PENDING_MS3 = 3e4;
var EXTS = ["txt", "log", "cfg", "md", "note"];
var T6 = {
  title: "TexEd",
  noOpen: "No file open.",
  // (game) =tex status
  splash: "TEXED 2.1",
  register: "Shareware. Please register.",
  newFile: "New file",
  newHint: "New file, e.g. notes.txt",
  create: "Create",
  exts: "Plain text only: .txt, .log, .cfg, .md, .note. Every character takes storage.",
  badExt: "TexEd writes text: .txt, .log, .cfg, .md or .note.",
  // (game) =tex new
  free: (u) => u < 0 ? "" : `${u}u free`,
  locked: "Filesystem is currently encrypted; access denied.",
  // (game) .locked_msg
  noText: "No text files here.",
  lines: (n) => `${n} line${n === 1 ? "" : "s"}`,
  size: (u) => `${u}u`,
  openNow: "Open",
  openLabel: (p) => `Open ${p}`,
  close: "Close",
  addLine: "Add a line",
  empty: "(empty) =tex add <text>",
  // (game) =tex show
  editLine: (n) => `Line ${n}`,
  replace: (n) => `Replace line ${n}`,
  count: (n, max) => `${n} / ${max}`,
  tooLong: (max) => `Lines are limited to ${max} characters.`,
  // (game) write_body
  full: (max) => `TexEd can't hold more than ${max} lines in one file.`,
  // (game) write_body
  insBefore: "Insert before",
  insTitle: (n) => `Insert before line ${n}`,
  delLine: "Delete line",
  delAsk: (n) => `Delete line ${n}?`,
  writeLine: "Write line",
  insertIt: "Insert",
  addIt: "Add",
  newLine: "New line",
  stock: "This letter came with the pad and costs no storage. Change a line and it becomes an ordinary file that does.",
  cancel: "Cancel",
  sending: "Typing",
  typing: "Typing it on your pad. It shows here once it is in.",
  loading: "Loading",
  stopped: "Program stopped",
  nag: "TexEd 2.1 \xB7 unregistered copy. Please register.",
  runningNow: "Running now",
  nothingRunning: "Nothing else is running.",
  cu: (n) => `${n} cu`,
  computeLabel: (used, total) => `Compute: ${used} of ${total} cu in use`,
  stop: "Stop",
  run: (t) => `Run ${t}`
};
var isObj9 = (x) => !!x && typeof x === "object" && !Array.isArray(x);
var str9 = (x) => typeof x === "string" ? x : "";
var num7 = (x) => typeof x === "number" && Number.isFinite(x) ? x : 0;
var objs2 = (x) => Array.isArray(x) ? x.filter(isObj9) : [];
function stateOfWire2(d) {
  if (!isObj9(d)) return null;
  if (d.running === false) {
    return {
      running: false,
      why: str9(d.why),
      runWhy: str9(d.run_why),
      need: num7(d.need),
      used: num7(d.used),
      total: num7(d.total),
      programs: objs2(d.programs).map((p) => ({ key: str9(p.key), title: str9(p.title), cu: num7(p.cu) })).filter((p) => p.key)
    };
  }
  if (d.running !== true) return null;
  const o = isObj9(d.open) && str9(d.open.path) ? { path: str9(d.open.path), lines: num7(d.open.lines), size: num7(d.open.size) } : null;
  return {
    running: true,
    title: str9(d.title),
    tag: str9(d.tag),
    open: o,
    drives: objs2(d.drives).map((v) => ({
      root: str9(v.root),
      free: typeof v.free === "number" ? v.free : -1,
      locked: v.locked === true,
      files: objs2(v.files).map((f) => ({ path: str9(f.path), name: str9(f.name), lines: num7(f.lines), size: num7(f.size), open: f.open === true })).filter((f) => f.path)
    })).filter((v) => v.root)
  };
}
function docOf(d) {
  if (!isObj9(d) || !str9(d.path) || !Array.isArray(d.lines)) return null;
  const mx = isObj9(d.max) ? d.max : {};
  return {
    path: str9(d.path),
    lines: d.lines.map((l) => typeof l === "string" ? l : ""),
    size: num7(d.size),
    stock: d.stock === true,
    maxChars: num7(mx.chars) || 240,
    maxLines: num7(mx.lines) || 400
  };
}
var states7 = /* @__PURE__ */ new WeakMap();
var stateOf6 = (ctx) => states7.get(ctx) ?? states7.set(ctx, { st: null, doc: null, asked: false, err: "", note: "", pending: false, pendingAt: 0, mark: "", busy: false, newName: "" }).get(ctx);
var appOf12 = (ctx) => ctx.status()?.apps.find((a) => a.key === KEY5) ?? null;
var openOf2 = (s) => s.st?.running ? s.st.open : null;
var markOf2 = (ctx) => `${appOf12(ctx)?.state ?? ""}|${ctx.status()?.compute?.used ?? ""}`;
var same = (a, b) => a.toLowerCase() === b.toLowerCase();
function ask8(ctx) {
  const s = stateOf6(ctx);
  s.asked = true;
  s.mark = markOf2(ctx);
  void ctx.send("TexGet", {});
}
function setPending3(ctx) {
  const s = stateOf6(ctx);
  s.pending = true;
  s.pendingAt = Date.now();
  s.note = "";
  const t = setTimeout(() => {
    if (s.pending && Date.now() - s.pendingAt >= PENDING_MS3) {
      s.pending = false;
      ctx.redraw();
    }
  }, PENDING_MS3);
  t.unref?.();
}
function toScreen(ctx, screen) {
  let guard = 12;
  while (guard-- > 0 && ctx.top() && ctx.top().screen !== screen && ctx.views().length > 1) ctx.back();
}
function edit2(ctx, v, name, data) {
  if (v.busy) return;
  v.busy = true;
  v.err = "";
  void ctx.send(name, data).then((ok) => {
    if (!ok && v.busy) {
      v.busy = false;
      ctx.redraw();
    }
  });
  ctx.redraw();
}
var inputs2 = /* @__PURE__ */ new WeakMap();
function field4(kit, owner, name, attrs, value, onInput, area = false) {
  let el = inputs2.get(owner);
  if (!el) {
    el = kit.h(area ? "textarea" : "input", { ...kit.key(`tex-${name}`), id: `tex-${name}`, class: "tex-in", autocomplete: "off", spellcheck: "false", ...attrs });
    el.value = value;
    const e = el;
    e.addEventListener("input", () => onInput(e.value));
    inputs2.set(owner, el);
  }
  return el;
}
function notes2(kit, s) {
  const { h: h2 } = kit;
  return [
    s.pending ? h2("p", { class: "tex-pending", role: "status", "data-testid": "tex-pending" }, T6.typing) : null,
    s.note ? h2("p", { class: "tex-err", role: "alert", "data-testid": "tex-note" }, s.note) : null
  ];
}
var errLine3 = (kit, text, testid) => text ? kit.h("p", { class: "tex-err", role: "alert", "data-testid": testid }, text) : null;
function head4(ctx, kit, title) {
  const s = stateOf6(ctx);
  return kit.head(title ?? (s.st?.running && s.st.title || appOf12(ctx)?.title || T6.title), "texed");
}
function renderList3(ctx, kit) {
  const { h: h2 } = kit;
  const s = stateOf6(ctx);
  if (s.mark !== markOf2(ctx) && !s.asked) ask8(ctx);
  if (!s.st?.running) {
    if (!s.asked && !s.st) ask8(ctx);
    if (s.err) return [kit.statusBar(), head4(ctx, kit), h2("div", { class: "body" }, kit.state("", s.err, "tex-error"))];
    return [kit.statusBar(), head4(ctx, kit), h2("div", { class: "body" }, kit.state(T6.loading, "", "tex-loading", true))];
  }
  const st2 = s.st;
  const o = st2.open;
  const name = field4(kit, s, "new", { "data-testid": "tex-new-name", placeholder: T6.newHint, maxlength: "120", "aria-label": T6.newFile }, s.newName, (val) => {
    s.newName = val;
  });
  const create = () => {
    const p = s.newName.trim();
    if (!p || s.busy) return;
    const ext = /\.([^./:]+)$/.exec(p)?.[1]?.toLowerCase();
    if (ext && !EXTS.includes(ext)) {
      s.err = T6.badExt;
      ctx.redraw();
      return;
    }
    edit2(ctx, s, "TexNew", { path: p });
  };
  return [
    kit.statusBar(),
    head4(ctx, kit),
    h2(
      "div",
      { class: "body", "data-testid": "tex-list" },
      ...notes2(kit, s),
      h2(
        "section",
        { class: "tex-splash" },
        h2("span", { class: "ey" }, h2("span", { "data-testid": "tex-open-line" }, o ? `${T6.openNow}: ${o.path}` : T6.noOpen), h2("span", {}, st2.tag)),
        h2("span", { class: "nm" }, T6.splash),
        h2("span", { class: "reg" }, T6.register),
        o ? h2("button", { ...kit.key("tex-resume"), class: "pill", type: "button", "data-testid": "tex-resume", onclick: () => openFile(ctx, o.path) }, `${o.path} \xB7 ${T6.lines(o.lines)}`) : null
      ),
      h2(
        "form",
        { class: "tex-new", onsubmit: (e) => {
          e.preventDefault();
          create();
        } },
        name,
        h2("button", { ...kit.key("tex-create"), class: "pill", type: "submit", "data-testid": "tex-create", disabled: s.busy }, s.busy ? T6.sending : T6.create)
      ),
      errLine3(kit, s.err, "tex-error"),
      ...st2.drives.flatMap((d) => [
        h2("div", { class: "tex-drive", "data-testid": "tex-drive" }, h2("span", {}, d.root), h2("span", {}, T6.free(d.free))),
        ...d.locked ? [h2("p", { class: "fine" }, T6.locked)] : d.files.length ? d.files.map((f) => h2("button", {
          ...kit.key(`tex-f-${f.path}`),
          class: `tex-file${f.open ? " on" : ""}`,
          type: "button",
          "data-testid": "tex-file",
          "data-path": f.path,
          "aria-label": T6.openLabel(f.path),
          onclick: () => openFile(ctx, f.path)
        }, kit.icon("texed"), h2("span", { class: "g" }, h2("b", {}, f.path.slice(d.root.length) || f.name), h2("small", {}, T6.lines(f.lines))), h2("span", { class: "r" }, T6.size(f.size)))) : [h2("p", { class: "fine" }, T6.noText)]
      ]),
      h2("p", { class: "fine" }, T6.exts)
    )
  ];
}
function openFile(ctx, path) {
  const s = stateOf6(ctx);
  const v = { kind: "app", app: KEY5, screen: "file", path, sel: 0, busy: false, err: "" };
  ctx.push("file", { path, sel: 0, busy: false, err: "" });
  const top = ctx.top();
  const o = openOf2(s);
  if (o && same(o.path, path) && s.doc && same(s.doc.path, path)) {
    ask8(ctx);
    return;
  }
  edit2(ctx, top ?? v, "TexOpen", { path });
}
function lineRow(kit, n, t, sel, onclick) {
  const { h: h2 } = kit;
  return h2(
    onclick ? "button" : "div",
    { ...onclick ? { ...kit.key(`tex-l${n}`), type: "button", onclick } : {}, class: `tex-l${sel ? " sel" : ""}`, "data-testid": "tex-line", "data-n": String(n) },
    h2("span", { class: "n" }, String(n)),
    h2("span", { class: "t" }, t || " ")
  );
}
function renderFile(ctx, kit, v) {
  const { h: h2 } = kit;
  const s = stateOf6(ctx);
  const d = s.doc && same(s.doc.path, v.path) && openOf2(s) && same(openOf2(s).path, v.path) ? s.doc : null;
  if (!d) {
    return [
      kit.statusBar(),
      head4(ctx, kit, T6.title),
      h2("div", { class: "body" }, v.err ? kit.state("", v.err, "tex-file-error") : kit.state(T6.loading, "", "tex-file-loading", true))
    ];
  }
  return [
    kit.statusBar(),
    head4(ctx, kit, T6.title),
    h2("div", { class: "tex-bar" }, h2("b", { "data-testid": "tex-path" }, d.path), h2("span", { "data-testid": "tex-meta" }, `${T6.lines(d.lines.length)} \xB7 ${T6.size(d.size)}`)),
    h2(
      "div",
      { class: "body tex-body", "data-testid": "tex-doc" },
      ...notes2(kit, s),
      errLine3(kit, v.err, "tex-file-err"),
      ...d.lines.length ? d.lines.map((t, i) => lineRow(kit, i + 1, t, v.sel === i + 1, () => {
        v.sel = i + 1;
        ctx.push("line", { mode: "set", n: i + 1, text: t, confirm: false, busy: false, err: "" });
      })) : [h2("p", { class: "fine", "data-testid": "tex-empty" }, T6.empty)]
    ),
    h2(
      "div",
      { class: "tex-foot" },
      h2("button", { ...kit.key("tex-close"), class: "pill ghost", type: "button", "data-testid": "tex-close", disabled: v.busy, onclick: () => edit2(ctx, v, "TexClose", { path: d.path }) }, T6.close),
      h2("button", {
        ...kit.key("tex-add"),
        class: "pill",
        type: "button",
        "data-testid": "tex-add",
        disabled: d.lines.length >= d.maxLines,
        onclick: () => ctx.push("line", { mode: "add", n: d.lines.length + 1, text: "", confirm: false, busy: false, err: "" })
      }, kit.icon("send"), T6.addLine)
    )
  ];
}
function renderLine(ctx, kit, v) {
  const { h: h2 } = kit;
  const s = stateOf6(ctx);
  const d = s.doc;
  if (!d) return [kit.statusBar(), head4(ctx, kit, T6.title), h2("div", { class: "body" }, kit.state(T6.loading, "", "tex-line-loading", true))];
  const max = d.maxChars;
  const count = h2("span", { "data-testid": "tex-count" }, T6.count(v.text.length, max));
  const box = field4(kit, v, "line", { "data-testid": "tex-line-text", rows: "3" }, v.text, (val) => {
    const was = v.text.length > max;
    v.text = val;
    count.textContent = T6.count(val.length, max);
    if (val.length > max) count.setAttribute("data-over", "");
    else count.removeAttribute("data-over");
    if (was !== val.length > max) ctx.redraw();
  }, true);
  if (v.text.length > max) count.setAttribute("data-over", "");
  const ctxLines = v.mode === "add" ? d.lines.slice(-2).map((t, i) => lineRow(kit, d.lines.length - Math.min(2, d.lines.length) + i + 1, t, false, null)) : [v.n - 1, v.n, v.n + 1].filter((n) => n >= 1 && n <= d.lines.length).map((n) => lineRow(kit, n, d.lines[n - 1] ?? "", n === v.n && v.mode === "set", null));
  const tooLong = v.text.length > max;
  const full = v.mode !== "set" && d.lines.length >= d.maxLines;
  const write = () => {
    if (v.busy || v.text.length > max || full) return;
    const text = v.text.replace(/[\r\n]+/g, " ");
    if (v.mode === "set") edit2(ctx, v, "TexSet", { path: d.path, n: v.n, text });
    else if (v.mode === "ins") edit2(ctx, v, "TexIns", { path: d.path, n: v.n, text });
    else edit2(ctx, v, "TexAdd", { path: d.path, text });
  };
  const lbl = v.mode === "set" ? T6.replace(v.n) : v.mode === "ins" ? T6.insTitle(v.n) : T6.newLine;
  const title = v.mode === "add" ? T6.addLine : v.mode === "ins" ? T6.insTitle(v.n) : T6.editLine(v.n);
  const acts = v.confirm ? h2(
    "div",
    { class: "tex-ask", role: "group", "data-testid": "tex-del-ask" },
    h2("p", {}, T6.delAsk(v.n)),
    h2(
      "div",
      { class: "tex-acts" },
      h2("button", { ...kit.key("tex-del-no"), class: "pill ghost", type: "button", "data-testid": "tex-del-no", onclick: () => {
        v.confirm = false;
        ctx.redraw();
      } }, T6.cancel),
      h2("button", { ...kit.key("tex-del-yes"), class: "pill", type: "button", "data-testid": "tex-del-yes", disabled: v.busy, onclick: () => edit2(ctx, v, "TexDel", { path: d.path, a: v.n }) }, v.busy ? T6.sending : T6.delLine)
    )
  ) : h2(
    "div",
    { class: "tex-foot" },
    h2("button", { ...kit.key("tex-line-cancel"), class: "pill ghost", type: "button", "data-testid": "tex-line-cancel", onclick: () => ctx.back() }, T6.cancel),
    h2(
      "button",
      { ...kit.key("tex-write"), class: "pill", type: "button", "data-testid": "tex-write", disabled: v.busy || tooLong || full, onclick: write },
      v.busy ? T6.sending : v.mode === "set" ? T6.writeLine : v.mode === "ins" ? T6.insertIt : T6.addIt
    )
  );
  return [
    kit.statusBar(),
    head4(ctx, kit, title),
    h2("div", { class: "tex-bar" }, h2("b", {}, d.path), h2("span", {}, `${T6.lines(d.lines.length)} \xB7 ${T6.size(d.size)}`)),
    h2(
      "div",
      { class: "body", "data-testid": `tex-line-${v.mode}` },
      ctxLines.length ? h2("div", { class: "tex-ctx" }, ...ctxLines) : null,
      h2("div", { class: "tex-f" }, h2("label", { for: "tex-line" }, h2("span", {}, lbl), count), box),
      tooLong ? h2("p", { class: "tex-err", role: "alert", "data-testid": "tex-too-long" }, T6.tooLong(max)) : null,
      full ? h2("p", { class: "tex-err", role: "alert", "data-testid": "tex-full" }, T6.full(d.maxLines)) : null,
      v.mode === "set" ? h2(
        "div",
        { class: "tex-lnacts" },
        h2("button", {
          ...kit.key("tex-ins"),
          type: "button",
          "data-testid": "tex-ins",
          disabled: d.lines.length >= d.maxLines,
          onclick: () => ctx.replace("line", { mode: "ins", n: v.n, text: "", confirm: false, busy: false, err: "" })
        }, T6.insBefore),
        h2("button", { ...kit.key("tex-del"), type: "button", "data-testid": "tex-del", onclick: () => {
          v.confirm = true;
          v.err = "";
          ctx.redraw();
        } }, T6.delLine)
      ) : null,
      d.stock ? h2("p", { class: "fine", "data-testid": "tex-stock" }, T6.stock) : null,
      errLine3(kit, v.err, "tex-line-err")
    ),
    acts
  ];
}
function renderStopped4(ctx, kit, a) {
  const { h: h2 } = kit;
  const s = stateOf6(ctx);
  const status = ctx.status();
  if (s.mark !== markOf2(ctx) && !s.asked) ask8(ctx);
  const gs = s.st && !s.st.running ? s.st : null;
  const progs = gs ? gs.programs.filter((p) => p.key !== KEY5) : status.apps.filter((x) => x.state === "running" && x.key !== KEY5).map((x) => ({ key: x.key, title: x.title }));
  const used = gs?.total ? gs.used : status.compute?.used ?? 0;
  const total = gs?.total || status.compute?.total || 0;
  const why = (gs?.why || "").replace(/\s*\(=run [^)]*\)\s*$/, "");
  return [
    kit.statusBar(),
    kit.head(a.title || T6.title, "texed"),
    h2(
      "div",
      { class: "body", "data-testid": "tex-stopped" },
      h2(
        "div",
        { class: "tex-blocked", role: "status", "data-testid": "tex-stopped-state" },
        h2("span", { class: "ttl" }, T6.stopped),
        why ? h2("span", { "data-testid": "tex-stopped-why" }, why) : null,
        gs?.runWhy ? h2("span", { "data-testid": "tex-run-why" }, gs.runWhy) : null,
        total ? h2(
          "span",
          { class: "tex-cu", "aria-label": T6.computeLabel(used, total), "data-testid": "tex-cu" },
          ...Array.from({ length: Math.min(total, 24) }, (_, i) => h2("i", { class: i < used ? "on" : "" }))
        ) : null
      ),
      kit.sec(T6.runningNow, progs.length || void 0),
      ...progs.length ? progs.map((p) => h2(
        "div",
        { class: "item", "data-testid": "tex-running", "data-app": p.key },
        h2("span", { class: "grow" }, p.title, p.cu !== void 0 ? h2("small", {}, ` ${T6.cu(p.cu)}`) : null),
        h2("button", { ...kit.key(`tex-stop-${p.key}`), class: "pill ghost", type: "button", "data-testid": "tex-stop", "aria-label": `${T6.stop} ${p.title}`, onclick: () => ctx.runStop(p.key, false) }, T6.stop)
      )) : [h2("p", { class: "fine" }, T6.nothingRunning)],
      h2("div", { class: "tex-nag" }, T6.nag)
    ),
    h2("div", { class: "tex-foot" }, h2("button", { ...kit.key("tex-run"), class: "pill", type: "button", "data-testid": "tex-run", onclick: () => ctx.runStop(KEY5, true) }, T6.run(a.title || T6.title)))
  ];
}
var CSS11 = `
.wp .tex-splash{border:2px solid var(--wp-lcd);margin-top:8px;padding:10px 12px;display:flex;flex-direction:column;gap:4px}
.wp .tex-splash .ey{display:flex;justify-content:space-between;gap:8px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim);overflow-wrap:anywhere}
.wp .tex-splash .nm{font-size:24px;letter-spacing:.1em;color:var(--wp-lcd-hi)}
.wp .tex-splash .reg{font-size:12px;color:var(--wp-dim)}
.wp .tex-splash .pill{margin-top:6px;min-height:44px;justify-content:center;overflow-wrap:anywhere}
.wp .tex-new{display:flex;gap:6px;margin-top:10px}
.wp .tex-new .tex-in{flex:1;min-width:0}
.wp .tex-new .pill{min-height:44px;flex:none}
.wp .tex-drive{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-dim);margin:14px 0 2px;display:flex;justify-content:space-between}
.wp .tex-file{display:grid;grid-template-columns:22px 1fr auto;gap:8px;align-items:center;width:100%;min-height:48px;border-bottom:1px dashed var(--wp-faint);text-align:left;font-size:14px}
.wp .tex-file .ic{width:18px;height:18px;color:var(--wp-dim)}
.wp .tex-file .g{display:flex;flex-direction:column;min-width:0}
.wp .tex-file .g b{font-weight:400;overflow-wrap:anywhere}
.wp .tex-file small,.wp .tex-file .r{font-size:12px;color:var(--wp-dim);font-variant-numeric:tabular-nums}
.wp .tex-file.on{box-shadow:inset 3px 0 0 var(--wp-lcd-hi);padding-left:6px}
.wp .tex-file.on b,.wp .tex-file.on .ic{color:var(--wp-lcd-hi)}
.wp .tex-bar{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:6px 12px;border-bottom:1px dashed var(--wp-faint);flex:none;font-size:12px}
.wp .tex-bar b{font-weight:400;color:var(--wp-lcd-hi);font-size:14px;overflow-wrap:anywhere;min-width:0}
.wp .tex-bar span{color:var(--wp-dim);font-variant-numeric:tabular-nums;white-space:nowrap}
.wp .tex-body{padding-left:4px}
.wp .tex-l{display:grid;grid-template-columns:32px 1fr;gap:6px;font-size:13px;line-height:1.3;width:100%;text-align:left;min-height:28px;padding:2px 0}
.wp .tex-l .n{color:var(--wp-faint);text-align:right;font-variant-numeric:tabular-nums}
.wp .tex-l .t{white-space:pre-wrap;overflow-wrap:anywhere}
.wp .tex-l.sel{box-shadow:inset 3px 0 0 var(--wp-lcd-hi)}
.wp button.tex-l{min-height:28px}
.wp .tex-ctx{border:1px dashed var(--wp-faint);padding:6px 8px 6px 0;margin-top:10px}
.wp .tex-f{display:flex;flex-direction:column;gap:4px;margin-top:10px}
.wp .tex-f label{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--wp-lcd-hi);display:flex;justify-content:space-between;gap:8px;font-variant-numeric:tabular-nums}
.wp .tex-f label [data-over]{text-decoration:underline}
.wp .tex-in{font:inherit;font-size:14px;color:var(--wp-lcd-hi);background:var(--wp-lcd-bg2);border:1px solid var(--wp-dim);border-radius:0;padding:10px;min-height:44px;width:100%;box-sizing:border-box;text-shadow:inherit;outline:none;caret-color:var(--wp-lcd-hi)}
.wp textarea.tex-in{min-height:76px;resize:none;line-height:1.4}
.wp .tex-in:focus{border-color:var(--wp-lcd-hi);box-shadow:0 0 0 1px var(--wp-lcd-hi)}
.wp .tex-lnacts{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}
.wp .tex-lnacts button{min-height:44px;border:1px solid var(--wp-faint);text-transform:uppercase;font-size:12px;text-align:center}
.wp .tex-lnacts button:disabled{opacity:.45}
.wp .tex-foot{display:flex;gap:8px;padding:8px 12px;border-top:1px solid var(--wp-dim);flex:none}
.wp .tex-foot .pill{flex:1;min-height:44px;justify-content:center}
.wp .tex-foot .pill .ic{width:14px;height:14px}
.wp .tex-foot .pill:disabled{opacity:.5}
.wp .tex-ask{flex:none;border-top:1px solid var(--wp-dim)}
.wp .tex-ask p{margin:0;padding:10px 12px 0;font-size:13px;color:var(--wp-lcd-hi)}
.wp .tex-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 12px}
.wp .tex-acts .pill{min-height:44px;justify-content:center}
.wp .tex-pending{margin:8px 0 0;font-size:12px;color:var(--wp-lcd-hi)}
.wp .tex-err{margin:10px 0 0;padding:8px 10px;border:1px dashed var(--wp-lcd-hi);font-size:13px;color:var(--wp-lcd-hi);overflow-wrap:anywhere}
.wp .tex-blocked{margin-top:14px;border:2px dashed var(--wp-dim);padding:14px;display:flex;flex-direction:column;gap:10px;font-size:14px;overflow-wrap:anywhere}
.wp .tex-blocked .ttl{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--wp-lcd-hi)}
.wp .tex-cu{display:grid;grid-template-columns:repeat(auto-fill,minmax(18px,1fr));gap:4px}
.wp .tex-cu i{display:block;height:14px;border:1px solid var(--wp-dim)}
.wp .tex-cu i.on{background:var(--wp-lcd);border-color:var(--wp-lcd)}
.wp .tex-nag{margin-top:12px;border:1px solid var(--wp-faint);padding:10px;font-size:13px;text-align:center;color:var(--wp-dim)}
.wp .tex-stopped .item small,.wp [data-testid=tex-stopped] .item small{color:var(--wp-dim);font-size:12px}
`;
var app11 = {
  keys: [KEY5],
  title: T6.title,
  inbound: ["Wristpad.TexFiles", "Wristpad.TexFile"],
  actions: ["texget", "texopen", "texnew", "texclose", "texset", "texins", "texadd", "texdel"],
  css: CSS11,
  restorable: true,
  open(ctx) {
    const s = stateOf6(ctx);
    s.err = "";
    s.note = "";
    ask8(ctx);
    ctx.push("list");
    return true;
  },
  render(ctx, kit, view) {
    const a = appOf12(ctx);
    if (a && a.state !== "running") return renderStopped4(ctx, kit, a);
    if (view.screen === "file") return renderFile(ctx, kit, view);
    if (view.screen === "line") return renderLine(ctx, kit, view);
    return renderList3(ctx, kit);
  },
  receive(ctx, pkg, data) {
    const s = stateOf6(ctx);
    const p = pkg.toLowerCase();
    if (p === "wristpad.texfiles") {
      const st2 = stateOfWire2(data);
      if (!st2) return;
      s.st = st2;
      s.asked = false;
      s.err = "";
      s.pending = false;
      s.mark = markOf2(ctx);
      const o = openOf2(s);
      if (!o) s.doc = null;
      const fv = [...ctx.views()].reverse().find((x) => x.screen === "file");
      if (fv && !fv.path && o) fv.path = o.path;
      else if (fv && !fv.busy && !fv.err && (!o || !same(o.path, fv.path))) {
        if (o) fv.path = o.path;
        else toScreen(ctx, "list");
      }
      if (ctx.top()) ctx.redraw();
      return;
    }
    if (p === "wristpad.texfile") {
      const d = docOf(data);
      if (!d) return;
      s.doc = d;
      s.pending = false;
      for (const v of ctx.views()) if (v.screen === "file" && same(v.path, d.path)) {
        v.busy = false;
        v.err = "";
      }
      if (ctx.top()) ctx.redraw();
    }
  },
  result(ctx, r) {
    const s = stateOf6(ctx);
    const top = ctx.top();
    if (r.action === "texget") {
      if (r.ok) return false;
      s.asked = false;
      s.err = r.text;
      if (top) ctx.redraw();
      return !!top;
    }
    const busy = [...ctx.views()].reverse().find((x) => x.busy);
    const listBusy = s.busy ? s : null;
    if (r.ok) {
      if (listBusy) {
        listBusy.busy = false;
        inputs2.delete(s);
        s.newName = "";
      }
      if (r.action === "texnew" && top?.screen === "list") ctx.push("file", { path: "", sel: 0, busy: true, err: "" });
      if (busy) {
        if (busy.screen === "line") {
          busy.busy = false;
          inputs2.delete(busy);
          toScreen(ctx, "file");
        } else if (busy.screen === "file" && r.action === "texclose") {
          busy.busy = false;
          toScreen(ctx, "list");
        }
      }
      setPending3(ctx);
      if (ctx.top()) ctx.redraw();
      return !!ctx.top();
    }
    s.pending = false;
    if (listBusy) {
      listBusy.busy = false;
      listBusy.err = r.text;
      if (top) ctx.redraw();
      return top?.screen === "list";
    }
    if (busy) {
      busy.busy = false;
      busy.err = r.text;
      if ("confirm" in busy) busy.confirm = false;
      if (top) ctx.redraw();
      return top === busy;
    }
    s.note = r.text;
    if (top) ctx.redraw();
    return !!top;
  }
};

// src/apps/index.ts
var APP_MODULES = [app, app2, app3, app4, app5, app6, app7, app8, app9, app10, app11];
function moduleFor(key) {
  for (const m of APP_MODULES) if (!m.stub && m.keys.includes(key)) return m;
  return null;
}
var liveModules = () => APP_MODULES.filter((m) => !m.stub);

// src/photo.ts
var PHOTO = { frameW: 208, frameH: 240, outW: 208, outH: 240, maxChars: 22e3, maxFileBytes: 20 * 1024 * 1024, maxZoom: 4 };
var PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
var DATA_URL = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;
var isPhotoUrl = (v) => typeof v === "string" && v.length < 64e3 && DATA_URL.test(v);
var isPhotoType = (t) => PHOTO_TYPES.includes(t);
function coverSize(imgW, imgH, frameW, frameH, z) {
  const s = Math.max(frameW / imgW, frameH / imgH) * Math.max(1, z);
  return { w: imgW * s, h: imgH * s, s };
}
function clampCrop(c2, imgW, imgH, frameW = PHOTO.frameW, frameH = PHOTO.frameH) {
  const z = Math.min(PHOTO.maxZoom, Math.max(1, Number.isFinite(c2.z) ? c2.z : 1));
  const { w, h: h2 } = coverSize(imgW, imgH, frameW, frameH, z);
  const mx = Math.max(0, (w - frameW) / 2), my = Math.max(0, (h2 - frameH) / 2);
  const cl = (v, m) => Math.min(m, Math.max(-m, Number.isFinite(v) ? v : 0));
  return { z, x: cl(c2.x, mx), y: cl(c2.y, my) };
}
function cropRect(c2, imgW, imgH, frameW = PHOTO.frameW, frameH = PHOTO.frameH) {
  const k = clampCrop(c2, imgW, imgH, frameW, frameH);
  const { w, h: h2, s } = coverSize(imgW, imgH, frameW, frameH, k.z);
  const left = (frameW - w) / 2 + k.x, top = (frameH - h2) / 2 + k.y;
  return { sx: -left / s, sy: -top / s, sw: frameW / s, sh: frameH / s };
}
function zoomAt(c2, z, px, py, imgW, imgH) {
  const from = coverSize(imgW, imgH, PHOTO.frameW, PHOTO.frameH, c2.z).s;
  const nz = Math.min(PHOTO.maxZoom, Math.max(1, z));
  const to = coverSize(imgW, imgH, PHOTO.frameW, PHOTO.frameH, nz).s;
  const r = to / from;
  return clampCrop({ z: nz, x: px - (px - c2.x) * r, y: py - (py - c2.y) * r }, imgW, imgH);
}
async function loadImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    const ok = await new Promise((res) => {
      img.onload = () => res(true);
      img.onerror = () => res(false);
      img.src = url;
    });
    if (!ok || !img.naturalWidth || !img.naturalHeight) return null;
    if (typeof img.decode === "function") await img.decode().catch(() => void 0);
    return img;
  } catch {
    return null;
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}
function renderCrop(img, c2, doc = document) {
  const r = cropRect(c2, img.naturalWidth, img.naturalHeight);
  const cv = doc.createElement("canvas");
  cv.width = PHOTO.outW;
  cv.height = PHOTO.outH;
  const g = cv.getContext("2d");
  if (!g) return "";
  g.fillStyle = "#000";
  g.fillRect(0, 0, cv.width, cv.height);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  g.drawImage(img, r.sx, r.sy, r.sw, r.sh, 0, 0, cv.width, cv.height);
  for (const q of [0.85, 0.75, 0.65, 0.55, 0.45, 0.35]) {
    const u = cv.toDataURL("image/jpeg", q);
    if (u.length <= PHOTO.maxChars && isPhotoUrl(u)) return u;
  }
  return "";
}
var PhotoCache = class {
  constructor(send, perMinute = 15, max = 200) {
    this.send = send;
    this.perMinute = perMinute;
    this.max = max;
  }
  send;
  perMinute;
  max;
  byToken = /* @__PURE__ */ new Map();
  asked = /* @__PURE__ */ new Set();
  queue = [];
  sent = [];
  timer = null;
  /** The picture for `token`, or null (and ask for it once, as `key` — '' for yourself). */
  get(sid, key, token) {
    if (!token) return null;
    const have = this.byToken.get(token);
    if (have) return have;
    if (sid && !this.asked.has(token)) {
      this.asked.add(token);
      this.queue.push({ sid, key, token });
      this.drain();
    }
    return null;
  }
  /** A `Wristpad.Photo` arrived: keep it. True when it was new. */
  put(token, data) {
    if (!token || !isPhotoUrl(data)) return false;
    if (this.byToken.get(token) === data) return false;
    this.byToken.set(token, data);
    while (this.byToken.size > this.max) {
      const k = this.byToken.keys().next().value;
      if (k === void 0) break;
      this.byToken.delete(k);
      this.asked.delete(k);
    }
    return true;
  }
  has(token) {
    return this.byToken.has(token);
  }
  drain() {
    if (this.timer) return;
    const now = Date.now();
    this.sent = this.sent.filter((t) => now - t < 6e4);
    while (this.queue.length && this.sent.length < this.perMinute) {
      const q = this.queue.shift();
      this.sent.push(now);
      this.send(q.sid, q.key);
    }
    if (this.queue.length) {
      const wait2 = Math.max(250, 6e4 - (now - (this.sent[0] ?? now)));
      this.timer = setTimeout(() => {
        this.timer = null;
        this.drain();
      }, wait2);
      this.timer.unref?.();
    }
  }
  stop() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.queue = [];
  }
};

// src/index.ts
var ID = "wristpad";
var PKG = "Wristpad.Status";
var SUPPORTS = ["Wristpad 1"];
var RETRY = { delays: [2e3, 6e3, 15e3, 4e4, 9e4], redeclareFrom: 1, redeclareMax: 24, redeclareGap: 3e4, refreshGap: 5e3 };
var retryDelay = (step) => RETRY.delays[Math.min(step, RETRY.delays.length - 1)] ?? 9e4;
var DECLARE_MAX = 1e3;
var WIDTH = { open: 392, openMin: 300, max: 480, rail: 80 };
var NOTES_MAX = 30;
var TOAST_MS = 4200;
var OPEN_WAIT_MS = 1500;
var PHOTO_WAIT_MS = 8e3;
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
    const notes3 = /* @__PURE__ */ new Map();
    const unseen = /* @__PURE__ */ new Map();
    const mails = /* @__PURE__ */ new Map();
    const answers = /* @__PURE__ */ new Map();
    const photos = new PhotoCache((sid, key) => {
      void send(sid, "Wristpad.PhotoGet", key ? { key } : {});
    });
    ctx.subscriptions.push(() => photos.stop());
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
    const badgeOf = (st2) => st2?.available ? st2.apps.reduce((n, a) => n + a.badge, 0) : 0;
    const setBadge = (sid) => {
      if (demo?.sid === sid) return;
      const n = badgeOf(pads.get(sid) ?? null) + (unseen.get(sid) ?? 0);
      try {
        mu.panels.badge(ID, n > 0 ? { count: n } : null, sid);
      } catch {
      }
    };
    const waits4 = /* @__PURE__ */ new Map();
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
      const w = waits4.get(sid);
      if (w?.timer) {
        clearTimeout(w.timer);
        w.timer = null;
      }
    };
    const askLater = (sid) => {
      const w = waits4.get(sid);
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
      const w = waits4.get(sid);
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
      const noteList = () => sid ? notes3.get(sid) ?? [] : [];
      const clockSecs = () => {
        const c2 = pad()?.clock;
        return c2 ? icNow(c2) : null;
      };
      const root = h("div", { class: "wp", "data-testid": "wristpad", "data-chrome": sized ? "bare" : "framed", role: "region", "aria-label": COPY.title });
      const deco = h("div", { class: "x deco", "aria-hidden": "true" });
      const cap2 = h("div", { class: "cap" });
      const scr = h("div", { class: "scr", style: "display:contents" });
      const toasts = h("div", { class: "toasts", role: "status", "aria-live": "polite", "data-testid": "wp-toasts" });
      const lensfx = h("div", { class: "lensfx", "aria-hidden": "true" }, crack(), h("i", { class: "dead" }), h("i", { class: "bleed" }), h("i", { class: "flick" }));
      const lcd = h("div", { class: "lcd" }, scr, toasts, lensfx);
      const portrow = h("div", { class: "portrow" });
      const chin = h("div", { class: "chin" });
      const full = h(
        "div",
        { class: "full", "data-testid": "wp-full", id: `wp-full-${Math.random().toString(36).slice(2, 8)}` },
        h("div", { class: "case rub" }, deco, cap2, h("div", { class: "bez" }, lcd), portrow, chin)
      );
      const miniCap = h("div", { class: "cap" });
      const strip2 = h("div", { class: "mstrip", role: "toolbar", "aria-orientation": "vertical", "aria-label": COPY.railLabel });
      const miniChin = h("div", { class: "chin" });
      const mini = h(
        "div",
        { class: "mini", "data-testid": "wp-mini" },
        h("div", { class: "case rub" }, h("div", { class: "x deco", "aria-hidden": "true" }, h("i", { class: "edgewear" })), miniCap, h("div", { class: "bez" }, h("div", { class: "lcd" }, strip2)), miniChin)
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
        draw2(true);
      };
      const back = () => {
        if (views.length) {
          views.pop();
          saveScreen();
          draw2(true);
        }
      };
      const home = () => {
        views.length = 0;
        saveScreen();
        draw2(true);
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
      const lcdToast = (kind, text, glyph3 = "bell") => {
        const t = h("div", { class: "toast", "data-testid": "wp-toast" }, icon(glyph3), h("div", { class: "tb" }, h("span", { class: "tk" }, kind), h("span", { class: "tt" }, text)));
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
        const st2 = pad();
        if (!sid || !st2?.light.fitted) return;
        void send(sid, "Wristpad.Light", { on: !st2.light.on });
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
        const c2 = {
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
              draw2(true);
            } else c2.push(screen, state);
          },
          top: () => {
            const v = top();
            return mine(v) ? v : null;
          },
          views: () => views.filter(mine),
          redraw: () => draw2(),
          toast: (title, text, glyph3) => lcdToast(title, text, glyph3 ?? glyphOf(key)),
          openOnPad: (k) => openOnPad({ key: k, title: appTitle(k) || k }),
          runStop: (k, run) => {
            if (sid) void send(sid, run ? "Wristpad.Run" : "Wristpad.Stop", { app: k });
          },
          store: { get: (k, d) => store.get(`app.${key}.${k}`, d), set: (k, v) => store.set(`app.${key}.${k}`, v) },
          notes: () => noteList().filter((n) => m.keys.includes(n.app)).map((n) => ({ kind: n.kind, text: noteBody(n), when: n.when })),
          steady: steadyNow,
          photo: (key2, token) => photos.get(sid, key2, token),
          pickPhoto: () => void pickPhoto(),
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
        ctxs.set(m, c2);
        return c2;
      };
      function setFold(v) {
        if (folded === v) return;
        folded = v;
        store.set("fold", v);
        if (!v) closeFlyout();
        applyFold();
        draw2();
        (v ? strip2.querySelector("button") : latch)?.focus?.();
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
      const resize = (tries2 = 0) => {
        if (sizeTimer) {
          clearTimeout(sizeTimer);
          sizeTimer = null;
        }
        const ok = sizePanel(folded ? { width: WIDTH.rail, min: WIDTH.rail, max: WIDTH.rail } : { width: WIDTH.open, min: WIDTH.openMin, max: WIDTH.max }, demo ? null : sid);
        if (!ok && sized && tries2 < 6) sizeTimer = setTimeout(() => resize(tries2 + 1), [0, 50, 150, 400, 1e3, 2500][tries2]);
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
      const showFlyout = (list3, auto) => {
        if (!list3.length) {
          closeFlyout();
          return;
        }
        flyoutOpen = true;
        const r = root.getBoundingClientRect();
        flyout.style.left = `${Math.round(r.left + WIDTH.rail + 14)}px`;
        flyout.style.top = `${Math.round(r.top + 70)}px`;
        flyout.setAttribute("data-backlight", root.getAttribute("data-backlight") ?? "amber");
        put(flyout, ...list3.slice(0, 4).map((n, i) => h(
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
        const st2 = pad();
        const p = st2?.available ? st2.pad : null;
        const bl = mu.settings.get(SETTINGS.backlight);
        const backlight = bl === "amber" || bl === "green" || bl === "ice" ? bl : padBacklight(p);
        root.setAttribute("data-shell", shellOf(p));
        root.setAttribute("data-wear", mu.settings.get(SETTINGS.wear) === false ? "clean" : wearOf(p));
        root.setAttribute("data-backlight", backlight);
        root.setAttribute("data-family", p?.family ?? "none");
        if (steadyNow()) root.setAttribute("data-steady", "");
        else root.removeAttribute("data-steady");
        const label2 = p ? `${p.label}|${p.family}` : "";
        if (label2 && label2 !== bootedFor) {
          bootedFor = label2;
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
      const lightPip = (st2) => st2?.available && st2.light.fitted ? h("button", keyed("light", { class: "lightbtn", type: "button", "data-testid": "wp-light", "aria-pressed": String(st2.light.on), "aria-label": COPY.light(st2.light.on), title: COPY.light(st2.light.on), onclick: toggleLight }), h("span", { class: "lens" })) : null;
      const ledBar = (st2) => {
        const segs = storageSegments(st2?.available ? st2.storage : null);
        const s = st2?.available ? st2.storage : null;
        const pct = s && s.total > 0 ? Math.round((s.total - s.free) / s.total * 100) : -1;
        return h(
          "span",
          { class: "ledbar", role: "img", "data-testid": "wp-storage", "aria-label": pct >= 0 ? COPY.storageMeter(pct) : COPY.storageUnknown, title: pct >= 0 ? COPY.storageMeter(pct) : COPY.storageUnknown },
          ...[...segs].map((c2) => h("i", { class: c2 === "." ? "" : c2 }))
        );
      };
      const drawDeco = (st2) => {
        const sealed = st2?.available && st2.pad ? st2.pad.ports_sealed : 0;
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
      const drawCap = (st2) => {
        const label2 = st2?.available && st2.pad ? st2.pad.label : COPY.title;
        put(cap2, screw(35), h("span", { class: "brand", "data-testid": "wp-model" }, label2), h("span", { class: "sp" }), lightPip(st2), ledBar(st2), closeScrew(wearOf(st2?.pad ?? null) === "salvaged"));
        put(miniCap, lightPip(st2) ?? screw(35));
      };
      const drawPorts = (st2) => {
        const p = st2?.available ? st2.pad : null;
        const row = portRow(p);
        const open = [...row].filter((c2) => c2 === "o").length, used = [...row].filter((c2) => c2 === "p").length, sealed = [...row].filter((c2) => c2 === "x").length;
        const plate = p && st2?.account.id ? [COPY.idOn(st2.account.id)] : [];
        put(
          portrow,
          row ? h("span", { class: "ports", role: "img", "data-testid": "wp-ports", "aria-label": `${COPY.portsLabel}: ${COPY.ports(open, used, sealed)}` }, ...[...row].map((c2) => h("i", { class: c2 === "o" ? "" : c2 }))) : null,
          h("span", { class: "sp" }),
          plate.length ? h("span", { class: "splate", "data-testid": "wp-plate", title: plate.join(" \xB7 ") }, ...plate.map((t, i) => h("span", { class: i === 0 ? "pl" : "pk" }, i ? ` \xB7 ${t}` : t))) : null
        );
      };
      const drawChin = () => {
        const hasUnseen = !!sid && (unseen.get(sid) ?? 0) > 0;
        const k = (key, label2, cls, on, body2, extra = {}) => h("button", keyed(key, { class: `k2 ${cls}`, type: "button", "aria-label": label2, title: label2, "data-testid": `wp-key-${key}`, onclick: on, ...extra }), body2, h("span", { class: "pip" }));
        put(chin, h(
          "div",
          { class: "bay" },
          k("back", COPY.back, "", back, h("span", { class: "lbl" }, COPY.back), views.length ? {} : { "aria-disabled": "true" }),
          k("home", COPY.home, "kh", home, icon("home")),
          k("alerts", COPY.alertsKey, "", openShade, h("span", { class: "lbl" }, COPY.alertsKey), { "aria-expanded": String(top()?.kind === "shade"), ...hasUnseen ? { "data-unseen": "" } : {} })
        ));
        put(miniChin, k("malerts", COPY.alertsKey, "", () => flyoutOpen ? closeFlyout() : showFlyout(noteList(), false), icon("bell"), { "aria-expanded": String(flyoutOpen), ...hasUnseen ? { "data-unseen": "" } : {} }));
      };
      const runningApps = (st2) => st2.apps.filter((a) => a.state === "running");
      const statusBar = (st2) => {
        const t = clockSecs();
        const state = st2?.carrier.state ?? "nosignal";
        const net = st2?.available ? state === "black" ? "" : COPY.where[st2.carrier.where] ?? "" : "";
        const run = st2?.available ? runningApps(st2) : [];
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
      const myPhoto = (st2 = pad()) => st2?.account.mine && st2.account.photo ? photos.get(sid, "", st2.account.photo) : null;
      const photoFace = (st2) => {
        const u = myPhoto(st2);
        return u ? h("img", { class: "ph", src: u, alt: "", draggable: "false" }) : silhouette();
      };
      const portrait = (st2) => st2.account.mine ? h("button", keyed("portrait", { class: "portrait", type: "button", "data-testid": "wp-portrait", "aria-label": COPY.changePhoto, title: COPY.changePhoto, onclick: () => void pickPhoto() }), photoFace(st2), h("span", { class: "edit", "aria-hidden": "true" }, icon("camera"))) : h("div", { class: "portrait", role: "img", "aria-label": COPY.portrait }, silhouette());
      const nameOf = (st2) => {
        if (!st2.account.mine) return COPY.borrowed;
        const cn = (() => {
          try {
            return mu.gmcp.state("Char.Name", sid ?? void 0);
          } catch {
            return void 0;
          }
        })();
        const n = cn && typeof cn === "object" ? cn.name : void 0;
        return typeof n === "string" && n.trim() || st2.account.handle || st2.account.id || COPY.title;
      };
      const ownNotes = (st2, list3 = noteList()) => list3.filter((n) => !st2.latest.some((l) => sameEvent(n, l)));
      const feedList = (st2) => [
        ...ownNotes(st2).map((n) => ({ app: n.app, kind: n.kind, from: "", text: noteBody(n), when: n.when })),
        ...st2.latest.map((l) => ({ app: l.app, kind: l.kind, from: l.from, text: l.text, when: l.when }))
      ].sort((a, b) => b.when - a.when);
      const feedRows = (st2) => feedList(st2).slice(0, 3);
      const tileState = (a) => COPY.stateWord[a.state] ?? "";
      const renderHome2 = (st2) => {
        const t = clockSecs();
        const rows2 = feedRows(st2);
        const fresh2 = st2.latest.filter((r) => !r.read).length + Math.min(sid ? unseen.get(sid) ?? 0 : 0, ownNotes(st2).length);
        const tiles = tilesOf(st2.apps);
        return [
          statusBar(st2),
          h(
            "div",
            { class: "home", "data-testid": "wp-home" },
            h(
              "div",
              { class: "idc" },
              portrait(st2),
              h(
                "div",
                { class: "idr" },
                h(
                  "div",
                  {},
                  h("span", { class: "nm", "data-testid": "wp-name" }, nameOf(st2)),
                  st2.account.handle && st2.account.handle !== nameOf(st2) ? h("span", { class: "al" }, h("b", {}, COPY.handle), ` ${st2.account.handle}`) : st2.account.id && st2.account.mine ? h("span", { class: "al" }, h("b", {}, COPY.idLabel), ` ${st2.account.id}`) : null
                ),
                h("span", { "data-seg7": "", role: "img", "aria-label": t === null ? "" : hhmm(t) }, seg7(t === null ? "--:--" : hhmm(t))),
                h("span", { class: "d", "data-clock": "date" }, t === null ? "" : dateLine(t))
              )
            ),
            h(
              "div",
              { class: "homelink", "data-testid": "wp-link" },
              h("span", {}, h("i", { class: `lamp${st2.carrier.state === "linked" ? "" : " off"}` }), COPY.carrierShort[st2.carrier.state]),
              h("span", {}, st2.carrier.synced ? COPY.synced(agoOf(st2.carrier.synced)) : COPY.neverSynced, st2.carrier.held ? ` \xB7 ${COPY.held(st2.carrier.held)}` : ""),
              h("span", {}, st2.storage ? COPY.free(st2.storage.free) : "")
            ),
            h(
              "div",
              { class: "feed", "data-testid": "wp-feed" },
              h("div", { class: "fh" }, h("span", {}, COPY.latest), fresh2 ? h("span", {}, COPY.newCount(fresh2)) : null),
              ...rows2.length ? rows2.map((r, i) => h(
                "button",
                keyed(`feed${i}`, { class: "row", type: "button", "data-testid": "wp-feed-row", onclick: openShade }),
                icon(glyphOf(r.app)),
                h("span", { class: "tt" }, r.from ? h("b", {}, r.from) : null, r.from ? ` ${r.text}` : r.text),
                h("span", { class: "ago" }, agoOf(r.when))
              )) : [h("div", { class: "none" }, COPY.nothingNew)]
            ),
            h("div", { class: "grid", role: "group", "aria-label": COPY.programs, "data-testid": "wp-grid" }, ...tiles.map((a) => {
              const word2 = tileState(a);
              const label2 = [a.title, word2, a.badge ? COPY.badge(a.badge) : "", a.why].filter(Boolean).join(". ");
              return h(
                "button",
                keyed(`app-${a.key}`, { class: "app", type: "button", "data-testid": "wp-app", "data-app": a.key, "data-state": a.state, "aria-label": label2, title: a.why || a.title, onclick: () => void launch(a) }),
                a.state === "blocked" || a.state === "nomodule" ? icon("lock", "lock") : null,
                h("span", { class: "glyph" }, icon(glyphOf(a.key))),
                h("span", { class: "lbl" }, a.title),
                word2 ? h("span", { class: "st" }, word2) : null,
                a.badge ? h("span", { class: "badge", "data-testid": "wp-badge", "aria-hidden": "true" }, String(a.badge > 99 ? "99+" : a.badge)) : null
              );
            }))
          )
        ];
      };
      const appHead = (title, glyph3) => h(
        "div",
        { class: "ahead" },
        h("button", keyed("aback", { class: "back", type: "button", "aria-label": COPY.back, title: COPY.back, "data-testid": "wp-back", onclick: back }), icon("back")),
        h("span", { class: "atitle", role: "heading", "aria-level": "2", "data-testid": "wp-title" }, icon(glyph3), h("span", {}, title))
      );
      const sec = (label2, n) => h("div", { class: "sec", role: "heading", "aria-level": "3" }, label2, n !== void 0 ? h("span", { class: "n" }, String(n)) : null);
      const kv = (pairs) => h("dl", { class: "kv" }, ...pairs.filter(([, v]) => v !== null && v !== "").flatMap(([k, v]) => [h("dt", {}, k), h("dd", {}, v)]));
      const meter = (frac) => h("span", { class: "meter", "aria-hidden": "true" }, h("i", { style: `width:${Math.round(Math.max(0, Math.min(1, frac)) * 100)}%` }));
      const renderDevice = (st2) => {
        const p = st2.pad;
        const row = portRow(p);
        const n = (c2) => [...row].filter((x) => x === c2).length;
        const others = st2.pads.filter((x) => !x.current);
        return [statusBar(st2), appHead(COPY.device, "status"), h(
          "div",
          { class: "body", "data-testid": "wp-device" },
          sec(COPY.device),
          kv([
            [COPY.model, p.label],
            [COPY.condition, `${COPY.conditionWord[p.condition] ?? p.condition} \xB7 ${COPY.kindWord[p.kind] ?? p.kind}`],
            [COPY.encryption, COPY.encRating(p.encryption)],
            [COPY.portsLabel, p.family === "cyberpad" ? COPY.ports(0, 0, 0) : COPY.ports(n("o"), n("p"), n("x"))],
            [COPY.storage, st2.storage ? h("span", {}, meter(st2.storage.total ? (st2.storage.total - st2.storage.free) / st2.storage.total : 0), COPY.storageOf(st2.storage.free, st2.storage.total)) : null],
            [COPY.compute, st2.compute ? h("span", {}, meter(st2.compute.total ? st2.compute.used / st2.compute.total : 0), COPY.computeOf(st2.compute.used, st2.compute.total)) : null],
            [COPY.account, st2.account.mine ? st2.account.handle : COPY.borrowed]
          ]),
          sec(COPY.carrierHead),
          kv([
            [COPY.carrierHead, COPY.carrier[st2.carrier.state]],
            [COPY.network, COPY.where[st2.carrier.where] ?? null],
            [COPY.lastSync, st2.carrier.synced ? COPY.synced(agoOf(st2.carrier.synced)) : COPY.neverSynced],
            [COPY.heldKey, st2.carrier.held ? String(st2.carrier.held) : null]
          ]),
          sec(COPY.modules, st2.modules.length || void 0),
          ...st2.modules.length ? st2.modules.map((m) => h("div", { class: "item" }, icon(m.kind === "flashlight" ? "light" : m.kind === "radio" ? "radio" : "chip"), h("span", { class: "grow" }, m.name || m.kind))) : [h("p", { class: "fine" }, COPY.noModules)],
          sec(COPY.programs, st2.apps.length),
          ...st2.apps.map((a) => h(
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
      const renderBank = (st2, v) => {
        const head5 = appHead(COPY.bank, "bank");
        if (v.error) return [statusBar(st2), head5, h("div", { class: "body" }, h("div", { class: "state", role: "status", "data-testid": "wp-bank-error" }, h("span", { class: "why" }, v.error)))];
        if (!v.data) return [statusBar(st2), head5, h("div", { class: "body" }, h("div", { class: "state", role: "status" }, h("span", { class: "big dots" }, COPY.loading)))];
        const accts = [...v.data.accounts].sort((a, b) => Number(b.primary) - Number(a.primary));
        return [statusBar(st2), head5, h(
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
      const renderMessages = (st2, v) => {
        const m = sid ? mails.get(sid) ?? null : null;
        const head5 = appHead(COPY.messages, "messages");
        if (v.error) return [statusBar(st2), head5, h("div", { class: "body" }, h("div", { class: "state", role: "status", "data-testid": "wp-mail-error" }, h("span", { class: "why" }, v.error)))];
        if (!m) return [statusBar(st2), head5, h("div", { class: "body" }, h("div", { class: "state", role: "status" }, h("span", { class: "big dots" }, COPY.loading)))];
        return [statusBar(st2), head5, h(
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
      const renderMessage = (st2, v) => {
        const head5 = appHead(COPY.messages, "messages");
        if (v.error) return [statusBar(st2), head5, h("div", { class: "body" }, h("div", { class: "state", role: "status", "data-testid": "wp-msg-error" }, h("span", { class: "why" }, v.error)))];
        if (!v.data) return [statusBar(st2), head5, h("div", { class: "body" }, h("div", { class: "state", role: "status" }, h("span", { class: "big dots" }, COPY.loading)))];
        const d = v.data;
        return [statusBar(st2), head5, h(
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
      const renderShade = (st2) => {
        const t = clockSecs();
        const live = noteList();
        const list3 = feedList(st2);
        return [statusBar(st2), h(
          "div",
          { class: "shade", "data-testid": "wp-shade" },
          h("div", { class: "shead" }, h("span", { "data-seg7": "" }, seg7(t === null ? "--:--" : hhmm(t), 34)), h("span", { class: "d", "data-clock": "date" }, t === null ? "" : dateLine(t))),
          h("div", { class: "link" }, signal(st2.carrier.state), h("span", {}, COPY.carrier[st2.carrier.state]), h("span", { class: "sync" }, st2.carrier.synced ? COPY.synced(agoOf(st2.carrier.synced)) : COPY.neverSynced)),
          h(
            "div",
            { class: "nhead" },
            h("span", {}, COPY.notifications),
            live.length ? h("button", keyed("clear", { class: "txt", type: "button", "data-testid": "wp-clear", onclick: () => {
              if (sid) {
                notes3.set(sid, []);
                unseen.set(sid, 0);
                setBadge(sid);
              }
              draw2();
            } }), COPY.clearAll) : null
          ),
          list3.length ? h("ul", { class: "nlist", "data-testid": "wp-notes" }, ...list3.map((n) => h(
            "li",
            { class: "note", "data-testid": "wp-note" },
            icon(glyphOf(n.app)),
            h("span", { class: "nb" }, h("span", { class: "tk" }, n.from || (NOTE_KIND[n.kind] ?? COPY.noteKind), h("span", { class: "ago" }, agoOf(n.when))), h("span", { class: "nt" }, n.text))
          ))) : h("p", { class: "fine" }, COPY.noNotes),
          h("button", keyed("closeshade", { class: "handle", type: "button", "aria-label": COPY.closeShade, title: COPY.closeShade, onclick: back }), h("i", {}))
        )];
      };
      const pickPhoto = async () => {
        if (!sid) return;
        let files = [];
        try {
          files = await mu.files.open({ accept: [...PHOTO_TYPES] });
        } catch {
          return;
        }
        const f = files[0];
        if (!f) return;
        if (folded) setFold(false);
        const bad = (error) => {
          if (top()?.kind !== "photo") push({ kind: "photo", img: null, crop: { z: 1, x: 0, y: 0 }, busy: false, error, sent: "" });
        };
        if (!isPhotoType(f.type)) {
          bad(COPY.photoNotPicture);
          return;
        }
        if (f.size > PHOTO.maxFileBytes) {
          bad(COPY.photoTooLarge);
          return;
        }
        const img = await loadImage(f);
        if (!img) {
          bad(COPY.photoNotPicture);
          return;
        }
        const v = top();
        if (v?.kind === "photo") views.pop();
        push({ kind: "photo", img, crop: { z: 1, x: 0, y: 0 }, busy: false, error: "", sent: "" });
      };
      let photoWait = null;
      const usePhoto = (v) => {
        if (!sid || v.busy || !v.img) return;
        const data = renderCrop(v.img, v.crop, root.ownerDocument);
        if (!data) {
          v.error = COPY.photoTooLarge;
          draw2();
          return;
        }
        v.busy = true;
        v.error = "";
        v.sent = data;
        draw2();
        void send(sid, "Wristpad.PhotoSet", { data });
        if (photoWait) clearTimeout(photoWait);
        photoWait = setTimeout(() => {
          photoWait = null;
          if (top() === v && v.busy) {
            v.busy = false;
            v.error = COPY.photoNoAnswer;
            draw2();
          }
        }, PHOTO_WAIT_MS);
      };
      const renderPhoto = (st2, v) => {
        const head5 = appHead(COPY.photoTitle, "camera");
        if (!v.img) return [statusBar(st2), head5, h(
          "div",
          { class: "body" },
          h("div", { class: "state", role: "status", "data-testid": "wp-photo-error" }, h("span", { class: "why" }, v.error)),
          h("div", { class: "btns photo-btns" }, h("button", keyed("ph-cancel", { class: "pill ghost", type: "button", "data-testid": "wp-photo-cancel", onclick: back }), COPY.cancel))
        )];
        const W2 = v.img.naturalWidth, H2 = v.img.naturalHeight;
        const pic = h("img", { class: "src", src: v.img.src, alt: "", draggable: "false" });
        const place = () => {
          v.crop = clampCrop(v.crop, W2, H2);
          const sz = coverSize(W2, H2, PHOTO.frameW, PHOTO.frameH, v.crop.z);
          pic.style.width = `${sz.w}px`;
          pic.style.height = `${sz.h}px`;
          pic.style.left = `${(PHOTO.frameW - sz.w) / 2 + v.crop.x}px`;
          pic.style.top = `${(PHOTO.frameH - sz.h) / 2 + v.crop.y}px`;
        };
        place();
        const pts = /* @__PURE__ */ new Map();
        let pinch = null;
        const frame = h("div", {
          class: "photo-frame",
          "data-testid": "wp-photo-frame",
          tabindex: "0",
          role: "img",
          "aria-label": COPY.photoHint,
          "data-k": "ph-frame",
          onpointerdown: (e) => {
            if (v.busy) return;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (pts.size === 2) {
              const [a, b] = [...pts.values()];
              pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: v.crop.z };
            }
            e.preventDefault();
          },
          onpointermove: (e) => {
            const was2 = pts.get(e.pointerId);
            if (!was2 || v.busy) return;
            pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (pts.size >= 2 && pinch) {
              const [a, b] = [...pts.values()];
              const d = Math.hypot(a.x - b.x, a.y - b.y);
              v.crop = zoomAt(v.crop, pinch.z * d / pinch.d, 0, 0, W2, H2);
            } else v.crop = { ...v.crop, x: v.crop.x + e.clientX - was2.x, y: v.crop.y + e.clientY - was2.y };
            place();
          },
          onpointerup: (e) => {
            pts.delete(e.pointerId);
            if (pts.size < 2) pinch = null;
          },
          onpointercancel: (e) => {
            pts.delete(e.pointerId);
            if (pts.size < 2) pinch = null;
          },
          onwheel: (e) => {
            if (v.busy) return;
            e.preventDefault();
            const r = frame.getBoundingClientRect();
            const k = r.width ? PHOTO.frameW / r.width : 1;
            v.crop = zoomAt(v.crop, v.crop.z * Math.exp(-e.deltaY * 15e-4), (e.clientX - r.left) * k - PHOTO.frameW / 2, (e.clientY - r.top) * k - PHOTO.frameH / 2, W2, H2);
            place();
          },
          onkeydown: (e) => {
            const step = e.shiftKey ? 24 : 6;
            const moves = {
              ArrowLeft: () => ({ ...v.crop, x: v.crop.x - step }),
              ArrowRight: () => ({ ...v.crop, x: v.crop.x + step }),
              ArrowUp: () => ({ ...v.crop, y: v.crop.y - step }),
              ArrowDown: () => ({ ...v.crop, y: v.crop.y + step }),
              "+": () => zoomAt(v.crop, v.crop.z * 1.15, 0, 0, W2, H2),
              "=": () => zoomAt(v.crop, v.crop.z * 1.15, 0, 0, W2, H2),
              "-": () => zoomAt(v.crop, v.crop.z / 1.15, 0, 0, W2, H2)
            };
            const m = moves[e.key];
            if (m && !v.busy) {
              e.preventDefault();
              v.crop = m();
              place();
            }
          }
        }, pic, h("i", { class: "guide", "aria-hidden": "true" }));
        return [statusBar(st2), head5, h(
          "div",
          { class: "body photo", "data-testid": "wp-photo" },
          h("p", { class: "fine" }, COPY.photoHint),
          frame,
          v.error ? h("p", { class: "fine err", role: "status", "data-testid": "wp-photo-msg" }, v.error) : null,
          h(
            "div",
            { class: "btns photo-btns" },
            h("button", keyed("ph-use", { class: "pill", type: "button", "data-testid": "wp-photo-use", disabled: v.busy ? true : null, "aria-busy": v.busy ? "true" : null, onclick: () => usePhoto(v) }), v.busy ? COPY.photoSending : COPY.photoUse),
            h("button", keyed("ph-cancel", { class: "pill ghost", type: "button", "data-testid": "wp-photo-cancel", disabled: v.busy ? true : null, onclick: back }), COPY.cancel)
          )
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
      const renderRail = (st2) => {
        const t = clockSecs();
        if (!st2?.available) {
          put(strip2, h("button", keyed("mport", { class: "mport", type: "button", "aria-label": COPY.fold, title: COPY.fold, onclick: () => setFold(false) }), silhouette()));
          return;
        }
        put(
          strip2,
          h(
            "button",
            keyed("mclock", { class: "mclock", type: "button", "aria-label": COPY.railClock, title: COPY.railClock, onclick: () => flyoutOpen ? closeFlyout() : showFlyout(noteList(), false) }),
            h("span", { "data-clock": "hm" }, t === null ? "--:--" : hhmm(t)),
            signal(st2.carrier.state)
          ),
          h("button", keyed("mport", { class: "mport", type: "button", "aria-label": `${nameOf(st2)}. ${COPY.fold}`, title: nameOf(st2), onclick: () => setFold(false) }), photoFace(st2)),
          h("i", { class: "rule", "aria-hidden": "true" }),
          ...tilesOf(st2.apps).map((a) => {
            const label2 = [a.title, tileState(a), a.badge ? COPY.badge(a.badge) : "", a.why].filter(Boolean).join(". ");
            return h(
              "button",
              keyed(`mapp-${a.key}`, { class: "mi", type: "button", "data-testid": "wp-rail-app", "data-app": a.key, "data-state": a.state, "aria-label": label2, title: label2, onclick: () => void launch(a) }),
              icon(glyphOf(a.key)),
              a.badge ? h("span", { class: "b", "aria-hidden": "true" }, String(a.badge > 99 ? "99+" : a.badge)) : null
            );
          })
        );
      };
      const draw2 = (fresh2 = false) => {
        const st2 = pad();
        applyLook();
        const act3 = root.ownerDocument.activeElement;
        const focusKey = act3 && root.contains(act3) ? act3.getAttribute("data-k") : null;
        const scrollTop = fresh2 ? 0 : root.querySelector(".body, .nlist")?.scrollTop ?? 0;
        drawDeco(st2);
        drawCap(st2);
        drawPorts(st2);
        drawChin();
        let out;
        if (!connected(sid)) out = stateScreen(COPY.disconnected, sid ? COPY.disconnectedWhy : COPY.noSession, "wp-disconnected");
        else if (!st2) out = stateScreen(COPY.waiting, COPY.waitingWhy, "wp-waiting", null, true);
        else if (!st2.available || !st2.pad) {
          const carried = st2.pads.length ? h("ul", { class: "pads" }, ...st2.pads.map((p) => h("li", {}, `${p.label} \xB7 ${COPY.kindWord[p.kind] ?? p.kind}`))) : null;
          out = stateScreen(COPY.noPad, st2.error, "wp-nopad", carried);
        } else {
          const v = top();
          out = !v || v.kind === "home" ? renderHome2(st2) : v.kind === "shade" ? renderShade(st2) : v.kind === "device" ? renderDevice(st2) : v.kind === "bank" ? renderBank(st2, v) : v.kind === "messages" ? renderMessages(st2, v) : v.kind === "app" ? renderApp(v) : v.kind === "photo" ? renderPhoto(st2, v) : renderMessage(st2, v);
        }
        put(scr, ...out);
        renderRail(st2);
        const body2 = root.querySelector(".body, .nlist");
        if (body2) body2.scrollTop = scrollTop;
        if (focusKey) root.querySelector(`[data-k="${focusKey}"]`)?.focus();
        else if (fresh2 && act3 && root.contains(act3) === false && root.contains(root.ownerDocument.activeElement) === false) {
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
        photo: () => draw2(),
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
          draw2();
          restoreNow();
        },
        note: (n) => {
          lcdToast(NOTE_KIND[n.kind] ?? COPY.noteKind, noteBody(n), glyphOf(n.app));
          if (folded) {
            showFlyout([n], true);
            for (const b of strip2.querySelectorAll(`[data-app="${n.app}"]`)) {
              b.classList.add("flash");
              setTimeout(() => b.classList.remove("flash"), TOAST_MS);
            }
          }
          draw2();
        },
        result: (r) => {
          const v = top();
          const waiting2 = v?.kind === "bank" && r.action === "bank" && !v.data || v?.kind === "messages" && r.action === "mail" || v?.kind === "message" && r.action === "read" && !v.data;
          if (!r.ok && waiting2 && v && "error" in v) {
            v.error = r.text;
            draw2();
            return;
          }
          if (r.action === "photoset") {
            if (photoWait) {
              clearTimeout(photoWait);
              photoWait = null;
            }
            const pv = [...views].reverse().find((x) => x.kind === "photo");
            if (pv) {
              pv.busy = false;
              if (r.ok && r.photo && pv.sent) photos.put(r.photo, pv.sent);
              if (r.ok) {
                views.splice(views.indexOf(pv), 1);
                saveScreen();
                draw2(true);
              } else {
                pv.error = r.text;
                draw2();
              }
              return;
            }
            if (r.text) lcdToast(COPY.photoTitle, r.text, "spacebook");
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
            draw2();
          }
        },
        mail: () => {
          const v = top();
          if (v?.kind === "messages") {
            v.error = "";
            draw2();
          }
        },
        message: (d) => {
          const m = messageOf(d);
          const v = [...views].reverse().find((x) => x.kind === "message" && (!m || x.n === m.n));
          if (m && v) {
            v.data = m;
            v.error = "";
            if (top() === v) draw2();
          }
        },
        redraw: () => draw2()
      };
      applyFold();
      const was = store.get("screen", "home");
      if (was === "device") views.push({ kind: "device" });
      draw2();
      let restore = was === "bank" || was === "messages" || was.startsWith("app:") && !!moduleFor(was.slice(4))?.restorable ? was : null;
      const restoreNow = () => {
        const st2 = pad();
        if (!restore || !st2?.available) return;
        const r = restore;
        restore = null;
        if (r.startsWith("app:")) {
          const key = r.slice(4), m2 = moduleFor(key), a2 = st2.apps.find((x) => m2?.keys.includes(x.key));
          if (m2 && a2 && a2.state !== "blocked" && a2.state !== "nomodule") m2.open(ctxOf(m2), a2);
          return;
        }
        const m = moduleFor(r === "bank" ? "bankcorp" : "messages"), a = st2.apps.find((x) => m?.keys.includes(x.key));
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
        if (photoWait) clearTimeout(photoWait);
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
      const st2 = statusOf(data);
      if (!st2) {
        if (data === void 0) {
          pads.delete(sid);
          for (const a of answersOf(sid)) a.redraw();
          askFresh(sid);
        }
        return;
      }
      const prev = pads.get(sid) ?? null;
      pads.set(sid, st2);
      stopAsking(sid);
      if (!touched.v && st2.available) {
        touched.v = true;
        if (demo?.sid !== sid) try {
          mu.panels.touch(ID, sid);
        } catch {
        }
      }
      setBadge(sid);
      if (prev?.available && st2.available && !replay) {
        const was = new Set(prev.apps.filter((a) => a.state === "running").map((a) => a.key));
        const now = st2.apps.filter((a) => a.state === "running");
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
      const list3 = notes3.get(sid) ?? [];
      list3.unshift(n);
      notes3.set(sid, list3.slice(0, NOTES_MAX));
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
    const onResult5 = (sid, data, replay) => {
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
    const onPhoto = (_sid, data) => {
      const d = data && typeof data === "object" ? data : {};
      if (photos.put(typeof d.token === "string" ? d.token : "", typeof d.data === "string" ? d.data : "")) for (const set of answers.values()) for (const a of set) a.photo();
    };
    ctx.subscriptions.push(mu.sessions.each((s) => {
      const touched = { v: false };
      waits4.set(s.id, { timer: null, step: 0, redeclared: 0 });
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
        mu.gmcp.on("Wristpad.Result", (d, m) => onResult5(s.id, d, !!m.replay), { sid: s.id }),
        mu.gmcp.on("Wristpad.Bank", (d, m) => onBank(s.id, d, !!m.replay), { sid: s.id }),
        mu.gmcp.on("Wristpad.Mail", (d) => onMail(s.id, d), { sid: s.id }),
        mu.gmcp.on("Wristpad.Message", (d, m) => onMessage(s.id, d, !!m.replay), { sid: s.id }),
        mu.gmcp.on("Wristpad.Photo", (d) => onPhoto(s.id, d), { sid: s.id }),
        ...[...new Set(liveModules().flatMap((m) => m.inbound ?? []))].map((pkg) => mu.gmcp.on(pkg, (d, m) => {
          if (!m.replay) onApp(s.id, pkg, d);
        }, { sid: s.id }))
      ];
      askLater(s.id);
      return () => {
        stopAsking(s.id);
        waits4.delete(s.id);
        for (const off of offs) off();
        pads.delete(s.id);
        notes3.delete(s.id);
        unseen.delete(s.id);
        mails.delete(s.id);
        answers.delete(s.id);
      };
    }));
    ctx.subscriptions.push(() => {
      for (const sid of [...waits4.keys()]) stopAsking(sid);
      waits4.clear();
    });
    if (demoWanted()) {
      const touched = { v: false };
      demo = startDemo({ photo: (d) => onPhoto("wpdemo", d), app: (pkg, d) => onApp("wpdemo", pkg, d), status: (d) => onStatus("wpdemo", d, false, touched), note: (d) => onNote("wpdemo", d, false), result: (d) => onResult5("wpdemo", d, false), bank: (d) => onBank("wpdemo", d, false), mail: (d) => onMail("wpdemo", d), message: (d) => onMessage("wpdemo", d, false) });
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
        const st2 = s ? pads.get(s) : void 0;
        return st2 ? structuredClone(st2) : null;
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
