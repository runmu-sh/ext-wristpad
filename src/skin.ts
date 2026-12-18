/**
 * The device skin: the B1·B Scrapyard case (wristpad-mock assets skin-b.js, wear.js, v2.js, v2-b1.js) as one sheet
 * for `mu.ui.style`. Every selector sits under `.wp`, the panel root. The device is skeuomorphic hardware (approved
 * by bitmuse), so it may use literal colors: all of them are custom properties in the DEVICE PALETTE block at the
 * top; the rules below only use `var(--wp-*)`. Panel chrome outside the device (settings) uses host tokens.
 * Motion (flicker, boot, blink, slide) is off under `[data-steady]` (Reduce flicker, Calm, reduce motion) and
 * under `prefers-reduced-motion`.
 */

const FONTS = `
@font-face{font-family:"Barlow Condensed";font-style:normal;font-weight:500;font-display:swap;src:url(https://fonts.gstatic.com/s/barlowcondensed/v13/HTxwL3I-JCGChYJ8VI-L6OO_au7B4-Lwz3bWuQ.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"Barlow Condensed";font-style:normal;font-weight:600;font-display:swap;src:url(https://fonts.gstatic.com/s/barlowcondensed/v13/HTxwL3I-JCGChYJ8VI-L6OO_au7B4873z3bWuQ.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"Share Tech Mono";font-style:normal;font-weight:400;font-display:swap;src:url(https://fonts.gstatic.com/s/sharetechmono/v16/J7aHnp1uDWRBEqV98dVQztYldFcLowEF.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
`;

/* ───────────── DEVICE PALETTE: the only literal colors in the extension ───────────── */
const PALETTE = `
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

/* ───────────── layout and hardware (no literal colors below) ───────────── */
const LAYOUT = `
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

export const SKIN_CSS = FONTS + PALETTE + LAYOUT;
