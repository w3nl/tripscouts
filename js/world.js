"use strict";
// De wereld tekenen: texturen, achtergronden, interieur, decoratie, uitgangen en render().
/* =====================================================================
   TEKENEN
   ===================================================================== */
const pxr = (x, y, w = 1, h = 1) => g.fillRect(x * 2, y * 2, w * 2, h * 2);
const fl = Math.floor;

/* ---------- Tegel-texturen (pixel-art, 1x gemaakt, scherp opgeschaald) ---------- */
const TEXCACHE = {};
function texTile(fn) { const c = mk(32, 32); withCtx(c.getContext("2d"), fn); return c; }
const PAL = {
  bos: { base: "#7b4a2b", dark: "#5f381f", light: "#946038", edge: "#2a1708" },
  sneeuw: { base: "#566b8f", dark: "#40527a", light: "#7189b0", edge: "#25324d" },
  huis: { base: "#d5c7b0", dark: "#b9a98e", light: "#e6dbc8", edge: "#7d6b52" },
  stad: { base: "#7c7882", dark: "#615d68", light: "#9894a0", edge: "#2e2b34" },
  kust: { base: "#d8c9a8", dark: "#bfae8a", light: "#ebe1c9", edge: "#6e5e44" },
  straat: { base: "#857d70", dark: "#6a6358", light: "#a39a8a", edge: "#332e28" },
  grot: { base: "#6a5a48", dark: "#54473a", light: "#80705a", edge: "#2a221a" },
  // Iceland: porous black lava with grey-green moss on top, bare black sand and ash, and the deck of a cruise ship
  lava: { base: "#34323a", dark: "#232229", light: "#4c4954", edge: "#100f14" },
  zwart: { base: "#2a2a30", dark: "#1c1c22", light: "#3e3e46", edge: "#0c0c10" },
  dek: { base: "#e8eaee", dark: "#c8ccd4", light: "#f8f9fb", edge: "#4a5060" },
  // Greece: old marble paving, warm white with grey veins
  marmer: { base: "#e6e0d2", dark: "#cfc6b2", light: "#f4f0e6", edge: "#8a7e66" },
  travertino: { base: "#e8dcc0", dark: "#d4c4a0", light: "#f6eedc", edge: "#9a8a68" },
  granit: { base: "#9a9a98", dark: "#7e7e7e", light: "#b8b8b4", edge: "#4a4a4c" },
  rose: { base: "#d89a8a", dark: "#b87a6c", light: "#eab8aa", edge: "#6a3a34" },
  // Denmark: ground built of giant toy bricks (the brick park), and the white chalk of Møns Klint with black flint
  klods: { base: "#d8232a", dark: "#a81a20", light: "#f05a5a", edge: "#3a1410" },
  kridt: { base: "#ece8de", dark: "#d6d0c2", light: "#f8f6f0", edge: "#7a7466" }
};
function fillTex(theme, R) {
  const p = PAL[theme];
  g.fillStyle = p.base; g.fillRect(0, 0, 32, 32);
  if (theme === "bos") {
    for (let i = 0; i < 30; i++) { g.fillStyle = R() < .55 ? p.dark : p.light; pxr(fl(R() * 16), fl(R() * 16)); }
    for (let i = 0; i < 3; i++) { const x = fl(R() * 14), y = fl(R() * 14); g.fillStyle = p.dark; pxr(x, y, 2, 1); pxr(x + 1, y + 1); }
    if (R() < .18) {
      const x = fl(R() * 10) + 1, y = fl(R() * 10) + 2;
      g.fillStyle = "#3a2414"; pxr(x + 1, y, 4, 1); pxr(x, y + 1, 6, 2); pxr(x + 1, y + 3, 4, 1);
      g.fillStyle = "#9b958a"; pxr(x + 1, y + 1, 4, 2); g.fillStyle = "#c8c2b5"; pxr(x + 1, y + 1, 2, 1); g.fillStyle = "#726c62"; pxr(x + 3, y + 2, 2, 1);
    }
    if (R() < .25) { g.fillStyle = "#4b2b16"; let x = fl(R() * 12), y = fl(R() * 6) + 6; for (let i = 0; i < 6; i++) { pxr(x, y); x++; if (R() < .5) y++; } }
  } else if (theme === "kust") {
    // sunny limestone (the Dalmatian coast): pale blocks, thin cracks, little holes
    for (let i = 0; i < 26; i++) { g.fillStyle = R() < .5 ? p.dark : p.light; pxr(fl(R() * 16), fl(R() * 16)); }
    g.fillStyle = p.dark; let cx = fl(R() * 16), cy = 0; for (let i = 0; i < 10; i++) { pxr(cx % 16, cy); cy++; if (R() < .4) cx++; }
    for (let i = 0; i < 2; i++) { g.fillStyle = "#a8977a"; pxr(fl(R() * 14), fl(R() * 14), 2, 1); }
  } else if (theme === "lava" || theme === "zwart") {
    // lava rock full of little holes, now and then a rusty fleck; black sand is finer
    for (let i = 0; i < 30; i++) { g.fillStyle = R() < .55 ? p.dark : p.light; pxr(fl(R() * 16), fl(R() * 16), theme === "lava" && R() < .3 ? 2 : 1, 1); }
    if (theme === "lava") for (let i = 0; i < 4; i++) { const x = fl(R() * 14), y = fl(R() * 14); g.fillStyle = "#121116"; pxr(x, y, 2, 1); pxr(x, y + 1); }
    if (R() < .35) { g.fillStyle = "#6a4a3a"; pxr(fl(R() * 15), fl(R() * 15)); }
  } else if (theme === "granit" || theme === "rose") {
    // Breton granite (rose: the pink granite coast): big blocks with sparkling crystals and spots of lichen
    g.fillStyle = p.dark; pxr(0, 7, 16, 1); pxr(6, 0, 1, 7); pxr(11, 8, 1, 8);
    g.fillStyle = theme === "rose" ? "#f4d0c4" : "#d8d8d4"; for (let i = 0; i < 6; i++) pxr(fl(R() * 16), fl(R() * 16));
    g.fillStyle = theme === "rose" ? "#8a4a40" : "#5a5a5c"; for (let i = 0; i < 5; i++) pxr(fl(R() * 16), fl(R() * 16));
    if (R() < .5) { g.fillStyle = "#c8c05a"; pxr(fl(R() * 13), fl(R() * 13), 2, 1); }
    g.fillStyle = p.light; pxr(0, 0, 6, 1); pxr(7, 0, 9, 1); pxr(0, 8, 11, 1); pxr(12, 8, 4, 1);
  } else if (theme === "travertino") {
    // travertine (Saturnia): cream stone full of little holes and wavy layers left by the warm water
    g.fillStyle = p.dark; pxr(0, 5, 16, 1); pxr(0, 11, 16, 1);
    g.fillStyle = "#c4b28c"; for (let i = 0; i < 7; i++) pxr(fl(R() * 15), fl(R() * 15), 1 + fl(R() * 2), 1);
    g.fillStyle = p.light; pxr(0, 0, 16, 1); pxr(0, 6, 16, 1);
  } else if (theme === "klods") {
    // a wall of giant toy bricks: rows of two-stud bricks in different colours, each row half a brick along
    const cols = ["#d8232a", "#1e5aa8", "#f5c518", "#2a9a4a", "#f57d20", "#f4f4f0"];
    for (let row = 0; row < 4; row++) for (let bx = -(row % 2) * 4; bx < 16; bx += 8) {
      g.fillStyle = cols[fl(R() * cols.length)]; pxr(Math.max(0, bx), row * 4, Math.min(8, 16 - bx, 8 + bx), 4);
      g.fillStyle = "rgba(255,255,255,.3)"; pxr(Math.max(0, bx), row * 4, Math.min(8, 16 - bx, 8 + bx), 1);
      g.fillStyle = "rgba(0,0,0,.28)"; pxr(Math.max(0, bx), row * 4 + 3, Math.min(8, 16 - bx, 8 + bx), 1); if (bx + 7 < 16 && bx + 7 >= 0) pxr(bx + 7, row * 4, 1, 4);
    }
  } else if (theme === "kridt") {
    // white chalk (Møns Klint): soft and a bit grey in places, with a band of black flint nodules
    for (let i = 0; i < 18; i++) { g.fillStyle = R() < .6 ? p.dark : p.light; pxr(fl(R() * 16), fl(R() * 16)); }
    if (R() < .6) { const fy = 4 + fl(R() * 8); g.fillStyle = "#2e2e34"; for (let x = fl(R() * 6); x < 15; x += 6 + fl(R() * 5)) { pxr(x, fy, 2, 2); pxr(x + 1, fy - 1); } }
    if (R() < .25) { g.fillStyle = "#b8ae98"; pxr(fl(R() * 13), fl(R() * 13), 2, 2); g.fillStyle = "#d8d0bc"; pxr(fl(R() * 13), fl(R() * 13)); }
  } else if (theme === "marmer") {
    // big marble blocks with a few grey veins
    g.fillStyle = p.dark; pxr(0, 7, 16, 1); pxr(9, 0, 1, 7); pxr(4, 8, 1, 8);
    g.fillStyle = "#b8ae98"; let vx = fl(R() * 14), vy = fl(R() * 6); for (let i = 0; i < 6; i++) { pxr(vx, vy); vx++; if (R() < .5) vy++; }
    g.fillStyle = p.light; pxr(0, 0, 9, 1); pxr(10, 0, 6, 1); pxr(0, 8, 4, 1); pxr(5, 8, 11, 1);
  } else if (theme === "dek") {
    // the white steel hull of the ship: plates with rows of rivets, and a blue stripe low down
    g.fillStyle = p.dark; pxr(0, 7, 16, 1); pxr(7, 0, 1, 16);
    g.fillStyle = "#a8aeb8"; for (let x = 1; x < 16; x += 3) { pxr(x, 2); pxr(x, 12); }
    g.fillStyle = p.light; pxr(0, 0, 16, 1); pxr(0, 8, 16, 1);
  } else if (theme === "grot") {
    // cave rock: dark blotches and a few glittering flecks
    for (let i = 0; i < 34; i++) { g.fillStyle = R() < .6 ? p.dark : p.light; pxr(fl(R() * 16), fl(R() * 16), 1 + fl(R() * 2), 1); }
    if (R() < .3) { g.fillStyle = "#c8b48e"; pxr(fl(R() * 15), fl(R() * 15)); }
  } else if (theme === "sneeuw") {
    for (let row = 0; row < 4; row++) {
      const off = row % 2 ? 4 : 0;
      g.fillStyle = p.dark; pxr(0, row * 4 + 3, 16, 1);
      for (let x = off; x < 16 + 8; x += 8) { pxr(x % 16, row * 4, 1, 3); }
      g.fillStyle = p.light; for (let x = off + 1; x < 16 + 8; x += 8) pxr((x) % 16, row * 4, 5, 1);
    }
    for (let i = 0; i < 6; i++) { g.fillStyle = "#8ea6c9"; pxr(fl(R() * 16), fl(R() * 16)); }
  } else {
    for (let row = 0; row < 4; row++) {
      const off = row % 2 ? 4 : 0;
      g.fillStyle = p.dark; pxr(0, row * 4 + 3, 16, 1);
      for (let x = off; x < 24; x += 8) pxr(x % 16, row * 4, 1, 3);
      g.fillStyle = p.light; for (let x = off + 1; x < 24; x += 8) pxr(x % 16, row * 4, 5, 1);
    }
  }
}
function topTex(theme, R) {
  if (theme === "bos") {
    for (let x = 0; x < 16; x++) {
      const h = 4 + (R() < .5 ? 1 : 0) + (R() < .2 ? 1 : 0);
      g.fillStyle = "#4f9e3c"; pxr(x, 0, 1, h); g.fillStyle = "#2c6a28"; pxr(x, h, 1, 1);
      g.fillStyle = R() < .3 ? "#a8e878" : "#7fcf5a"; pxr(x, 1, 1, 1);
      if (R() < .2) { g.fillStyle = "#3b8a35"; pxr(x, 2 + fl(R() * 2), 1, 1); }
    }
    g.fillStyle = "#24461b"; g.fillRect(0, 0, 32, 2);
  } else if (theme === "sneeuw") {
    for (let x = 0; x < 16; x++) {
      const h = 5 + (R() < .5 ? 1 : 0);
      g.fillStyle = "#f4f8ff"; pxr(x, 0, 1, h); g.fillStyle = "#c3d4ec"; pxr(x, h, 1, 1);
      if (R() < .2) { g.fillStyle = "#ffffff"; pxr(x, 1); }
      if (R() < .15) { g.fillStyle = "#a9c6ea"; pxr(x, 3); }
    }
    g.fillStyle = "#8ea6c9"; g.fillRect(0, 0, 32, 2);
  } else if (theme === "kust") {
    for (let x = 0; x < 16; x++) {
      const h = 3 + (R() < .5 ? 1 : 0);
      g.fillStyle = R() < .5 ? "#b9a95a" : "#a39a4a"; pxr(x, 0, 1, h); g.fillStyle = "#8a7a3a"; pxr(x, h, 1, 1);
      if (R() < .25) { g.fillStyle = "#d8cf7a"; pxr(x, 0); }
      if (R() < .12) { g.fillStyle = "#f4f1ea"; pxr(x, h + 1); }
    }
    g.fillStyle = "#6e6a32"; g.fillRect(0, 0, 32, 2);
  } else if (theme === "stad") {
    // kasseien met een laagje sneeuw
    g.fillStyle = "#3e3a44"; g.fillRect(0, 0, 32, 12);
    for (let x = 0; x < 16; x += 3) { const o = (x / 3) % 2; g.fillStyle = ["#8d8894", "#a19ca8", "#7e7a86"][x % 3]; pxr(x, 1 + o, 2, 2); pxr(x + 1, 3 + o, 2, 2); g.fillStyle = "#b9b4c0"; pxr(x, 1 + o, 1, 1); }
    g.fillStyle = "#f4f8ff"; for (let x = 0; x < 16; x++) pxr(x, 0, 1, 1 + (R() < .4 ? 1 : 0));
    g.fillStyle = "#c3d4ec"; pxr(0, 6, 16, 1);
  } else if (theme === "lava") {
    // Icelandic moss: soft, lumpy, grey-green cushions on the lava
    for (let x = 0; x < 16; x++) {
      const h = 3 + (R() < .5 ? 1 : 0) + (x % 5 === 2 ? 1 : 0);
      g.fillStyle = R() < .5 ? "#7f9a5e" : "#8fa86a"; pxr(x, 0, 1, h); g.fillStyle = "#4f6640"; pxr(x, h, 1, 1);
      if (R() < .3) { g.fillStyle = "#b4c88a"; pxr(x, 0); }
      if (R() < .1) { g.fillStyle = "#c8c0a0"; pxr(x, 1); }
    }
    g.fillStyle = "#3a4a30"; g.fillRect(0, 0, 32, 1);
  } else if (theme === "zwart") {
    // black sand: fine dark grains, a glint of wet sand on top
    for (let x = 0; x < 16; x++) {
      const h = 2 + (R() < .4 ? 1 : 0);
      g.fillStyle = R() < .5 ? "#3a3a42" : "#46464e"; pxr(x, 0, 1, h); g.fillStyle = "#18181c"; pxr(x, h, 1, 1);
      if (R() < .18) { g.fillStyle = "#6a6a76"; pxr(x, 0); }
    }
    g.fillStyle = "#121216"; g.fillRect(0, 0, 32, 1);
  } else if (theme === "granit" || theme === "rose") {
    // the top of the granite: a strip of short sea grass and sea pinks, on rock
    g.fillStyle = theme === "rose" ? "#8a5048" : "#4e4e50"; g.fillRect(0, 0, 32, 12);
    g.fillStyle = "#6a9a4a"; pxr(0, 0, 16, 2); g.fillStyle = "#88b860"; pxr(0, 0, 16, 1);
    g.fillStyle = "#e88aa8"; for (let i = 0; i < 3; i++) pxr(fl(R() * 15), 0);
    g.fillStyle = theme === "rose" ? "#b87a6c" : "#7e7e7e"; pxr(0, 3, 16, 1);
  } else if (theme === "travertino") {
    // the white rim of a terrace, wet and smooth, with a thin line of blue water in it
    g.fillStyle = "#b8a680"; g.fillRect(0, 0, 32, 12);
    g.fillStyle = "#f8f2e2"; pxr(0, 0, 16, 3); g.fillStyle = "#fffcf4"; pxr(0, 0, 16, 1);
    g.fillStyle = "#7ad0dc"; pxr(2 + fl(R() * 6), 1, 5, 1);
    g.fillStyle = "#d8c8a4"; pxr(0, 3, 16, 1);
  } else if (theme === "klods") {
    // the top: a green baseplate with its studs, on the bricks (sky between the studs)
    g.clearRect(0, 0, 32, 2);
    g.fillStyle = "#2a9a4a"; pxr(0, 1, 16, 3); g.fillStyle = "#4ab86a"; pxr(0, 1, 16, 1); g.fillStyle = "#1a6a30"; pxr(0, 4, 16, 1);
    for (let x = 1; x < 16; x += 4) { g.fillStyle = "#2a9a4a"; pxr(x, 0, 2, 1); g.fillStyle = "#6ad08a"; pxr(x, 0, 1, 1); }
  } else if (theme === "kridt") {
    // the top of the chalk: short green grass, now and then a little white flower
    for (let x = 0; x < 16; x++) {
      const h = 3 + (R() < .5 ? 1 : 0);
      g.fillStyle = R() < .5 ? "#5aa040" : "#6ab04a"; pxr(x, 0, 1, h); g.fillStyle = "#3a7a2e"; pxr(x, h, 1, 1);
      if (R() < .12) { g.fillStyle = "#f4f4f0"; pxr(x, 0); }
    }
    g.fillStyle = "#2e5a24"; g.fillRect(0, 0, 32, 1);
  } else if (theme === "marmer") {
    // worn marble slabs on top, with a little dry grass in the cracks
    g.fillStyle = "#7a6e58"; g.fillRect(0, 0, 32, 12);
    let x = 0, i = fl(R() * 3);
    while (x < 16) { const w = 4 + fl(R() * 4); g.fillStyle = ["#f2eee4", "#e8e2d4", "#f8f5ee"][i++ % 3]; pxr(x, 0, w - 1, 4); g.fillStyle = "#fffdf8"; pxr(x, 0, w - 1, 1); if (R() < .4) { g.fillStyle = "#b8a95a"; pxr(x + w - 1, 0, 1, 2); } x += w; }
    g.fillStyle = "#a89c80"; pxr(0, 4, 16, 1);
  } else if (theme === "dek") {
    // the deck: teak planks with dark seams, on top of the white hull
    g.fillStyle = "#4a3a2a"; g.fillRect(0, 0, 32, 12);
    let x = 0, i = fl(R() * 3);
    while (x < 16) { const w = 5 + fl(R() * 4); g.fillStyle = ["#b8875a", "#a87a4e", "#c49464"][i++ % 3]; pxr(x, 0, w - 1, 4); g.fillStyle = "#d8aa78"; pxr(x, 0, w - 1, 1); x += w; }
    g.fillStyle = "#3a2c1e"; pxr(0, 4, 16, 1); g.fillStyle = "#2a5aa0"; pxr(0, 5, 16, 1);
  } else if (theme === "grot") {
    // the cave floor: worn, pale rock on top, wet here and there
    for (let x = 0; x < 16; x++) {
      const h = 2 + (R() < .5 ? 1 : 0);
      g.fillStyle = R() < .5 ? "#9a8a70" : "#8a7a62"; pxr(x, 0, 1, h); g.fillStyle = "#4a3e30"; pxr(x, h, 1, 1);
      if (R() < .15) { g.fillStyle = "#b8a888"; pxr(x, 0); }
    }
    g.fillStyle = "#3a3026"; g.fillRect(0, 0, 32, 1);
  } else if (theme === "straat") {
    // summer cobbles (Edinburgh, Glasgow): no snow, a little moss between the stones
    g.fillStyle = "#3a352e"; g.fillRect(0, 0, 32, 12);
    for (let x = 0; x < 16; x += 3) { const o = (x / 3) % 2; g.fillStyle = ["#948b7c", "#a89f8e", "#857d70"][x % 3]; pxr(x, 0 + o, 2, 2); pxr(x + 1, 2 + o, 2, 2); g.fillStyle = "#c2b9a6"; pxr(x, o, 1, 1); }
    g.fillStyle = "#5f7a3e"; for (let x = 0; x < 16; x++) if (R() < .18) pxr(x, 4 + (x % 2), 1, 1);
    g.fillStyle = "#4e473d"; pxr(0, 6, 16, 1);
  } else {
    const cols = ["#c08a55", "#b07a47", "#c99560", "#b88450"];
    let x = 0, i = fl(R() * 4);
    while (x < 16) { const w = 4 + fl(R() * 4); g.fillStyle = cols[i++ % 4]; pxr(x, 0, w, 5); g.fillStyle = "#7a4f2b"; pxr(x, 0, 1, 5); g.fillStyle = "#dcae78"; pxr(x + 1, 1, w - 2, 1); x += w; }
    g.fillStyle = "#6b4426"; g.fillRect(0, 0, 32, 2); g.fillStyle = "#7a5636"; pxr(0, 5, 16, 1);
  }
}
function platTex(theme) {
  if (theme === "klods") {
    // a thin blue brick plate with studs on top
    g.fillStyle = "#3a1410"; g.fillRect(0, 2, 32, 11);
    g.fillStyle = "#1e5aa8"; g.fillRect(0, 3, 32, 9); g.fillStyle = "#4a84d0"; g.fillRect(0, 3, 32, 2); g.fillStyle = "#143e78"; g.fillRect(0, 10, 32, 2); g.fillRect(15, 3, 1, 9);
    for (let x = 3; x < 32; x += 8) { g.fillStyle = "#1e5aa8"; g.fillRect(x, 0, 4, 3); g.fillStyle = "#6a9ae0"; g.fillRect(x, 0, 2, 1); }
    return;
  }
  const snowy = theme === "sneeuw" || theme === "stad";
  if (theme === "huis") {
    g.fillStyle = "#6b4a2a"; g.fillRect(0, 0, 32, 10);
    g.fillStyle = "#c89a64"; g.fillRect(0, 2, 32, 6); g.fillStyle = "#e0b880"; g.fillRect(0, 2, 32, 2);
    g.fillStyle = "#8a8a86"; g.fillRect(14, 10, 4, 2); g.fillRect(15, 10, 2, 8); g.fillRect(12, 10, 2, 2);
    return;
  }
  const dark = snowy ? "#5a3d26" : "#6b4220", mid = snowy ? "#86603f" : "#a86c3a", hi = snowy ? "#a57c56" : "#d39858";
  const y0 = snowy ? 4 : 0;
  g.fillStyle = "#2e1a0b"; g.fillRect(0, y0, 32, 14);
  g.fillStyle = mid; g.fillRect(0, y0 + 2, 32, 10); g.fillStyle = hi; g.fillRect(0, y0 + 2, 32, 2); g.fillStyle = dark; g.fillRect(0, y0 + 10, 32, 2);
  g.fillStyle = dark; g.fillRect(4, y0 + 6, 10, 1); g.fillRect(18, y0 + 5, 9, 1); g.fillRect(0, y0 + 2, 1, 10);
  g.fillStyle = "#d8d8d0"; g.fillRect(3, y0 + 4, 2, 2); g.fillRect(27, y0 + 4, 2, 2);
  if (snowy) {
    g.fillStyle = "#8ea6c9"; g.fillRect(0, 0, 32, 2);
    g.fillStyle = "#f4f8ff"; g.fillRect(0, 2, 32, 4); g.fillRect(2, 0, 10, 2); g.fillRect(18, 0, 8, 2);
    g.fillStyle = "#cfefff"; [[5, 6], [13, 4], [24, 7]].forEach(([x, h]) => { g.fillRect(x, 18, 3, h); g.fillRect(x + 1, 18 + h, 1, 2); });
  }
}
function blockTex(theme, R) {
  if (theme === "huis") {
    g.fillStyle = "#6b6b66"; g.fillRect(0, 0, 32, 32);
    g.fillStyle = "#f6f4ee"; g.fillRect(2, 2, 28, 28); g.fillStyle = "#e2dfd6"; g.fillRect(2, 26, 28, 4); g.fillRect(28, 2, 2, 28);
    g.fillStyle = "#c9c5bb"; g.fillRect(2, 12, 28, 2); g.fillStyle = "#8f8b82"; g.fillRect(12, 6, 8, 2); g.fillRect(12, 18, 8, 2);
    return;
  }
  if (theme === "sneeuw") {
    g.fillStyle = "#3f6f9a"; g.fillRect(0, 0, 32, 32);
    g.fillStyle = "#9fd2ee"; g.fillRect(2, 2, 28, 28); g.fillStyle = "#d8f2ff"; g.fillRect(2, 2, 28, 3); g.fillRect(2, 2, 3, 28);
    g.fillStyle = "#6aa8cf"; g.fillRect(2, 27, 28, 3); g.fillRect(27, 2, 3, 28);
    g.fillStyle = "rgba(255,255,255,.7)"; for (let i = 0; i < 3; i++) { g.fillRect(8 + i * 4, 18 - i * 4, 2, 2); } g.fillRect(20, 8, 4, 2);
    return;
  }
  if (theme === "klods") {
    // a big yellow brick with four studs
    g.fillStyle = "#3a1410"; g.fillRect(0, 4, 32, 28);
    g.fillStyle = "#f5c518"; g.fillRect(1, 5, 30, 26); g.fillStyle = "#ffe066"; g.fillRect(1, 5, 30, 3); g.fillStyle = "#c89a10"; g.fillRect(1, 27, 30, 4); g.fillRect(28, 5, 3, 26);
    for (const x of [4, 12, 20, 26]) { if (x > 24) continue; g.fillStyle = "#3a1410"; g.fillRect(x - 1, 0, 8, 5); g.fillStyle = "#f5c518"; g.fillRect(x, 1, 6, 4); g.fillStyle = "#fff0a0"; g.fillRect(x, 1, 3, 1); }
    return;
  }
  if (theme === "dek") {
    // a wooden crate with the ship's luggage, held with two straps
    g.fillStyle = "#3a2614"; g.fillRect(0, 0, 32, 32);
    g.fillStyle = "#b07a44"; g.fillRect(2, 2, 28, 28); g.fillStyle = "#c8925a"; g.fillRect(2, 2, 28, 3);
    g.fillStyle = "#8a5a30"; g.fillRect(2, 11, 28, 2); g.fillRect(2, 20, 28, 2); g.fillRect(15, 2, 2, 28);
    g.fillStyle = "#2a5aa0"; g.fillRect(6, 2, 3, 28); g.fillRect(23, 2, 3, 28);
    return;
  }
  g.fillStyle = "#2e2c28"; g.fillRect(0, 0, 32, 32);
  g.fillStyle = "#8f8d84"; g.fillRect(2, 2, 28, 28); g.fillStyle = "#b6b4a9"; g.fillRect(2, 2, 28, 3); g.fillRect(2, 2, 3, 28);
  g.fillStyle = "#64625a"; g.fillRect(2, 27, 28, 3); g.fillRect(27, 2, 3, 28);
  g.fillStyle = "#55534c"; g.fillRect(10, 10, 2, 6); g.fillRect(12, 16, 4, 2); g.fillRect(20, 18, 2, 4);
  if (theme === "bos") { g.fillStyle = "#5c9a3e"; g.fillRect(2, 2, 12, 3); g.fillRect(4, 5, 4, 2); g.fillRect(20, 2, 8, 2); g.fillStyle = "#86c45c"; g.fillRect(4, 2, 6, 1); }
  else if (theme === "lava") { g.fillStyle = "#7f9a5e"; g.fillRect(2, 2, 14, 3); g.fillRect(22, 2, 6, 2); g.fillStyle = "#a8bc80"; g.fillRect(4, 2, 6, 1); }
  else if (theme === "kridt") { g.fillStyle = "#e8e4da"; g.fillRect(2, 2, 28, 28); g.fillStyle = "#f8f6f0"; g.fillRect(2, 2, 28, 3); g.fillStyle = "#cfcabe"; g.fillRect(2, 27, 28, 3); g.fillStyle = "#2e2e34"; g.fillRect(9, 14, 5, 3); g.fillRect(20, 15, 4, 2); g.fillStyle = "#5aa040"; g.fillRect(2, 2, 28, 3); }
  else if (!["kust", "straat", "grot", "zwart", "dek", "marmer", "travertino", "granit", "rose", "klods"].includes(theme)) { g.fillStyle = "#f4f8ff"; g.fillRect(2, 2, 28, 3); }
}
function spikeTex(theme, R, kind) {
  if (kind === "bricks") {
    // loose toy bricks on the ground (Denmark): the worst thing to step on
    const br = (x, y, c) => { g.fillStyle = OUT; g.fillRect(x - 1, y - 1, 14, 9); g.fillStyle = c; g.fillRect(x, y, 12, 7); g.fillRect(x + 1, y - 3, 3, 3); g.fillRect(x + 7, y - 3, 3, 3); g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(x, y, 12, 2); };
    br(2, 24, "#e8423a"); br(17, 24, "#2f7fe0"); br(9, 17, "#f5c22b"); br(21, 14, "#3bb35a"); br(4, 10, "#f57d20");
    return;
  }
  if (kind === "cones") {
    // pine cones on the floor of the mountain hut
    [[7, 26, 0], [19, 25, 1], [28, 27, 0]].forEach(([x, y, f]) => {
      g.fillStyle = OUT; g.beginPath(); g.ellipse(x, y, 6, 4.5, f ? .4 : -.3, 0, 7); g.fill();
      g.fillStyle = "#7a4a26"; g.beginPath(); g.ellipse(x, y, 5, 3.5, f ? .4 : -.3, 0, 7); g.fill();
      g.fillStyle = "#a8703e"; for (let i = -3; i <= 3; i += 2) for (let j = -1; j <= 1; j += 2) g.fillRect(x + i, y + j, 1.5, 1.5);
    });
    return;
  }
  if (kind === "blocks") {
    // wooden toy blocks and marbles in Santa's workshop
    [[2, 22, "#d8423a", "A"], [16, 24, "#2f7fe0", "B"]].forEach(([x, y, c]) => { g.fillStyle = OUT; g.fillRect(x - 1, y - 1, 11, 11); g.fillStyle = c; g.fillRect(x, y, 9, 9); g.fillStyle = "rgba(255,255,255,.45)"; g.fillRect(x + 2, y + 2, 5, 1.5); g.fillRect(x + 2, y + 2, 1.5, 5); });
    [[12, 28, "#59c28a"], [29, 28, "#ffd25e"], [26, 22, "#ff7aa8"]].forEach(([x, y, c]) => { g.fillStyle = OUT; g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, 2.8, 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillRect(x - 1.5, y - 1.5, 1.2, 1.2); });
    return;
  }
  if (kind === "pins") {
    // drawing pins that fell off the notice board in the post office
    [[5, 27, "#d8423a"], [15, 25, "#2f7fe0"], [24, 28, "#ffd25e"], [29, 24, "#59c28a"]].forEach(([x, y, c]) => {
      g.fillStyle = "#c9ced8"; g.fillRect(x - .6, y - 8, 1.4, 6);
      g.fillStyle = OUT; g.beginPath(); g.ellipse(x, y - 1, 4.5, 2.6, 0, 0, 7); g.fill();
      g.fillStyle = c; g.beginPath(); g.ellipse(x, y - 1.4, 3.6, 1.9, 0, 0, 7); g.fill();
    });
    return;
  }
  if (kind === "hot") {
    // the volcano: cracked lumps of fresh lava, still glowing orange inside
    [[6, 25, 7], [17, 23, 8], [27, 26, 6]].forEach(([x, y, r]) => {
      g.fillStyle = "#18161a"; g.beginPath(); g.moveTo(x - r, 32); g.lineTo(x - r * .7, y - r * .4); g.lineTo(x - r * .1, y - r); g.lineTo(x + r * .6, y - r * .6); g.lineTo(x + r, 32); g.fill();
      g.strokeStyle = "#ff8a2a"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - r * .5, 31); g.lineTo(x - r * .1, y); g.lineTo(x + r * .3, y - r * .5); g.moveTo(x - r * .1, y); g.lineTo(x + r * .5, 30); g.stroke();
      g.fillStyle = "#ffd25e"; g.fillRect(x - r * .15, y - 1, 1.5, 1.5);
    });
    return;
  }
  if (theme === "lava" || theme === "zwart") {
    // sharp shards of lava rock
    [[4, 15], [11, 22], [18, 13], [25, 20], [30, 11]].forEach(([x, h]) => {
      g.fillStyle = "#0e0d12"; g.beginPath(); g.moveTo(x - 5, 32); g.lineTo(x - 1, 32 - h - 2); g.lineTo(x + 5, 32); g.fill();
      g.fillStyle = "#3a3842"; g.beginPath(); g.moveTo(x - 4, 32); g.lineTo(x - 1, 32 - h); g.lineTo(x + 3, 32); g.fill();
      g.fillStyle = "#6a6874"; g.fillRect(x - 1.5, 32 - h + 3, 1, h - 6);
    });
    return;
  }
  if (theme === "grot") {
    // stalagmites: little pointed cones of dripstone on the cave floor
    [[5, 14], [14, 22], [22, 12], [28, 18]].forEach(([x, h]) => {
      g.fillStyle = "#3a3026"; g.beginPath(); g.moveTo(x - 5, 32); g.lineTo(x, 32 - h - 2); g.lineTo(x + 5, 32); g.fill();
      g.fillStyle = "#a8967a"; g.beginPath(); g.moveTo(x - 4, 32); g.lineTo(x, 32 - h); g.lineTo(x + 4, 32); g.fill();
      g.fillStyle = "#d0c0a0"; g.fillRect(x - 1, 32 - h + 3, 1, h - 5);
    });
  } else if (theme === "straat" || kind === "thistles") {
    // thistles (Scotland, the Ardèche): spiky green stems with purple heads
    [[5, 0], [15, 1], [25, 0]].forEach(([x, f]) => {
      g.fillStyle = "#2c5a2a"; g.fillRect(x - 1, 14 + f * 3, 2, 18 - f * 3);
      g.beginPath(); g.moveTo(x - 7, 32); g.lineTo(x, 22); g.lineTo(x + 7, 32); g.fill();
      g.fillStyle = "#4a8a3a"; g.beginPath(); g.moveTo(x - 4, 30); g.lineTo(x, 24); g.lineTo(x + 4, 30); g.fill();
      g.fillStyle = "#3a6a32"; g.beginPath(); g.ellipse(x, 16 + f * 3, 3.5, 3, 0, 0, 7); g.fill();
      g.fillStyle = "#8a4ab8"; g.fillRect(x - 3, 9 + f * 3, 6, 5); g.fillStyle = "#b67ae0"; g.fillRect(x - 2, 8 + f * 3, 1.5, 4); g.fillRect(x + 1, 8 + f * 3, 1.5, 4);
      g.fillStyle = "#d9d0b0"; g.fillRect(x - 5, 18 + f * 3, 1.5, 1.5); g.fillRect(x + 4, 17 + f * 3, 1.5, 1.5);
    });
  } else if (theme === "bos") {
    g.fillStyle = "#24461b";
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(i * 8, 32); g.lineTo(i * 8 + 4, 10 + (i % 2) * 4); g.lineTo(i * 8 + 8, 32); g.fill(); }
    g.fillStyle = "#3e7a2c"; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(i * 8 + 2, 32); g.lineTo(i * 8 + 4, 14 + (i % 2) * 4); g.lineTo(i * 8 + 6, 32); g.fill(); }
    g.fillStyle = "#d9d0b0"; [[6, 20], [14, 16], [22, 22], [27, 18]].forEach(([x, y]) => g.fillRect(x, y, 2, 2));
    [[9, 22], [19, 18], [25, 25]].forEach(([x, y]) => { g.fillStyle = "#1e1030"; g.fillRect(x - 1, y - 1, 6, 6); g.fillStyle = "#5a2a7a"; g.fillRect(x, y, 4, 4); g.fillStyle = "#b37ad9"; g.fillRect(x, y, 2, 2); });
  } else if (theme === "kust") {
    // sea urchins: black spiky balls on the rocks
    [[6, 26, 6], [17, 25, 7], [27, 27, 5]].forEach(([x, y, r]) => {
      g.strokeStyle = "#1a1424"; g.lineWidth = 1.2;
      for (let i = 0; i < 12; i++) { const a = Math.PI + i * Math.PI / 11; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5)); g.stroke(); }
      g.fillStyle = "#2a1f3a"; g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.fill(); g.fillStyle = "#5a4a7a"; g.fillRect(x - 2, y - r + 2, 2, 2);
    });
  } else if (theme === "huis") {
    const br = (x, y, c) => { g.fillStyle = OUT; g.fillRect(x - 1, y - 1, 14, 9); g.fillStyle = c; g.fillRect(x, y, 12, 7); g.fillRect(x + 1, y - 3, 3, 3); g.fillRect(x + 7, y - 3, 3, 3); g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(x, y, 12, 2); };
    br(2, 24, "#e8423a"); br(17, 24, "#2f7fe0"); br(9, 17, "#f5c22b"); br(21, 14, "#3bb35a");
  } else {
    for (let i = 0; i < 4; i++) {
      const h = 18 + (i % 2) * 6;
      g.fillStyle = "#3f6f9a"; g.beginPath(); g.moveTo(i * 8, 32); g.lineTo(i * 8 + 4, 32 - h - 2); g.lineTo(i * 8 + 8, 32); g.fill();
      g.fillStyle = "#bfeaff"; g.beginPath(); g.moveTo(i * 8 + 1, 32); g.lineTo(i * 8 + 4, 32 - h); g.lineTo(i * 8 + 7, 32); g.fill();
      g.fillStyle = "#fff"; g.fillRect(i * 8 + 3, 32 - h + 4, 1, h - 6);
    }
  }
}
function drawIcicle(ic) {
  const x = ic.x + (ic.state === "warning" ? Math.sin(frame * 1.8) * 2 : 0);
  const y = ic.state === "falling" ? ic.y : ic.anchorY;
  const len = ic.length, w = ic.width || 4.5;
  g.save(); g.translate(x, y); g.lineJoin = "round";
  g.fillStyle = "#5b91ae"; g.beginPath();
  g.moveTo(-w, -1.5); g.lineTo(-w * .9, len * .18); g.lineTo(-w * .5, len * .48);
  g.lineTo(-w * .3, len * .77); g.lineTo(0, len); g.lineTo(w * .24, len * .72);
  g.lineTo(w * .58, len * .48); g.lineTo(w, -1.5); g.closePath(); g.fill();
  g.fillStyle = ic.state === "warning" ? "#f1fcff" : "#d5f3ff";
  g.beginPath(); g.moveTo(-w * .72, -1); g.lineTo(-w * .42, len * .2);
  g.lineTo(-w * .18, len * .55); g.lineTo(-w * .08, len * .83);
  g.lineTo(-w * .52, len * .48); g.lineTo(-w * .75, len * .16); g.closePath(); g.fill();
  g.fillStyle = "rgba(255,255,255,.58)"; g.beginPath();
  g.moveTo(-w * .42, len * .2); g.lineTo(-w * .18, len * .55);
  g.lineTo(-w * .08, len * .83); g.lineTo(-w * .24, len * .49); g.closePath(); g.fill();
  g.strokeStyle = "rgba(240,252,255,.78)"; g.lineWidth = .7;
  g.beginPath(); g.moveTo(-w * .72, 0); g.lineTo(-w * .5, len * .16); g.stroke();
  if (ic.state === "warning") {
    g.strokeStyle = "#ffffff"; g.lineWidth = .9; g.beginPath(); g.moveTo(-1, 5); g.lineTo(1, 8); g.lineTo(-1, 11); g.stroke();
  }
  g.restore();
}
function getTex(theme, spikeKind) {
  const key = spikeKind ? theme + ":" + spikeKind : theme;
  if (TEXCACHE[key]) return TEXCACHE[key];
  const R = rng(theme.length * 977 + 13), T = { fill: [], top: [] };
  for (let v = 0; v < 4; v++) { T.fill.push(texTile(() => fillTex(theme, R))); T.top.push(texTile(() => { fillTex(theme, R); topTex(theme, R); })); }
  T.plat = texTile(() => platTex(theme)); T.block = texTile(() => blockTex(theme, R)); T.spike = texTile(() => spikeTex(theme, R, spikeKind));
  // Alle tegels ook in één atlas (met een rand van 1 px ertussen): zo tekent de grafische chip honderden tegels per
  // beeld uit één plaatje, in plaats van steeds te wisselen. Pixel voor pixel hetzelfde resultaat.
  const all = [...T.fill, ...T.top, T.plat, T.block, T.spike];
  T.atlas = mk(all.length * 34, 34); T.at = new Map();
  const actx = T.atlas.getContext("2d");
  all.forEach((c, i) => {
    const x = i * 34 + 1;
    actx.drawImage(c, x, 1); T.at.set(c, x);
    // Copy each edge one pixel outwards, so a tile drawn on half a screen pixel never picks up an empty pixel next to it.
    actx.drawImage(c, 0, 0, 1, 32, x - 1, 1, 1, 32); actx.drawImage(c, 31, 0, 1, 32, x + 32, 1, 1, 32);
    actx.drawImage(c, 0, 0, 32, 1, x, 0, 32, 1); actx.drawImage(c, 0, 31, 32, 1, x, 33, 32, 1);
  });
  return TEXCACHE[key] = T;
}

/* ---------- Achtergrondlagen (naadloos herhalend) ---------- */
const LW = 1536;
const per = (x, k, ph) => Math.sin(x / LW * Math.PI * 2 * k + ph);
const ridge = (base, amps, x) => base - amps.reduce((s, [a, k, p]) => s + a * per(x, k, p), 0);
const ALPS_RIDGE = [[30, 2, 1], [14, 6, 3]];
const ALPS_PEAK = { left: 280, x: 700, right: 960, y: 132 };
const ALPS_CABLEWAY = { left: 120, right: 700, supports: [390, 555] };
function alpsGroundY(x) {
  const base = ridge(330, ALPS_RIDGE, x) + 6;
  if (x <= ALPS_PEAK.left || x >= ALPS_PEAK.right) return base;
  const leftY = ridge(330, ALPS_RIDGE, ALPS_PEAK.left) + 6;
  const rightY = ridge(330, ALPS_RIDGE, ALPS_PEAK.right) + 6;
  if (x <= ALPS_PEAK.x) return leftY + (ALPS_PEAK.y - leftY) * (x - ALPS_PEAK.left) / (ALPS_PEAK.x - ALPS_PEAK.left);
  return ALPS_PEAK.y + (rightY - ALPS_PEAK.y) * (x - ALPS_PEAK.x) / (ALPS_PEAK.right - ALPS_PEAK.x);
}
function alpsCableY(t) {
  const left = alpsGroundY(ALPS_CABLEWAY.left) - 26;
  const right = alpsGroundY(ALPS_CABLEWAY.right) - 26;
  return left + (right - left) * t;
}
function alpsCableCarsAt(tick, effects = worldEffectsLevel()) {
  if (!effects) return [.35, .65];
  return [0, 1].map(i => {
    const p = (tick * effects / 720 + .35 + i) % 2;
    return p <= 1 ? p : 2 - p;
  });
}
function drawAlpsCableCars(camX) {
  const offset = ((camX * .3) % LW + LW) % LW;
  const effects = worldEffectsLevel();
  for (const t of alpsCableCarsAt(frame, effects)) {
    const worldX = ALPS_CABLEWAY.left + (ALPS_CABLEWAY.right - ALPS_CABLEWAY.left) * t;
    let screenX = worldX - offset;
    while (screenX < 0) screenX += LW;
    for (; screenX < viewW; screenX += LW) {
      const cableY = alpsCableY(t);
      g.save();
      g.translate(screenX, cableY);
      g.strokeStyle = "#2a2f3c"; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 12); g.stroke();
      g.fillStyle = "#d8423a"; g.beginPath(); if (g.roundRect) g.roundRect(-11, 12, 22, 19, 3); else g.rect(-11, 12, 22, 19); g.fill();
      g.fillStyle = "#f4f8ff"; g.fillRect(-13, 11, 26, 3);
      g.fillStyle = "#ffe7a8"; g.fillRect(-7, 16, 14, 8);
      g.fillStyle = "#7b302b"; g.fillRect(-7, 26, 14, 3);
      g.restore();
    }
  }
}
/** A background layer. It remembers its ground line (the first ridge drawn on it, `_ground`), so the scenery animals can
    stand on it (drawBgAnimals()). */
let LAYER_GROUND = null;
function layerCanvas(fn) { const c = mk(LW, VIEW_H); LAYER_GROUND = null; withCtx(c.getContext("2d"), fn); c._ground = LAYER_GROUND; LAYER_GROUND = null; return c; }
/** Battlements on a wall from x0 to x1 whose top is at y: blocks of size s standing on the wall, with gaps between. */
function battlements(x0, x1, y, s, line) {
  const n = Math.max(2, Math.round((x1 - x0) / (s * 2))), step = (x1 - x0 - s) / (n - 1);
  for (let i = 0; i < n; i++) { const x = x0 + i * step; g.fillRect(x, y - s, s, s + .5); if (line) g.strokeRect(x, y - s, s, s); }
}
/** The lowest ground (largest y) under something w wide at x, so a building on a slope stands on the hill instead of floating. */
function groundUnder(top, x, w) { let y = 0; for (let d = 0; d <= w; d += 2) y = Math.max(y, top(x + d)); return y; }
function fillRidge(base, amps, col, hi) {
  if (!LAYER_GROUND) LAYER_GROUND = { base, amps };
  g.fillStyle = col; g.beginPath(); g.moveTo(0, VIEW_H);
  for (let x = 0; x <= LW; x += 6) g.lineTo(x, ridge(base, amps, x));
  g.lineTo(LW, VIEW_H); g.fill();
  if (hi) { g.strokeStyle = hi; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= LW; x += 6) g.lineTo(x, ridge(base, amps, x) + 1.5); g.stroke(); }
}
function wrapAt(x, fn) { fn(x); if (x < 120) fn(x + LW); if (x > LW - 120) fn(x - LW); }
function pineShape(x, y, h, c1, c2, snow, outline) {
  const w = h * .38;
  g.fillStyle = "#4a3020"; g.fillRect(x - h * .04, y - h * .16, h * .08, h * .16);
  for (let i = 0; i < 4; i++) {
    const ww = w * (1 - i * .2), yy = y - h * .12 - i * h * .19, top = yy - h * .32;
    if (outline) { g.fillStyle = outline; g.beginPath(); g.moveTo(x - ww - 1.5, yy + 1.5); g.lineTo(x + ww + 1.5, yy + 1.5); g.lineTo(x, top - 2); g.fill(); }
    g.fillStyle = c1; g.beginPath(); g.moveTo(x - ww, yy); g.lineTo(x + ww, yy); g.lineTo(x, top); g.fill();
    g.fillStyle = c2; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + ww, yy); g.lineTo(x, top); g.fill();
    if (snow) { g.fillStyle = snow; g.beginPath(); g.moveTo(x - ww * .55, yy - h * .14); g.quadraticCurveTo(x, yy - h * .08, x + ww * .55, yy - h * .14); g.lineTo(x, top); g.fill(); }
  }
}
function leafTree(x, y, h, cols, outline) {
  g.fillStyle = "#4a3020"; g.fillRect(x - h * .05, y - h * .5, h * .1, h * .5);
  const blobs = [[0, -.62, .3], [-.22, -.52, .22], [.22, -.5, .22], [-.1, -.8, .2], [.14, -.75, .2]];
  if (outline) { g.fillStyle = outline; blobs.forEach(([dx, dy, r]) => { g.beginPath(); g.arc(x + dx * h, y + dy * h, r * h + 2, 0, 7); g.fill(); }); }
  blobs.forEach(([dx, dy, r], i) => { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(x + dx * h, y + dy * h, r * h, 0, 7); g.fill(); });
  g.fillStyle = "rgba(255,255,255,.18)"; g.beginPath(); g.arc(x - h * .06, y - h * .72, h * .12, 0, 7); g.fill();
}
function village(x, y, s, lit, roof, wall) {
  const houses = [[0, 22, 18], [22, 18, 14], [38, 26, 16], [62, 20, 13]];
  houses.forEach(([dx, w, h]) => {
    const hx = x + dx * s, hw = w * s, hh = h * s;
    g.fillStyle = wall; g.fillRect(hx, y - hh, hw, hh);
    g.fillStyle = roof; g.beginPath(); g.moveTo(hx - 2, y - hh); g.lineTo(hx + hw / 2, y - hh - hw * .45); g.lineTo(hx + hw + 2, y - hh); g.fill();
    g.fillStyle = lit; for (let i = 0; i < Math.floor(w / 9); i++) g.fillRect(hx + (3 + i * 8) * s, y - hh + 5 * s, 3 * s, 4 * s);
  });
  // kerk
  const cx = x + 90 * s;
  g.fillStyle = wall; g.fillRect(cx, y - 30 * s, 12 * s, 30 * s); g.fillRect(cx + 12 * s, y - 16 * s, 22 * s, 16 * s);
  g.fillStyle = roof; g.beginPath(); g.moveTo(cx - 1, y - 30 * s); g.lineTo(cx + 6 * s, y - 52 * s); g.lineTo(cx + 12 * s + 1, y - 30 * s); g.fill();
  g.beginPath(); g.moveTo(cx + 12 * s, y - 16 * s); g.lineTo(cx + 23 * s, y - 26 * s); g.lineTo(cx + 34 * s, y - 16 * s); g.fill();
  g.fillStyle = lit; g.fillRect(cx + 4 * s, y - 24 * s, 4 * s, 6 * s);
  g.fillRect(cx + 6 * s - .5, y - 58 * s, 1.2, 7 * s); g.fillRect(cx + 4 * s, y - 56 * s, 5 * s, 1.2);
}
const LAYERS = {};
function getLayers(theme) {
  if (LAYERS[theme]) return LAYERS[theme];
  const R = rng(theme === "bos" ? 4242 : 777);
  const out = {};
  if (theme === "bos") {
    out.clouds = layerCanvas(() => {
      for (let i = 0; i < 9; i++) {
        const cx = i * LW / 9 + R() * 80, cy = 50 + R() * 110, s = .7 + R() * .7;
        wrapAt(cx, x => {
          const puffs = [[0, 0, 22], [24, -10, 26], [50, -2, 20], [70, 4, 15], [-20, 6, 15]];
          g.fillStyle = "#a9c8e2"; puffs.forEach(([dx, dy, r]) => { g.beginPath(); g.arc(x + dx * s, cy + dy * s + 5, r * s + 2, 0, 7); g.fill(); });
          g.fillStyle = "#ffffff"; puffs.forEach(([dx, dy, r]) => { g.beginPath(); g.arc(x + dx * s, cy + dy * s, r * s, 0, 7); g.fill(); });
          g.fillStyle = "#dcebf6"; g.fillRect(x - 34 * s, cy + 8 * s, 120 * s, 10 * s);
        });
      }
    });
    out.far = layerCanvas(() => {
      const a = [[38, 2, 1], [22, 5, 2], [9, 11, 0]];
      fillRidge(265, a, "#8fb6cf", "#b8d6e6");
      g.fillStyle = "#7ea7c2"; for (let x = 0; x < LW; x += 14) { const y = ridge(265, a, x); g.fillRect(x, y + 14 + R() * 30, 6, 2); }
    });
    out.mid = layerCanvas(() => {
      const a = [[24, 3, 4], [12, 7, 1], [5, 17, 2]];
      fillRidge(310, a, "#6aa05a", "#8cc46e");
      for (let i = 0; i < 2; i++) { const vx = 200 + i * 760; village(vx, ridge(310, a, vx + 60) + 6, 1, "#ffe7a8", "#b5453a", "#f1e6d6"); }
      for (let x = 0; x < LW; x += 22) {
        if (x % 760 > 180 && x % 760 < 340) continue;
        const r = R(); if (r < .3) continue; const y = ridge(310, a, x) + 8;
        wrapAt(x, xx => r < .7 ? pineShape(xx, y, 40 + r * 30, "#3f7d47", "#2f6539") : leafTree(xx, y, 40 + r * 20, ["#e08a2e", "#f2b53c", "#c9562b"]));
      }
    });
    out.near = layerCanvas(() => {
      const a = [[16, 4, 2], [9, 9, 5]];
      fillRidge(372, a, "#3f7a45");
      for (let x = 0; x < LW; x += 34) {
        const r = R(), y = ridge(372, a, x) + 10;
        wrapAt(x, xx => r < .55 ? pineShape(xx, y, 80 + r * 50, "#2d6338", "#21502b", null, "#173220") : leafTree(xx, y, 80 + r * 30, ["#d9742a", "#eaa635", "#b44a25", "#e9c04a"], "#3b1e0e"));
      }
      g.fillStyle = "#2e6a37"; for (let x = 0; x < LW; x += 18) { const y = ridge(372, a, x) + 14; g.beginPath(); g.arc(x, y, 12 + R() * 8, Math.PI, 0); g.fill(); }
    });
  } else if (theme === "sneeuw") {
    out.far = layerCanvas(() => {
      const a = [[46, 2, 2], [26, 5, 1], [10, 13, 4]];
      fillRidge(280, a, "#3a5689");
      g.fillStyle = "#c9d8f0"; g.beginPath();
      for (let x = 0; x <= LW; x += 6) g.lineTo(x, ridge(280, a, x));
      for (let x = LW; x >= 0; x -= 6) { const y = ridge(280, a, x); g.lineTo(x, y + Math.max(2, (262 - y) * .55) + Math.sin(x * .09) * 3); }
      g.fill();
    });
    out.mid = layerCanvas(() => {
      const a = [[22, 3, 1], [10, 8, 3]];
      fillRidge(330, a, "#a8bfe0", "#e4eefb");
      village(520, ridge(330, a, 580) + 6, 1, "#ffd27a", "#3b4660", "#c9d3e6");
      village(1180, ridge(330, a, 1240) + 6, .9, "#ffd27a", "#3b4660", "#c9d3e6");
      for (let x = 0; x < LW; x += 20) {
        if ((x > 480 && x < 660) || (x > 1150 && x < 1320)) continue;
        const r = R(); if (r < .35) continue; const y = ridge(330, a, x) + 8;
        wrapAt(x, xx => pineShape(xx, y, 34 + r * 30, "#2a4a5e", "#203a4c", "#e8f0fb"));
      }
    });
    out.near = layerCanvas(() => {
      const a = [[14, 4, 3], [8, 10, 1]];
      fillRidge(380, a, "#dfe9f7", "#ffffff");
      g.fillStyle = "#c7d7ee"; for (let x = 0; x < LW; x += 26) { const y = ridge(380, a, x) + 18; g.beginPath(); g.ellipse(x, y, 20, 4, 0, 0, 7); g.fill(); }
      for (let x = 0; x < LW; x += 40) {
        const r = R(), y = ridge(380, a, x) + 10; if (r < .25) continue;
        wrapAt(x, xx => pineShape(xx, y, 80 + r * 50, "#1f4152", "#173444", "#f4f8ff", "#0f2230"));
      }
    });
  }
  else if (theme === "stad") {
    // Kirchberg: moderne torens met verlichte ramen
    out.far = layerCanvas(() => {
      for (let x = 10; x < LW - 40; x += 60 + R() * 70) {
        const w = 26 + R() * 34, h = 70 + R() * 100, y = 300;
        g.fillStyle = "#43527a"; g.fillRect(x, y - h, w, h + 60); g.fillStyle = "#56668f"; g.fillRect(x, y - h, w * .35, h + 60);
        g.fillStyle = "rgba(255,226,150,.85)"; for (let wy = y - h + 6; wy < y + 40; wy += 8) for (let wx = x + 4; wx < x + w - 4; wx += 7) if (R() < .4) g.fillRect(wx, wy, 3, 4);
        if (R() < .3) { g.fillStyle = "#ff5a5a"; g.fillRect(x + w / 2 - 1, y - h - 6, 2, 6); }
      }
    });
    // de oude stad op de rotsen, met de rode brug en de torens van de kathedraal
    out.mid = layerCanvas(() => {
      const a = [[14, 3, 1], [8, 7, 2]];
      fillRidge(345, a, "#6e6a5c");
      g.fillStyle = "#5b5849"; for (let x = 0; x < LW; x += 9) g.fillRect(x, ridge(345, a, x) + 10 + R() * 40, 5, 2);
      for (let x = 0; x < LW; x += 30) {
        if (x > 280 && x < 700) continue;
        const y = ridge(345, a, x) + 4, h = 34 + R() * 26, w = 26;
        g.fillStyle = ["#e9e0cf", "#d8c9b0", "#cfd6dc", "#e6d2bf"][Math.floor(R() * 4)]; g.fillRect(x, y - h, w, h);
        g.fillStyle = "#3c4150"; g.beginPath(); g.moveTo(x - 2, y - h); g.lineTo(x + w / 2, y - h - 16); g.lineTo(x + w + 2, y - h); g.fill();
        g.fillStyle = "#f4f8ff"; g.fillRect(x - 1, y - h - 2, w + 2, 2);
        g.fillStyle = "#ffd27a"; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if (R() < .7) g.fillRect(x + 5 + i * 11, y - h + 8 + j * 12, 5, 6);
      }
      // de rode brug over het dal
      g.fillStyle = "#3a3846"; g.fillRect(280, 330, 420, 150);
      g.fillStyle = "#c4302b"; g.fillRect(270, 286, 440, 10);
      for (let i = 0; i < 3; i++) { const bx = 330 + i * 130; g.beginPath(); g.moveTo(bx, 296); g.lineTo(bx + 34, 420); g.lineTo(bx + 46, 420); g.lineTo(bx + 80, 296); g.lineTo(bx + 66, 296); g.lineTo(bx + 40, 390); g.lineTo(bx + 14, 296); g.fill(); }
      g.fillStyle = "rgba(255,230,160,.9)"; for (let x = 275; x < 705; x += 12) g.fillRect(x, 283, 2, 3);
      // kathedraal
      const cx = 1100, cy = ridge(345, a, 1100) + 6;
      g.fillStyle = "#cbbf9f"; g.fillRect(cx, cy - 60, 90, 60);
      [[cx - 6, 110], [cx + 40, 90], [cx + 84, 110]].forEach(([tx, h]) => { g.fillStyle = "#cbbf9f"; g.fillRect(tx, cy - h, 12, h); g.fillStyle = "#4f5f5a"; g.beginPath(); g.moveTo(tx - 2, cy - h); g.lineTo(tx + 6, cy - h - 34); g.lineTo(tx + 14, cy - h); g.fill(); });
      g.fillStyle = "#ffd27a"; g.fillRect(cx + 38, cy - 40, 14, 18);
    });
    // kale bomen met lichtjes en slingers tussen de palen
    out.near = layerCanvas(() => {
      fillRidge(400, [[6, 5, 1]], "#2f2c40");
      for (let x = 20; x < LW; x += 90 + R() * 60) {
        const y = 404, h = 70 + R() * 30;
        g.strokeStyle = "#241f2c"; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke();
        g.lineWidth = 2.5; for (let i = 0; i < 6; i++) { const by = y - h * .45 - i * h * .09, d = (i % 2 ? 1 : -1) * (18 + R() * 16); g.beginPath(); g.moveTo(x, by); g.lineTo(x + d, by - 16 - R() * 10); g.stroke(); }
        for (let i = 0; i < 14; i++) { g.fillStyle = ["#ffe08a", "#ffffff", "#ffcf6a"][i % 3]; g.beginPath(); g.arc(x + (R() - .5) * 60, y - h * .5 - R() * h * .55, 1.6, 0, 7); g.fill(); }
      }
      for (let x = 0; x < LW; x += 160) {
        g.fillStyle = "#1e1a26"; g.fillRect(x, 300, 4, 110);
        g.strokeStyle = "#1e1a26"; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 2, 302); g.quadraticCurveTo(x + 82, 334, x + 162, 302); g.stroke();
        for (let i = 1; i < 12; i++) { const t = i / 12, lx = x + 2 + t * 160, ly = 302 + Math.sin(t * Math.PI) * 16; g.fillStyle = ["#ff6b6b", "#ffd25e", "#59c28a", "#5aa8ff"][i % 4]; g.beginPath(); g.arc(lx, ly + 3, 2.2, 0, 7); g.fill(); }
      }
    });
  }
  return LAYERS[theme] = out;
}
/* ---------- Scenes of the other regions: North Pole, Tirol (Alps) and Norway (fjord) ---------- */
function chaletShape(x, y, s, wall, roof) {
  g.fillStyle = wall; g.fillRect(x, y - 22 * s, 30 * s, 22 * s);
  g.fillStyle = "rgba(0,0,0,.18)"; for (let i = 1; i < 5; i++) g.fillRect(x, y - 22 * s + i * 4.4 * s, 30 * s, 1);
  g.fillStyle = roof; g.beginPath(); g.moveTo(x - 6 * s, y - 20 * s); g.lineTo(x + 15 * s, y - 34 * s); g.lineTo(x + 36 * s, y - 20 * s); g.fill();
  g.fillStyle = "#f4f8ff"; g.beginPath(); g.moveTo(x - 6 * s, y - 20 * s); g.lineTo(x + 15 * s, y - 34 * s); g.lineTo(x + 36 * s, y - 20 * s); g.lineTo(x + 15 * s, y - 30 * s); g.fill();
  g.fillStyle = "#ffd27a"; g.fillRect(x + 5 * s, y - 15 * s, 5 * s, 5 * s); g.fillRect(x + 20 * s, y - 15 * s, 5 * s, 5 * s);
}
const SCENES = new Set(["pole", "alps", "fjord", "polder", "grachten", "duinen", "adriatic", "oldtown", "falls", "smaland", "highlands", "ardeche", "grotte", "laguna", "venezia", "burano", "verona", "dolomiti", "costa", "barcelona", "vespre", "guell", "montserrat", "faroe", "ocean", "reykjavik", "geysir", "fossar", "volcano", "glacier", "blackbeach", "cyclades", "athens", "olympia", "delphi", "meteora", "santorini", "ionian", "crete", "chianti", "pisa", "firenze", "lucca", "siena", "orcia", "saturnia", "maremma", "plouminou", "montstmichel", "locronan", "carnac", "granit", "pointeduraz", "saintmalo", "festnoz", "klodsby", "klodsland", "kobenhavn", "brobro", "monsklint", "vikinger", "skagen"]);
/** A small windmill in the background (sails do not turn there: the layer is drawn once). */
function farMill(x, y, s, body, sail) {
  g.fillStyle = body; g.beginPath(); g.moveTo(x - 6 * s, y); g.lineTo(x - 3 * s, y - 26 * s); g.lineTo(x + 3 * s, y - 26 * s); g.lineTo(x + 6 * s, y); g.fill();
  g.strokeStyle = sail; g.lineWidth = 1.6 * s; const a = (x * .37) % 1.6;
  for (let k = 0; k < 4; k++) { const b = a + k * Math.PI / 2; g.beginPath(); g.moveTo(x, y - 26 * s); g.lineTo(x + Math.cos(b) * 18 * s, y - 26 * s + Math.sin(b) * 18 * s); g.stroke(); }
}
/** Cave paintings in the style of the Chauvet Cave: animals in charcoal outline and red ochre, hand stencils and dots.
 *  Drawn freely in code (a simple likeness of the style, not a copy of one painting). */
function caveArt(kind, x, y) {
  const coal = "rgba(30,22,18,.85)", ochre = "rgba(150,52,30,.8)";
  g.save(); g.lineCap = "round"; g.lineJoin = "round";
  const animal = (col, body, head, legs) => { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); body(); g.stroke(); g.beginPath(); head(); g.stroke(); g.lineWidth = 2.4; legs.forEach(([lx, ly, ex, ey]) => { g.beginPath(); g.moveTo(x + lx, y + ly); g.lineTo(x + ex, y + ey); g.stroke(); }); };
  if (kind === "horses") {
    // four horses' heads, one above the other
    for (let i = 0; i < 4; i++) { const hx = x + i * 10, hy = y - 46 + i * 22;
      g.strokeStyle = coal; g.lineWidth = 3; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(hx + 18, hy - 14, hx + 34, hy - 6); g.quadraticCurveTo(hx + 46, hy, hx + 44, hy + 8); g.quadraticCurveTo(hx + 30, hy + 12, hx + 16, hy + 8); g.stroke();
      g.fillStyle = "rgba(30,22,18,.35)"; g.beginPath(); g.ellipse(hx + 26, hy + 2, 12, 5, -.15, 0, 7); g.fill();
      g.lineWidth = 2; for (let m = 0; m < 5; m++) { g.beginPath(); g.moveTo(hx + 4 + m * 4, hy - 4 - m); g.lineTo(hx + 2 + m * 4, hy - 10 - m); g.stroke(); }
      g.fillStyle = coal; g.beginPath(); g.arc(hx + 32, hy - 2, 1.6, 0, 7); g.fill(); }
  } else if (kind === "lions") {
    // cave lions, no mane, hunting together
    for (let i = 0; i < 3; i++) { const lx = x + i * 26 - 20, ly = y + i * 6;
      g.strokeStyle = coal; g.lineWidth = 3; g.beginPath(); g.moveTo(lx, ly); g.quadraticCurveTo(lx + 30, ly - 12, lx + 60, ly - 6); g.quadraticCurveTo(lx + 74, ly - 10, lx + 78, ly); g.quadraticCurveTo(lx + 72, ly + 8, lx + 62, ly + 6); g.stroke();
      g.beginPath(); g.moveTo(lx, ly); g.quadraticCurveTo(lx - 12, ly + 4, lx - 14, ly + 16); g.stroke();
      g.lineWidth = 2; g.beginPath(); g.moveTo(lx + 8, ly + 6); g.lineTo(lx + 6, ly + 22); g.moveTo(lx + 52, ly + 4); g.lineTo(lx + 54, ly + 22); g.stroke(); }
  } else if (kind === "mammoth") {
    animal(coal, () => { g.moveTo(x - 40, y + 20); g.quadraticCurveTo(x - 36, y - 40, x, y - 42); g.quadraticCurveTo(x + 30, y - 44, x + 34, y - 10); },
      () => { g.moveTo(x + 34, y - 10); g.quadraticCurveTo(x + 46, y + 10, x + 40, y + 30); g.moveTo(x + 30, y + 2); g.quadraticCurveTo(x + 50, y + 4, x + 54, y - 8); },
      [[-34, 18, -34, 40], [-20, 22, -20, 42], [16, 18, 16, 40], [26, 14, 26, 38]]);
  } else if (kind === "rhino") {
    animal(coal, () => { g.moveTo(x - 40, y); g.quadraticCurveTo(x - 10, y - 26, x + 30, y - 14); g.quadraticCurveTo(x + 44, y - 8, x + 50, y + 4); g.moveTo(x - 40, y); g.quadraticCurveTo(x - 4, y + 20, x + 40, y + 10); },
      () => { g.moveTo(x + 46, y); g.quadraticCurveTo(x + 66, y - 18, x + 72, y - 40); g.moveTo(x + 40, y - 8); g.quadraticCurveTo(x + 48, y - 20, x + 52, y - 28); },
      [[-30, 8, -32, 26], [-14, 12, -14, 28], [20, 12, 22, 28], [32, 10, 34, 26]]);
  } else if (kind === "bear") {
    animal(ochre, () => { g.moveTo(x - 36, y + 10); g.quadraticCurveTo(x - 30, y - 26, x + 4, y - 24); g.quadraticCurveTo(x + 26, y - 22, x + 34, y - 6); g.moveTo(x - 36, y + 10); g.lineTo(x + 30, y + 12); },
      () => { g.moveTo(x + 34, y - 6); g.quadraticCurveTo(x + 50, y - 10, x + 52, y); g.quadraticCurveTo(x + 46, y + 6, x + 34, y + 4); g.moveTo(x + 36, y - 10); g.lineTo(x + 38, y - 16); },
      [[-28, 10, -28, 28], [-12, 12, -12, 28], [14, 12, 14, 28], [26, 12, 26, 28]]);
  } else if (kind === "hands") {
    // hand stencils: a hand held against the rock with red paint blown around it
    for (let i = 0; i < 3; i++) { const hx = x + i * 36 - 30, hy = y - 10 + (i % 2) * 22;
      const gr = g.createRadialGradient(hx, hy, 4, hx, hy, 26); gr.addColorStop(0, "rgba(150,52,30,.75)"); gr.addColorStop(1, "rgba(150,52,30,0)");
      g.fillStyle = gr; g.fillRect(hx - 26, hy - 30, 52, 56);
      g.fillStyle = "#c2a882"; g.beginPath(); g.ellipse(hx, hy + 4, 8, 9, 0, 0, 7); g.fill();
      [[-7, -6, -.5], [-3, -10, -.15], [1, -11, 0], [5, -9, .2], [9, -1, .9]].forEach(([fx, fy, a]) => { g.save(); g.translate(hx + fx, hy + fy); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 2.2, 7, 0, 0, 7); g.fill(); g.restore(); }); }
  } else if (kind === "dots") {
    // big red dots: palms pressed against the rock with red paint
    g.fillStyle = ochre; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(x - 30 + (i % 5) * 16 + (i % 2) * 5, y - 20 + Math.floor(i / 5) * 18, 6, 7, 0, 0, 7); g.fill(); }
  }
  g.restore();
}
/** Tuscany: a cypress, tall and thin like a green flame. */
function tuscanCypress(x, y, h, col = "#2e4e2a") {
  g.fillStyle = col; g.beginPath(); g.moveTo(x, y - h); g.quadraticCurveTo(x + h * .2, y - h * .45, x + h * .08, y); g.lineTo(x - h * .08, y); g.quadraticCurveTo(x - h * .2, y - h * .45, x, y - h); g.fill();
}
/** Tuscany: an olive tree, grey-green and round, on a twisted trunk. */
function tuscanOlive(x, y, k) {
  g.fillStyle = "#6a5a44"; g.fillRect(x - 2 * k, y - 12 * k, 4 * k, 12 * k);
  g.fillStyle = "#8a9a6a"; g.beginPath(); g.ellipse(x, y - 18 * k, 16 * k, 10 * k, 0, 0, 7); g.fill();
  g.fillStyle = "#a4b284"; g.beginPath(); g.ellipse(x - 4 * k, y - 21 * k, 8 * k, 5 * k, 0, 0, 7); g.fill();
}
/** Tuscany in spring: a little fruit tree in blossom, white or pink. */
function tuscanBlossom(x, y, col) {
  g.fillStyle = "#6a5040"; g.fillRect(x - 2, y - 14, 4, 14);
  g.fillStyle = col; g.beginPath(); g.arc(x - 7, y - 20, 9, 0, 7); g.arc(x + 6, y - 22, 10, 0, 7); g.arc(x, y - 29, 9, 0, 7); g.fill();
  g.fillStyle = "rgba(220,120,150,.55)"; for (let i = 0; i < 6; i++) g.fillRect(x - 10 + i * 4, y - 30 + (i % 3) * 6, 2, 2);
}
/** Tuscany: an umbrella pine, a flat green crown on a long bare trunk. */
function tuscanPine(x, y, h) {
  g.fillStyle = "#6a4a32"; g.fillRect(x - 2, y - h, 4, h);
  g.fillStyle = "#3e6a32"; g.beginPath(); g.ellipse(x, y - h, h * .55, h * .16, 0, 0, 7); g.fill();
  g.fillStyle = "#527e40"; g.beginPath(); g.ellipse(x - h * .1, y - h - h * .06, h * .3, h * .08, 0, 0, 7); g.fill();
}
/** Tuscany: a house with a low roof of red-brown tiles; `tower` adds the little square tower of an old farm. */
function tuscanHouse(x, y, w, h, col, tower) {
  g.fillStyle = col; g.fillRect(x, y - h, w, h);
  if (tower) { g.fillRect(x + w * .6, y - h - 14, w * .3, 14); g.fillStyle = "#b8583a"; g.fillRect(x + w * .58, y - h - 16, w * .34, 3); }
  g.fillStyle = "#b8583a"; g.beginPath(); g.moveTo(x - 3, y - h); g.lineTo(x + w / 2, y - h - 7); g.lineTo(x + w + 3, y - h); g.fill();
  g.fillStyle = "rgba(60,40,30,.55)"; for (let i = 0; i < Math.floor(w / 12); i++) g.fillRect(x + 4 + i * 12, y - h + 5, 4, 5);
}
/** Brittany: a house of grey granite with a steep roof of dark slate, a chimney at each end and blue shutters; `hall` makes
    it the long village hall of the fest-noz. */
function bretonHouse(x, y, w, h, hall) {
  g.fillStyle = "#8e8a82"; g.fillRect(x, y - h, w, h);
  g.fillStyle = "#3e4450"; g.beginPath(); g.moveTo(x - 3, y - h); g.lineTo(x + w * .2, y - h - h * .6); g.lineTo(x + w * .8, y - h - h * .6); g.lineTo(x + w + 3, y - h); g.fill();
  g.fillStyle = "#7a766e"; g.fillRect(x + 2, y - h - h * .6 - 6, 5, 8); g.fillRect(x + w - 7, y - h - h * .6 - 6, 5, 8);
  const n = Math.max(1, Math.floor(w / (hall ? 16 : 14)));
  for (let i = 0; i < n; i++) { const wx = x + 4 + i * (w - 8) / n; g.fillStyle = "#2a3a4a"; g.fillRect(wx + 2, y - h + 5, 5, 6); g.fillStyle = "#3a6ab0"; g.fillRect(wx, y - h + 5, 2, 6); g.fillRect(wx + 7, y - h + 5, 2, 6); }
}
function getSceneLayers(scene) {
  if (LAYERS[scene]) return LAYERS[scene];
  const R = rng({ pole: 9001, alps: 9002, fjord: 9003, polder: 9004, grachten: 9005, duinen: 9006, adriatic: 9007, oldtown: 9008, falls: 9009, smaland: 9010, highlands: 9011, ardeche: 9012, grotte: 9013, laguna: 9014, venezia: 9015, burano: 9016, verona: 9017, dolomiti: 9018, costa: 9019, barcelona: 9020, guell: 9021, montserrat: 9022, vespre: 9020, faroe: 9031, ocean: 9032, reykjavik: 9033, geysir: 9034, fossar: 9035, volcano: 9036, glacier: 9037, blackbeach: 9038, cyclades: 9041, athens: 9042, olympia: 9043, delphi: 9044, meteora: 9045, santorini: 9046, ionian: 9047, crete: 9048, chianti: 9051, pisa: 9052, firenze: 9053, lucca: 9054, siena: 9055, orcia: 9056, saturnia: 9057, maremma: 9058, plouminou: 9061, montstmichel: 9062, locronan: 9063, carnac: 9064, granit: 9065, pointeduraz: 9066, saintmalo: 9067, festnoz: 9068, klodsby: 9071, klodsland: 9072, kobenhavn: 9073, brobro: 9074, monsklint: 9075, vikinger: 9076, skagen: 9077 }[scene] || 1), out = {};
  if (scene === "pole") {
    // ice floes and icebergs far away
    out.far = layerCanvas(() => {
      g.fillStyle = "#9fc2de"; g.fillRect(0, 300, LW, 200);
      for (let x = 0; x < LW; x += 70 + R() * 90) {
        const w = 50 + R() * 90, h = 30 + R() * 60, y = 304;
        g.fillStyle = "#cfe4f5"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * .2, y - h * .8); g.lineTo(x + w * .45, y - h); g.lineTo(x + w * .7, y - h * .6); g.lineTo(x + w, y); g.fill();
        g.fillStyle = "#a9cbe6"; g.beginPath(); g.moveTo(x + w * .45, y - h); g.lineTo(x + w * .7, y - h * .6); g.lineTo(x + w, y); g.lineTo(x + w * .5, y); g.fill();
      }
      g.fillStyle = "rgba(255,255,255,.35)"; for (let x = 0; x < LW; x += 18) g.fillRect(x, 306 + R() * 20, 10, 1.5);
    });
    // Santa's village: red houses with snowy roofs, warm windows and candy-cane poles
    out.mid = layerCanvas(() => {
      const a = [[12, 3, 1], [6, 8, 2]];
      fillRidge(338, a, "#dbe8f6", "#ffffff");
      for (let x = 30; x < LW - 60; x += 64 + R() * 50) {
        const y = ridge(338, a, x + 20) + 6, w = 34 + R() * 16, h = 22 + R() * 10;
        g.fillStyle = ["#b8372f", "#a52f2a", "#2f6a4a"][Math.floor(R() * 3)]; g.fillRect(x, y - h, w, h);
        g.fillStyle = "#f4f8ff"; g.beginPath(); g.moveTo(x - 4, y - h); g.lineTo(x + w / 2, y - h - w * .42); g.lineTo(x + w + 4, y - h); g.fill();
        g.fillStyle = "#ffd27a"; g.fillRect(x + 6, y - h + 7, 6, 6); g.fillRect(x + w - 12, y - h + 7, 6, 6);
        if (R() < .4) { g.fillStyle = "#e9e3d6"; g.fillRect(x + w - 2, y + 2, 3, -38); for (let i = 0; i < 6; i++) { g.fillStyle = "#d33"; g.fillRect(x + w - 2, y - 36 + i * 6, 3, 3); } }
      }
      // the big tree in the middle of the village
      pineShape(760, ridge(338, a, 760) + 8, 120, "#1f5a3a", "#174a2f", "#f4f8ff");
      for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#ffd25e" : "#ff6b6b"; g.beginPath(); g.arc(760 + (R() - .5) * 60 * (1 - i / 18), ridge(338, a, 760) - 10 - i * 6, 2, 0, 7); g.fill(); }
    });
    out.near = layerCanvas(() => {
      const a = [[14, 4, 2], [8, 9, 4]];
      fillRidge(386, a, "#e6effa", "#ffffff");
      g.fillStyle = "#c9dbef"; for (let x = 0; x < LW; x += 30) { const y = ridge(386, a, x) + 16; g.beginPath(); g.ellipse(x, y, 22, 4, 0, 0, 7); g.fill(); }
      for (let x = 0; x < LW; x += 60) { const r = R(), y = ridge(386, a, x) + 10; if (r < .45) continue; wrapAt(x, xx => pineShape(xx, y, 60 + r * 40, "#1f4152", "#173444", "#f4f8ff", "#0f2230")); }
    });
  } else if (scene === "alps") {
    // high, sharp peaks with snow caps
    out.far = layerCanvas(() => {
      const pts = []; let x = -40; while (x < LW + 80) { pts.push([x, 120 + R() * 90]); x += 70 + R() * 90; pts.push([x, 230 + R() * 50]); x += 50 + R() * 60; }
      g.fillStyle = "#5b6f9e"; g.beginPath(); g.moveTo(0, VIEW_H); pts.forEach(([px, py]) => g.lineTo(px, py)); g.lineTo(LW, VIEW_H); g.fill();
      g.fillStyle = "#4b5d88"; for (let i = 0; i < pts.length - 1; i += 2) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1]; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x1 + 10, VIEW_H); g.fill(); }
      g.fillStyle = "#eef4fc";
      for (let i = 0; i < pts.length; i += 2) {
        const [px, py] = pts[i], prev = pts[i - 1] || [px - 60, py + 90], next = pts[i + 1] || [px + 60, py + 90];
        const k = .38; g.beginPath(); g.moveTo(px, py);
        g.lineTo(px + (next[0] - px) * k, py + (next[1] - py) * k); g.lineTo(px + (next[0] - px) * k * .5, py + (next[1] - py) * k * .7);
        g.lineTo(px, py + (next[1] - py) * k * .9); g.lineTo(px + (prev[0] - px) * k * .5, py + (prev[1] - py) * k * .7);
        g.lineTo(px + (prev[0] - px) * k, py + (prev[1] - py) * k); g.fill();
      }
    });
    // slopes with chalets, an onion-dome church and the cable car
    out.mid = layerCanvas(() => {
      const a = ALPS_RIDGE;
      fillRidge(330, a, "#c3d4ec", "#f2f7fd");
      const left = ALPS_PEAK.left, peak = ALPS_PEAK.x, right = ALPS_PEAK.right;
      g.fillStyle = "#7185aa"; g.beginPath();
      g.moveTo(left, alpsGroundY(left)); g.lineTo(peak, ALPS_PEAK.y); g.lineTo(right, alpsGroundY(right));
      g.lineTo(right, VIEW_H); g.lineTo(left, VIEW_H); g.closePath(); g.fill();
      g.fillStyle = "#52678f"; g.beginPath();
      g.moveTo(peak, ALPS_PEAK.y); g.lineTo(right, alpsGroundY(right)); g.lineTo(peak + 100, VIEW_H); g.closePath(); g.fill();
      g.fillStyle = "#d2dfef"; g.beginPath();
      g.moveTo(peak, ALPS_PEAK.y); g.lineTo(peak - 42, ALPS_PEAK.y + 25); g.lineTo(peak - 19, ALPS_PEAK.y + 22);
      g.lineTo(peak + 2, ALPS_PEAK.y + 37); g.lineTo(peak + 23, ALPS_PEAK.y + 22);
      g.lineTo(peak + 52, ALPS_PEAK.y + 31); g.lineTo(peak + 77, ALPS_PEAK.y + 48); g.closePath(); g.fill();

      const cableLeft = alpsGroundY(ALPS_CABLEWAY.left) - 26;
      const cableRight = alpsGroundY(ALPS_CABLEWAY.right) - 26;
      g.strokeStyle = "#2a2f3c"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(ALPS_CABLEWAY.left, cableLeft); g.lineTo(ALPS_CABLEWAY.right, cableRight); g.stroke();
      ALPS_CABLEWAY.supports.forEach(x => {
        const t = (x - ALPS_CABLEWAY.left) / (ALPS_CABLEWAY.right - ALPS_CABLEWAY.left);
        const top = alpsCableY(t) + 2, ground = alpsGroundY(x);
        g.strokeStyle = "#394454"; g.lineWidth = 3; g.lineCap = "round";
        g.beginPath(); g.moveTo(x - 10, ground); g.lineTo(x - 4, top); g.lineTo(x + 4, top); g.lineTo(x + 10, ground); g.stroke();
        g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 7, ground - (ground - top) * .55); g.lineTo(x + 7, ground - (ground - top) * .55); g.stroke();
        g.fillStyle = "#303b4e"; g.fillRect(x - 7, top - 2, 14, 4);
        g.fillStyle = "#cbd8e8"; g.fillRect(x - 12, ground - 2, 24, 3);
      });
      function station(x, ground, width) {
        const wallTop = ground - 18;
        g.fillStyle = "#765238"; g.fillRect(x - width / 2, wallTop, width, 18);
        g.fillStyle = "#4a3024"; g.beginPath(); g.moveTo(x - width / 2 - 4, wallTop); g.lineTo(x, ground - 27); g.lineTo(x + width / 2 + 4, wallTop); g.closePath(); g.fill();
        g.fillStyle = "#cbd8e8"; g.beginPath(); g.moveTo(x - width / 2 - 4, wallTop); g.lineTo(x, ground - 27); g.lineTo(x + width / 2 + 4, wallTop); g.lineTo(x + width / 2, wallTop + 3); g.lineTo(x, ground - 23); g.lineTo(x - width / 2, wallTop + 3); g.closePath(); g.fill();
        g.fillStyle = "#ffe7a8"; g.fillRect(x - width / 2 + 6, wallTop + 7, 7, 6); g.fillRect(x + width / 2 - 13, wallTop + 7, 7, 6);
      }
      station(ALPS_CABLEWAY.left, alpsGroundY(ALPS_CABLEWAY.left), 34);
      station(ALPS_CABLEWAY.right, alpsGroundY(ALPS_CABLEWAY.right), 44);
      for (let x = 820; x < LW - 60; x += 46 + R() * 40) chaletShape(x, ridge(330, a, x + 15) + 6, .9 + R() * .3, "#8a5a34", "#4a2f22");
      for (let x = 140; x < 600; x += 70 + R() * 50) chaletShape(x, ridge(330, a, x + 15) + 6, .8, "#9a6338", "#4a2f22");
      const cx = 1250, cy = ridge(330, a, 1256) + 6;
      g.fillStyle = "#f1ece0"; g.fillRect(cx, cy - 46, 12, 46); g.fillRect(cx + 12, cy - 22, 26, 22);
      g.fillStyle = "#4a6a3a"; g.beginPath(); g.ellipse(cx + 6, cy - 52, 8, 9, 0, 0, 7); g.fill(); g.fillRect(cx + 5, cy - 66, 2, 8);
      g.fillStyle = "#4a2f22"; g.beginPath(); g.moveTo(cx + 10, cy - 22); g.lineTo(cx + 25, cy - 32); g.lineTo(cx + 40, cy - 22); g.fill();
      for (let x = 0; x < LW; x += 24) { if ((x > 100 && x < 620) || (x > 800 && x < 1320)) continue; const r = R(); if (r < .4) continue; wrapAt(x, xx => pineShape(xx, ridge(330, a, x) + 8, 30 + r * 26, "#2a4a5e", "#203a4c", "#e8f0fb")); }
    });
    out.near = layerCanvas(() => {
      const a = [[14, 4, 3], [8, 10, 1]];
      fillRidge(384, a, "#dfe9f7", "#ffffff");
      for (let x = 0; x < LW; x += 38) { const r = R(), y = ridge(384, a, x) + 10; if (r < .3) continue; wrapAt(x, xx => pineShape(xx, y, 80 + r * 50, "#1f4152", "#173444", "#f4f8ff", "#0f2230")); }
    });
  } else if (scene === "fjord") {
    // steep mountain walls on both sides of a calm fjord
    out.far = layerCanvas(() => {
      const a = [[60, 2, 2], [34, 5, 1], [12, 11, 3]];
      fillRidge(250, a, "#2c3a5e");
      g.fillStyle = "#dfe8f5"; g.beginPath();
      for (let x = 0; x <= LW; x += 6) g.lineTo(x, ridge(250, a, x));
      for (let x = LW; x >= 0; x -= 6) { const y = ridge(250, a, x); g.lineTo(x, y + Math.max(3, (220 - y) * .5)); }
      g.fill();
      // the water: dark, with the reflection of the snowy tops
      g.fillStyle = "#18264a"; g.fillRect(0, 330, LW, 200);
      g.fillStyle = "rgba(200,220,255,.18)"; for (let x = 0; x < LW; x += 10) { const y = 2 * 330 - ridge(250, a, x); if (y > 332) g.fillRect(x, 332 + (y - 332) * .25, 8, 1.5); }
      g.fillStyle = "rgba(255,255,255,.25)"; for (let x = 0; x < LW; x += 26) g.fillRect(x + R() * 10, 340 + R() * 50, 14, 1);
    });
    // red fishermen's cabins (rorbuer) on stilts along the shore, and little boats
    out.mid = layerCanvas(() => {
      const a = [[10, 3, 1], [6, 7, 2]];
      fillRidge(352, a, "#cdd9ec", "#f4f8ff");
      for (let x = 40; x < LW - 50; x += 80 + R() * 70) {
        const y = 346, w = 34 + R() * 10;
        g.fillStyle = "#3a2a22"; for (let i = 0; i < 4; i++) g.fillRect(x + 3 + i * (w - 6) / 3, y - 2, 2, 14);
        g.fillStyle = "#b2322a"; g.fillRect(x, y - 24, w, 22);
        g.fillStyle = "#f4f8ff"; g.beginPath(); g.moveTo(x - 4, y - 24); g.lineTo(x + w / 2, y - 40); g.lineTo(x + w + 4, y - 24); g.fill();
        g.fillStyle = "#ffd27a"; g.fillRect(x + 6, y - 17, 6, 6); g.fillRect(x + w - 12, y - 17, 6, 6);
        if (R() < .5) { const bx = x + w + 14; g.fillStyle = "#e9e3d6"; g.beginPath(); g.moveTo(bx, 356); g.lineTo(bx + 30, 356); g.lineTo(bx + 24, 364); g.lineTo(bx + 6, 364); g.fill(); g.fillStyle = "#3a2a22"; g.fillRect(bx + 14, 330, 2, 26); }
      }
    });
    out.near = layerCanvas(() => {
      const a = [[14, 4, 3], [8, 10, 1]];
      fillRidge(384, a, "#dfe9f7", "#ffffff");
      for (let x = 0; x < LW; x += 36) { const r = R(), y = ridge(384, a, x) + 10; if (r < .25) continue; wrapAt(x, xx => pineShape(xx, y, 80 + r * 60, "#1a3a3a", "#132e2e", "#f4f8ff", "#0b1c1c")); }
    });
  }
  else if (scene === "polder") {
    // flat polder to the horizon: distant windmills and a church tower, frosty fields with ditches
    out.far = layerCanvas(() => {
      g.fillStyle = "#b9c6d6"; g.fillRect(0, 300, LW, 200);
      for (let x = 30; x < LW; x += 110 + R() * 120) farMill(x, 302, .9 + R() * .4, "#5a6474", "#5a6474");
      [[420, 46], [1180, 38]].forEach(([x, h]) => { g.fillStyle = "#6a7484"; g.fillRect(x, 302 - h, 10, h); g.beginPath(); g.moveTo(x - 2, 302 - h); g.lineTo(x + 5, 302 - h - 18); g.lineTo(x + 12, 302 - h); g.fill(); });
      g.fillStyle = "#c9d4e2"; g.fillRect(0, 300, LW, 3);
    });
    out.mid = layerCanvas(() => {
      g.fillStyle = "#dbe5ef"; g.fillRect(0, 330, LW, 200);
      g.strokeStyle = "#a9bccf"; g.lineWidth = 2; for (let y = 340; y < 420; y += 14) { g.beginPath(); g.moveTo(0, y); g.lineTo(LW, y + (y % 3) * 2); g.stroke(); }
      // the dike with a row of windmills, like Kinderdijk
      const a = [[6, 3, 1], [3, 9, 2]];
      fillRidge(328, a, "#cdd9e6", "#f4f8ff");
      for (let x = 60; x < LW; x += 150 + R() * 60) farMill(x, ridge(328, a, x) + 2, 1.9, "#3e4a3a", "#f1ece0");
      for (let x = 0; x < LW; x += 40) { const r = R(); if (r < .5) continue; g.fillStyle = "#6a5a48"; g.fillRect(x, ridge(328, a, x) - 14, 4, 14); g.fillStyle = "rgba(106,90,72,.6)"; g.beginPath(); g.arc(x + 2, ridge(328, a, x) - 18, 8, 0, 7); g.fill(); }
    });
    out.near = layerCanvas(() => {
      const a = [[6, 4, 2], [4, 9, 1]];
      fillRidge(392, a, "#e6effa", "#ffffff");
      // reeds along the ditch
      g.strokeStyle = "#b8a77a"; g.lineWidth = 1.5;
      for (let x = 0; x < LW; x += 5) { const y = ridge(392, a, x) + 6, h = 10 + R() * 18; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y - h); g.stroke(); }
    });
  } else if (scene === "grachten") {
    // canal houses with gables, the canal with reflections and houseboats, trees with lights
    out.far = layerCanvas(() => {
      let x = 0;
      while (x < LW) {
        const w = 34 + Math.floor(R() * 3) * 6, h = 90 + R() * 60, y = 330, v = Math.floor(R() * 3);
        g.fillStyle = ["#5a2e26", "#3a3e4a", "#6a4a32", "#4a2a2a", "#2e3a3a"][Math.floor(R() * 5)];
        g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h);
        if (v === 0) { const st = w / 6; [[0, 8], [st, 8], [st, 16], [2 * st, 16], [2 * st, 24], [4 * st, 24], [4 * st, 16], [5 * st, 16], [5 * st, 8], [w, 8], [w, 0]].forEach(([dx, dy]) => g.lineTo(x + dx, y - h - dy)); }
        else if (v === 1) { g.lineTo(x + w * .25, y - h); g.lineTo(x + w * .3, y - h - 20); g.lineTo(x + w * .7, y - h - 20); g.lineTo(x + w * .75, y - h); g.lineTo(x + w, y - h); }
        else { g.quadraticCurveTo(x + 2, y - h - 18, x + w / 2, y - h - 24); g.quadraticCurveTo(x + w - 2, y - h - 18, x + w, y - h); }
        g.lineTo(x + w, y); g.closePath(); g.fill();
        g.strokeStyle = "#f4f8ff"; g.lineWidth = 1.5; g.stroke();
        for (let r = 0; r < Math.floor(h / 22); r++) for (let c = 0; c < 2; c++) { g.fillStyle = R() < .55 ? "#ffd88a" : "#22283a"; g.fillRect(x + 6 + c * (w / 2 - 2), y - h + 8 + r * 22, 8, 12); }
        x += w + 2;
      }
    });
    out.mid = layerCanvas(() => {
      g.fillStyle = "#1a2a4a"; g.fillRect(0, 330, LW, 200);
      g.fillStyle = "rgba(255,216,138,.35)"; for (let x = 0; x < LW; x += 9) if (R() < .5) g.fillRect(x, 334 + R() * 40, 5, 1.5);
      for (let x = 80; x < LW; x += 260 + R() * 120) {
        g.fillStyle = "#3a5a3a"; g.fillRect(x, 336, 90, 14); g.fillStyle = "#6a4a32"; g.fillRect(x + 10, 322, 60, 14); g.fillStyle = "#ffd88a"; g.fillRect(x + 18, 326, 8, 6); g.fillRect(x + 44, 326, 8, 6);
      }
      // a bridge with lights
      [500, 1240].forEach(bx => { g.fillStyle = "#4a4250"; g.beginPath(); g.moveTo(bx, 330); g.quadraticCurveTo(bx + 70, 300, bx + 140, 330); g.lineTo(bx + 140, 340); g.lineTo(bx + 110, 340); g.quadraticCurveTo(bx + 70, 316, bx + 30, 340); g.lineTo(bx, 340); g.fill(); g.fillStyle = "#ffe08a"; for (let i = 0; i < 9; i++) { const t = i / 8; g.beginPath(); g.arc(bx + t * 140, 330 - Math.sin(t * Math.PI) * 30 + 6, 2, 0, 7); g.fill(); } });
    });
    out.near = layerCanvas(() => {
      for (let x = 20; x < LW; x += 120 + R() * 80) {
        const y = 404, h = 80 + R() * 30;
        g.strokeStyle = "#241f2c"; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke();
        g.lineWidth = 2.5; for (let i = 0; i < 6; i++) { const by2 = y - h * .45 - i * h * .09, d = (i % 2 ? 1 : -1) * (18 + R() * 16); g.beginPath(); g.moveTo(x, by2); g.lineTo(x + d, by2 - 16 - R() * 10); g.stroke(); }
        for (let i = 0; i < 12; i++) { g.fillStyle = ["#ffe08a", "#ffffff"][i % 2]; g.beginPath(); g.arc(x + (R() - .5) * 60, y - h * .5 - R() * h * .5, 1.6, 0, 7); g.fill(); }
      }
    });
  } else if (scene === "duinen") {
    // the sea far away (with a lighthouse), dunes with marram grass, and pines
    out.far = layerCanvas(() => {
      g.fillStyle = "#6a8aaa"; g.fillRect(0, 290, LW, 200);
      g.fillStyle = "rgba(255,255,255,.4)"; for (let x = 0; x < LW; x += 20) g.fillRect(x + R() * 10, 296 + R() * 30, 12, 1.5);
      const lx = 980; for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#f4f1ea" : "#c8323a"; g.fillRect(lx, 290 - (i + 1) * 12, 10, 12); } g.fillStyle = "#ffe8a0"; g.fillRect(lx + 1, 212, 8, 6);
    });
    out.mid = layerCanvas(() => {
      const a = [[22, 3, 1], [14, 7, 2], [6, 15, 3]];
      fillRidge(330, a, "#e2d2a8", "#f4f8ff");
      g.strokeStyle = "#8a9a5a"; g.lineWidth = 1.2; for (let x = 0; x < LW; x += 7) { const y = ridge(330, a, x) + 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y - 8 - R() * 6); g.stroke(); }
    });
    out.near = layerCanvas(() => {
      const a = [[12, 4, 3], [7, 10, 1]];
      fillRidge(386, a, "#ece0bc", "#f8fbff");
      for (let x = 0; x < LW; x += 70) { const r = R(), y = ridge(386, a, x) + 10; if (r < .5) continue; wrapAt(x, xx => pineShape(xx, y, 70 + r * 50, "#2d5a3a", "#21482c", "#f4f8ff", "#173220")); }
    });
  }
  else if (scene === "smaland") {
    // Småland in summer: a blue lake, endless forest of pines and birches, red cottages with white corners
    out.far = layerCanvas(() => {
      fillRidge(262, [[44, 2, 1], [20, 6, 3], [9, 12, 2]], "#5a7a6a");
      g.fillStyle = "#2a6a9a"; g.fillRect(0, 300, LW, 200);
      g.fillStyle = "rgba(255,255,255,.45)"; for (let x = 0; x < LW; x += 18) g.fillRect(x + R() * 10, 304 + R() * 30, 10, 1.5);
      // the far shore: a dark line of spruce
      for (let x = 0; x < LW; x += 9) { const h = 14 + R() * 18; g.fillStyle = "#2a4a3a"; g.beginPath(); g.moveTo(x - 5, 300); g.lineTo(x, 300 - h); g.lineTo(x + 5, 300); g.fill(); }
    });
    out.mid = layerCanvas(() => {
      const a = [[12, 3, 1], [6, 8, 2]];
      fillRidge(338, a, "#5a9a4a", "#7ab85a");
      for (let x = 20; x < LW; x += 40 + R() * 46) {
        const y = ridge(338, a, x) + 6, r = R();
        if (r < .3) {
          // a red cottage with white corners and a white door
          const w = 34 + R() * 12, h = 22 + R() * 6;
          g.fillStyle = "#a8322a"; g.fillRect(x, y - h, w, h);
          g.fillStyle = "#f4f1ea"; g.fillRect(x, y - h, 3, h); g.fillRect(x + w - 3, y - h, 3, h); g.fillRect(x + 6, y - h + 6, 6, 6); g.fillRect(x + w - 12, y - h + 6, 6, 6); g.fillRect(x + w / 2 - 3, y - 12, 6, 12);
          g.fillStyle = "#3a3a3a"; g.beginPath(); g.moveTo(x - 4, y - h); g.lineTo(x + w / 2, y - h - 14); g.lineTo(x + w + 4, y - h); g.fill();
        } else if (r < .7) { pineShape(x, y + 4, 50 + R() * 40, "#2a5a3a", "#21482c", null, "#173220"); }
        else {
          // a birch: white trunk with black marks
          g.fillStyle = "#f4f1ea"; g.fillRect(x - 2, y - 46, 4, 46); g.fillStyle = "#2a2a2a"; for (let i = 0; i < 5; i++) g.fillRect(x - 2, y - 40 + i * 8, 2 + (i % 2) * 2, 1.5);
          g.fillStyle = "#6aa84a"; g.beginPath(); g.ellipse(x, y - 52, 13, 18, 0, 0, 7); g.fill(); g.fillStyle = "#8ac85a"; g.beginPath(); g.ellipse(x - 3, y - 56, 7, 10, 0, 0, 7); g.fill();
        }
      }
    });
    out.near = layerCanvas(() => {
      const a = [[10, 4, 2], [6, 9, 1]];
      fillRidge(392, a, "#6aa84a", "#8ac85a");
      for (let x = 0; x < LW; x += 7) { const y = ridge(392, a, x) + 4; g.strokeStyle = "#4a8a3a"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 5 - R() * 7); g.stroke();
        if (R() < .12) { g.fillStyle = ["#f5d23a", "#f4f4f0", "#9a5ad8", "#e8423a"][Math.floor(R() * 4)]; g.beginPath(); g.arc(x + 2, y - 8, 2, 0, 7); g.fill(); } }
    });
  }
  else if (scene === "ardeche") {
    // The Ardèche gorge: pale limestone cliffs, the green river and the Pont d'Arc, a stone arch the river cut through the rock
    out.far = layerCanvas(() => {
      const back = [[26, 2, 1], [12, 6, 2], [5, 15, 3]], front = [[18, 3, 2], [8, 9, 1]];
      fillRidge(236, back, "#cdbb94");
      fillRidge(268, front, "#bfa982");
      // layers in the limestone and green scrub on top
      g.fillStyle = "rgba(120,96,64,.28)";
      for (let y = 250; y < 312; y += 9) for (let x = 0; x < LW; x += 30) if (R() < .6) g.fillRect(x + R() * 10, y + R() * 3, 18 + R() * 20, 1.5);
      for (let x = 0; x < LW; x += 6) if (R() < .5) { g.fillStyle = R() < .5 ? "#6a7a3a" : "#5a6a32"; g.beginPath(); g.arc(x, ridge(236, back, x) + 3, 3 + R() * 3, 0, 7); g.fill(); }
      g.fillStyle = "#3a9a88"; g.fillRect(0, 312, LW, 200);
      g.fillStyle = "rgba(230,250,240,.45)"; for (let x = 0; x < LW; x += 20) g.fillRect(x + R() * 10, 316 + R() * 28, 10, 1.5);
      // the Pont d'Arc: a rock bridge with the river flowing under it (the hole shows the cliffs and river behind)
      const ax = 700, aw = 210, top = 214, foot = 318;
      g.fillStyle = "#c4ae86"; g.beginPath();
      g.moveTo(ax, foot); g.lineTo(ax + 6, top + 30); g.quadraticCurveTo(ax + 20, top - 4, ax + 80, top); g.quadraticCurveTo(ax + 150, top - 8, ax + aw - 10, top + 22); g.lineTo(ax + aw, foot); g.closePath();
      g.moveTo(ax + 40, foot); g.ellipse(ax + aw / 2 + 4, foot, aw / 2 - 36, 72, 0, Math.PI, 0); g.closePath();
      g.fill("evenodd");
      g.fillStyle = "rgba(110,86,56,.35)"; for (let y = top + 12; y < top + 32; y += 7) g.fillRect(ax + 14, y, aw - 30, 1.5);
      for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#6a7a3a" : "#5a6a32"; g.beginPath(); g.arc(ax + 20 + i * 11, top + 1 + Math.sin(i) * 3, 4, 0, 7); g.fill(); }
      g.fillStyle = "rgba(230,250,240,.5)"; g.fillRect(ax + 60, 322, 70, 1.5);
    });
    out.mid = layerCanvas(() => {
      const a = [[16, 3, 1], [8, 8, 2]], top = x => ridge(338, a, x);
      fillRidge(338, a, "#a4a85c", "#bcbc6a");
      for (let x = 30; x < LW; x += 70 + R() * 70) {
        const r = R(), w = 50 + R() * 40;
        if (r < .25) {
          // a lavender field: purple rows
          for (let i = 0; i < w; i += 6) { const y = top(x + i); g.fillStyle = "#8a62c0"; g.fillRect(x + i, y - 5, 4, 7); g.fillStyle = "#a882d8"; g.fillRect(x + i, y - 5, 4, 2); }
        } else if (r < .5) {
          // a sunflower field: yellow heads on green
          for (let i = 0; i < w; i += 5) { const y = top(x + i); g.fillStyle = "#5a7a32"; g.fillRect(x + i + 1, y - 7, 1.5, 7); g.fillStyle = "#f2c42a"; g.beginPath(); g.arc(x + i + 2, y - 8, 2.4, 0, 7); g.fill(); }
        } else if (r < .7) {
          // a vineyard: rows of green
          for (let i = 0; i < w; i += 8) { const y = top(x + i); g.fillStyle = "#4a6a2a"; g.beginPath(); g.ellipse(x + i + 3, y - 4, 4, 4, 0, 0, 7); g.fill(); }
        } else if (r < .85) {
          // an old village on the hill: stone houses with tiled roofs and a church tower
          const base = groundUnder(top, x, 80) + 4;
          for (let i = 0; i < 5; i++) { const hx = x + i * 15, hh = 16 + (i * 7) % 12; g.fillStyle = ["#d8c49a", "#cbb48a", "#e0cfa8"][i % 3]; g.fillRect(hx, base - hh, 16, hh); g.fillStyle = "#b8603a"; g.fillRect(hx - 1, base - hh - 3, 18, 4); g.fillStyle = "#5a4a3a"; g.fillRect(hx + 6, base - hh + 6, 3, 4); }
          g.fillStyle = "#cbb48a"; g.fillRect(x + 32, base - 44, 12, 44); g.fillStyle = "#b8603a"; g.beginPath(); g.moveTo(x + 30, base - 44); g.lineTo(x + 38, base - 54); g.lineTo(x + 46, base - 44); g.fill();
          g.fillStyle = "#5a4a3a"; g.fillRect(x + 36, base - 38, 4, 6);
        } else {
          const y = top(x) + 4; g.fillStyle = "#2a4a2a"; g.beginPath(); g.ellipse(x, y - 18, 5, 18, 0, 0, 7); g.fill();
        }
      }
    });
    out.near = layerCanvas(() => {
      const a = [[10, 4, 2], [6, 9, 1]];
      fillRidge(392, a, "#8e9a4a", "#a8b05a");
      for (let x = 0; x < LW; x += 7) { const y = ridge(392, a, x) + 4; g.strokeStyle = "#7a8a3a"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 5 - R() * 7); g.stroke();
        if (R() < .08) { g.fillStyle = ["#f2c42a", "#9a6ad8", "#f4f4f0"][Math.floor(R() * 3)]; g.beginPath(); g.arc(x + 2, y - 8, 2, 0, 7); g.fill(); } }
      for (let x = 20; x < LW; x += 60 + R() * 80) { const y = ridge(392, a, x) + 2; g.fillStyle = "#5a6a2a"; g.beginPath(); g.arc(x, y - 6, 9 + R() * 5, Math.PI, 0); g.fill(); }
    });
  }
  else if (scene === "laguna") {
    // the Venetian lagoon: flat water, low marsh islands, wooden channel poles, flamingos, Venice far away
    out.far = layerCanvas(() => {
      fillRidge(292, [[6, 2, 1], [3, 7, 2]], "#9ab0c0");
      // Venice on the horizon: towers and domes
      for (const vx of [380]) {
        g.fillStyle = "#8a98a8"; for (let i = 0; i < 14; i++) g.fillRect(vx + i * 9, 296 - 8 - (i * 7) % 12, 8, 14 + (i * 7) % 12);
        g.fillRect(vx + 50, 248, 9, 50); g.beginPath(); g.moveTo(vx + 48, 248); g.lineTo(vx + 54.5, 234); g.lineTo(vx + 61, 248); g.fill();
        g.beginPath(); g.arc(vx + 90, 286, 10, Math.PI, 0); g.fill();
      }
      g.fillStyle = "#3a8a96"; g.fillRect(0, 300, LW, 200);
      g.fillStyle = "rgba(230,250,250,.45)"; for (let x = 0; x < LW; x += 20) g.fillRect(x + R() * 10, 304 + R() * 30, 10, 1.5);
      // flamingos wading in the shallow water
      for (let x = 60; x < LW; x += 120 + R() * 160) for (let k = 0; k < 3 + R() * 4; k++) {
        const fx = x + k * 9 + R() * 4, fy = 318 + R() * 10;
        g.strokeStyle = "#e88a9a"; g.lineWidth = 1; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy - 9); g.stroke();
        g.fillStyle = "#f4a0b0"; g.beginPath(); g.ellipse(fx, fy - 11, 4, 2.5, 0, 0, 7); g.fill();
        g.strokeStyle = "#f4a0b0"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(fx + 3, fy - 12); g.quadraticCurveTo(fx + 6, fy - 18, fx + 4, fy - 20); g.stroke();
      }
      // groups of wooden poles that mark the channels
      for (let x = 30; x < LW; x += 90 + R() * 80) { g.fillStyle = "#6a5a48"; [0, 4, 8].forEach((d, i) => g.fillRect(x + d, 306 - (i === 1 ? 14 : 10), 2.5, 22)); }
    });
    out.mid = layerCanvas(() => {
      // low marsh islands (barene) with grass and the odd fisherman's hut
      const a = [[6, 3, 1], [3, 9, 2]];
      for (let x = 0; x < LW; x += 220 + R() * 140) {
        const w = 120 + R() * 120, y = 340;
        g.fillStyle = "#8a9a5a"; g.beginPath(); g.moveTo(x, y + 6); g.quadraticCurveTo(x + w / 2, y - 16, x + w, y + 6); g.fill();
        g.strokeStyle = "#6a7a3a"; g.lineWidth = 1; for (let i = 8; i < w - 8; i += 5) { g.beginPath(); g.moveTo(x + i, y + 2); g.lineTo(x + i + 1, y - 6 - R() * 6); g.stroke(); }
        if (R() < .5) { const hx = x + w * .4; g.fillStyle = "#7a5a3a"; g.fillRect(hx, y - 22, 3, 22); g.fillRect(hx + 22, y - 22, 3, 22); g.fillStyle = "#a07a4a"; g.fillRect(hx - 2, y - 36, 30, 14); g.fillStyle = "#c8a868"; g.beginPath(); g.moveTo(hx - 6, y - 36); g.lineTo(hx + 13, y - 50); g.lineTo(hx + 32, y - 36); g.fill(); }
      }
    });
    out.near = layerCanvas(() => {
      const a = [[8, 4, 2], [5, 9, 1]];
      fillRidge(396, a, "#d8c898", "#e8dab0");
      for (let x = 0; x < LW; x += 9) { const y = ridge(396, a, x) + 3; if (R() < .4) { g.strokeStyle = "#9aa060"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 6 - R() * 8); g.stroke(); } }
    });
  }
  else if (scene === "venezia" || scene === "burano") {
    // Venice (or Burano): the lagoon, rows of houses along the water, a bell tower, domes, gondolas
    const bur = scene === "burano";
    out.far = layerCanvas(() => {
      g.fillStyle = "#3a8a96"; g.fillRect(0, 300, LW, 200);
      g.fillStyle = "rgba(230,250,250,.4)"; for (let x = 0; x < LW; x += 20) g.fillRect(x + R() * 10, 306 + R() * 30, 10, 1.5);
      for (let x = 0; x < LW; x += 420) {
        // a bell tower (on Burano it leans: it really does) and domes
        g.save(); g.translate(x + 120, 300); if (bur) g.rotate(.06);
        g.fillStyle = bur ? "#d8c0a0" : "#b8584a"; g.fillRect(-8, -110, 16, 110);
        g.fillStyle = "#e8e0d0"; g.fillRect(-10, -122, 20, 12); g.fillStyle = bur ? "#a07a5a" : "#5a8a6a"; g.beginPath(); g.moveTo(-10, -122); g.lineTo(0, -150); g.lineTo(10, -122); g.fill();
        g.restore();
        if (!bur) { g.fillStyle = "#c8c0b0"; [[200, 18], [232, 22], [264, 18]].forEach(([dx, r]) => { g.beginPath(); g.arc(x + dx, 268, r, Math.PI, 0); g.fill(); g.fillRect(x + dx - r, 268, r * 2, 32); });
          // the long pink-and-white palace with arcades
          g.fillStyle = "#e8c8b8"; g.fillRect(x + 300, 262, 90, 38); g.fillStyle = "#c89a88"; for (let i = 0; i < 9; i++) g.fillRect(x + 304 + i * 10, 288, 6, 12); }
      }
    });
    out.mid = layerCanvas(() => {
      // houses straight out of the water: Venice in ochre and terracotta, Burano in bright colours
      const cols = bur ? ["#e84a4a", "#f2c42a", "#3a8ad8", "#4ab868", "#e87ab0", "#f28a2a", "#8a5ad8"] : ["#d8a868", "#c87858", "#e0c098", "#b86a4a", "#e8d0a8"];
      for (let x = 0; x < LW; ) {
        const w = 34 + R() * 26, h = 50 + R() * 50, y = 330;
        g.fillStyle = cols[Math.floor(R() * cols.length)]; g.fillRect(x, y - h, w, h);
        g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(x + w - 3, y - h, 3, h);
        g.fillStyle = "#b8584a"; g.fillRect(x - 2, y - h - 4, w + 4, 5);
        g.fillStyle = "#3a3a42"; for (let wy = y - h + 10; wy < y - 14; wy += 18) for (let wx = x + 6; wx < x + w - 8; wx += 12) { g.fillRect(wx, wy, 6, 10); if (!bur) { g.beginPath(); g.arc(wx + 3, wy, 3, Math.PI, 0); g.fill(); } }
        if (R() < .3) { g.fillStyle = "#6a5a48"; g.fillRect(x + w / 2 - 1, y - 2, 2, 14); }
        x += w + (R() < .25 ? 30 + R() * 40 : 0);
      }
      g.fillStyle = "#3a8a96"; g.fillRect(0, 330, LW, 200);
      g.fillStyle = "rgba(230,250,250,.4)"; for (let x = 0; x < LW; x += 16) g.fillRect(x + R() * 8, 334 + R() * 20, 8, 1.5);
      // gondolas on the water
      for (let x = 80; x < LW; x += 260 + R() * 200) { g.fillStyle = "#1d1d26"; g.beginPath(); g.moveTo(x, 338); g.quadraticCurveTo(x + 30, 346, x + 60, 338); g.quadraticCurveTo(x + 64, 330, x + 66, 326); g.lineTo(x + 58, 340); g.quadraticCurveTo(x + 30, 350, x + 2, 340); g.fill(); }
    });
    out.near = layerCanvas(() => {
      const a = [[4, 4, 2], [2, 9, 1]];
      fillRidge(398, a, "#9a9284", "#b0a898");
    });
  }
  else if (scene === "verona") {
    // Verona: cypress hills, a tall brick tower, terracotta roofs and the Roman Arena
    out.far = layerCanvas(() => {
      const a = [[20, 2, 1], [10, 6, 2]];
      fillRidge(262, a, "#8aa06a");
      for (let x = 10; x < LW; x += 18 + R() * 30) { const y = ridge(262, a, x) + 6; g.fillStyle = "#2a4a2a"; g.beginPath(); g.ellipse(x, y - 12, 3.5, 12, 0, 0, 7); g.fill(); }
      for (const tx of [260]) { g.fillStyle = "#b86a4a"; g.fillRect(tx, 200, 16, 120); g.fillStyle = "#e8d8c0"; g.fillRect(tx - 2, 190, 20, 12); g.fillStyle = "#b86a4a"; g.beginPath(); g.moveTo(tx - 2, 190); g.lineTo(tx + 8, 172); g.lineTo(tx + 18, 190); g.fill(); }
    });
    out.mid = layerCanvas(() => {
      // terracotta roofs
      for (let x = 0; x < LW; x += 30 + R() * 20) { const h = 30 + R() * 40, w = 30 + R() * 22; g.fillStyle = ["#e0c8a0", "#d8b088", "#e8d8b8"][Math.floor(R() * 3)]; g.fillRect(x, 340 - h, w, h); g.fillStyle = "#b8603a"; g.fillRect(x - 2, 340 - h - 6, w + 4, 7); }
      // the Arena: a huge oval of pink stone with rows of arches
      for (const ax of [520]) {
        const w = 420, top = 236;
        g.fillStyle = "#d8a88a"; g.beginPath(); g.moveTo(ax, 340); g.lineTo(ax, top + 14); g.quadraticCurveTo(ax + w / 2, top - 10, ax + w, top + 14); g.lineTo(ax + w, 340); g.fill();
        g.fillStyle = "#8a5a48";
        for (let row = 0; row < 3; row++) for (let i = 0; i < 18; i++) {
          const wx = ax + 10 + i * 22.5, wy = top + 24 + row * 30;
          g.beginPath(); g.moveTo(wx, wy + 20); g.lineTo(wx, wy + 6); g.arc(wx + 7, wy + 6, 7, Math.PI, 0); g.lineTo(wx + 14, wy + 20); g.fill();
        }
        g.fillStyle = "rgba(255,240,220,.35)"; g.fillRect(ax, top + 16, w, 3); g.fillRect(ax, top + 50, w, 2); g.fillRect(ax, top + 80, w, 2);
      }
    });
    out.near = layerCanvas(() => {
      const a = [[6, 4, 2], [3, 9, 1]];
      fillRidge(396, a, "#a89a84", "#c0b49c");
    });
  }
  else if (scene === "dolomiti") {
    // the Dolomites: pale, jagged towers of rock with a pink glow, green meadows and larch forests
    out.far = layerCanvas(() => {
      // The towers of rock stand on a broad base of scree and larch forest that runs down behind the meadows (the
      // middle layer starts at about 306), so the mountains never float above the hills.
      const foot = 410;
      g.fillStyle = "#d8c8c8";
      for (let x = -40; x < LW; x += 70 + R() * 60) {
        const h = 120 + R() * 110, w = 40 + R() * 50, base = 300;
        g.beginPath(); g.moveTo(x - 12, foot); g.lineTo(x, base);
        for (let i = 0; i <= 6; i++) g.lineTo(x + w * i / 6 + (R() - .5) * 8, base - h * (i % 2 ? .85 + R() * .15 : .6 + R() * .2) * (i === 0 || i === 6 ? .3 : 1));
        g.lineTo(x + w, base); g.lineTo(x + w + 12, foot); g.closePath(); g.fill();
      }
      // the three peaks, side by side
      const tx = 700; g.fillStyle = "#e0cccc";
      [[0, 150, 30], [36, 190, 36], [80, 160, 30]].forEach(([dx, h, w]) => { g.beginPath(); g.moveTo(tx + dx - 10, foot); g.lineTo(tx + dx, 300); g.lineTo(tx + dx + w * .2, 300 - h); g.lineTo(tx + dx + w * .7, 300 - h + 6); g.lineTo(tx + dx + w, 300); g.lineTo(tx + dx + w + 10, foot); g.closePath(); g.fill(); });
      // the pink glow of sunset and the dark lines of the cliffs: only on the rock, never on the sky
      g.globalCompositeOperation = "source-atop";
      g.fillStyle = "rgba(240,150,165,.3)"; g.fillRect(0, 0, LW, 300);
      g.strokeStyle = "rgba(120,100,110,.35)"; g.lineWidth = 1.2; for (let x = 0; x < LW; x += 11) { g.beginPath(); g.moveTo(x, 300); g.lineTo(x + 2, 200 + R() * 60); g.stroke(); }
      g.globalCompositeOperation = "source-over";
      // the foot of the mountains, all along: grey scree slopes, then dark larch forest further down
      const scree = [[14, 3, 1], [7, 9, 3]], wood = [[10, 4, 2], [6, 11, 4]];
      g.fillStyle = "#b9a8ac"; g.beginPath(); g.moveTo(0, foot); for (let x = 0; x <= LW; x += 6) g.lineTo(x, ridge(292, scree, x)); g.lineTo(LW, foot); g.fill();
      g.strokeStyle = "rgba(120,100,110,.25)"; g.lineWidth = 1; for (let x = 0; x < LW; x += 9) { const y = ridge(292, scree, x); g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x + 5, y + 16 + R() * 10); g.stroke(); }
      g.fillStyle = "#4f7a52"; g.beginPath(); g.moveTo(0, foot); for (let x = 0; x <= LW; x += 6) g.lineTo(x, ridge(312, wood, x)); g.lineTo(LW, foot); g.fill();
      for (let x = 0; x < LW; x += 9 + R() * 8) { const y = ridge(312, wood, x) + 3; pineShape(x, y, 14 + R() * 10, "#46704a", "#3c6440", null, "#2c4a30"); }
    });
    out.mid = layerCanvas(() => {
      const a = [[16, 3, 1], [8, 8, 2]];
      fillRidge(330, a, "#5a9a4a", "#7ab85a");
      for (let x = 0; x < LW; x += 12 + R() * 22) { const y = ridge(330, a, x) + 6; pineShape(x, y, 34 + R() * 28, "#3a6a3a", "#2e5a30", null, "#1e3a20"); }
      // an alpine meadow in front of the forest: the cows graze here (it is this layer's ground for them)
      const m = [[5, 3, 1], [3, 8, 2]];
      fillRidge(354, m, "#78b456", "#94cc6a");
      LAYER_GROUND = { base: 354, amps: m };
      for (let x = 0; x < LW; x += 9) { const y = ridge(354, m, x) + 5 + R() * 10; if (R() < .25) { g.fillStyle = ["#f4f4f0", "#f5d23a", "#9a5ad8"][Math.floor(R() * 3)]; g.fillRect(x, y, 2, 2); } }
    });
    out.near = layerCanvas(() => {
      const a = [[10, 4, 2], [6, 9, 1]];
      fillRidge(392, a, "#6aaa4a", "#8ac85a");
      for (let x = 0; x < LW; x += 7) { const y = ridge(392, a, x) + 4; if (R() < .15) { g.fillStyle = ["#f4f4f0", "#f5d23a", "#9a5ad8", "#e8423a"][Math.floor(R() * 4)]; g.beginPath(); g.arc(x + 2, y - 6, 2, 0, 7); g.fill(); } }
    });
  }
  else if (scene === "costa") {
    // the Costa Brava: a deep blue sea with white sails, rocky headlands with pines, a white village with a church
    out.far = layerCanvas(() => {
      fillRidge(262, [[40, 2, 1], [18, 6, 2]], "#8aa0b8");
      g.fillStyle = "#1e8ac0"; g.fillRect(0, 300, LW, 200);
      g.fillStyle = "rgba(255,255,255,.5)"; for (let x = 0; x < LW; x += 16) g.fillRect(x + R() * 10, 306 + R() * 40, 10, 1.5);
      // white sails on the horizon
      for (let x = 60; x < LW; x += 180 + R() * 200) { const s = .6 + R() * .5, y = 312 + R() * 14; g.fillStyle = "#f6f6f2"; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 30 * s); g.lineTo(x + 16 * s, y - 2); g.closePath(); g.fill(); g.fillStyle = "#e8e2d8"; g.fillRect(x - 10 * s, y - 1, 26 * s, 3); }
    });
    out.mid = layerCanvas(() => {
      // rocky headlands that drop into the sea, with umbrella pines; a white village with a bell tower in between
      const a = [[22, 2, 1], [12, 5, 2], [6, 11, 3]];
      g.fillStyle = "#b8865a"; g.beginPath(); g.moveTo(0, VIEW_H);
      for (let x = 0; x <= LW; x += 6) { const h = Math.max(0, Math.sin(x / LW * Math.PI * 4)); g.lineTo(x, 352 - h * 54 + ridge(0, a, x) * .3); }
      g.lineTo(LW, VIEW_H); g.fill();
      for (let x = 10; x < LW; x += 26 + R() * 30) { const h = Math.max(0, Math.sin(x / LW * Math.PI * 4)); if (h < .35) continue; const y = 352 - h * 54 + 6;
        g.fillStyle = "#6a4a30"; g.fillRect(x - 1.5, y - 22, 3, 18); g.fillStyle = "#3a6a32"; g.beginPath(); g.ellipse(x, y - 24, 16, 7, 0, 0, 7); g.fill(); g.fillStyle = "#4a7a3a"; g.beginPath(); g.ellipse(x - 3, y - 26, 10, 4, 0, 0, 7); g.fill(); }
      for (const vx of [380, 1150]) {
        // the village stands on its own green hill by the sea, never in the water
        g.fillStyle = "#b8865a"; g.beginPath(); g.moveTo(vx - 90, 372); g.quadraticCurveTo(vx - 40, 300, vx + 80, 296); g.quadraticCurveTo(vx + 200, 300, vx + 250, 372); g.closePath(); g.fill();
        g.fillStyle = "#7a9a52"; g.beginPath(); g.moveTo(vx - 70, 340); g.quadraticCurveTo(vx - 30, 302, vx + 80, 299); g.quadraticCurveTo(vx + 190, 302, vx + 230, 340); g.quadraticCurveTo(vx + 80, 318, vx - 70, 340); g.fill();
        for (let i = 0; i < 9; i++) { const hx = vx + i * 18 - 10 * (i % 3), hy = 318 - (i % 4) * 5 - (i > 2 && i < 7 ? 6 : 0); g.fillStyle = "#f6f2ea"; g.fillRect(hx, hy - 16, 18, 22); g.fillStyle = "#c8583a"; g.fillRect(hx - 1, hy - 18, 20, 3); g.fillStyle = "#3a6aa8"; g.fillRect(hx + 6, hy - 10, 4, 6); }
        g.fillStyle = "#efe6d4"; g.fillRect(vx + 70, 250, 18, 60); g.fillStyle = "#3a2a1a"; g.fillRect(vx + 75, 258, 8, 10); g.fillStyle = "#c8583a"; g.beginPath(); g.moveTo(vx + 68, 250); g.lineTo(vx + 79, 234); g.lineTo(vx + 90, 250); g.fill();
      }
    });
    out.near = layerCanvas(() => {
      const a = [[8, 4, 2], [4, 9, 1]];
      fillRidge(392, a, "#e8d6ae", "#f6e8c8");
    });
  }
  else if (scene === "barcelona" || scene === "vespre") {
    // Barcelona: the hills of Collserola with the church on Tibidabo, the towers of the Sagrada Família above
    // the city blocks (with their cut-off corners), Gaudí's wavy houses and palm trees along the avenue
    out.far = layerCanvas(() => {
      const a = [[30, 2, 1], [14, 6, 2]];
      fillRidge(250, a, "#8a9a88");
      // Tibidabo: a church on the highest hill
      const tx = 980, ty = ridge(250, a, tx) + 4; g.fillStyle = "#d8cfc0"; g.fillRect(tx - 12, ty - 26, 24, 26); g.fillRect(tx - 4, ty - 44, 8, 18); g.beginPath(); g.arc(tx, ty - 46, 5, 0, 7); g.fill();
      // the city below the hills, pale and dense
      for (let x = 0; x < LW; x += 10 + R() * 12) { const h = 14 + R() * 30; g.fillStyle = ["#e0cdb0", "#d6c2a4", "#e8d8c0"][Math.floor(R() * 3)]; g.fillRect(x, 306 - h, 12, h + 20); }
    });
    out.mid = layerCanvas(() => {
      // the Sagrada Família: a cluster of tall spires with rounded tops, still with a crane beside it.
      // There is only one, so it is drawn once per layer (the layer is wider than any screen)
      for (const sx of [300]) {
        const towers = [[-58, 120], [-38, 160], [-18, 196], [4, 232], [26, 196], [46, 160], [66, 120]];
        g.fillStyle = "#c8b28a";
        towers.forEach(([dx, h]) => { const x = sx + dx, w = h > 200 ? 16 : 12; g.beginPath(); g.moveTo(x - w / 2, 340); g.lineTo(x - w / 2 + 2, 340 - h + 20); g.quadraticCurveTo(x, 340 - h - 8, x + w / 2 - 2, 340 - h + 20); g.lineTo(x + w / 2, 340); g.fill(); });
        // holes in the spires and the coloured fruit on top
        towers.forEach(([dx, h]) => { const x = sx + dx; g.fillStyle = "#8a7656"; for (let y = 340 - h + 34; y < 320; y += 14) g.fillRect(x - 1.5, y, 3, 6);
          g.fillStyle = ["#e8423a", "#f2c42a", "#4ab868", "#d4d4cc"][Math.floor(R() * 4)]; g.beginPath(); g.arc(x, 340 - h - 6, 4, 0, 7); g.fill(); });
        g.fillStyle = "#b89e76"; g.fillRect(sx - 70, 290, 140, 50);
        g.fillStyle = "#8a7656"; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(sx - 56 + i * 26, 340); g.lineTo(sx - 56 + i * 26, 312); g.arc(sx - 48 + i * 26, 312, 8, Math.PI, 0); g.lineTo(sx - 40 + i * 26, 340); g.fill(); }
        // the crane: the church is still being built (since 1882!)
        g.strokeStyle = "#e8b83a"; g.lineWidth = 3; g.beginPath(); g.moveTo(sx + 104, 340); g.lineTo(sx + 104, 100); g.moveTo(sx + 50, 104); g.lineTo(sx + 170, 104); g.stroke();
        g.lineWidth = 1; g.beginPath(); g.moveTo(sx + 140, 104); g.lineTo(sx + 140, 160); g.stroke();
      }
      // city blocks with cut-off corners and little balconies, around it
      for (let x = 0; x < LW; x += 42 + R() * 18) { if (x > 210 && x < 400) continue;
        const h = 54 + R() * 30, w = 40; g.fillStyle = ["#e6d2b4", "#dcc6a6", "#ead9c2", "#d8b892"][Math.floor(R() * 4)];
        g.beginPath(); g.moveTo(x, 344); g.lineTo(x, 344 - h); g.lineTo(x + w, 344 - h); g.lineTo(x + w, 344); g.fill();
        g.fillStyle = "#5a4a3a"; for (let wy = 344 - h + 8; wy < 336; wy += 14) for (let wx = x + 5; wx < x + w - 6; wx += 11) { g.fillRect(wx, wy, 5, 8); g.fillRect(wx - 1, wy + 8, 7, 1.5); } }
    });
    out.near = layerCanvas(() => {
      // palm trees along the avenue
      g.fillStyle = "#cfc0a6"; g.fillRect(0, 396, LW, 40);
      for (let x = 40; x < LW; x += 150 + R() * 60) { g.strokeStyle = "#8a6a42"; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 400); g.quadraticCurveTo(x + 6, 340, x - 2, 300); g.stroke();
        g.strokeStyle = "#2e7a3a"; g.lineWidth = 4; for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6; g.beginPath(); g.moveTo(x - 2, 300); g.quadraticCurveTo(x - 2 + Math.cos(a) * 22, 290 + Math.sin(a) * 8, x - 2 + Math.cos(a) * 40, 306 + Math.sin(a) * 20); g.stroke(); } }
    });
  }
  else if (scene === "guell") {
    // Park Güell: high on the hill above Barcelona. The city and the sea far below (with the Sagrada Família),
    // the two gatehouses that look like gingerbread, the long wavy bench covered in broken tiles, and the columns
    out.far = layerCanvas(() => {
      g.fillStyle = "#4a9ad0"; g.fillRect(0, 270, LW, 200);
      g.fillStyle = "rgba(255,255,255,.45)"; for (let x = 0; x < LW; x += 18) g.fillRect(x + R() * 10, 273 + R() * 8, 8, 1.2);
      // the city stands on land: a strip of beach and land between the sea and the houses
      g.fillStyle = "#e8d8b0"; g.fillRect(0, 284, LW, 4); g.fillStyle = "#c8b48a"; g.fillRect(0, 288, LW, 200);
      for (let x = 0; x < LW; x += 6 + R() * 8) { const h = 6 + R() * 16; g.fillStyle = ["#e0cdb0", "#d6c2a4", "#ecdcc4"][Math.floor(R() * 3)]; g.fillRect(x, 300 - h, 7, h + 30); }
      // the Sagrada Família, small in the distance
      for (const sx of [520]) { g.fillStyle = "#b8a27e"; [[-12, 40], [-6, 52], [0, 62], [6, 52], [12, 40]].forEach(([dx, h]) => g.fillRect(sx + dx - 2, 300 - h, 4, h)); }
    });
    out.mid = layerCanvas(() => {
      const a = [[14, 3, 1], [7, 8, 2]];
      fillRidge(332, a, "#c8a878", "#dcc094");
      for (const gx of [200, 960]) {
        // a gingerbread gatehouse: brown stone, a white wavy roof like icing, a tall tower with a chequered top and a cross
        const y = ridge(332, a, gx + 30) + 4;
        g.fillStyle = "#a8743e"; g.fillRect(gx, y - 54, 60, 54);
        g.fillStyle = "#f6f2ea"; g.beginPath(); g.moveTo(gx - 6, y - 50); for (let i = 0; i <= 6; i++) g.quadraticCurveTo(gx - 6 + i * 12 - 6, y - 70 - (i % 2) * 8, gx - 6 + i * 12, y - 54); g.lineTo(gx + 66, y - 50); g.fill();
        g.fillStyle = "#5a8ad0"; for (let i = 0; i < 6; i++) g.fillRect(gx + 4 + i * 9, y - 60, 5, 4);
        g.fillStyle = "#3a2a1a"; g.fillRect(gx + 24, y - 26, 12, 26);
        g.fillStyle = "#b8844e"; g.fillRect(gx + 64, y - 96, 14, 96);
        g.fillStyle = "#f4f4f0"; g.fillRect(gx + 62, y - 110, 18, 14); g.fillStyle = "#3a6ab8"; for (let i = 0; i < 4; i++) g.fillRect(gx + 62 + (i % 2) * 9, y - 110 + Math.floor(i / 2) * 7, 9, 7);
        g.strokeStyle = "#f4f4f0"; g.lineWidth = 3; g.beginPath(); g.moveTo(gx + 71, y - 110); g.lineTo(gx + 71, y - 126); g.moveTo(gx + 64, y - 118); g.lineTo(gx + 78, y - 118); g.stroke();
      }
      // the long wavy bench with its broken-tile mosaic, on top of the hall of columns
      for (const bx of [480]) { const y = ridge(332, a, bx) + 4;
        g.fillStyle = "#e0d4bc"; for (let i = 0; i < 8; i++) { g.fillRect(bx - 160 + i * 42, y - 52, 12, 52); }
        g.fillStyle = "#d8c8a8"; g.fillRect(bx - 170, y - 60, 330, 10);
        g.beginPath(); g.moveTo(bx - 170, y - 60); for (let x = -170; x <= 160; x += 4) g.lineTo(bx + x, y - 70 - Math.abs(Math.sin(x / 26)) * 10); g.lineTo(bx + 160, y - 60); g.fill();
        const tiles = ["#3a8ad8", "#f2c42a", "#e8423a", "#4ab868", "#f4f4f0", "#e87ab0"];
        for (let x = -168; x < 158; x += 5) { const top = y - 70 - Math.abs(Math.sin(x / 26)) * 10; for (let yy = top + 2; yy < y - 60; yy += 5) { g.fillStyle = tiles[Math.floor(R() * tiles.length)]; g.fillRect(bx + x, yy, 4, 4); } }
      }
    });
    out.near = layerCanvas(() => {
      const a = [[8, 4, 2], [4, 9, 1]];
      fillRidge(392, a, "#c8a46e", "#dcbc88");
      for (let x = 0; x < LW; x += 60 + R() * 70) { const y = ridge(392, a, x) + 4; g.fillStyle = "#4a6a3a"; g.beginPath(); g.ellipse(x, y - 8, 14, 9, 0, 0, 7); g.fill(); }
    });
  }
  else if (scene === "montserrat") {
    // Montserrat, the "sawn mountain": a wall of rounded rock fingers in pink-grey stone, the monastery on a ledge
    // halfway up, and the rack railway winding up to it
    out.far = layerCanvas(() => {
      const foot = 410;
      // back to front, each rock finger a little lighter on the left and in shadow on the right
      const fingers = [];
      for (let x = -30; x < LW; x += 18 + R() * 16) fingers.push([x, 110 + R() * 130 + Math.sin(x / 140) * 40, 18 + R() * 16, R()]);
      for (const [x, h, w, t] of fingers) {
        const top = 300 - h + w / 2;
        g.fillStyle = t < .5 ? "#c8aea0" : "#bea294";
        g.beginPath(); g.moveTo(x - 6, foot); g.lineTo(x, top); g.arc(x + w / 2, top, w / 2, Math.PI, 0); g.lineTo(x + w + 6, foot); g.closePath(); g.fill();
        g.fillStyle = "rgba(110,80,74,.22)"; g.beginPath(); g.moveTo(x + w * .55, foot); g.lineTo(x + w * .6, top); g.arc(x + w / 2, top, w / 2, -.3, 0); g.lineTo(x + w + 6, foot); g.closePath(); g.fill();
        g.fillStyle = "rgba(255,236,224,.25)"; g.beginPath(); g.arc(x + w / 2 - 2, top + 2, w / 2 - 4, Math.PI * 1.1, Math.PI * 1.5); g.lineTo(x + w / 2 - 2, top + 30); g.closePath(); g.fill();
      }
      g.globalCompositeOperation = "source-atop";
      g.strokeStyle = "rgba(120,90,80,.3)"; g.lineWidth = 2; for (let y = 120; y < foot; y += 18) { g.beginPath(); g.moveTo(0, y + R() * 6); g.lineTo(LW, y + R() * 6); g.stroke(); }
      g.fillStyle = "rgba(255,220,200,.18)"; g.fillRect(0, 0, LW, 230);
      g.globalCompositeOperation = "source-over";
      // the monastery: a long pale building with many windows and the basilica's dome-less tower
      for (const mx of [560]) { g.fillStyle = "#e8dcc8"; g.fillRect(mx - 90, 262, 180, 44); g.fillStyle = "#8a7a6a"; for (let i = 0; i < 16; i++) for (let r = 0; r < 2; r++) g.fillRect(mx - 84 + i * 11, 270 + r * 16, 5, 8);
        g.fillStyle = "#ddd0b8"; g.fillRect(mx + 20, 232, 26, 34); g.fillStyle = "#c8583a"; g.fillRect(mx - 92, 258, 184, 5); }
      // the foot of the mountain: scrub and pines
      const wood = [[10, 4, 2], [6, 11, 4]];
      g.fillStyle = "#6a8a4a"; g.beginPath(); g.moveTo(0, foot); for (let x = 0; x <= LW; x += 6) g.lineTo(x, ridge(318, wood, x)); g.lineTo(LW, foot); g.fill();
    });
    out.mid = layerCanvas(() => {
      const a = [[16, 3, 1], [8, 8, 2]];
      fillRidge(336, a, "#8a9a5a", "#a2b26a");
      // the rack railway: a red train on a track that climbs the slope
      g.strokeStyle = "#5a4a3a"; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= LW; x += 8) g.lineTo(x, ridge(336, a, x) - 4 - (x % 600) / 20); g.stroke();
      for (const tx of [240, 1000]) { const ty = ridge(336, a, tx) - 4 - (tx % 600) / 20; g.fillStyle = "#c8332c"; g.fillRect(tx, ty - 14, 40, 12); g.fillStyle = "#f4f0e0"; for (let i = 0; i < 4; i++) g.fillRect(tx + 4 + i * 9, ty - 11, 6, 5); }
      for (let x = 0; x < LW; x += 20 + R() * 26) { const y = ridge(336, a, x) + 6; g.fillStyle = "#4a6a3a"; g.beginPath(); g.ellipse(x, y - 10, 10 + R() * 6, 8, 0, 0, 7); g.fill(); }
    });
    out.near = layerCanvas(() => {
      const a = [[10, 4, 2], [6, 9, 1]];
      fillRidge(392, a, "#a8a070", "#c0b884");
    });
  }
  else if (scene === "grotte") {
    // inside the Chauvet Cave: a pale rock wall with paintings in charcoal and red ochre, stalactites above, a rocky floor
    out.far = layerCanvas(() => {
      g.fillStyle = "#7a6650"; g.fillRect(0, 30, LW, 400);
      for (let i = 0; i < 260; i++) { g.fillStyle = R() < .5 ? "rgba(60,44,30,.18)" : "rgba(200,180,150,.16)"; g.beginPath(); g.ellipse(R() * LW, 40 + R() * 380, 10 + R() * 40, 4 + R() * 14, R(), 0, 7); g.fill(); }
      // a lighter band of wall where the paintings are
      g.fillStyle = "rgba(220,200,168,.35)"; g.fillRect(0, 120, LW, 170);
      const art = ["horses", "lions", "mammoth", "hands", "rhino", "dots", "bear", "horses"];
      art.forEach((k, i) => caveArt(k, 90 + i * 186 + R() * 40, 210 + R() * 40));
      // the ceiling: dark rock with hanging stalactites
      g.fillStyle = "#2a2018"; g.beginPath(); g.moveTo(0, 0); g.lineTo(LW, 0); g.lineTo(LW, 50);
      for (let x = LW; x >= 0; x -= 12) g.lineTo(x, 46 + Math.sin(x * .03) * 12 + R() * 8);
      g.closePath(); g.fill();
      for (let x = 10; x < LW; x += 14 + R() * 30) { const h = 16 + R() * 40, w = 4 + R() * 6; g.fillStyle = "#3a2e22"; g.beginPath(); g.moveTo(x - w, 50); g.lineTo(x, 50 + h); g.lineTo(x + w, 50); g.fill(); g.fillStyle = "rgba(220,200,160,.25)"; g.fillRect(x - 1, 52, 1.5, h * .7); }
    });
    out.mid = layerCanvas(() => {
      // columns where a stalactite and a stalagmite grew together
      for (let x = 120; x < LW; x += 300 + R() * 160) {
        const w = 18 + R() * 12;
        g.fillStyle = "#4a3c2e"; g.beginPath(); g.moveTo(x - w, 0); g.quadraticCurveTo(x - w * .3, 200, x - w * 1.3, 420); g.lineTo(x + w * 1.3, 420); g.quadraticCurveTo(x + w * .3, 200, x + w, 0); g.fill();
        g.fillStyle = "rgba(220,200,160,.18)"; g.fillRect(x - 3, 0, 3, 420);
      }
    });
    out.near = layerCanvas(() => {
      const a = [[10, 4, 2], [6, 9, 1]];
      fillRidge(396, a, "#3a2e24", "#54463a");
      for (let x = 20; x < LW; x += 30 + R() * 50) { const y = ridge(396, a, x) + 2, h = 10 + R() * 26; g.fillStyle = "#5a4a3a"; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x, y - h); g.lineTo(x + 6, y); g.fill(); }
    });
  }
  else if (scene === "highlands") {
    // Layered Highland ridges, a deep loch and stone castles in long summer light.
    out.far = layerCanvas(() => {
      const back = [[48, 3, 1], [27, 8, 2], [12, 15, 3]], front = [[32, 4, 2], [17, 10, 1]];
      fillRidge(260, back, "#647878");
      fillRidge(286, front, "#526b67");
      g.fillStyle = "#315c70"; g.fillRect(0, 300, LW, 200);
      g.fillStyle = "rgba(220,240,240,.42)";
      for (let x = 0; x < LW; x += 22) g.fillRect(x + R() * 12, 306 + R() * 34, 12, 1.5);
      for (let x = 130; x < LW; x += 390) {
        const y = 302 + R() * 5, w = 80 + R() * 55;
        g.fillStyle = "#45594f"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * .5, y - 16, x + w, y); g.fill();
      }
      // a small ruined castle on the highest hilltop, standing on the lowest point under its walls so it never floats
      const cx = 544, base = groundUnder(x => Math.min(ridge(260, back, x), ridge(286, front, x)), cx, 60) + 3;
      g.fillStyle = "#6b6d64"; g.fillRect(cx + 6, base - 43, 48, 43); g.fillRect(cx, base - 59, 14, 59); g.fillRect(cx + 45, base - 53, 14, 53);
      g.fillStyle = "#565b55";
      battlements(cx, cx + 14, base - 59, 4); battlements(cx + 17, cx + 42, base - 43, 4); battlements(cx + 45, cx + 59, base - 53, 4);
      g.fillRect(cx + 23, base - 26, 9, 26);
    });
    out.mid = layerCanvas(() => {
      const a = [[18, 4, 1], [9, 9, 2]];
      fillRidge(340, a, "#557253", "#78905d");
      for (let x = 22; x < LW; x += 160 + R() * 130) {
        const w = 42 + R() * 26, h = 28 + R() * 16, y = groundUnder(xx => ridge(340, a, xx), x, w) + 2;
        g.fillStyle = "#74766c"; g.fillRect(x, y - h, w, h);
        g.fillStyle = "#555d58"; g.fillRect(x + 6, y - h + 8, w - 12, 3);
        g.fillRect(x + 11, y - 11, 8, 11); g.fillRect(x + w - 19, y - 11, 8, 11);
        g.fillStyle = "#4a5a51"; g.fillRect(x + w * .48, y - 21, 8, 21);
        g.fillStyle = "#6c7065"; g.fillRect(x - 4, y - h - 4, w + 8, 6);
      }
      for (let x = 0; x < LW; x += 8) if (R() < .35) {
        const y = ridge(340, a, x) + 2;
        g.fillStyle = ["#8b6680", "#ac7791", "#d0b38a"][Math.floor(R() * 3)];
        g.fillRect(x, y - 5 - R() * 8, 2, 2);
      }
    });
    out.near = layerCanvas(() => {
      const a = [[11, 4, 2], [6, 9, 1]];
      fillRidge(392, a, "#60794b", "#83945e");
      for (let x = 0; x < LW; x += 7) {
        const y = ridge(392, a, x) + 4;
        g.strokeStyle = "#75855a"; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 5 - R() * 7); g.stroke();
      }
    });
  }
  else if (scene === "adriatic") {
    // the summer sea with islands, the grey coastal mountains behind (like the Velebit and the Biokovo)
    out.far = layerCanvas(() => {
      fillRidge(250, [[50, 2, 1], [26, 5, 3], [10, 11, 2]], "#8a9ab0");
      fillRidge(275, [[30, 3, 2], [14, 8, 1]], "#7a8aa0");
      g.fillStyle = "#2aa0c8"; g.fillRect(0, 300, LW, 200);
      for (let x = 40; x < LW; x += 220 + R() * 160) { const w = 80 + R() * 140, h = 14 + R() * 22; g.fillStyle = "#6a8a6a"; g.beginPath(); g.moveTo(x, 302); g.quadraticCurveTo(x + w / 2, 302 - h * 2, x + w, 302); g.fill(); }
      g.fillStyle = "rgba(255,255,255,.55)"; for (let x = 0; x < LW; x += 16) g.fillRect(x + R() * 10, 306 + R() * 40, 10, 1.5);
    });
    out.mid = layerCanvas(() => {
      const a = [[12, 3, 1], [6, 8, 2]];
      fillRidge(340, a, "#c8b896", "#e8dcc0");
      for (let x = 20; x < LW; x += 46 + R() * 50) { const y = ridge(340, a, x) + 6, r = R();
        if (r < .45) { g.fillStyle = "#3a5a2a"; g.beginPath(); g.ellipse(x, y - 34, 26, 12, 0, 0, 7); g.fill(); g.fillStyle = "#5a4030"; g.fillRect(x - 2, y - 26, 4, 26); }
        else if (r < .7) { g.fillStyle = "#2a4a2a"; g.beginPath(); g.ellipse(x, y - 30, 6, 30, 0, 0, 7); g.fill(); }
        else { g.fillStyle = "#f1e8d6"; g.fillRect(x, y - 24, 30, 24); g.fillStyle = "#c8583a"; g.beginPath(); g.moveTo(x - 3, y - 24); g.lineTo(x + 15, y - 34); g.lineTo(x + 33, y - 24); g.fill(); g.fillStyle = "#3a6a4a"; g.fillRect(x + 5, y - 18, 5, 7); g.fillRect(x + 19, y - 18, 5, 7); } }
    });
    out.near = layerCanvas(() => {
      const a = [[10, 4, 2], [6, 9, 1]];
      fillRidge(392, a, "#d8c8a6", "#efe4cc");
      for (let x = 0; x < LW; x += 9) { const y = ridge(392, a, x) + 4; g.strokeStyle = "#8a8a3a"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 6 - R() * 6); g.stroke(); }
    });
  } else if (scene === "oldtown") {
    // a walled old town of pale stone with terracotta roofs, a bell tower and the sea
    out.far = layerCanvas(() => {
      fillRidge(220, [[40, 2, 2], [20, 6, 1]], "#9aa6b2");
      g.fillStyle = "#2aa0c8"; g.fillRect(0, 330, LW, 200);
    });
    out.mid = layerCanvas(() => {
      // the city wall with towers
      g.fillStyle = "#d8c8a6"; g.fillRect(0, 300, LW, 40);
      for (let x = 0; x < LW; x += 14) { g.fillStyle = "#c8b896"; g.fillRect(x, 292, 9, 8); }
      for (let x = 80; x < LW; x += 300) { g.fillStyle = "#d0c09e"; g.fillRect(x, 248, 46, 92); for (let i = 0; i < 4; i++) g.fillRect(x + i * 12, 240, 8, 8); g.fillStyle = "#8a7a5a"; g.fillRect(x + 20, 270, 6, 12); }
      // roofs inside the walls
      for (let x = 0; x < LW; x += 28 + R() * 14) { const h = 10 + R() * 26, w = 26 + R() * 10; g.fillStyle = ["#f1e8d6", "#e8dcc0", "#ece4d2"][Math.floor(R() * 3)]; g.fillRect(x, 300 - h, w, h); g.fillStyle = ["#c8583a", "#b84a30", "#d8683a"][Math.floor(R() * 3)]; g.beginPath(); g.moveTo(x - 3, 300 - h); g.lineTo(x + w / 2, 300 - h - 10); g.lineTo(x + w + 3, 300 - h); g.fill(); }
      // the bell tower
      const bx = 760; g.fillStyle = "#e8dcc0"; g.fillRect(bx, 170, 30, 130); g.fillStyle = "#3a2a1a"; g.fillRect(bx + 10, 190, 10, 16); g.fillStyle = "#4a7a6a"; g.beginPath(); g.moveTo(bx - 4, 170); g.lineTo(bx + 15, 140); g.lineTo(bx + 34, 170); g.fill();
    });
    out.near = layerCanvas(() => {
      g.fillStyle = "#e6dac0"; g.fillRect(0, 392, LW, 40);
      for (let x = 30; x < LW; x += 140 + R() * 80) { g.fillStyle = "#2a4a2a"; g.beginPath(); g.ellipse(x, 340, 9, 52, 0, 0, 7); g.fill(); g.fillStyle = "#3a5a3a"; g.beginPath(); g.ellipse(x - 2, 336, 5, 44, 0, 0, 7); g.fill(); }
    });
  } else if (scene === "falls") {
    // green hills, waterfalls tumbling into turquoise lakes (Krka, Plitvice)
    out.far = layerCanvas(() => {
      fillRidge(230, [[40, 2, 1], [20, 5, 2], [8, 13, 3]], "#5a8a5a");
      fillRidge(270, [[24, 3, 2], [10, 9, 1]], "#4a7a4a");
    });
    out.mid = layerCanvas(() => {
      const a = [[18, 3, 1], [8, 7, 2]];
      fillRidge(300, a, "#3f6f3f", "#5a8a4a");
      g.fillStyle = "#3ab0a0"; g.fillRect(0, 330, LW, 200);
      for (let x = 60; x < LW; x += 200 + R() * 120) {
        const top = ridge(300, a, x + 20) + 4, w = 30 + R() * 30;
        const wg = g.createLinearGradient(0, top, 0, 334); wg.addColorStop(0, "#e8fbff"); wg.addColorStop(1, "#9ae0e8");
        g.fillStyle = wg; g.fillRect(x, top, w, 334 - top);
        g.fillStyle = "rgba(255,255,255,.7)"; for (let i = 0; i < 5; i++) g.fillRect(x + 3 + i * w / 5, top, 2, 334 - top);
        g.fillStyle = "#f4ffff"; g.beginPath(); g.ellipse(x + w / 2, 336, w * .7, 5, 0, 0, 7); g.fill();
      }
      for (let x = 0; x < LW; x += 22) { const r = R(); if (r < .5) continue; g.fillStyle = "#2a5a3a"; g.beginPath(); g.arc(x, ridge(300, a, x) - 4, 10 + r * 8, 0, 7); g.fill(); }
    });
    out.near = layerCanvas(() => {
      const a = [[10, 4, 2], [6, 9, 1]];
      fillRidge(392, a, "#4a7a3a", "#6a9a4a");
      for (let x = 0; x < LW; x += 40) { const r = R(); if (r < .4) continue; g.fillStyle = "#2e5a2e"; g.beginPath(); g.arc(x, ridge(392, a, x) - 10, 18 + r * 10, 0, 7); g.fill(); g.fillStyle = "#3a6a34"; g.beginPath(); g.arc(x - 5, ridge(392, a, x) - 16, 10, 0, 7); g.fill(); }
    });
  }
  else if (scene === "faroe") {
    // The Faroe Islands: steep green islands with layered cliffs straight out of a grey-blue sea, a waterfall that
    // falls off a cliff into the sea, black houses with grass on the roof, and the cruise ship in the harbour.
    out.far = layerCanvas(() => {
      const isl = [];
      for (let x = -40; x < LW; x += 230 + R() * 140) isl.push([x, 150 + R() * 140, 40 + R() * 50]);
      g.fillStyle = "#2f5670"; g.fillRect(0, 300, LW, 200);
      isl.forEach(([x, w, h]) => {
        const y = 302;
        g.fillStyle = "#5a7a6a"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * .12, y - h); g.lineTo(x + w * .7, y - h * 1.15); g.lineTo(x + w, y); g.fill();
        g.fillStyle = "rgba(40,60,60,.35)"; for (let k = 1; k < 4; k++) g.fillRect(x + w * .12, y - h * k / 4, w * .7, 1.5);
        g.fillStyle = "#6e8e74"; g.beginPath(); g.moveTo(x + w * .12, y - h); g.lineTo(x + w * .7, y - h * 1.15); g.lineTo(x + w * .72, y - h * 1.08); g.lineTo(x + w * .14, y - h * .94); g.fill();
      });
      g.fillStyle = "rgba(230,240,245,.4)"; for (let x = 0; x < LW; x += 18) g.fillRect(x + R() * 10, 308 + R() * 30, 10, 1.5);
      // two sea stacks
      [[420, 30], [1180, 22]].forEach(([x, h]) => { g.fillStyle = "#3e4a48"; g.beginPath(); g.moveTo(x, 304); g.lineTo(x + 4, 304 - h); g.lineTo(x + 12, 304 - h - 4); g.lineTo(x + 16, 304); g.fill(); });
    });
    out.mid = layerCanvas(() => {
      const a = [[22, 3, 1], [10, 7, 2]];
      fillRidge(330, a, "#4f8a46", "#7ab25a");
      // a cliff edge with a waterfall falling into the sea (like Múlafossur)
      for (const fx of [300, 1100]) {
        const top = ridge(330, a, fx) + 4;
        g.fillStyle = "#3c4a44"; g.fillRect(fx - 8, top, 26, 360 - top);
        g.fillStyle = "#e8f6fb"; g.fillRect(fx, top, 8, 362 - top); g.fillStyle = "rgba(255,255,255,.8)"; g.fillRect(fx + 2, top, 2, 362 - top);
        g.beginPath(); g.ellipse(fx + 4, 362, 16, 4, 0, 0, 7); g.fill();
      }
      // houses: black tarred wood, white windows, green grass roofs; and a little white church
      for (let x = 60; x < LW; x += 120 + R() * 110) {
        if (Math.abs(x - 300) < 50 || Math.abs(x - 1100) < 50) continue;
        const w = 30 + R() * 16, y = groundUnder(xx => ridge(330, a, xx), x, w) + 3, h = 16 + R() * 6, wall = R() < .35 ? "#a8302a" : "#2a2a30";
        g.fillStyle = wall; g.fillRect(x, y - h, w, h);
        g.fillStyle = "#5a9a46"; g.beginPath(); g.moveTo(x - 3, y - h); g.lineTo(x + w / 2, y - h - w * .32); g.lineTo(x + w + 3, y - h); g.fill();
        g.fillStyle = "#f4f4f0"; g.fillRect(x + 5, y - h + 5, 5, 5); g.fillRect(x + w - 10, y - h + 5, 5, 5);
      }
      const cx = 760, cy = groundUnder(xx => ridge(330, a, xx), cx, 40) + 3;
      g.fillStyle = "#f4f4f0"; g.fillRect(cx, cy - 22, 34, 22); g.fillRect(cx + 26, cy - 36, 10, 36);
      g.fillStyle = "#3a3a44"; g.beginPath(); g.moveTo(cx - 3, cy - 22); g.lineTo(cx + 15, cy - 34); g.lineTo(cx + 29, cy - 22); g.fill();
      g.beginPath(); g.moveTo(cx + 24, cy - 36); g.lineTo(cx + 31, cy - 48); g.lineTo(cx + 38, cy - 36); g.fill();
    });
    out.near = layerCanvas(() => {
      const a = [[10, 4, 2], [6, 9, 1]];
      fillRidge(392, a, "#5a9a4a", "#82bc62");
      for (let x = 0; x < LW; x += 6) { const y = ridge(392, a, x) + 4; g.strokeStyle = "#6aa850"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 4 - R() * 7); g.stroke(); }
    });
  }
  else if (scene === "ocean") {
    // At sea, between the Faroes and Iceland: the open North Atlantic to the horizon, a faint island far away, and
    // whales (drawBgAnimals(): they are scenery animals and come up to blow now and then).
    out.far = layerCanvas(() => {
      g.fillStyle = "#6e8aa0"; g.beginPath(); g.moveTo(980, 300); g.quadraticCurveTo(1060, 270, 1180, 288); g.quadraticCurveTo(1230, 280, 1270, 300); g.fill();
      g.fillStyle = "#2a5878"; g.fillRect(0, 300, LW, 200);
      g.fillStyle = "rgba(230,242,250,.5)"; for (let x = 0; x < LW; x += 14) g.fillRect(x + R() * 10, 304 + R() * 40, 8 + R() * 6, 1.5);
    });
    out.mid = layerCanvas(() => {
      g.fillStyle = "#24506e"; g.fillRect(0, 340, LW, 200);
      g.fillStyle = "rgba(230,242,250,.55)"; for (let x = 0; x < LW; x += 12) g.fillRect(x + R() * 10, 344 + R() * 40, 10 + R() * 8, 1.8);
      // seabirds on the waves
      g.fillStyle = "#f4f4f0"; for (let x = 80; x < LW; x += 260 + R() * 200) { g.beginPath(); g.ellipse(x, 350 + R() * 10, 4, 2, 0, 0, 7); g.fill(); }
    });
    out.near = layerCanvas(() => {
      g.fillStyle = "#1e4662"; g.fillRect(0, 386, LW, 120);
      g.fillStyle = "rgba(240,248,255,.6)"; for (let x = 0; x < LW; x += 10) g.fillRect(x + R() * 8, 388 + R() * 30, 12 + R() * 10, 2);
    });
  }
  else if (scene === "reykjavik") {
    // Reykjavík: Mount Esja across the bay, a city of colourful houses with corrugated roofs, the tall concrete church
    // (Hallgrímskirkja, its tower stepped like basalt columns) and the glass concert hall by the harbour.
    out.far = layerCanvas(() => {
      const a = [[16, 1, 1], [6, 4, 2]];
      fillRidge(236, a, "#56627a");
      g.fillStyle = "rgba(240,244,250,.85)"; for (let x = 0; x < LW; x += 50 + R() * 70) { const y = ridge(236, a, x); g.fillRect(x, y + 2, 2, 10 + R() * 12); g.fillRect(x + 1, y + 1, 6, 2); }
      g.fillStyle = "#2f5a78"; g.fillRect(0, 290, LW, 200);
      g.fillStyle = "rgba(230,242,250,.4)"; for (let x = 0; x < LW; x += 20) g.fillRect(x + R() * 10, 296 + R() * 20, 10, 1.5);
    });
    out.mid = layerCanvas(() => {
      g.fillStyle = "#8a8e96"; g.fillRect(0, 334, LW, 200);
      const cols = ["#d8423a", "#3a7ad8", "#f5d23a", "#4cb860", "#f4f4f0", "#e8823a", "#7a5ad8"];
      for (let x = 0; x < LW; x += 34 + R() * 10) {
        if (x > 560 && x < 700) continue; // room for the church
        const w = 28 + R() * 8, h = 18 + R() * 16, y = 336;
        g.fillStyle = cols[Math.floor(R() * cols.length)]; g.fillRect(x, y - h, w, h);
        g.fillStyle = R() < .5 ? "#c83a2a" : "#3a4a5a"; g.beginPath(); g.moveTo(x - 2, y - h); g.lineTo(x + w / 2, y - h - 10); g.lineTo(x + w + 2, y - h); g.fill();
        g.fillStyle = "rgba(255,255,255,.85)"; g.fillRect(x + 5, y - h + 5, 5, 6); g.fillRect(x + w - 10, y - h + 5, 5, 6);
      }
      // Hallgrímskirkja: a white-grey tower that steps down on both sides, like basalt columns, and the church behind it
      const cx = 630, y = 336;
      g.fillStyle = "#c8ccd2"; g.fillRect(cx - 30, y - 40, 60, 40);
      g.fillStyle = "#b8bcc4"; g.beginPath(); g.moveTo(cx - 32, y - 40); g.lineTo(cx, y - 58); g.lineTo(cx + 32, y - 40); g.fill();
      for (let k = 0; k < 6; k++) { const s = 34 - k * 5, hh = 60 + k * 18; g.fillStyle = k % 2 ? "#e2e4e8" : "#d4d8de"; g.fillRect(cx - s / 2 - 22, y - hh, s / 2 + 22 - (5 - k) * 3, hh); g.fillRect(cx + (5 - k) * 3, y - hh, s / 2 + 22 - (5 - k) * 3, hh); }
      g.fillStyle = "#eef0f2"; g.fillRect(cx - 8, y - 160, 16, 160);
      g.fillStyle = "#8a9098"; g.beginPath(); g.moveTo(cx - 9, y - 160); g.lineTo(cx, y - 196); g.lineTo(cx + 9, y - 160); g.fill();
      g.fillStyle = "#d8a030"; g.fillRect(cx - .8, y - 206, 1.6, 12); g.fillRect(cx - 4, y - 202, 8, 1.6);
      g.fillStyle = "#4a5260"; g.beginPath(); g.arc(cx, y - 140, 4, 0, 7); g.fill(); g.fillRect(cx - 3, y - 116, 6, 12);
      // Harpa: a glass block of coloured panes by the water
      const hx = 1200;
      for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { g.fillStyle = ["#6ac8e8", "#4a9ad8", "#b8e0f0", "#e8d85a"][(i * 3 + j) % 4]; g.fillRect(hx + i * 10, 336 - 40 + j * 10 - i * 1.5, 9, 9); }
    });
    out.near = layerCanvas(() => {
      g.fillStyle = "#6e727a"; g.fillRect(0, 390, LW, 100);
      g.fillStyle = "#5a5e66"; for (let x = 0; x < LW; x += 48) g.fillRect(x, 390, 2, 20);
    });
  }
  else if (scene === "geysir") {
    // The Golden Circle: mountains with a white ice cap, a steaming geothermal field with yellow and rusty ground,
    // and the great geyser shooting up far away (it is drawn once, so it is always erupting there).
    out.far = layerCanvas(() => {
      const a = [[30, 2, 1], [14, 5, 2]];
      // an ice cap: a low white dome on the horizon, behind the mountains
      g.fillStyle = "#f4f8ff"; g.beginPath(); g.ellipse(560, 262, 380, 44, 0, Math.PI, 0); g.fill();
      g.fillStyle = "#d8e6f4"; g.beginPath(); g.ellipse(640, 262, 260, 26, 0, Math.PI, 0); g.fill();
      fillRidge(258, a, "#6a7488");
      fillRidge(285, [[14, 4, 2], [7, 9, 1]], "#5a6658");
    });
    out.mid = layerCanvas(() => {
      const a = [[10, 3, 1], [6, 8, 2]];
      fillRidge(335, a, "#8a9a64", "#a8b87a");
      for (let x = 0; x < LW; x += 30 + R() * 40) { const y = ridge(335, a, x) + 3; g.fillStyle = ["#d8b84a", "#c87a3a", "#e8e0c0"][Math.floor(R() * 3)]; g.beginPath(); g.ellipse(x, y, 14 + R() * 10, 3, 0, 0, 7); g.fill(); }
      // steam from the ground
      for (let x = 60; x < LW; x += 90 + R() * 110) { const y = ridge(335, a, x); for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(245,248,250,${.4 - k * .08})`; g.beginPath(); g.arc(x + k * 4, y - 8 - k * 12, 8 + k * 4, 0, 7); g.fill(); } }
      // the big geyser, mid-eruption
      const gx = 820, gy = ridge(335, a, gx);
      const col = g.createLinearGradient(0, gy - 150, 0, gy); col.addColorStop(0, "rgba(255,255,255,0)"); col.addColorStop(.3, "rgba(250,252,255,.85)"); col.addColorStop(1, "rgba(220,240,248,.95)");
      g.fillStyle = col; g.beginPath(); g.moveTo(gx - 6, gy); g.quadraticCurveTo(gx - 10, gy - 80, gx - 26, gy - 150); g.lineTo(gx + 26, gy - 150); g.quadraticCurveTo(gx + 10, gy - 80, gx + 6, gy); g.fill();
      g.fillStyle = "rgba(250,252,255,.7)"; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(gx - 30 + k * 12, gy - 150 - (k % 2) * 8, 14, 0, 7); g.fill(); }
    });
    out.near = layerCanvas(() => {
      const a = [[9, 4, 2], [5, 9, 1]];
      fillRidge(392, a, "#6f8a52", "#90a86a");
      for (let x = 0; x < LW; x += 14) { const y = ridge(392, a, x) + 3; g.fillStyle = "#7f9a5e"; g.beginPath(); g.ellipse(x, y, 8, 4, 0, Math.PI, 0); g.fill(); }
    });
  }
  else if (scene === "fossar") {
    // The south coast: tall green cliffs under a glacier, a wide curtain of a waterfall and a thin tall one, a rainbow in
    // the spray, and the meadows below where the Icelandic horses graze (drawBgAnimals()).
    out.far = layerCanvas(() => {
      const a = [[24, 2, 2], [10, 6, 1]];
      fillRidge(220, a, "#7a8898");
      g.fillStyle = "#f4f8ff"; g.beginPath(); for (let x = 0; x <= LW; x += 8) g.lineTo(x, ridge(220, a, x) + 1); for (let x = LW; x >= 0; x -= 8) g.lineTo(x, ridge(220, a, x) + 18 + Math.sin(x / 40) * 6); g.fill();
    });
    out.mid = layerCanvas(() => {
      const top = 250, a = [[8, 3, 1], [4, 9, 2]];
      // the cliff wall, then the meadow below it (its ground: where the horses stand)
      g.fillStyle = "#4a6a4a"; g.fillRect(0, top, LW, 120);
      g.fillStyle = "#3e5a40"; for (let x = 0; x < LW; x += 12) g.fillRect(x, top + 10 + R() * 60, 6, 30 + R() * 20);
      g.fillStyle = "#6a9a50"; g.fillRect(0, top - 6, LW, 10);
      for (const [fx, fw] of [[260, 46], [980, 10]]) {
        const fg = g.createLinearGradient(0, top, 0, 345); fg.addColorStop(0, "#f4fcff"); fg.addColorStop(1, "#c8e8f0");
        g.fillStyle = fg; g.fillRect(fx, top - 4, fw, 345 - top);
        g.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < fw; i += 5) g.fillRect(fx + i + 1, top, 1.5, 345 - top);
        g.fillStyle = "rgba(250,254,255,.75)"; g.beginPath(); g.ellipse(fx + fw / 2, 346, fw * .9 + 14, 9, 0, 0, 7); g.fill();
        if (fw > 20) ["#e8423a", "#f2a03a", "#f5d23a", "#4cb860", "#3a7ae8", "#9a5ad8"].forEach((c, i) => { g.strokeStyle = c; g.globalAlpha = .45; g.lineWidth = 3; g.beginPath(); g.arc(fx + fw / 2 + 30, 352, 60 - i * 3, Math.PI * 1.05, Math.PI * 1.75); g.stroke(); });
        g.globalAlpha = 1;
      }
      fillRidge(346, a, "#5e9a48", "#86bc62");
    });
    out.near = layerCanvas(() => {
      const a = [[10, 4, 2], [6, 9, 1]];
      fillRidge(392, a, "#5a9246", "#7eb05a");
      for (let x = 0; x < LW; x += 7) { const y = ridge(392, a, x) + 4; g.strokeStyle = "#6aa050"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 4 - R() * 6); g.stroke(); }
    });
  }
  else if (scene === "volcano") {
    // A volcano erupting far away (a safe distance!): a dark cone with lava fountains and a plume of ash,
    // black lava fields with glowing rivers of lava, and the glow on the clouds.
    out.far = layerCanvas(() => {
      fillRidge(285, [[20, 2, 1], [8, 6, 2]], "#3a3440");
      const vx = 760;
      g.fillStyle = "#2a2630"; g.beginPath(); g.moveTo(vx - 260, 300); g.lineTo(vx - 40, 150); g.lineTo(vx + 40, 150); g.lineTo(vx + 260, 300); g.fill();
      // the plume of ash and steam
      for (let k = 0; k < 9; k++) { g.fillStyle = `rgba(${70 + k * 8},${60 + k * 6},${64 + k * 6},.75)`; g.beginPath(); g.arc(vx - 10 + k * 22, 120 - k * 14, 26 + k * 5, 0, 7); g.fill(); }
      // lava fountains and rivers down the side
      for (let i = 0; i < 40; i++) {
        const a = -Math.PI / 2 + (R() - .5) * 1.3, d = 10 + R() * 52, x = vx + Math.cos(a) * d * .9, y = 150 + Math.sin(a) * d;
        g.fillStyle = R() < .5 ? "#ffb03a" : "#ff6a1a"; g.beginPath(); g.arc(x, y, 1.5 + R() * 3, 0, 7); g.fill();
      }
      g.fillStyle = "#ffd25e"; g.beginPath(); g.ellipse(vx, 150, 34, 6, 0, 0, 7); g.fill();
      g.strokeStyle = "#ff6a1a"; g.lineWidth = 5; g.beginPath(); g.moveTo(vx - 10, 152); g.quadraticCurveTo(vx - 40, 220, vx - 90, 300); g.moveTo(vx + 16, 152); g.quadraticCurveTo(vx + 50, 230, vx + 70, 300); g.stroke();
      g.strokeStyle = "#ffd25e"; g.lineWidth = 2; g.stroke();
      const gl = g.createRadialGradient(vx, 150, 10, vx, 150, 200); gl.addColorStop(0, "rgba(255,140,40,.45)"); gl.addColorStop(1, "rgba(255,140,40,0)");
      g.fillStyle = gl; g.fillRect(vx - 200, 0, 400, 340);
    });
    out.mid = layerCanvas(() => {
      const a = [[12, 3, 1], [6, 8, 2]];
      fillRidge(335, a, "#24222a", "#3a3842");
      for (let x = 40; x < LW; x += 200 + R() * 180) {
        const y = ridge(335, a, x) + 8;
        g.strokeStyle = "#ff6a1a"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 30, y + 10, x + 50, y + 2, x + 90, y + 16); g.stroke();
        g.strokeStyle = "#ffc24a"; g.lineWidth = 1.5; g.stroke();
      }
      for (let x = 0; x < LW; x += 60 + R() * 80) { const y = ridge(335, a, x); g.fillStyle = "rgba(200,190,190,.3)"; g.beginPath(); g.arc(x, y - 10, 10, 0, 7); g.arc(x + 8, y - 22, 12, 0, 7); g.fill(); }
    });
    out.near = layerCanvas(() => {
      const a = [[9, 4, 2], [5, 9, 1]];
      fillRidge(392, a, "#1c1b20", "#34323a");
      for (let x = 0; x < LW; x += 50 + R() * 60) { const y = ridge(392, a, x) + 6; g.strokeStyle = "rgba(255,120,40,.8)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y + 6); g.lineTo(x + 14, y + 3); g.stroke(); }
    });
  }
  else if (scene === "glacier") {
    // The glacier lagoon: a tongue of blue-white ice from the ice cap, a milky lagoon full of icebergs, and a black
    // beach where chunks of ice lie like diamonds (and once in a long while a polar bear stands on it).
    out.far = layerCanvas(() => {
      fillRidge(215, [[24, 2, 1], [10, 6, 2]], "#7a8496");
      g.fillStyle = "#eaf4fc"; g.beginPath(); g.moveTo(0, 240); g.quadraticCurveTo(400, 220, 760, 236); g.quadraticCurveTo(1100, 226, LW, 240); g.lineTo(LW, 300); g.lineTo(0, 300); g.fill();
      g.fillStyle = "#cfe4f5"; for (let x = 20; x < LW; x += 26 + R() * 20) { g.beginPath(); g.moveTo(x, 300); g.lineTo(x + 6, 246 + R() * 20); g.lineTo(x + 10, 300); g.fill(); }
      g.fillStyle = "#9ac6e6"; for (let x = 0; x < LW; x += 18) g.fillRect(x + R() * 8, 262 + R() * 30, 1.5, 8 + R() * 8);
      g.fillStyle = "#4a8aa8"; g.fillRect(0, 300, LW, 200);
      for (let x = 30; x < LW; x += 70 + R() * 90) {
        const w = 26 + R() * 50, h = 12 + R() * 26, y = 312 + R() * 26;
        g.fillStyle = "#e8f6ff"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * .2, y - h * .8); g.lineTo(x + w * .5, y - h); g.lineTo(x + w * .8, y - h * .5); g.lineTo(x + w, y); g.fill();
        g.fillStyle = "#7ac8f0"; g.beginPath(); g.moveTo(x + w * .5, y - h); g.lineTo(x + w * .8, y - h * .5); g.lineTo(x + w, y); g.lineTo(x + w * .45, y); g.fill();
        g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(x - 4, y, w + 8, 2);
      }
    });
    out.mid = layerCanvas(() => {
      const a = [[6, 3, 1], [3, 8, 2]];
      fillRidge(350, a, "#2a2a32", "#44444e");
      for (let x = 30; x < LW; x += 50 + R() * 70) { const y = ridge(350, a, x) + 4, s = 4 + R() * 6; g.fillStyle = "#dff2ff"; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x - s * .4, y - s); g.lineTo(x + s * .6, y - s * .7); g.lineTo(x + s, y); g.fill(); g.fillStyle = "#8ad0f4"; g.fillRect(x, y - s * .6, s * .5, s * .5); }
    });
    out.near = layerCanvas(() => {
      const a = [[8, 4, 2], [5, 9, 1]];
      fillRidge(394, a, "#202026", "#38383f");
    });
  }
  else if (scene === "blackbeach") {
    // The black beach near Vík: big waves, black sea stacks standing in the sea, a rock arch, a cliff of basalt
    // columns where the puffins nest, and the ship waiting out at sea to take everyone home.
    out.far = layerCanvas(() => {
      g.fillStyle = "#2a5470"; g.fillRect(0, 296, LW, 200);
      // the ship far out at sea: white, with a dark blue stripe and a red funnel
      const sx = 1150; g.fillStyle = "#f4f4f0"; g.beginPath(); g.moveTo(sx, 300); g.lineTo(sx + 120, 300); g.lineTo(sx + 110, 310); g.lineTo(sx + 8, 310); g.fill();
      g.fillRect(sx + 20, 288, 80, 12); g.fillRect(sx + 34, 280, 50, 8); g.fillStyle = "#1e3a6a"; g.fillRect(sx + 4, 304, 112, 2.5);
      g.fillStyle = "#c83a2a"; g.fillRect(sx + 62, 270, 10, 10);
      // the rock arch and the sea stacks
      g.fillStyle = "#2a2a30"; g.beginPath(); g.moveTo(80, 300); g.lineTo(90, 250); g.lineTo(240, 244); g.lineTo(250, 300); g.lineTo(200, 300); g.quadraticCurveTo(170, 266, 140, 300); g.fill();
      [[560, 70], [590, 96], [622, 60], [654, 40]].forEach(([x, h]) => { g.fillStyle = "#1e1e24"; g.beginPath(); g.moveTo(x - 10, 302); g.lineTo(x - 4, 302 - h); g.lineTo(x + 2, 302 - h - 6); g.lineTo(x + 10, 302); g.fill(); });
      g.fillStyle = "rgba(240,248,255,.55)"; for (let x = 0; x < LW; x += 14) g.fillRect(x + R() * 10, 304 + R() * 36, 10, 1.6);
    });
    out.mid = layerCanvas(() => {
      const a = [[6, 3, 1], [3, 8, 2]];
      fillRidge(352, a, "#26262c", "#3c3c44");
      // the wall of basalt columns, here and there along the beach
      for (let x = 100; x < LW; x += 420 + R() * 160) {
        const y = ridge(352, a, x) + 2;
        for (let i = 0; i < 14; i++) { const h = 50 + Math.abs(Math.sin(i * 1.7)) * 46 + (i < 7 ? i * 6 : (13 - i) * 6); g.fillStyle = i % 2 ? "#2e2e36" : "#383842"; g.fillRect(x + i * 9, y - h, 9, h); g.fillStyle = "#4a4a54"; g.fillRect(x + i * 9, y - h, 9, 2); }
        // puffins on the top
        g.fillStyle = "#1d1d26"; for (let i = 0; i < 4; i++) { const px = x + 14 + i * 26; g.beginPath(); g.ellipse(px, y - 102 - (i % 2) * 6, 2.5, 3.5, 0, 0, 7); g.fill(); g.fillStyle = "#f2782a"; g.fillRect(px + 2, y - 104 - (i % 2) * 6, 2, 1.5); g.fillStyle = "#1d1d26"; }
      }
      // foam where the waves run up the beach
      g.fillStyle = "rgba(245,250,255,.8)"; for (let x = 0; x < LW; x += 30) { const y = ridge(352, a, x) + 10; g.beginPath(); g.ellipse(x + R() * 14, y, 16, 2.5, 0, 0, 7); g.fill(); }
    });
    out.near = layerCanvas(() => {
      const a = [[8, 4, 2], [5, 9, 1]];
      fillRidge(394, a, "#202026", "#38383f");
    });
  }
  else if (scene === "cyclades" || scene === "santorini") {
    // The Cyclades: a deep blue sea, rocky islands, and a white village spilling down a hill, with blue domes and
    // windmills. Santorini: the high, dark cliff of the caldera with Oia on top, and the volcano island in the bay.
    const san = scene === "santorini";
    out.far = layerCanvas(() => {
      g.fillStyle = "#1e6ab0"; g.fillRect(0, 300, LW, 200);
      for (let x = 60; x < LW; x += 300 + R() * 200) { const w = 120 + R() * 160, h = 18 + R() * 26; g.fillStyle = "#a89a88"; g.beginPath(); g.moveTo(x, 302); g.quadraticCurveTo(x + w * .4, 302 - h * 2, x + w, 302); g.fill(); }
      if (san) { g.fillStyle = "#4a3a36"; g.beginPath(); g.moveTo(820, 302); g.quadraticCurveTo(900, 270, 1010, 302); g.fill(); }
      g.fillStyle = "rgba(255,255,255,.5)"; for (let x = 0; x < LW; x += 16) g.fillRect(x + R() * 10, 306 + R() * 40, 10, 1.5);
    });
    out.mid = layerCanvas(() => {
      const a = san ? [[30, 2, 1], [10, 7, 2]] : [[22, 3, 1], [10, 7, 2]], base = san ? 300 : 330;
      // the hill (on Santorini a cliff of dark red and grey layers), and the village on top of it
      fillRidge(base, a, san ? "#6a4a3e" : "#c8b48e", san ? "#8a6a5a" : "#e0d0ac");
      if (san) { g.fillStyle = "rgba(40,30,30,.35)"; for (let k = 1; k < 4; k++) for (let x = 0; x < LW; x += 6) g.fillRect(x, ridge(base, a, x) + k * 14, 6, 3); }
      for (let x = 10; x < LW; x += 30 + R() * 26) {
        const w = 22 + R() * 14, h = 14 + R() * 12, y = groundUnder(xx => ridge(base, a, xx), x, w) + 4;
        g.fillStyle = "#fbfbf7"; g.fillRect(x, y - h, w, h);
        g.fillStyle = "#d8dce0"; g.fillRect(x + w - 4, y - h, 4, h);
        const r = R();
        if (r < .2) { g.fillStyle = "#1f5fb0"; g.beginPath(); g.arc(x + w / 2, y - h, w * .36, Math.PI, 0); g.fill(); g.fillStyle = "#fbfbf7"; g.fillRect(x + w / 2 - .8, y - h - w * .36 - 6, 1.6, 6); }
        g.fillStyle = r < .5 ? "#1f5fb0" : "#3a8ad0"; g.fillRect(x + 4, y - 9, 5, 9); g.fillRect(x + w - 11, y - h + 4, 4, 4);
      }
      if (!san) for (const mx of [420, 1150]) { const y = ridge(base, a, mx) + 2; g.fillStyle = "#fbfbf7"; g.fillRect(mx - 7, y - 26, 14, 26); g.fillStyle = "#8a6a4a"; g.beginPath(); g.moveTo(mx - 9, y - 26); g.lineTo(mx, y - 34); g.lineTo(mx + 9, y - 26); g.fill(); g.strokeStyle = "#e8e2d2"; g.lineWidth = 1.5; for (let k = 0; k < 4; k++) { const an = k * Math.PI / 2 + .4; g.beginPath(); g.moveTo(mx, y - 28); g.lineTo(mx + Math.cos(an) * 20, y - 28 + Math.sin(an) * 20); g.stroke(); } }
    });
    out.near = layerCanvas(() => {
      const a = [[10, 4, 2], [6, 9, 1]];
      fillRidge(392, a, san ? "#3a3a40" : "#d8c8a6", san ? "#55555c" : "#efe4cc");
      for (let x = 0; x < LW; x += 60 + R() * 50) { const y = ridge(392, a, x) + 3; g.fillStyle = "#5a7a3a"; g.beginPath(); g.ellipse(x, y - 6, 9, 6, 0, 0, 7); g.fill(); }
    });
  }
  else if (scene === "athens" || scene === "olympia" || scene === "delphi") {
    // Ancient Greece. Athens: the Acropolis on its rock with the Parthenon, the city below and Mount Lycabettus.
    // Olympia: green hills, pine trees and the ruins of the temple of Zeus. Delphi: steep grey mountains (Parnassus),
    // the round temple (the Tholos) and a valley full of olive trees.
    const ath = scene === "athens", del = scene === "delphi";
    out.far = layerCanvas(() => {
      if (del) { fillRidge(200, [[60, 2, 1], [24, 5, 2]], "#8a8f9a"); fillRidge(250, [[30, 3, 2], [12, 8, 1]], "#7a8270"); }
      else fillRidge(270, [[24, 2, 1], [10, 6, 2]], ath ? "#a8a6a0" : "#7a9a68");
      if (ath) { const lx = 1150; g.fillStyle = "#8a9a7a"; g.beginPath(); g.moveTo(lx - 90, 300); g.quadraticCurveTo(lx, 170, lx + 90, 300); g.fill(); g.fillStyle = "#fbfbf7"; g.fillRect(lx - 6, 196, 12, 10); }
    });
    out.mid = layerCanvas(() => {
      const a = [[14, 3, 1], [7, 8, 2]], base = 330;
      if (ath) {
        // the rock of the Acropolis, then the city of white and cream houses in front of it
        const ax = 640; g.fillStyle = "#b8a88a"; g.beginPath(); g.moveTo(ax - 230, 340); g.lineTo(ax - 170, 230); g.lineTo(ax + 170, 226); g.lineTo(ax + 240, 340); g.fill();
        g.fillStyle = "#9a8a6e"; g.beginPath(); g.moveTo(ax - 170, 230); g.lineTo(ax - 150, 260); g.lineTo(ax - 210, 330); g.lineTo(ax - 230, 340); g.fill();
        // the Parthenon: steps, eight columns, the roof beam and its low gable
        const px = ax - 90, py = 228;
        g.fillStyle = "#efe6d0"; g.fillRect(px - 6, py - 6, 192, 6); g.fillRect(px - 2, py - 10, 184, 4);
        for (let i = 0; i < 9; i++) { g.fillStyle = "#f4ecd8"; g.fillRect(px + 4 + i * 21, py - 52, 9, 42); g.fillStyle = "#d8cdb2"; g.fillRect(px + 10 + i * 21, py - 52, 3, 42); }
        g.fillStyle = "#e8dfc6"; g.fillRect(px - 4, py - 62, 188, 10); g.beginPath(); g.moveTo(px - 4, py - 62); g.lineTo(px + 90, py - 80); g.lineTo(px + 184, py - 62); g.fill();
        fillRidge(base + 8, a, "#c8bea6", "#ddd4bc");
        for (let x = 0; x < LW; x += 22 + R() * 16) { if (x > ax - 250 && x < ax + 260 && R() < .5) continue; const w = 18 + R() * 12, h = 10 + R() * 18, y = groundUnder(xx => ridge(base + 8, a, xx), x, w) + 4; g.fillStyle = ["#f4f0e6", "#ece2cc", "#e8d8b8"][Math.floor(R() * 3)]; g.fillRect(x, y - h, w, h); g.fillStyle = "#b8a080"; g.fillRect(x + 3, y - h + 3, 4, 4); }
      } else {
        fillRidge(base, a, del ? "#8a8a6a" : "#6a9a4a", del ? "#a8a880" : "#8aba5a");
        // ruins: broken columns, some still standing with a piece of roof beam, and fallen drums
        for (let x = 80; x < LW; x += 260 + R() * 160) {
          const y = groundUnder(xx => ridge(base, a, xx), x, 120) + 4;
          if (del && R() < .5) {
            // the Tholos: a round temple, three columns still up
            g.fillStyle = "#d8ccb0"; g.fillRect(x, y - 8, 90, 8); for (let i = 0; i < 3; i++) { g.fillStyle = "#f0e8d4"; g.fillRect(x + 12 + i * 28, y - 60, 9, 52); } g.fillStyle = "#e4dac2"; g.fillRect(x + 6, y - 68, 66, 8);
          } else {
            const n = 4 + Math.floor(R() * 4);
            g.fillStyle = "#d8ccb0"; g.fillRect(x, y - 6, n * 20 + 10, 6);
            for (let i = 0; i < n; i++) { const h = 20 + R() * 40; g.fillStyle = "#f0e8d4"; g.fillRect(x + 6 + i * 20, y - 6 - h, 10, h); g.fillStyle = "#d4c8ac"; g.fillRect(x + 12 + i * 20, y - 6 - h, 3, h); }
            g.fillStyle = "#e8dec6"; g.beginPath(); g.ellipse(x + n * 20 + 30, y - 4, 10, 6, 0, 0, 7); g.fill();
          }
        }
        for (let x = 30; x < LW; x += 70 + R() * 80) { const y = ridge(base, a, x) + 2; if (del) { g.fillStyle = "#6a7a4a"; g.beginPath(); g.ellipse(x, y - 10, 14, 9, 0, 0, 7); g.fill(); } else { g.fillStyle = "#2e5a2e"; g.beginPath(); g.ellipse(x, y - 26, 16, 10, 0, 0, 7); g.fill(); g.fillStyle = "#5a4030"; g.fillRect(x - 2, y - 18, 4, 18); } }
      }
    });
    out.near = layerCanvas(() => {
      const a = [[10, 4, 2], [6, 9, 1]];
      fillRidge(392, a, ath ? "#d8cfb8" : del ? "#a8a27a" : "#7aa858", ath ? "#ece4d0" : del ? "#c0ba90" : "#98c070");
      for (let x = 0; x < LW; x += 50 + R() * 60) { const y = ridge(392, a, x) + 3; g.fillStyle = del || ath ? "#7a8a5a" : "#4a7a3a"; g.beginPath(); g.ellipse(x, y - 5, 10, 6, 0, 0, 7); g.fill(); }
    });
  }
  else if (scene === "meteora") {
    // Meteora: giant rounded pillars of rock that rise from the green valley, with monasteries balanced on top
    out.far = layerCanvas(() => { fillRidge(250, [[30, 2, 1], [12, 6, 2]], "#8a96a8"); });
    out.mid = layerCanvas(() => {
      const a = [[8, 3, 1], [4, 8, 2]];
      for (let x = 40; x < LW; x += 170 + R() * 140) {
        const w = 70 + R() * 70, top = 70 + R() * 90, gy = 350;
        g.fillStyle = "#8a7a68"; g.beginPath(); g.moveTo(x, gy); g.lineTo(x + w * .06, top + 30); g.quadraticCurveTo(x + w * .1, top, x + w * .5, top - 6); g.quadraticCurveTo(x + w * .9, top, x + w * .94, top + 30); g.lineTo(x + w, gy); g.fill();
        g.fillStyle = "#6e6050"; g.beginPath(); g.moveTo(x + w * .6, top); g.quadraticCurveTo(x + w * .9, top, x + w * .94, top + 30); g.lineTo(x + w, gy); g.lineTo(x + w * .7, gy); g.fill();
        g.strokeStyle = "rgba(60,50,40,.4)"; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x + w * (.2 + k * .18), top + 20); g.lineTo(x + w * (.18 + k * .19), gy); g.stroke(); }
        if (R() < .7) {
          // a monastery on the top: white walls, red-brown roofs, a little dome
          const mx = x + w * .2, mw = w * .6, my = top - 2;
          g.fillStyle = "#d8ccb0"; g.fillRect(mx, my - 20, mw, 20); g.fillStyle = "#a84a30"; g.beginPath(); g.moveTo(mx - 3, my - 20); g.lineTo(mx + mw / 2, my - 32); g.lineTo(mx + mw + 3, my - 20); g.fill();
          g.fillStyle = "#3a3a44"; for (let i = 0; i < 3; i++) g.fillRect(mx + 6 + i * mw / 3, my - 14, 4, 6);
          g.fillStyle = "#b85a3a"; g.beginPath(); g.arc(mx + mw * .8, my - 22, 6, Math.PI, 0); g.fill();
        }
      }
      fillRidge(348, a, "#6a9a4a", "#88b860");
    });
    out.near = layerCanvas(() => {
      const a = [[10, 4, 2], [6, 9, 1]];
      fillRidge(392, a, "#5a8a40", "#78a856");
      for (let x = 0; x < LW; x += 40 + R() * 40) { const y = ridge(392, a, x) + 2; g.fillStyle = "#2e5a2a"; g.beginPath(); g.ellipse(x, y - 14, 7, 16, 0, 0, 7); g.fill(); }
    });
  }
  else if (scene === "ionian") {
    // The Ionian islands: turquoise water, steep white cliffs with green pines on top, a sandy cove with a shipwreck
    out.far = layerCanvas(() => {
      fillRidge(255, [[34, 2, 1], [14, 6, 2]], "#7a9a7a");
      g.fillStyle = "#1aa8c8"; g.fillRect(0, 300, LW, 200);
      g.fillStyle = "rgba(255,255,255,.5)"; for (let x = 0; x < LW; x += 16) g.fillRect(x + R() * 10, 306 + R() * 40, 10, 1.5);
    });
    out.mid = layerCanvas(() => {
      for (let x = 0; x < LW; x += 380 + R() * 140) {
        const w = 220 + R() * 60, top = 220 + R() * 30;
        g.fillStyle = "#f2efe6"; g.beginPath(); g.moveTo(x, 346); g.lineTo(x + 10, top); g.lineTo(x + w - 10, top + 6); g.lineTo(x + w, 346); g.fill();
        g.fillStyle = "#dcd8cc"; for (let k = 0; k < 6; k++) g.fillRect(x + 20 + k * w / 7, top + 10, 3, 330 - top);
        g.fillStyle = "#3a6a3a"; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(x + 14 + k * w / 8, top + 2, 12 + R() * 6, Math.PI, 0); g.fill(); }
        // the cove: a strip of white sand at the foot, and on one, an old rusty shipwreck
        g.fillStyle = "#f8f2e0"; g.fillRect(x + 30, 338, w - 60, 10);
        if (R() < .5) { g.fillStyle = "#8a5a3a"; g.beginPath(); g.moveTo(x + 80, 338); g.lineTo(x + 150, 338); g.lineTo(x + 140, 326); g.lineTo(x + 90, 330); g.fill(); g.fillStyle = "#6a4a2a"; g.fillRect(x + 110, 312, 3, 18); }
      }
    });
    out.near = layerCanvas(() => {
      const a = [[10, 4, 2], [6, 9, 1]];
      fillRidge(392, a, "#e8dcbc", "#f6eed8");
    });
  }
  else if (scene === "crete") {
    // Crete: the walls of a deep gorge (Samaria) in warm grey and orange rock, cypress trees, wild herbs, and the red
    // columns of the palace of Knossos, the home of the Minotaur
    out.far = layerCanvas(() => { fillRidge(160, [[60, 2, 1], [30, 5, 2], [10, 12, 3]], "#a08a72"); fillRidge(230, [[40, 3, 2], [16, 8, 1]], "#8a7460"); });
    out.mid = layerCanvas(() => {
      const a = [[16, 3, 1], [8, 7, 2]], base = 330;
      fillRidge(base, a, "#9a8a5e", "#b8a870");
      for (let x = 120; x < LW; x += 520 + R() * 200) {
        // Knossos: red columns that are thinner at the bottom, black capitals, on a cream base
        const y = groundUnder(xx => ridge(base, a, xx), x, 140) + 4;
        g.fillStyle = "#e8dcc0"; g.fillRect(x, y - 10, 140, 10); g.fillRect(x, y - 64, 140, 10);
        for (let i = 0; i < 5; i++) { g.fillStyle = "#b8322a"; g.beginPath(); g.moveTo(x + 10 + i * 28, y - 10); g.lineTo(x + 8 + i * 28, y - 54); g.lineTo(x + 20 + i * 28, y - 54); g.lineTo(x + 18 + i * 28, y - 10); g.fill(); g.fillStyle = "#2a2a30"; g.fillRect(x + 6 + i * 28, y - 58, 16, 4); }
      }
      for (let x = 30; x < LW; x += 60 + R() * 70) { const y = ridge(base, a, x) + 2; g.fillStyle = "#2a4a2a"; g.beginPath(); g.ellipse(x, y - 22, 5, 22, 0, 0, 7); g.fill(); }
    });
    out.near = layerCanvas(() => {
      const a = [[10, 4, 2], [6, 9, 1]];
      fillRidge(392, a, "#c8b088", "#ddc8a0");
      for (let x = 0; x < LW; x += 30 + R() * 30) { const y = ridge(392, a, x) + 3; g.fillStyle = R() < .5 ? "#8a7ab8" : "#6a8a4a"; g.beginPath(); g.ellipse(x, y - 4, 6, 4, 0, 0, 7); g.fill(); }
    });
  }
  else if (scene === "chianti" || scene === "orcia") {
    // In spring. The Chianti: soft green hills with rows of young vines, stone farms with a cypress lane, trees in
    // blossom and San Gimignano's towers far away. The Val d'Orcia: green waves of young wheat full of red poppies, a
    // lonely farm on a hilltop, round bales of the first hay and Pienza on a hill.
    const orc = scene === "orcia";
    out.far = layerCanvas(() => {
      fillRidge(262, [[22, 2, 1], [10, 5, 2]], orc ? "#a8b0b8" : "#93a8a0");
      // a hill town far away: San Gimignano with its tall towers, or Pienza with its church
      const tx = 980, ty = ridge(262, [[22, 2, 1], [10, 5, 2]], tx) + 2;
      g.fillStyle = orc ? "#b8a898" : "#a89a8a"; g.fillRect(tx - 60, ty - 14, 120, 14);
      (orc ? [[-30, 22], [-6, 30], [20, 18]] : [[-44, 40], [-30, 52], [-14, 34], [4, 58], [18, 44], [34, 30]]).forEach(([dx, h]) => g.fillRect(tx + dx, ty - 14 - h, 7, h));
    });
    out.mid = layerCanvas(() => {
      const a = orc ? [[18, 2, 1], [9, 5, 2]] : [[16, 3, 1], [8, 7, 2]], base = 332;
      fillRidge(base, a, orc ? "#86b84a" : "#88a64a", orc ? "#a8d466" : "#a6c060");
      if (orc) {
        // waves of young wheat: lighter bands along the hills, and fields of red poppies
        g.fillStyle = "rgba(230,250,180,.35)"; for (let x = 0; x < LW; x += 4) for (let k = 1; k < 4; k++) g.fillRect(x, ridge(base, a, x) + k * 14 + Math.sin(x / 40 + k) * 3, 4, 2);
        g.fillStyle = "#d8342a"; for (let x = 0; x < LW; x += 160 + R() * 120) for (let i = 0; i < 40; i++) g.fillRect(x + R() * 90, ridge(base, a, x) + 8 + R() * 40, 2, 2);
      } else {
        // rows of vines along the slopes
        g.fillStyle = "#4e7a32"; for (let x = 0; x < LW; x += 7) for (let k = 1; k < 5; k++) { const y = ridge(base, a, x) + k * 11; if ((x / 7 + k * 3) % 9 < 6) g.fillRect(x, y, 5, 3); }
      }
      // farms on the hilltops, each with a lane of cypresses winding up to it
      for (let x = 90; x < LW; x += 300 + R() * 180) {
        const w = 44, y = groundUnder(xx => ridge(base, a, xx), x, w) + 3;
        tuscanHouse(x, y, w, 24, orc ? "#e2c89a" : "#d8b888", true);
        for (let i = 1; i < 7; i++) tuscanCypress(x - 8 - i * 11 + Math.sin(i * 1.3) * 6, ridge(base, a, x - 8 - i * 11) + 6 + i * 4, 26 - i);
      }
      if (orc) for (let x = 40; x < LW; x += 90 + R() * 110) { const y = ridge(base, a, x) + 20 + R() * 16; g.fillStyle = "#c8b25a"; g.beginPath(); g.arc(x, y - 5, 5, 0, 7); g.fill(); g.fillStyle = "#a87a3a"; g.beginPath(); g.arc(x, y - 5, 2, 0, 7); g.fill(); }
    });
    out.near = layerCanvas(() => {
      const a = [[10, 4, 2], [6, 9, 1]];
      fillRidge(392, a, orc ? "#78a844" : "#78a048", orc ? "#94c45a" : "#94b860");
      for (let x = 0; x < LW; x += 70 + R() * 70) {
        const y = ridge(392, a, x) + 3, r = R();
        if (r < .4) tuscanCypress(x, y, 40 + R() * 16);
        else if (orc) { g.fillStyle = "#d8342a"; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(x + i * 6, y - 4 - (i % 2) * 3, 2, 0, 7); g.fill(); } }
        else if (r < .7) tuscanBlossom(x, y, R() < .5 ? "#f6d8e4" : "#fbf4f4");
        else tuscanOlive(x, y, 1);
      }
    });
  }
  else if (scene === "pisa") {
    // Pisa, the Piazza dei Miracoli: a green lawn with the white cathedral, the round Baptistery and the leaning tower
    out.far = layerCanvas(() => { fillRidge(266, [[16, 2, 1], [8, 5, 2]], "#90a0b0"); });
    out.mid = layerCanvas(() => {
      const a = [[3, 2, 1], [2, 5, 2]], base = 340;
      // the old city wall behind the square, with red roofs peeping over it
      g.fillStyle = "#c89a6a"; g.fillRect(0, base - 40, LW, 40);
      for (let x = 0; x < LW; x += 40) { g.fillStyle = "#b8865a"; g.fillRect(x, base - 46, 22, 6); }
      // one cathedral and one Baptistery; the leaning tower is not here: there is only one, and it stands in the level
      {
        const cx = 820, bx = 380;
        g.fillStyle = "#f2eee4"; g.fillRect(bx - 50, base - 90, 100, 90); g.beginPath(); g.ellipse(bx, base - 90, 50, 42, 0, Math.PI, 0); g.fill();
        g.fillStyle = "#c8443a"; g.beginPath(); g.ellipse(bx, base - 120, 24, 14, 0, Math.PI, 0); g.fill();
        g.fillStyle = "#d8d2c4"; for (let i = 0; i < 7; i++) g.fillRect(bx - 44 + i * 14, base - 60, 5, 20);
        g.fillStyle = "#f4f0e8"; g.fillRect(cx - 120, base - 80, 240, 80); g.beginPath(); g.moveTo(cx - 130, base - 80); g.lineTo(cx - 60, base - 120); g.lineTo(cx, base - 80); g.fill();
        g.fillStyle = "#c8c2b4"; for (let k = 0; k < 5; k++) g.fillRect(cx - 120, base - 76 + k * 15, 240, 2);
        g.fillStyle = "#b8b0a0"; for (let i = 0; i < 9; i++) g.fillRect(cx - 120 + i * 27 + 8, base - 40, 10, 40);
        g.fillStyle = "#c8443a"; g.beginPath(); g.ellipse(cx + 70, base - 80, 26, 22, 0, Math.PI, 0); g.fill();
      }
      fillRidge(base, a, "#5aa040", "#78b858");
    });
    out.near = layerCanvas(() => { const a = [[4, 3, 2], [3, 7, 1]]; fillRidge(394, a, "#4e9638", "#6aae4a"); });
  }
  else if (scene === "firenze") {
    // Florence: the hills of Fiesole with cypresses, a sea of red roofs, the great dome of the Duomo, Giotto's bell tower,
    // the Palazzo Vecchio, and the river Arno with the Ponte Vecchio and its shops on the bridge
    out.far = layerCanvas(() => {
      const a = [[20, 2, 1], [8, 6, 2]]; fillRidge(254, a, "#8aa088");
      for (let x = 10; x < LW; x += 40 + R() * 40) tuscanCypress(x, ridge(254, a, x) + 8, 18, "#5a7a5e");
    });
    out.mid = layerCanvas(() => {
      const a = [[6, 3, 1], [4, 7, 2]], base = 336;
      fillRidge(base + 6, a, "#c8a070");
      for (let x = 0; x < LW; x += 20 + R() * 14) { const w = 22 + R() * 14, h = 20 + R() * 26, y = groundUnder(xx => ridge(base + 6, a, xx), x, w) + 4; tuscanHouse(x, y, w, h, ["#e8c890", "#e0b880", "#f0d8a8", "#d8a878"][Math.floor(R() * 4)]); }
      // one Duomo, one bell tower and one Palazzo Vecchio (a layer is wider than the screen, so never two at once)
      for (const dx of [820]) {
        const y = base - 30;
        // the Duomo: an octagonal drum and the great red dome with white ribs and a lantern on top
        g.fillStyle = "#f2ece0"; g.fillRect(dx - 90, y - 40, 180, 40); g.fillStyle = "#6a9a6a"; for (let i = 0; i < 8; i++) g.fillRect(dx - 86 + i * 22, y - 36, 3, 32);
        g.fillStyle = "#f2ece0"; g.fillRect(dx - 60, y - 64, 120, 26);
        g.fillStyle = "#c8583a"; g.beginPath(); g.moveTo(dx - 58, y - 64); g.quadraticCurveTo(dx - 52, y - 150, dx, y - 156); g.quadraticCurveTo(dx + 52, y - 150, dx + 58, y - 64); g.fill();
        g.strokeStyle = "#f4ece0"; g.lineWidth = 2.5; for (const k of [-.6, 0, .6]) { g.beginPath(); g.moveTo(dx + k * 58, y - 64); g.quadraticCurveTo(dx + k * 40, y - 140, dx, y - 156); g.stroke(); }
        g.fillStyle = "#f4ece0"; g.fillRect(dx - 6, y - 172, 12, 16); g.fillStyle = "#d8a040"; g.beginPath(); g.arc(dx, y - 176, 4, 0, 7); g.fill();
        // Giotto's bell tower, in white, green and pink marble
        g.fillStyle = "#f4ece0"; g.fillRect(dx + 110, y - 150, 30, 150); g.fillStyle = "#6a9a6a"; g.fillRect(dx + 110, y - 150, 3, 150); g.fillRect(dx + 137, y - 150, 3, 150);
        g.fillStyle = "#d8909a"; for (let k = 0; k < 5; k++) g.fillRect(dx + 113, y - 140 + k * 28, 24, 3);
        // the Palazzo Vecchio: a fortress of brown stone with a tall tower and battlements
        const px = dx - 300; g.fillStyle = "#b08a5a"; g.fillRect(px, y - 60, 90, 60); g.fillRect(px + 34, y - 150, 22, 90);
        g.fillStyle = "#9a7448"; battlements(px, px + 90, y - 60, 6); battlements(px + 30, px + 60, y - 150, 5);
        g.fillStyle = "#3a3a44"; g.fillRect(px + 40, y - 138, 10, 8);
      }
    });
    out.near = layerCanvas(() => {
      // the Arno, and the Ponte Vecchio with its little coloured shops
      g.fillStyle = "#6a8a6a"; g.fillRect(0, 380, LW, VIEW_H - 380);
      g.fillStyle = "rgba(255,255,255,.35)"; for (let x = 0; x < LW; x += 18) g.fillRect(x + R() * 10, 388 + R() * 30, 10, 1.5);
      for (const bx of [620]) {
        g.fillStyle = "#c8a070"; g.fillRect(bx, 350, 300, 22);
        for (let i = 0; i < 3; i++) { g.fillStyle = "#6a8a6a"; g.beginPath(); g.ellipse(bx + 50 + i * 100, 372, 38, 18, 0, Math.PI, 0); g.fill(); }
        g.fillStyle = "#c8a070"; for (let i = 0; i < 4; i++) g.fillRect(bx + i * 100 - 6, 372, 12, 30);
        for (let i = 0; i < 12; i++) { g.fillStyle = ["#e0a860", "#d8803a", "#e8c070", "#c8683a"][i % 4]; g.fillRect(bx + i * 25, 326 + (i % 3) * 4, 24, 24 - (i % 3) * 4); g.fillStyle = "#a84a2a"; g.fillRect(bx + i * 25 - 1, 324 + (i % 3) * 4, 26, 4); g.fillStyle = "#4a3a2a"; g.fillRect(bx + i * 25 + 8, 336 + (i % 3) * 4, 6, 6); }
      }
    });
  }
  else if (scene === "lucca") {
    // Lucca: the Apuan Alps behind (with the white scars of the marble quarries), red roofs and towers, the Guinigi
    // tower with oak trees growing on top, and in front the great brick walls with a row of trees on them
    out.far = layerCanvas(() => {
      const a = [[40, 2, 1], [18, 5, 2], [8, 11, 3]]; fillRidge(220, a, "#8a98a8");
      // the white scars of the marble quarries of Carrara, high on the slopes
      g.fillStyle = "#d8dee6"; for (let x = 60; x < LW; x += 200 + R() * 160) { const y = ridge(220, a, x) + 14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y + 1); g.lineTo(x + 7, y + 7); g.lineTo(x + 1, y + 6); g.fill(); g.fillRect(x + 3, y + 8, 6, 2); }
    });
    out.mid = layerCanvas(() => {
      const a = [[4, 3, 1], [3, 7, 2]], base = 330;
      fillRidge(base + 6, a, "#c09068");
      for (let x = 0; x < LW; x += 22 + R() * 14) { const w = 22 + R() * 14, h = 18 + R() * 22, y = groundUnder(xx => ridge(base + 6, a, xx), x, w) + 4; tuscanHouse(x, y, w, h, ["#e8c090", "#e0b07a", "#f0d0a0"][Math.floor(R() * 3)]); }
      for (const tx of [560]) {
        // the Guinigi tower with its little wood of oaks on the roof
        const y = base - 10; g.fillStyle = "#a8603a"; g.fillRect(tx, y - 150, 30, 150); g.fillStyle = "#8a4a2a"; for (let k = 0; k < 6; k++) g.fillRect(tx + 10, y - 140 + k * 24, 8, 10);
        g.fillStyle = "#3e6a2e"; [[-6, -162, 14], [12, -170, 16], [30, -160, 13]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(tx + dx, y + dy, r, 0, 7); g.fill(); });
        // the clock tower (Torre delle Ore)
        const cx = tx + 260; g.fillStyle = "#b8784a"; g.fillRect(cx, y - 110, 24, 110); g.fillStyle = "#f4ece0"; g.beginPath(); g.arc(cx + 12, y - 92, 7, 0, 7); g.fill(); g.strokeStyle = "#3a3a44"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx + 12, y - 92); g.lineTo(cx + 12, y - 97); g.moveTo(cx + 12, y - 92); g.lineTo(cx + 16, y - 92); g.stroke();
      }
    });
    out.near = layerCanvas(() => {
      // the city walls: red brick, with a grassy bank and a row of plane trees on top
      g.fillStyle = "#b0603a"; g.fillRect(0, 360, LW, VIEW_H - 360); g.fillStyle = "#9a5030"; for (let y = 366; y < VIEW_H; y += 10) for (let x = (y / 10) % 2 * 14; x < LW; x += 28) g.fillRect(x, y, 24, 2);
      g.fillStyle = "#6a9a48"; g.fillRect(0, 352, LW, 10);
      for (let x = 20; x < LW; x += 64) { g.fillStyle = "#8a7a62"; g.fillRect(x - 3, 314, 6, 40); g.fillStyle = "#4e8238"; g.beginPath(); g.arc(x, 304, 22, 0, 7); g.fill(); g.fillStyle = "#62983e"; g.beginPath(); g.arc(x - 6, 298, 12, 0, 7); g.fill(); }
    });
  }
  else if (scene === "siena") {
    // Siena on its three hills: houses of burnt-sienna brick, the slim Torre del Mangia with its white crown, and the
    // cathedral with its stripes of black and white marble
    out.far = layerCanvas(() => { fillRidge(262, [[18, 2, 1], [9, 5, 2]], "#9aa890"); });
    out.mid = layerCanvas(() => {
      const a = [[22, 3, 1], [8, 6, 2]], base = 330;
      fillRidge(base, a, "#a8683e");
      for (let x = 0; x < LW; x += 20 + R() * 14) { const w = 22 + R() * 12, h = 18 + R() * 26, y = groundUnder(xx => ridge(base, a, xx), x, w) + 4; tuscanHouse(x, y, w, h, ["#c07a4a", "#b86a3e", "#d08a58", "#a85e36"][Math.floor(R() * 4)]); }
      for (const tx of [520]) {
        const y = groundUnder(xx => ridge(base, a, xx), tx - 10, 30);
        // the Torre del Mangia: very tall and thin, with a white stone crown
        // (its crown is light stone, but not as pale as the sun, and with a dark edge: the sun is always behind it)
        g.fillStyle = "#a05a34"; g.fillRect(tx, y - 200, 18, 200); g.fillStyle = "#d4bf9c"; g.fillRect(tx - 4, y - 214, 26, 14); battlements(tx - 4, tx + 22, y - 214, 4);
        g.fillRect(tx + 4, y - 236, 10, 22);
        g.strokeStyle = "#7a4428"; g.lineWidth = 1.5; g.strokeRect(tx - 4, y - 214, 26, 14); g.strokeRect(tx + 4, y - 236, 10, 22);
        // the cathedral: black and white stripes, and its striped bell tower
        const dx = tx + 380, dy = groundUnder(xx => ridge(base, a, xx), dx - 70, 140);
        for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "#2a2a30" : "#f2ece0"; g.fillRect(dx - 70, dy - 80 + k * 10, 140, 10); }
        // the front: three pointed gables over the doors, in white marble with pink and dark trim
        for (const gx of [-46, 0, 46]) { g.fillStyle = "#f2ece0"; g.beginPath(); g.moveTo(dx + gx - 22, dy - 80); g.lineTo(dx + gx, dy - (gx ? 104 : 118)); g.lineTo(dx + gx + 22, dy - 80); g.fill(); g.fillStyle = "#c87a7a"; g.beginPath(); g.arc(dx + gx, dy - (gx ? 90 : 98), 5, 0, 7); g.fill(); }
        for (let k = 0; k < 14; k++) { g.fillStyle = k % 2 ? "#2a2a30" : "#f2ece0"; g.fillRect(dx + 84, dy - 140 + k * 10, 20, 10); }
        g.fillStyle = "#2a2a30"; g.beginPath(); g.ellipse(dx - 30, dy - 80, 24, 18, 0, Math.PI, 0); g.fill();
      }
    });
    out.near = layerCanvas(() => {
      const a = [[10, 4, 2], [6, 9, 1]]; fillRidge(392, a, "#8a9a58", "#a4b46c");
      for (let x = 0; x < LW; x += 80 + R() * 70) tuscanOlive(x, ridge(392, a, x) + 3, .9);
    });
  }
  else if (scene === "saturnia") {
    // The hot springs of Saturnia: warm water tumbling down white and cream terraces of travertine, pools as blue as
    // the sky, an old mill at the top, and wisps of steam
    out.far = layerCanvas(() => { fillRidge(258, [[18, 2, 1], [9, 5, 2]], "#88a080"); });
    out.mid = layerCanvas(() => {
      const a = [[10, 2, 1], [5, 6, 2]], base = 300;
      fillRidge(base, a, "#7a9a58", "#94b46a");
      // the terraces: rows of curved white ledges, each holding a blue pool
      for (let k = 0; k < 4; k++) {
        const y = base + 14 + k * 16;
        for (let x = -20 + k * 26; x < LW; x += 74) {
          g.fillStyle = "#efe6d0"; g.beginPath(); g.ellipse(x + 36, y + 6, 40, 9, 0, 0, Math.PI); g.fill();
          g.fillStyle = "#62c4d4"; g.beginPath(); g.ellipse(x + 36, y + 4, 33, 5, 0, 0, 7); g.fill();
          g.fillStyle = "rgba(255,255,255,.6)"; g.fillRect(x + 22, y + 4, 10, 1.5);
          g.fillStyle = "#dcd0b4"; g.fillRect(x + 4, y + 6, 64, 2);
        }
      }
      for (const mx of [620]) {
        // the old mill: a stone house with a red roof and a little waterfall beside it
        const y = ridge(base, a, mx) + 4; tuscanHouse(mx, y, 50, 30, "#c8b496", true);
        g.fillStyle = "rgba(220,245,250,.8)"; g.fillRect(mx + 54, y - 4, 8, 34);
      }
      g.fillStyle = "rgba(255,255,255,.35)"; for (let x = 0; x < LW; x += 90) { g.beginPath(); g.ellipse(x + R() * 40, base + 20 + R() * 40, 18, 7, 0, 0, 7); g.fill(); }
    });
    out.near = layerCanvas(() => {
      const a = [[6, 4, 2], [4, 9, 1]];
      fillRidge(390, a, "#e8dcc0", "#f6eedc");
      for (let x = 0; x < LW; x += 60 + R() * 50) { const y = ridge(390, a, x) + 8; g.fillStyle = "#5ac0d0"; g.beginPath(); g.ellipse(x, y, 22, 4, 0, 0, 7); g.fill(); }
    });
  }
  else if (scene === "maremma") {
    // The Maremma coast: the sea with the island of Elba, a Spanish fortress on a green hill, umbrella pines, and a beach
    // with rows of striped umbrellas
    out.far = layerCanvas(() => {
      g.fillStyle = "#2a88c8"; g.fillRect(0, 300, LW, 200);
      g.fillStyle = "#8a9aa8"; g.beginPath(); g.moveTo(700, 302); g.quadraticCurveTo(820, 236, 980, 270); g.quadraticCurveTo(1060, 262, 1120, 302); g.fill();
      g.fillStyle = "rgba(255,255,255,.5)"; for (let x = 0; x < LW; x += 16) g.fillRect(x + R() * 10, 306 + R() * 40, 10, 1.5);
      for (let x = 100; x < LW; x += 380) { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(x, 318); g.lineTo(x + 6, 300); g.lineTo(x + 12, 318); g.fill(); }
    });
    out.mid = layerCanvas(() => {
      const a = [[24, 2, 1], [8, 6, 2]], base = 344;
      fillRidge(base, a, "#6a9248", "#86ac5a");
      // the fortress on the hill: thick walls, a square tower
      const fx = 400, fy = ridge(base, a, fx) + 4; g.fillStyle = "#c8b08a"; g.fillRect(fx - 50, fy - 30, 100, 30); g.fillRect(fx - 12, fy - 56, 24, 26); g.fillStyle = "#b09870"; battlements(fx - 50, fx + 50, fy - 30, 6); battlements(fx - 12, fx + 12, fy - 56, 5);
      for (let x = 30; x < LW; x += 90 + R() * 90) tuscanPine(x, ridge(base, a, x) + 4, 40 + R() * 16);
    });
    out.near = layerCanvas(() => {
      const a = [[3, 3, 2], [2, 8, 1]];
      fillRidge(394, a, "#ecdcb0", "#f6ead0");
      // rows of beach umbrellas, all in the same stripes
      for (let x = 10; x < LW; x += 34) { const y = ridge(394, a, x) + 4; g.fillStyle = "#6a5a4a"; g.fillRect(x - 1, y - 18, 2, 18); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#f4f0e6" : "#2a7ac0"; g.beginPath(); g.moveTo(x, y - 24); g.lineTo(x - 12 + i * 6, y - 16); g.lineTo(x - 6 + i * 6, y - 16); g.fill(); } }
    });
  }
  else if (scene === "plouminou" || scene === "saintmalo") {
    // Brittany. Plouminou: a fishing village of grey granite houses with dark slate roofs and blue shutters, a
    // lighthouse on the rocks, and boats lying on the mud at low tide. Saint-Malo: the walled town rising out of the sea,
    // tall granite houses behind the ramparts and the spire of the cathedral.
    const sm = scene === "saintmalo";
    out.far = layerCanvas(() => {
      g.fillStyle = "#4a7a98"; g.fillRect(0, 300, LW, 200);
      for (let x = 80; x < LW; x += 260 + R() * 200) { const w = 40 + R() * 70; g.fillStyle = "#5a6a6a"; g.beginPath(); g.moveTo(x, 304); g.quadraticCurveTo(x + w / 2, 282 - R() * 10, x + w, 304); g.fill(); }
      g.fillStyle = "rgba(255,255,255,.4)"; for (let x = 0; x < LW; x += 18) g.fillRect(x + R() * 10, 308 + R() * 34, 10, 1.5);
      if (sm) {
        // Fort National on its rock out at sea (once): at low tide you walk there across the sand
        const fx = 1180; g.fillStyle = "#5a5a5c"; g.beginPath(); g.ellipse(fx, 304, 70, 16, 0, Math.PI, 0); g.fill();
        g.fillStyle = "#7a7874"; g.fillRect(fx - 50, 270, 100, 26); g.fillStyle = "#6a6864"; battlements(fx - 50, fx + 50, 270, 6);
        g.fillRect(fx - 14, 252, 28, 18); battlements(fx - 14, fx + 14, 252, 5);
        g.fillStyle = "#3a3a42"; g.fillRect(fx - 1, 232, 2, 20); g.fillStyle = "#1d1d1d"; g.fillRect(fx + 1, 232, 12, 8); g.fillStyle = "#f4f0e6"; g.fillRect(fx + 1, 234, 12, 2); g.fillRect(fx + 1, 238, 12, 2);
      }
    });
    out.mid = layerCanvas(() => {
      const a = sm ? [[3, 2, 1], [2, 6, 2]] : [[14, 3, 1], [7, 7, 2]], base = sm ? 330 : 336;
      if (sm) {
        // the ramparts, with the tall houses packed behind them, and one cathedral spire
        g.fillStyle = "#7a7a78"; g.fillRect(0, base - 34, LW, 40);
        for (let x = 0; x < LW; x += 26 + R() * 10) { const w = 24 + R() * 8, h = 40 + R() * 30; g.fillStyle = ["#8a8884", "#7e7c78", "#9a968e"][Math.floor(R() * 3)]; g.fillRect(x, base - 34 - h, w, h); g.fillStyle = "#3e4450"; g.beginPath(); g.moveTo(x - 2, base - 34 - h); g.lineTo(x + w / 2, base - 48 - h); g.lineTo(x + w + 2, base - 34 - h); g.fill(); g.fillStyle = "#3a4a5a"; for (let k = 0; k < 3; k++) g.fillRect(x + 4 + k * 7, base - 30 - h + 6, 4, 6); g.fillStyle = "#4a3a2a"; g.fillRect(x + w / 2 - 3, base - 52 - h, 3, 8); }
        g.fillStyle = "#6a6a68"; battlements(0, LW, base - 34, 8);
        const sx = 760; g.fillStyle = "#6e6c68"; g.fillRect(sx - 14, base - 150, 28, 80); g.beginPath(); g.moveTo(sx - 16, base - 150); g.lineTo(sx, base - 214); g.lineTo(sx + 16, base - 150); g.fill();
        fillRidge(base + 4, a, "#d8c8a0", "#e8dcb8");
      } else {
        fillRidge(base, a, "#7a8a5a", "#94a46a");
        for (let x = 20; x < LW; x += 34 + R() * 28) { const w = 26 + R() * 12, h = 18 + R() * 12, y = groundUnder(xx => ridge(base, a, xx), x, w) + 3; bretonHouse(x, y, w, h); }
        // the lighthouse on its rock
        const lx = 1180, ly = ridge(base, a, lx) + 2; g.fillStyle = "#5a5a5c"; g.beginPath(); g.ellipse(lx, ly, 26, 8, 0, Math.PI, 0); g.fill();
        g.fillStyle = "#ece8e0"; g.beginPath(); g.moveTo(lx - 9, ly - 4); g.lineTo(lx - 6, ly - 84); g.lineTo(lx + 6, ly - 84); g.lineTo(lx + 9, ly - 4); g.fill();
        g.fillStyle = "#c83a32"; g.fillRect(lx - 8, ly - 40, 16, 12); g.fillRect(lx - 7, ly - 84, 14, 8); g.fillStyle = "#f4d46a"; g.fillRect(lx - 5, ly - 94, 10, 10); g.fillStyle = "#c83a32"; g.beginPath(); g.moveTo(lx - 7, ly - 94); g.lineTo(lx, ly - 102); g.lineTo(lx + 7, ly - 94); g.fill();
      }
    });
    out.near = layerCanvas(() => {
      const a = [[4, 3, 2], [3, 8, 1]];
      // the mud (or the beach) at low tide, with boats lying on their side
      fillRidge(394, a, sm ? "#d8c8a0" : "#8a7a5a", sm ? "#e8dcb8" : "#a08e6a");
      for (let x = 60; x < LW; x += 180 + R() * 160) {
        const y = ridge(394, a, x) + 4, c = ["#2a6ab0", "#d84a3a", "#f2c84a", "#3a8a5a"][Math.floor(R() * 4)];
        g.save(); g.translate(x, y - 6); g.rotate(-.25); g.fillStyle = c; g.beginPath(); g.moveTo(-24, -8); g.lineTo(24, -8); g.lineTo(16, 6); g.lineTo(-18, 6); g.fill(); g.fillStyle = "#f4f0e6"; g.fillRect(-22, -10, 44, 3); g.fillStyle = "#6a5a4a"; g.fillRect(-2, -34, 3, 26); g.restore();
      }
    });
  }
  else if (scene === "montstmichel") {
    // Mont-Saint-Michel: the rock island in the huge, flat bay of sand, with the village up its sides, the abbey on top
    // and its spire with the golden archangel; the sea far out, a line of shining water
    out.far = layerCanvas(() => { g.fillStyle = "#8aa0a8"; g.fillRect(0, 300, LW, 200); g.fillStyle = "rgba(255,255,255,.35)"; for (let x = 0; x < LW; x += 30) g.fillRect(x + R() * 20, 304 + R() * 8, 18, 1.5); });
    out.mid = layerCanvas(() => {
      const base = 336;
      g.fillStyle = "#cbb894"; g.fillRect(0, base - 22, LW, 60);
      const mx = 820;
      g.fillStyle = "#7a7468"; g.beginPath(); g.moveTo(mx - 150, base - 20); g.quadraticCurveTo(mx - 110, base - 90, mx - 50, base - 120); g.lineTo(mx + 50, base - 124); g.quadraticCurveTo(mx + 120, base - 90, mx + 160, base - 20); g.fill();
      // the village up the sides
      for (let i = 0; i < 14; i++) { const x = mx - 130 + i * 18, h = 12 + (i % 3) * 5, y = base - 26 - Math.min(i, 13 - i) * 8; g.fillStyle = "#8e887c"; g.fillRect(x, y - h, 16, h); g.fillStyle = "#4a4a52"; g.beginPath(); g.moveTo(x - 1, y - h); g.lineTo(x + 8, y - h - 6); g.lineTo(x + 17, y - h); g.fill(); }
      // the abbey on top, with its long roof and the tall spire
      g.fillStyle = "#8a8478"; g.fillRect(mx - 56, base - 160, 112, 42); g.fillStyle = "#5a5a62"; g.beginPath(); g.moveTo(mx - 60, base - 160); g.lineTo(mx, base - 180); g.lineTo(mx + 60, base - 160); g.fill();
      g.fillStyle = "#7e786c"; g.fillRect(mx - 8, base - 196, 16, 18); g.fillStyle = "#5a5a62"; g.beginPath(); g.moveTo(mx - 9, base - 196); g.lineTo(mx, base - 228); g.lineTo(mx + 9, base - 196); g.fill();
      g.fillStyle = "#c8a040"; g.fillRect(mx - 1, base - 234, 3, 7);
      g.fillStyle = "rgba(60,50,40,.35)"; for (let k = 0; k < 4; k++) g.fillRect(mx - 100 + k * 50, base - 60 - k * 6, 3, 40);
    });
    out.near = layerCanvas(() => {
      const a = [[2, 3, 2], [1.5, 8, 1]];
      fillRidge(394, a, "#c8b48c", "#d8c8a4");
      // shining puddles left by the sea
      for (let x = 30; x < LW; x += 90 + R() * 80) { const y = ridge(394, a, x) + 8 + R() * 18; g.fillStyle = "rgba(150,190,210,.75)"; g.beginPath(); g.ellipse(x, y, 20 + R() * 20, 2.5, 0, 0, 7); g.fill(); }
    });
  }
  else if (scene === "locronan" || scene === "festnoz") {
    // Locronan: an old town of grey granite around a square, with a square church tower. Fest-noz: the orchard, apple
    // trees full of red apples, the cider press and the village hall
    const fest = scene === "festnoz";
    out.far = layerCanvas(() => { fillRidge(262, [[18, 2, 1], [9, 5, 2]], "#7a9078"); });
    out.mid = layerCanvas(() => {
      const a = [[10, 3, 1], [5, 7, 2]], base = 334;
      fillRidge(base, a, fest ? "#6a8a44" : "#7a8a5a", fest ? "#88a858" : "#94a46a");
      if (fest) {
        for (let x = 20; x < LW; x += 48 + R() * 30) { const y = ridge(base, a, x) + 4; g.fillStyle = "#5a4030"; g.fillRect(x - 2, y - 20, 4, 20); g.fillStyle = "#4e7a34"; g.beginPath(); g.arc(x, y - 28, 15, 0, 7); g.fill(); g.fillStyle = "#c8342a"; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x - 9 + (k * 7) % 18, y - 34 + (k * 5) % 14, 2, 0, 7); g.fill(); } }
        const hx = 700, hy = ridge(base, a, hx) + 4; bretonHouse(hx, hy, 90, 34, true);
        g.fillStyle = "#f4d46a"; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(hx + 6 + k * 16, hy - 40, 2.5, 0, 7); g.fill(); }
      } else {
        for (let x = 0; x < LW; x += 30 + R() * 14) { const w = 28 + R() * 10, h = 26 + R() * 20, y = groundUnder(xx => ridge(base, a, xx), x, w) + 3; bretonHouse(x, y, w, h); }
        const tx = 640, ty = groundUnder(xx => ridge(base, a, xx), tx, 40) + 3; g.fillStyle = "#7e7c76"; g.fillRect(tx, ty - 120, 40, 120); g.fillStyle = "#6a6862"; battlements(tx, tx + 40, ty - 120, 6); g.fillStyle = "#3a3a42"; g.fillRect(tx + 15, ty - 100, 10, 16);
      }
    });
    out.near = layerCanvas(() => {
      const a = [[8, 4, 2], [5, 9, 1]];
      fillRidge(392, a, fest ? "#5e8a3e" : "#6a8a4a", fest ? "#7aa452" : "#84a45e");
      for (let x = 0; x < LW; x += 40 + R() * 40) { const y = ridge(392, a, x) + 3; if (fest) { g.fillStyle = "#c8342a"; g.beginPath(); g.arc(x, y - 2, 2.5, 0, 7); g.fill(); } else { g.fillStyle = "#4e7034"; g.beginPath(); g.ellipse(x, y - 6, 12, 7, 0, 0, 7); g.fill(); } }
    });
  }
  else if (scene === "carnac") {
    // Carnac: low heath with heather and gorse, and long rows of standing stones running off into the distance
    out.far = layerCanvas(() => { fillRidge(276, [[10, 2, 1], [5, 5, 2]], "#8a9478"); });
    out.mid = layerCanvas(() => {
      const a = [[6, 2, 1], [3, 6, 2]], base = 336;
      fillRidge(base, a, "#8a7a5e", "#9a8a6a");
      g.fillStyle = "rgba(150,100,150,.45)"; for (let x = 0; x < LW; x += 6) if (R() < .5) g.fillRect(x, ridge(base, a, x) + 4 + R() * 20, 5, 2);
      // the rows of menhirs: smaller and paler further back
      for (let row = 0; row < 3; row++) for (let x = 10 + row * 7; x < LW; x += 22 + R() * 10) {
        const y = ridge(base, a, x) + 4 + row * 6, h = (14 + R() * 18) * (.7 + row * .15), w = h * .38;
        g.fillStyle = ["#8a8a88", "#7a7a78", "#6a6a6a"][row]; g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x - w / 2 - 1, y - h, x, y - h - 2); g.quadraticCurveTo(x + w / 2 + 1, y - h, x + w / 2, y); g.fill();
      }
    });
    out.near = layerCanvas(() => {
      const a = [[6, 4, 2], [4, 9, 1]];
      fillRidge(392, a, "#7a8a4a", "#94a45a");
      for (let x = 0; x < LW; x += 40 + R() * 50) { const y = ridge(392, a, x) + 3; g.fillStyle = "#4e6a34"; g.beginPath(); g.ellipse(x, y - 6, 12, 7, 0, 0, 7); g.fill(); g.fillStyle = "#f2c42a"; for (let k = 0; k < 5; k++) g.fillRect(x - 9 + k * 4, y - 9 + (k % 2) * 3, 2, 2); }
    });
  }
  else if (scene === "granit") {
    // The pink granite coast: huge rounded pink boulders piled on each other, the Sept-Îles out at sea, and a lighthouse
    // of pink stone
    out.far = layerCanvas(() => {
      g.fillStyle = "#3a78a8"; g.fillRect(0, 300, LW, 200);
      for (let x = 120; x < LW; x += 340 + R() * 200) { const w = 50 + R() * 60; g.fillStyle = "#8a7a78"; g.beginPath(); g.moveTo(x, 304); g.quadraticCurveTo(x + w / 2, 286, x + w, 304); g.fill(); }
      g.fillStyle = "rgba(255,255,255,.4)"; for (let x = 0; x < LW; x += 18) g.fillRect(x + R() * 10, 308 + R() * 34, 10, 1.5);
    });
    out.mid = layerCanvas(() => {
      const a = [[8, 3, 1], [4, 7, 2]], base = 338;
      fillRidge(base, a, "#7a8a5a", "#94a46a");
      for (let x = 0; x < LW; x += 60 + R() * 90) {
        const y = ridge(base, a, x) + 6, n = 2 + Math.floor(R() * 3);
        for (let k = 0; k < n; k++) { const r = 14 + R() * 16; g.fillStyle = ["#c88a7a", "#b87868", "#d49a88"][k % 3]; g.beginPath(); g.ellipse(x + k * r * .8, y - r * .7 - k * 6, r, r * .75, R() - .5, 0, 7); g.fill(); g.fillStyle = "rgba(90,40,30,.25)"; g.beginPath(); g.ellipse(x + k * r * .8 + r * .3, y - r * .5 - k * 6, r * .55, r * .4, 0, 0, 7); g.fill(); }
      }
      const lx = 960, ly = ridge(base, a, lx) + 4; g.fillStyle = "#b87a6a"; g.fillRect(lx - 9, ly - 70, 18, 70); g.fillStyle = "#8a5448"; g.fillRect(lx - 11, ly - 74, 22, 6); g.fillStyle = "#f4d46a"; g.fillRect(lx - 5, ly - 84, 10, 10); g.fillStyle = "#4a4a52"; g.beginPath(); g.moveTo(lx - 7, ly - 84); g.lineTo(lx, ly - 92); g.lineTo(lx + 7, ly - 84); g.fill();
    });
    out.near = layerCanvas(() => {
      const a = [[6, 4, 2], [4, 9, 1]];
      fillRidge(392, a, "#b88272", "#d09a8a");
      for (let x = 0; x < LW; x += 50 + R() * 60) { const y = ridge(392, a, x) + 6, r = 10 + R() * 12; g.fillStyle = "#c88a7a"; g.beginPath(); g.ellipse(x, y - r * .5, r, r * .7, 0, 0, 7); g.fill(); }
    });
  }
  else if (scene === "pointeduraz") {
    // The Pointe du Raz in a storm: a grey-green sea with white horses and big breakers, a lighthouse on a rock out at
    // sea in the spray, and the dark cliffs of the point covered in heather
    out.far = layerCanvas(() => {
      g.fillStyle = "#4a6a78"; g.fillRect(0, 290, LW, 210);
      g.fillStyle = "rgba(240,245,248,.7)"; for (let x = 0; x < LW; x += 14) g.fillRect(x + R() * 10, 296 + R() * 50, 8 + R() * 6, 2);
      const lx = 520; g.fillStyle = "#3a3a40"; g.beginPath(); g.ellipse(lx, 296, 30, 10, 0, Math.PI, 0); g.fill();
      g.fillStyle = "#d8d4cc"; g.beginPath(); g.moveTo(lx - 8, 292); g.lineTo(lx - 5, 226); g.lineTo(lx + 5, 226); g.lineTo(lx + 8, 292); g.fill(); g.fillStyle = "#2a2a30"; g.fillRect(lx - 6, 218, 12, 8);
      g.fillStyle = "rgba(245,248,250,.75)"; g.beginPath(); g.ellipse(lx - 18, 278, 18, 16, 0, 0, 7); g.ellipse(lx + 20, 284, 14, 10, 0, 0, 7); g.fill();
    });
    out.mid = layerCanvas(() => {
      const a = [[30, 2, 1], [12, 5, 2]], base = 318;
      fillRidge(base, a, "#3e4a40", "#556a4e");
      g.fillStyle = "rgba(140,90,130,.5)"; for (let x = 0; x < LW; x += 5) if (R() < .6) g.fillRect(x, ridge(base, a, x) + 3 + R() * 12, 4, 2);
      g.fillStyle = "#2e3832"; for (let x = 0; x < LW; x += 8) g.fillRect(x, ridge(base, a, x) + 20 + R() * 40, 6, 30);
    });
    out.near = layerCanvas(() => {
      const a = [[8, 4, 2], [5, 9, 1]];
      fillRidge(390, a, "#4a4e4c", "#5e6460");
      for (let x = 0; x < LW; x += 70 + R() * 60) { const y = ridge(390, a, x); g.fillStyle = "rgba(240,245,248,.6)"; g.beginPath(); g.ellipse(x, y - 4, 14, 6, 0, 0, 7); g.fill(); }
    });
  }
  else if (scene === "klodsby" || scene === "skagen") {
    // Denmark. Klodsby: dunes with marram grass, black wooden summer houses with white windows, a white church with
    // stepped gables, a lighthouse and a red-and-white flag on every pole. Skagen: the top of Denmark, yellow houses with
    // red roofs, the old church tower sticking out of a dune, the grey lighthouse, and two seas meeting in a line of waves.
    const sk = scene === "skagen";
    out.far = layerCanvas(() => {
      g.fillStyle = "#4a86b0"; g.fillRect(0, 300, LW, 200);
      g.fillStyle = "rgba(255,255,255,.45)"; for (let x = 0; x < LW; x += 18) g.fillRect(x + R() * 10, 306 + R() * 34, 10, 1.5);
      if (sk) {
        // where the two seas meet: waves from both sides crash into each other in a long white line
        g.fillStyle = "#3a76a4"; g.fillRect(0, 300, LW / 2, 200);
        g.fillStyle = "rgba(255,255,255,.8)"; for (let x = 0; x < LW; x += 9) { const y = 304 + Math.abs(Math.sin(x / 40)) * 6; g.fillRect(x, y, 7, 2); }
      }
      for (let x = 120; x < LW; x += 360 + R() * 200) { g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.moveTo(x, 298); g.lineTo(x + 6, 276); g.lineTo(x + 12, 298); g.fill(); g.fillStyle = "#5a4a3a"; g.fillRect(x - 4, 298, 18, 3); }
    });
    out.mid = layerCanvas(() => {
      const a = [[10, 3, 1], [6, 7, 2]], base = 338;
      fillRidge(base, a, "#d8c896", "#e8dcb0");
      g.fillStyle = "#8aa05a"; for (let x = 0; x < LW; x += 5) if (R() < .6) { const y = ridge(base, a, x) + 2; g.fillRect(x, y - 5 - R() * 4, 1.5, 7); }
      for (let x = 30; x < LW; x += 70 + R() * 70) {
        const w = 30 + R() * 12, h = 16 + R() * 6, y = groundUnder(xx => ridge(base, a, xx), x, w) + 3;
        if (sk) {
          // a yellow Skagen house: ochre walls, a red tile roof edged in white
          g.fillStyle = "#e8b83a"; g.fillRect(x, y - h, w, h); g.fillStyle = "#b8402a"; g.beginPath(); g.moveTo(x - 3, y - h); g.lineTo(x + w / 2, y - h - 12); g.lineTo(x + w + 3, y - h); g.fill();
          g.fillStyle = "#f4f0e6"; g.fillRect(x - 3, y - h - 1, w + 6, 2);
        } else {
          // a black summer house with white windows and a low roof
          g.fillStyle = "#26282c"; g.fillRect(x, y - h, w, h); g.fillStyle = "#3a3c40"; g.beginPath(); g.moveTo(x - 3, y - h); g.lineTo(x + w / 2, y - h - 9); g.lineTo(x + w + 3, y - h); g.fill();
        }
        g.fillStyle = "#f4f4f0"; for (let k = 0; k < Math.floor(w / 12); k++) g.fillRect(x + 4 + k * 12, y - h + 5, 6, 6);
        if (R() < .5) { g.fillStyle = "#e8e8e4"; g.fillRect(x + w + 8, y - 44, 1.5, 44); g.fillStyle = "#c8102e"; g.fillRect(x + w + 9.5, y - 44, 12, 8); g.fillStyle = "#ffffff"; g.fillRect(x + w + 13, y - 44, 2, 8); g.fillRect(x + w + 9.5, y - 41, 12, 2); }
      }
      if (sk) {
        // the buried church: only the white tower with its stepped gable still sticks out of the dune (once)
        const cx = 820, cy = ridge(base, a, cx) + 2;
        g.fillStyle = "#e8e0cc"; g.beginPath(); g.ellipse(cx, cy, 70, 14, 0, Math.PI, 0); g.fill();
        g.fillStyle = "#d8d4c8"; g.fillRect(cx - 16, cy - 64, 32, 56);
        for (let k = 0; k < 4; k++) g.fillRect(cx - 16 + k * 4, cy - 70 - k * 6, 32 - k * 8, 7); // the stepped gable
        g.fillStyle = "#5a5048"; g.fillRect(cx - 4, cy - 52, 8, 12);
        // the grey lighthouse (once)
        const lx = 1260, ly = ridge(base, a, lx) + 2; g.fillStyle = "#8a8a8a"; g.fillRect(lx - 10, ly - 96, 20, 96); g.fillStyle = "#6a6a6a"; g.fillRect(lx - 12, ly - 100, 24, 5); g.fillStyle = "#e8c84a"; g.fillRect(lx - 6, ly - 110, 12, 10); g.fillStyle = "#3a3a3a"; g.fillRect(lx - 7, ly - 114, 14, 4);
      } else {
        // the white village church with its stepped gables, and the lighthouse on the dune (once each)
        const cx = 700, cy = groundUnder(xx => ridge(base, a, xx), cx, 70) + 3;
        g.fillStyle = "#ece6d8"; g.fillRect(cx, cy - 30, 70, 30); g.fillStyle = "#b8402a"; g.beginPath(); g.moveTo(cx - 2, cy - 30); g.lineTo(cx + 35, cy - 46); g.lineTo(cx + 72, cy - 30); g.fill();
        g.fillStyle = "#ece6d8"; g.fillRect(cx - 20, cy - 66, 24, 66);
        for (let k = 0; k < 3; k++) g.fillRect(cx - 20 + k * 4, cy - 72 - k * 6, 24 - k * 8, 7); // the stepped gable
        g.fillStyle = "#5a5048"; g.fillRect(cx - 11, cy - 54, 6, 10);
        const lx = 1240, ly = ridge(base, a, lx) + 2; g.fillStyle = "#f2efe8"; g.beginPath(); g.moveTo(lx - 9, ly); g.lineTo(lx - 6, ly - 80); g.lineTo(lx + 6, ly - 80); g.lineTo(lx + 9, ly); g.fill();
        g.fillStyle = "#c8302a"; g.fillRect(lx - 8, ly - 44, 16, 10); g.fillRect(lx - 7, ly - 80, 14, 6); g.fillStyle = "#e8c84a"; g.fillRect(lx - 5, ly - 90, 10, 10); g.fillStyle = "#3a3a3a"; g.fillRect(lx - 7, ly - 94, 14, 4);
      }
    });
    out.near = layerCanvas(() => {
      const a = [[6, 3, 2], [3, 8, 1]];
      fillRidge(394, a, "#e2d4a6", "#efe4c0");
      for (let x = 0; x < LW; x += 14 + R() * 24) { const y = ridge(394, a, x) + 3; g.strokeStyle = "#9aac62"; g.lineWidth = 1.4; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + k * 3, y - 10 - R() * 6); g.stroke(); } }
    });
  }
  else if (scene === "klodsland") {
    // The brick park: green lawns full of giant models built from toy bricks, a brick castle on a hill, towers of
    // coloured bricks, a red roller coaster and flags everywhere
    const bk = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(x, y + h - 2, w, 2); g.fillRect(x + w - 1, y, 1, h); g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(x, y, w, 1.5); for (let s = x + 2; s < x + w - 3; s += 6) g.fillRect(s, y - 2, 4, 2); };
    const cols = ["#d8232a", "#1e5aa8", "#f5c518", "#2a9a4a", "#f57d20", "#f4f4f0"];
    out.far = layerCanvas(() => { fillRidge(282, [[14, 2, 1], [7, 5, 2]], "#86b46a"); });
    out.mid = layerCanvas(() => {
      const a = [[8, 3, 1], [4, 7, 2]], base = 336;
      fillRidge(base, a, "#6aa850", "#84c060");
      // towers of stacked bricks, each brick a colour
      for (let x = 20; x < LW; x += 60 + R() * 70) {
        const y = groundUnder(xx => ridge(base, a, xx), x, 20) + 3, n = 4 + Math.floor(R() * 6), w = 16 + Math.floor(R() * 2) * 8;
        for (let k = 0; k < n; k++) bk(x, y - (k + 1) * 8, w, 8, cols[Math.floor(R() * 6)]);
      }
      // the brick castle (once): grey walls, towers with red roofs, a yellow flag
      const cx = 640, cy = groundUnder(xx => ridge(base, a, xx), cx, 140) + 3;
      for (let r = 0; r < 6; r++) for (let c = 0; c < 140; c += 14) bk(cx + c + (r % 2) * 7 - 3, cy - (r + 1) * 8, 14, 8, r % 3 === 1 ? "#9a9ea4" : "#8a8f96");
      for (const tx of [cx - 8, cx + 120]) { for (let r = 0; r < 11; r++) bk(tx, cy - (r + 1) * 8, 28, 8, "#8a8f96"); g.fillStyle = "#d8232a"; g.beginPath(); g.moveTo(tx - 4, cy - 88); g.lineTo(tx + 14, cy - 112); g.lineTo(tx + 32, cy - 88); g.fill(); }
      g.fillStyle = "#3a3a3a"; g.fillRect(cx + 56, cy - 26, 28, 26); g.fillStyle = "#5a5a5a"; g.fillRect(cx + 70, cy - 26, 1, 26);
      g.fillStyle = "#5a4a3a"; g.fillRect(cx + 13, cy - 126, 2, 16); g.fillStyle = "#f5c518"; g.fillRect(cx + 15, cy - 126, 12, 7);
      // a red roller coaster (once): a track on stilts, up and down
      const rx = 1060; g.strokeStyle = "#c8302a"; g.lineWidth = 4; g.beginPath();
      for (let k = 0; k <= 60; k++) { const x = rx + k * 5, y = base - 30 - Math.max(0, Math.sin(k / 9)) * 70 - (k < 15 ? k * 3 : 0); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      g.strokeStyle = "#8a8f96"; g.lineWidth = 2; for (let k = 0; k <= 60; k += 6) { const x = rx + k * 5, y = base - 30 - Math.max(0, Math.sin(k / 9)) * 70 - (k < 15 ? k * 3 : 0); g.beginPath(); g.moveTo(x, y); g.lineTo(x, ridge(base, a, x) + 4); g.stroke(); }
    });
    out.near = layerCanvas(() => {
      const a = [[4, 3, 2], [2, 8, 1]];
      fillRidge(392, a, "#5a9a44", "#74b458");
      // flower beds of little bricks along the paths
      for (let x = 0; x < LW; x += 40 + R() * 50) { const y = ridge(392, a, x) + 2; for (let k = 0; k < 5; k++) bk(x + k * 9, y - 5 - (k % 2) * 3, 8, 5, cols[(k + Math.floor(x)) % 5]); }
    });
  }
  else if (scene === "kobenhavn") {
    // Copenhagen: Nyhavn, a canal lined with tall houses in yellow, red, blue and orange, the masts of old sailing
    // ships in front of them, and green copper spires over the roofs
    out.far = layerCanvas(() => {
      g.fillStyle = "#7a9a90"; g.fillRect(0, 290, LW, 40);
      // the green copper spires and domes of the old city, far away (once each)
      for (const [sx, h] of [[180, 96], [520, 80], [900, 110], [1300, 88]]) { g.fillStyle = "#5a9a86"; g.beginPath(); g.moveTo(sx - 7, 292); g.lineTo(sx, 292 - h); g.lineTo(sx + 7, 292); g.fill(); g.fillStyle = "#6a6058"; g.fillRect(sx - 9, 280, 18, 12); }
      g.fillStyle = "#5a9a86"; g.beginPath(); g.ellipse(720, 284, 26, 20, 0, Math.PI, 0); g.fill();
    });
    out.mid = layerCanvas(() => {
      const base = 344, cols = ["#f2c44a", "#c8483a", "#4a7ab8", "#e8883a", "#d8a850", "#8ab0c8", "#e06a50"];
      for (let x = 0; x < LW; x += 34) {
        const w = 32, h = 70 + Math.floor(R() * 4) * 12, c = cols[Math.floor(R() * cols.length)];
        g.fillStyle = c; g.fillRect(x, base - h, w, h);
        g.fillStyle = "#4a3a34"; g.beginPath(); g.moveTo(x - 1, base - h); g.lineTo(x + w / 2, base - h - 14); g.lineTo(x + w + 1, base - h); g.fill();
        g.fillStyle = "#f4f2ec"; for (let r = base - h + 8; r < base - 18; r += 14) for (let k = 0; k < 3; k++) g.fillRect(x + 4 + k * 9, r, 6, 8);
        g.fillStyle = "#2a3440"; for (let r = base - h + 9; r < base - 18; r += 14) for (let k = 0; k < 3; k++) g.fillRect(x + 5 + k * 9, r + 1, 4, 6);
      }
      // the quay and the canal
      g.fillStyle = "#8a8478"; g.fillRect(0, base, LW, 8);
      g.fillStyle = "#3a6a88"; g.fillRect(0, base + 8, LW, 60);
      // old wooden sailing ships moored along the canal, with tall masts in front of the houses
      for (let x = 60; x < LW; x += 150 + R() * 90) {
        g.fillStyle = "#4a3022"; g.beginPath(); g.moveTo(x - 40, base + 4); g.lineTo(x + 46, base + 4); g.lineTo(x + 36, base + 18); g.lineTo(x - 32, base + 18); g.fill();
        g.fillStyle = "#f4f0e6"; g.fillRect(x - 40, base + 4, 86, 2);
        g.fillStyle = "#3a2a20"; g.fillRect(x - 12, base - 100, 3, 104); g.fillRect(x + 16, base - 80, 3, 84);
        g.strokeStyle = "rgba(40,30,24,.6)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 11, base - 100); g.lineTo(x - 40, base + 4); g.moveTo(x - 10, base - 100); g.lineTo(x + 17, base - 80); g.lineTo(x + 46, base + 4); g.stroke();
        g.fillStyle = "#c8102e"; g.fillRect(x - 10, base - 100, 10, 6); g.fillStyle = "#fff"; g.fillRect(x - 7, base - 100, 1.5, 6); g.fillRect(x - 10, base - 98, 10, 1.5);
      }
    });
    out.near = layerCanvas(() => {
      g.fillStyle = "#3a6a88"; g.fillRect(0, 384, LW, 40);
      g.fillStyle = "rgba(255,255,255,.35)"; for (let x = 0; x < LW; x += 22) g.fillRect(x + R() * 10, 388 + R() * 20, 12, 1.5);
    });
  }
  else if (scene === "brobro") {
    // The long bridge: open sea between green islands, the bridge with its tall pylons and cables running far away, white
    // sails and a ferry. (The level itself is the deck of the bridge, see drawBridge().)
    out.far = layerCanvas(() => {
      g.fillStyle = "#4a8ab8"; g.fillRect(0, 296, LW, 210);
      for (let x = 60; x < LW; x += 300 + R() * 160) { const w = 120 + R() * 100; g.fillStyle = "#6a9a5a"; g.beginPath(); g.moveTo(x, 298); g.quadraticCurveTo(x + w / 2, 282, x + w, 298); g.fill(); }
      // another long bridge far away: a thin deck on little pillars, two pylons with fans of cables
      g.fillStyle = "#8a96a2"; g.fillRect(0, 286, LW, 3); for (let x = 0; x < LW; x += 24) g.fillRect(x, 289, 2, 9);
      for (const px of [440, 1080]) { g.fillStyle = "#7a8692"; g.fillRect(px - 3, 236, 6, 52); g.strokeStyle = "rgba(122,134,146,.8)"; g.lineWidth = 1; for (let k = 1; k <= 5; k++) { g.beginPath(); g.moveTo(px, 240); g.lineTo(px - k * 26, 286); g.moveTo(px, 240); g.lineTo(px + k * 26, 286); g.stroke(); } }
      g.fillStyle = "rgba(255,255,255,.45)"; for (let x = 0; x < LW; x += 20) g.fillRect(x + R() * 10, 306 + R() * 40, 10, 1.5);
    });
    out.mid = layerCanvas(() => {
      g.fillStyle = "#3e7eaa"; g.fillRect(0, 330, LW, 180);
      g.fillStyle = "rgba(255,255,255,.4)"; for (let x = 0; x < LW; x += 16) g.fillRect(x + R() * 10, 336 + R() * 50, 10, 1.5);
      for (let x = 90; x < LW; x += 260 + R() * 160) {
        g.fillStyle = "#f4f4f0"; g.beginPath(); g.moveTo(x - 18, 340); g.lineTo(x + 20, 340); g.lineTo(x + 14, 348); g.lineTo(x - 14, 348); g.fill();
        g.fillStyle = "rgba(250,250,246,.95)"; g.beginPath(); g.moveTo(x, 338); g.lineTo(x, 296); g.lineTo(x + 18, 338); g.fill(); g.beginPath(); g.moveTo(x - 2, 338); g.lineTo(x - 2, 304); g.lineTo(x - 14, 338); g.fill();
      }
      // the ferry (once)
      const fx = 760; g.fillStyle = "#f4f4f0"; g.fillRect(fx - 50, 330, 100, 14); g.fillStyle = "#c8302a"; g.fillRect(fx - 50, 340, 100, 4); g.fillStyle = "#e8e8e4"; g.fillRect(fx - 30, 318, 60, 12); g.fillStyle = "#2a3a4a"; for (let k = 0; k < 6; k++) g.fillRect(fx - 26 + k * 9, 321, 5, 4);
    });
    out.near = layerCanvas(() => {
      g.fillStyle = "#3a76a2"; g.fillRect(0, 372, LW, 60);
      g.fillStyle = "rgba(255,255,255,.35)"; for (let x = 0; x < LW; x += 18) g.fillRect(x + R() * 10, 378 + R() * 20, 12, 1.5);
    });
  }
  else if (scene === "monsklint") {
    // Møns Klint: cliffs of white chalk with stripes of black flint, a green beech forest on top, and a turquoise sea
    out.far = layerCanvas(() => {
      g.fillStyle = "#4aa8b8"; g.fillRect(0, 300, LW, 200);
      g.fillStyle = "rgba(255,255,255,.4)"; for (let x = 0; x < LW; x += 18) g.fillRect(x + R() * 10, 306 + R() * 34, 10, 1.5);
    });
    out.mid = layerCanvas(() => {
      const top = x => 222 + Math.sin(x / LW * Math.PI * 6) * 12 + Math.sin(x / LW * Math.PI * 14 + 1) * 6;
      // the beech forest on top: soft round crowns
      for (let x = -10; x < LW + 20; x += 14) { const y = top(x); g.fillStyle = ["#3a7a34", "#4a8a3e", "#2e6a2c"][Math.floor(R() * 3)]; g.beginPath(); g.arc(x, y - 6, 12 + R() * 5, 0, 7); g.fill(); }
      // the white chalk, a bit grey in the shadows, down to the sea
      g.fillStyle = "#e8e4da"; g.beginPath(); g.moveTo(0, 360); for (let x = 0; x <= LW; x += 8) g.lineTo(x, top(x)); g.lineTo(LW, 360); g.fill();
      g.fillStyle = "#cfcabe"; for (let x = 0; x < LW; x += 26 + R() * 30) { const y = top(x); g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x + 8 + R() * 10, 360); g.lineTo(x - 6, 360); g.fill(); }
      g.fillStyle = "#3a3a3e"; for (let band = 0; band < 4; band++) for (let x = 0; x < LW; x += 9 + R() * 10) g.fillRect(x, top(x) + 26 + band * 22 + Math.sin(x / 60) * 3, 4 + R() * 3, 2);
      g.fillStyle = "#c8beac"; g.fillRect(0, 352, LW, 10);
    });
    out.near = layerCanvas(() => {
      const a = [[3, 3, 2], [2, 8, 1]];
      g.fillStyle = "#4ab0b8"; g.fillRect(0, 372, LW, 20);
      fillRidge(398, a, "#bab2a2", "#d0c8b8");
      for (let x = 0; x < LW; x += 10 + R() * 14) { const y = ridge(398, a, x) + 4 + R() * 10; g.fillStyle = R() < .4 ? "#f0ece4" : "#5a5a5e"; g.beginPath(); g.ellipse(x, y, 3 + R() * 2, 2, 0, 0, 7); g.fill(); }
    });
  }
  else if (scene === "vikinger") {
    // The Viking ships: a quiet fjord with low green hills, longships with striped sails, a longhouse with a turf roof
    // behind a wooden palisade
    out.far = layerCanvas(() => {
      fillRidge(270, [[12, 2, 1], [6, 5, 2]], "#7a9a6a");
      g.fillStyle = "#5a8aa8"; g.fillRect(0, 300, LW, 200);
      g.fillStyle = "rgba(255,255,255,.4)"; for (let x = 0; x < LW; x += 20) g.fillRect(x + R() * 10, 306 + R() * 30, 10, 1.5);
      for (let x = 100; x < LW; x += 320 + R() * 180) {
        g.fillStyle = "#4a3020"; g.beginPath(); g.moveTo(x - 30, 300); g.quadraticCurveTo(x, 310, x + 30, 300); g.lineTo(x + 34, 292); g.lineTo(x + 26, 298); g.lineTo(x - 26, 298); g.lineTo(x - 34, 292); g.fill();
        g.fillStyle = "#5a4030"; g.fillRect(x - 1, 266, 2, 32); for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? "#f0e8d8" : "#b8302a"; g.fillRect(x - 14 + k * 7, 268, 7, 20); }
      }
    });
    out.mid = layerCanvas(() => {
      const a = [[10, 3, 1], [5, 7, 2]], base = 338;
      fillRidge(base, a, "#6a9a48", "#84b45a");
      // the longhouse with its long curved turf roof (once), and a palisade of pointed posts
      const hx = 560, hy = groundUnder(xx => ridge(base, a, xx), hx, 200) + 3;
      g.fillStyle = "#6a4a2e"; g.fillRect(hx, hy - 30, 200, 30);
      g.fillStyle = "#5a8a3a"; g.beginPath(); g.moveTo(hx - 10, hy - 26); g.quadraticCurveTo(hx + 100, hy - 74, hx + 210, hy - 26); g.fill();
      g.fillStyle = "#4a2e1a"; g.fillRect(hx + 92, hy - 22, 16, 22);
      for (let x = 0; x < LW; x += 7) { if (x > hx - 20 && x < hx + 220) continue; if (Math.floor(x / 280) % 2) continue; const y = ridge(base, a, x) + 3; g.fillStyle = "#7a5a3a"; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 22); g.lineTo(x + 3, y - 27); g.lineTo(x + 6, y - 22); g.lineTo(x + 6, y); g.fill(); }
    });
    out.near = layerCanvas(() => {
      const a = [[5, 3, 2], [3, 8, 1]];
      fillRidge(392, a, "#5a8a40", "#74a456");
      g.strokeStyle = "#8a9a4a"; g.lineWidth = 1.3; for (let x = 0; x < LW; x += 8 + R() * 16) { const y = ridge(392, a, x) + 3; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + k * 3, y - 12 - R() * 8); g.stroke(); } }
    });
  }
  return LAYERS[scene] = out;
}
/** Northern lights: a few slow, wavy green and purple curtains. They are soft and slow, so they are drawn at a quarter
    of the screen's resolution, every other step, onto their own canvas (AURORA_CV), and scaled up: the same picture
    for much less work per frame. */
const AURORA_CV = mk(1, 1), AURORA_Q = 4, AURORA_H = 230;
function drawAurora(strength) {
  const effects = worldEffectsLevel();
  if (effects === 0) return;
  const m = g.getTransform(), k = m.a / AURORA_Q, w = Math.ceil(viewW * k), h = Math.ceil(AURORA_H * k);
  const stale = AURORA_CV.width !== w || AURORA_CV.height !== h || AURORA_CV._s !== strength;
  if (stale) { AURORA_CV.width = w; AURORA_CV.height = h; AURORA_CV._s = strength; }
  // every other step: by the steps since the last drawing, not by even frames (at 30 fps two steps go by per frame)
  if (stale || frame - (AURORA_CV._f || 0) >= (effects === 1 ? 4 : 2) || frame < AURORA_CV._f) {
    AURORA_CV._f = frame;
    const ac = AURORA_CV.getContext("2d");
    ac.setTransform(1, 0, 0, 1, 0, 0); ac.clearRect(0, 0, w, h); ac.setTransform(k, 0, 0, k, 0, 0);
    withCtx(ac, () => auroraCurtains(strength));
  }
  g.drawImage(AURORA_CV, 0, 0, viewW, AURORA_H);
}
function auroraCurtains(strength) {
  const cols = [["rgba(90,255,170,", 150], ["rgba(120,230,255,", 110], ["rgba(190,120,255,", 80]];
  for (let k = 0; k < 3; k++) {
    const [c, base] = cols[k], amp = 26 + k * 8;
    g.fillStyle = grad("aurora" + k + "-" + strength, () => { const gr = g.createLinearGradient(0, base - 70, 0, base + 60); gr.addColorStop(0, c + "0)"); gr.addColorStop(.55, c + (.38 * strength).toFixed(2) + ")"); gr.addColorStop(1, c + "0)"); return gr; });
    g.beginPath(); g.moveTo(0, base + 60);
    for (let x = 0; x <= viewW + 24; x += 24) g.lineTo(x, base - 50 + Math.sin(x * .006 + frame * .008 + k * 2) * amp + Math.sin(x * .017 - frame * .011) * 10);
    g.lineTo(viewW + 24, base + 60); g.fill();
  }
}
/** Where the summer sun stands: [share of the screen's width, y]. The sun is part of the sky, so everything in the
    layers is drawn in front of it; nothing in a layer that can pass in front of it may be nearly as pale as the sun,
    or it seems to vanish into it, as if the sun were in front (tests/beeld.spec.js checks every scene). */
const SUN_DISC = [255, 248, 216], SUN_R = 30;
function sunPos(scene) {
  return [scene === "oldtown" || scene === "ardeche" || scene === "barcelona" || scene === "vespre" ? .78 : scene === "highlands" ? .76 : .2,
    scene === "oldtown" ? 150 : scene === "highlands" ? 74 : scene === "vespre" ? VIEW_H * .5 : 80];
}
function drawSceneSky(scene) {
  const effects = worldEffectsLevel();
  const skies = { pole: ["#061024", "#14385a", "#3a6f92"], alps: ["#1a2a5a", "#5a6aa8", "#e0a5a0"], fjord: ["#050b22", "#1a2350", "#3b3f7a"],
    polder: ["#4a6488", "#8ea6c4", "#d8c8b8"], grachten: ["#0a1430", "#2a3466", "#6a5a82"], duinen: ["#5a7ca8", "#a8c4dc", "#f0dcc0"],
    adriatic: ["#2a7ad8", "#7ac0f0", "#d8f0fa"], smaland: ["#3a7ad8", "#9ad0f0", "#eef8f4"], oldtown: ["#3a7ad0", "#f0b878", "#f8d8a8"], falls: ["#3a8ad8", "#9ad0f0", "#e0f4f8"],
  // (Iceland in summer: the midnight sun, low in the sky, and never stars; above the volcano the sky glows instead)
    highlands: ["#7298b1", "#bdd0ce", "#f2dbac"], ardeche: ["#2a78d0", "#8ac6ee", "#f6e6c0"], laguna: ["#3a80d0", "#a0d0ee", "#f6e0c8"], venezia: ["#3a7ad0", "#9acaee", "#f8e2c4"], burano: ["#3a80d8", "#a0d4f2", "#f4ecd8"], verona: ["#2a5aa8", "#e8a888", "#f8d8a8"], dolomiti: ["#2a6ad0", "#8ac0ee", "#f0e4f0"], costa: ["#1e74d6", "#7cc4f2", "#e8f6fa"], barcelona: ["#2a70d0", "#f2b07a", "#f8dca8"], guell: ["#2a7ad8", "#8ac8f0", "#f4ecd4"], vespre: ["#2a2a68", "#b8607a", "#f4a868"], montserrat: ["#2a6ac8", "#90c4ec", "#f2e2d0"],
    faroe: ["#5a7a9a", "#a8bccc", "#e4ecee"], ocean: ["#3a6a9a", "#9abcd8", "#e8f0f4"], reykjavik: ["#3a6aa8", "#9ac0e0", "#f0e8dc"], geysir: ["#3a72b8", "#a0c8e8", "#eef4f4"],
    fossar: ["#3a7ac8", "#a0cceb", "#eaf4f4"], volcano: ["#1a1420", "#4a2a30", "#c8603a"], glacier: ["#4a7ab8", "#a8cce8", "#f0f6fa"], blackbeach: ["#4a6a8a", "#9ab4c8", "#e0e8ec"],
    cyclades: ["#1e6ad0", "#7ec0f2", "#eaf6fa"], athens: ["#3a7ad0", "#a8cce8", "#f6ecd8"], olympia: ["#2e78d0", "#9acaee", "#f0f0d8"], delphi: ["#3a72c0", "#a4c4e0", "#eee6d6"],
    meteora: ["#3a76c8", "#a8c8e6", "#f2e6d8"], santorini: ["#2a4aa0", "#e89a7a", "#f8cf98"], ionian: ["#1a78d8", "#7cc8f0", "#e8f8f8"], crete: ["#2a70c8", "#94c4ea", "#f6e8cc"],
    // (Brittany in autumn: softer, paler skies; a grey storm sky over the Pointe du Raz, without sun)
    plouminou: ["#4a78b0", "#a8c4dc", "#f0e2c8"], montstmichel: ["#5a80b0", "#b0c8dc", "#f2e0c0"], locronan: ["#4a74a8", "#a4bcd4", "#eee0c8"], carnac: ["#5a7aa8", "#aec2d6", "#f0dcb8"],
    // (Denmark in summer: a clear northern sky, light blue down to the horizon; in Copenhagen a warm afternoon)
    klodsby: ["#3a7ac8", "#9ccaec", "#eef4f0"], klodsland: ["#2e7ad8", "#90c8f0", "#eef8f0"], kobenhavn: ["#3a74c0", "#a4c8e4", "#f6e8d0"], brobro: ["#2e76d0", "#94c8ee", "#eaf6f8"],
    monsklint: ["#3a7ac8", "#9ad0ee", "#eef8f4"], vikinger: ["#4a7ab8", "#a8c8e0", "#f0ece0"], skagen: ["#4a82c8", "#b0d4ee", "#fbf0d8"],
    granit: ["#3a74b8", "#9cc4e4", "#f6dcc8"], pointeduraz: ["#3a4450", "#6a7884", "#9aa4ac"], saintmalo: ["#4a7ab4", "#a8c6e0", "#f0e4cc"], festnoz: ["#4a72a8", "#a8c0d8", "#f2dcb4"],
    chianti: ["#2a72d0", "#94c8ee", "#f6ead0"], pisa: ["#2a78d8", "#9acdf0", "#f2f0e0"], firenze: ["#3a72c8", "#e8b890", "#f8dcb0"], lucca: ["#2e76d0", "#a0cce8", "#f4e8d0"], siena: ["#2a6ac0", "#e0a880", "#f6d6a8"], orcia: ["#2a74d0", "#a0d0f0", "#f8e8c0"], saturnia: ["#2a7ad8", "#9ad0f0", "#eef6f0"], maremma: ["#1e74d6", "#7cc4f2", "#e8f6fa"], grotte: ["#0e0a08", "#1e1610", "#2e2218"] }[scene];
  const summer = ["adriatic", "oldtown", "falls", "smaland", "highlands", "ardeche", "laguna", "venezia", "burano", "verona", "dolomiti", "costa", "barcelona", "vespre", "guell", "montserrat",
    "faroe", "ocean", "reykjavik", "geysir", "fossar", "volcano", "glacier", "blackbeach", "cyclades", "athens", "olympia", "delphi", "meteora", "santorini", "ionian", "crete", "chianti", "pisa", "firenze", "lucca", "siena", "orcia", "saturnia", "maremma", "plouminou", "montstmichel", "locronan", "carnac", "granit", "saintmalo", "festnoz", "klodsby", "klodsland", "kobenhavn", "brobro", "monsklint", "vikinger", "skagen"].includes(scene);
  // the sky, and in summer the sun, don't move: drawn once, then copied (screenCached())
  screenCached("sky-" + scene, () => {
    g.fillStyle = grad("sky-" + scene, () => { const gr = g.createLinearGradient(0, 0, 0, VIEW_H); gr.addColorStop(0, skies[0]); gr.addColorStop(.62, skies[1]); gr.addColorStop(1, skies[2]); return gr; });
    g.fillRect(0, 0, viewW, VIEW_H);
    if (summer) {
      // summer: a big warm sun, no stars
      const [fx, sy] = sunPos(scene), sx = viewW * fx;
      g.fillStyle = grad("sun-" + scene, () => { const sg = g.createRadialGradient(sx, sy, 10, sx, sy, 160); sg.addColorStop(0, "rgba(255,250,210,1)"); sg.addColorStop(.25, "rgba(255,236,160,.7)"); sg.addColorStop(1, "rgba(255,236,160,0)"); return sg; });
      g.fillRect(sx - 160, sy - 160, 320, 320);
      g.fillStyle = scene === "vespre" ? "#ffb878" : "#fff8d8"; g.beginPath(); g.arc(sx, sy, SUN_R, 0, 7); g.fill();
    }
  });
  if (scene === "grotte" || scene === "volcano" || scene === "pointeduraz" || summer) return; // inside a cave: no sun, no stars; in summer: no stars
  g.fillStyle = "#fff";
  const starA = { alps: .5, polder: .15, duinen: 0 }[scene] ?? 1;
  if (starA) for (let i = 0, count = effects === 0 ? 24 : effects === 1 ? 45 : 70; i < count; i++) {
    g.globalAlpha = (effects === 0 ? .6 : .3 + .6 * Math.abs(Math.sin(frame / (30 + i % 13) + i))) * starA;
    g.fillRect(((hash(i * 3) * 3000) % viewW + viewW) % viewW, hash(i * 7) * 220, 2, 2);
  }
  g.globalAlpha = 1;
  if (scene === "pole" || scene === "fjord") drawAurora(scene === "fjord" ? 1 : .8);
}

/** De rijen van een laag waar iets op staat (de rest is doorzichtig), met 2 lege rijen marge zodat de randen precies hetzelfde blijven. */
function layerBand(cnv) {
  if (cnv._band) return cnv._band;
  let top = 0, bot = cnv.height;
  try {
    const d = cnv.getContext("2d").getImageData(0, 0, cnv.width, cnv.height).data, w = cnv.width;
    const filled = y => { for (let i = (y * w) * 4 + 3, e = i + w * 4; i < e; i += 4) if (d[i]) return true; return false; };
    while (top < cnv.height && !filled(top)) top++;
    while (bot > top && !filled(bot - 1)) bot--;
    top = Math.max(0, top - 2); bot = Math.min(cnv.height, bot + 2);
  } catch (e) { top = 0; bot = cnv.height; }
  return (cnv._band = [top, Math.max(0, bot - top)]);
}
// Teken alleen de strook waar iets op staat: scheelt veel schilderwerk per beeld (vooral op tv's en tragere toestellen).
function drawLayer(cnv, off) {
  const [y0, h] = layerBand(cnv);
  if (!h) return;
  let x = -(((off % LW) + LW) % LW);
  // Copied 1:1 from a copy at the screen's own scale: much cheaper than scaling it up every frame, and sharper.
  const m = g.getTransform(), big = !m.b && !m.c && m.a === m.d && scaledLayer(cnv, y0, h, m.a);
  if (big) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    const py = Math.round(m.f + y0 * m.a);
    for (; x < viewW; x += LW) g.drawImage(big, Math.round(m.e + x * m.a), py);
    g.setTransform(m);
    return;
  }
  for (; x < viewW; x += LW) g.drawImage(cnv, 0, y0, LW, h, x, y0, LW, h);
}
/** The band of a layer at scale k, made once (per scale). It is one column wider at each end, drawn on from the next
    repeat of the layer, so two copies side by side never leave a gap. Null when it would be too big for the GPU. */
function scaledLayer(cnv, y0, h, k) {
  if (cnv._big && cnv._bigK === k) return cnv._big;
  const w = Math.ceil(LW * k) + 2;
  if (w > 4096 || k > 3.2) return null;
  const c = mk(w, Math.ceil(h * k) + 1), cg = c.getContext("2d");
  cg.setTransform(k, 0, 0, k, 0, -y0 * k);
  cg.drawImage(cnv, 0, 0); cg.drawImage(cnv, LW, 0);
  cnv._big = c; cnv._bigK = k;
  // at most 8 at a time (a scene has 3 or 4 layers, about 8 MB each on a 1080p screen): the oldest go first
  // (a layer made again at a new scale moves to the end, it is never in the list twice)
  const i = BIG_LAYERS.indexOf(cnv); if (i >= 0) BIG_LAYERS.splice(i, 1);
  BIG_LAYERS.push(cnv);
  while (BIG_LAYERS.length > 8) { const old = BIG_LAYERS.shift(); old._big = null; old._bigK = 0; }
  return c;
}
const BIG_LAYERS = [];

/* ---------- Interieur (hele level in één keer getekend) ---------- */
function buildInterior() {
  const W = L.w * TS, c = mk(W, VIEW_H);
  withCtx(c.getContext("2d"), () => {
    const R = rng(99);
    for (let x = 0; x < L.w; x++) {
      const zone = L.d.fixedInterior ? (x < 50 ? 0 : x < 90 ? 1 : x < 133 ? 2 : 0) : Math.floor(x / 48) % 3;
      const px = x * TS, fy = groundTop(x) * TS;
      if (L.d.interior === "wood") {
        // a Tirolean hut or chalet: pine panelling, a darker wainscot and little hearts cut in the wood
        g.fillStyle = zone === 1 ? "#d09a62" : "#c88f56"; g.fillRect(px, 0, TS, VIEW_H);
        g.fillStyle = "#b47c46"; g.fillRect(px, 0, 2, VIEW_H); g.fillRect(px + 15, 0, 1, VIEW_H);
        g.fillStyle = "#8a5a32"; g.fillRect(px, fy - 110, TS, 110); g.fillStyle = "#6e4426"; g.fillRect(px, fy - 112, TS, 4);
        if (x % 4 === 0) { g.fillStyle = "#6e4426"; g.beginPath(); g.arc(px + 13, fy - 62, 4, 0, 7); g.arc(px + 19, fy - 62, 4, 0, 7); g.fill(); g.beginPath(); g.moveTo(px + 9, fy - 60); g.lineTo(px + 16, fy - 52); g.lineTo(px + 23, fy - 60); g.fill(); }
        g.fillStyle = "#6e4426"; g.fillRect(px, 0, TS, 16);
        continue;
      }
      if (L.d.interior === "hygge") {
        // a Danish summer house on a rainy day: whitewashed wooden walls, a pale wood wainscot, and candles everywhere
        g.fillStyle = zone === 1 ? "#f2efe6" : "#ece8de"; g.fillRect(px, 0, TS, VIEW_H);
        g.fillStyle = "#dcd6c8"; g.fillRect(px, 0, 1, VIEW_H); g.fillRect(px + 16, 0, 1, VIEW_H);
        g.fillStyle = "#d8bc94"; g.fillRect(px, fy - 96, TS, 96); g.fillStyle = "#b8986e"; g.fillRect(px, fy - 98, TS, 4); g.fillRect(px + 15, fy - 96, 1, 96);
        g.fillStyle = "#3a3c42"; g.fillRect(px, 0, TS, 14);
        if (x % 5 === 2) { g.fillStyle = "#f4f2ec"; g.fillRect(px + 10, fy - 112, 6, 14); g.fillStyle = "#ffcf5a"; g.beginPath(); g.ellipse(px + 13, fy - 116, 2.4, 4, 0, 0, 7); g.fill(); }
        continue;
      }
      if (L.d.interior === "workshop") {
        // Santa's workshop: red and white striped walls, a green wainscot and a garland of lights
        g.fillStyle = (x % 2) ? "#c8323a" : "#f4ece0"; g.fillRect(px, 0, TS, VIEW_H);
        g.fillStyle = zone === 2 ? "#2a7a4a" : "#2f6a3a"; g.fillRect(px, fy - 96, TS, 96); g.fillStyle = "#e8c45a"; g.fillRect(px, fy - 98, TS, 4);
        g.fillStyle = ["#ffd25e", "#ff6b6b", "#59c28a", "#5aa8ff"][x % 4]; g.beginPath(); g.arc(px + 16, 34 + Math.sin(x * 1.3) * 6, 4, 0, 7); g.fill();
        g.fillStyle = "#1f4a2f"; g.fillRect(px, 0, TS, 18);
        continue;
      }
      if (zone === 0) {
        g.fillStyle = "#efe3cf"; g.fillRect(px, 0, TS, VIEW_H);
        g.fillStyle = "#e3d3b8"; for (let y = 24; y < fy; y += 24) { const o = (y / 24) % 2 ? 16 : 0; g.save(); g.translate(px + 8 + o / 2, y); g.rotate(Math.PI / 4); g.fillRect(-3, -3, 6, 6); g.restore(); }
      } else if (zone === 1) {
        g.fillStyle = "#e9eef1"; g.fillRect(px, 0, TS, VIEW_H);
        g.fillStyle = "#d3dde3"; g.fillRect(px, 0, 1, VIEW_H); for (let y = 0; y < VIEW_H; y += 16) g.fillRect(px, y, TS, 1);
        g.fillStyle = "#d8b48a"; g.fillRect(px, fy - 120, TS, 120);
        g.fillStyle = "#b8936a"; for (let i = 0; i < TS; i += 8) g.fillRect(px + i, fy - 120, 2, 120);
      } else {
        g.fillStyle = (x % 2) ? "#ecd8d4" : "#e4ccc7"; g.fillRect(px, 0, TS, VIEW_H);
        g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(px + 15, 0, 2, VIEW_H);
      }
      if (zone !== 1) {
        g.fillStyle = "#f5efe4"; g.fillRect(px, fy - 96, TS, 96);
        g.fillStyle = "#d9cdb8"; g.fillRect(px, fy - 98, TS, 4);
        if (x % 3 === 0) { g.strokeStyle = "#ddd2bf"; g.lineWidth = 2; g.strokeRect(px + 6, fy - 84, TS * 3 - 12, 64); }
      }
      g.fillStyle = "#ffffff"; g.fillRect(px, fy - 12, TS, 12); g.fillStyle = "#d4cbbd"; g.fillRect(px, fy - 13, TS, 2);
      g.fillStyle = "#f8f3ea"; g.fillRect(px, 0, TS, 14); g.fillStyle = "#d9cdb8"; g.fillRect(px, 14, TS, 3);
    }
    const win = (x, fy) => {
      const px = x * TS, top = fy - 230;
      if (L.d.interior === "hygge") {
        // a white window full of rain: a grey sky over the dunes, drops on the glass, and a candle on the sill
        g.fillStyle = "#f4f4f0"; g.fillRect(px - 6, top - 6, 92, 124);
        const rg = g.createLinearGradient(0, top, 0, top + 112); rg.addColorStop(0, "#8a96a2"); rg.addColorStop(1, "#b8c0c4");
        g.fillStyle = rg; g.fillRect(px, top, 80, 112);
        g.fillStyle = "#c8bc98"; g.beginPath(); g.moveTo(px, top + 112); g.quadraticCurveTo(px + 30, top + 80, px + 80, top + 96); g.lineTo(px + 80, top + 112); g.fill();
        g.strokeStyle = "rgba(240,246,250,.7)"; g.lineWidth = 1; for (let i = 0; i < 26; i++) { const rx = px + R() * 78, ry = top + R() * 100; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 2, ry + 7); g.stroke(); }
        g.fillStyle = "#f4f4f0"; g.fillRect(px + 38, top, 4, 112); g.fillRect(px, top + 54, 80, 4);
        g.fillStyle = "#e8e2d6"; g.fillRect(px - 10, top + 118, 100, 7);
        g.fillStyle = "#f4f2ec"; g.fillRect(px + 60, top + 102, 7, 16); g.fillStyle = "#ffcf5a"; g.beginPath(); g.ellipse(px + 63.5, top + 98, 2.6, 4.5, 0, 0, 7); g.fill();
        return;
      }
      g.fillStyle = "#6e5a46"; g.fillRect(px - 26, top - 16, 132, 6);
      const wg = g.createLinearGradient(0, top, 0, top + 110); wg.addColorStop(0, "#14244a"); wg.addColorStop(1, "#4d6ea6");
      g.fillStyle = "#fff"; g.fillRect(px - 6, top - 6, 92, 124); g.fillStyle = wg; g.fillRect(px, top, 80, 112);
      g.fillStyle = "#f6f2dc"; g.beginPath(); g.arc(px + 60, top + 22, 9, 0, 7); g.fill();
      g.fillStyle = "#d9e5f5"; g.beginPath(); g.moveTo(px, top + 112); g.quadraticCurveTo(px + 30, top + 72, px + 80, top + 92); g.lineTo(px + 80, top + 112); g.fill();
      [[14, 96, 26], [40, 92, 34], [66, 98, 22]].forEach(([dx, y, h]) => pineShape(px + dx, top + y, h, "#1e3b4c", "#163040", "#eef4ff"));
      g.fillStyle = "#fff"; for (let i = 0; i < 14; i++) g.fillRect(px + R() * 78, top + R() * 100, 2, 2);
      g.fillStyle = "#fff"; g.fillRect(px + 38, top, 4, 112); g.fillRect(px, top + 54, 80, 4);
      g.fillStyle = "#e8e2d6"; g.fillRect(px - 10, top + 118, 100, 7);
      ["#b5453a", "#3f7f8a", "#8a6bb0"].forEach((col, i) => { if (i !== (x % 3)) return;
        [px - 24, px + 80].forEach(cx => { g.fillStyle = col; g.fillRect(cx, top - 10, 24, 140); g.fillStyle = shade(col, -.25); for (let k = 3; k < 24; k += 7) g.fillRect(cx + k, top - 10, 2, 140); g.fillStyle = shade(col, .2); g.fillRect(cx, top - 10, 24, 4); });
      });
    };
    const frame2 = (px, y, w, h, kind) => {
      g.fillStyle = "#8a6a3a"; g.fillRect(px - 5, y - 5, w + 10, h + 10); g.fillStyle = "#c9a45a"; g.fillRect(px - 3, y - 3, w + 6, h + 6);
      if (kind === 0) { g.fillStyle = "#9fd0ea"; g.fillRect(px, y, w, h); g.fillStyle = "#5fa05a"; g.beginPath(); g.moveTo(px, y + h); g.quadraticCurveTo(px + w * .4, y + h * .3, px + w, y + h * .7); g.lineTo(px + w, y + h); g.fill(); g.fillStyle = "#ffd25e"; g.beginPath(); g.arc(px + w * .75, y + h * .3, 5, 0, 7); g.fill(); }
      else if (kind === 1) {
        g.fillStyle = "#fffdf5"; g.fillRect(px, y, w, h);
        g.strokeStyle = "#c43a3a"; g.lineWidth = 1.5; g.strokeRect(px + w * .3, y + h * .35, w * .4, h * .35); g.beginPath(); g.moveTo(px + w * .25, y + h * .37); g.lineTo(px + w * .5, y + h * .15); g.lineTo(px + w * .75, y + h * .37); g.stroke();
        const cols = ["#e8553f", "#3fb0a3", "#f2a93b", "#b67ad9", "#3d7fd9", "#d9497a", "#4fae55", "#f07d2f", "#27b2d6"];
        cols.forEach((c2, i) => { const sx = px + 4 + i * (w - 8) / 8, sy = y + h - 6; g.strokeStyle = c2; g.beginPath(); g.arc(sx, sy - 9, 2, 0, 7); g.moveTo(sx, sy - 7); g.lineTo(sx, sy - 2); g.moveTo(sx - 2, sy); g.lineTo(sx, sy - 2); g.lineTo(sx + 2, sy); g.stroke(); });
      } else { g.fillStyle = "#34506e"; g.fillRect(px, y, w, h); g.fillStyle = "#e2a34a"; g.beginPath(); g.arc(px + w / 2, y + h / 2, h / 3, 0, 7); g.fill(); g.fillStyle = "#c85a3a"; g.fillRect(px + 4, y + h - 10, w - 8, 6); }
    };
    const lamp = (px, fy) => {
      const cone = g.createLinearGradient(0, 60, 0, fy); cone.addColorStop(0, "rgba(255,226,150,.38)"); cone.addColorStop(1, "rgba(255,226,150,0)");
      g.fillStyle = cone; g.beginPath(); g.moveTo(px - 10, 66); g.lineTo(px + 10, 66); g.lineTo(px + 70, fy); g.lineTo(px - 70, fy); g.fill();
      g.fillStyle = "#333"; g.fillRect(px - 1, 14, 2, 40);
      g.fillStyle = "#2d2d2d"; g.beginPath(); g.moveTo(px - 16, 66); g.lineTo(px + 16, 66); g.lineTo(px + 8, 50); g.lineTo(px - 8, 50); g.fill();
      g.fillStyle = "#fff3c4"; g.beginPath(); g.ellipse(px, 66, 12, 3, 0, 0, 7); g.fill();
    };
    const fixed = L.d.fixedInterior;
    (fixed ? [5, 18, 27, 57, 70, 95, 116, 138] : Array.from({ length: Math.floor(L.w / 13) }, (_, i) => 5 + i * 13)).forEach(x => win(x, groundTop(x) * TS));
    if (fixed) { frame2(12 * TS, 120, 60, 44, 0); frame2(41 * TS, 140, 50, 40, 2); frame2(99 * TS, 120, 80, 56, 1); frame2(122 * TS, 120, 54, 40, 0); frame2(64 * TS, 170, 44, 34, 2); }
    else for (let x = 11, i = 0; x < L.w - 4; x += 26, i++) frame2(x * TS, 120 + (i % 2) * 30, 56, 42, i % 3);
    (fixed ? [9, 24, 36, 47, 62, 80, 101, 112, 127, 142] : Array.from({ length: Math.floor(L.w / 12) }, (_, i) => 9 + i * 12)).forEach(x => lamp(x * TS + 16, groundTop(x) * TS));
    g.font = "600 13px Fredoka, sans-serif"; g.textAlign = "left"; g.textBaseline = "middle";
    (L.d.labels || T([["Level 0", 2], ["Level 1 · wellness", 53], ["Level 2", 93], ["Terrace →", 136]], [["Niveau 0", 2], ["Niveau 1 · wellness", 53], ["Niveau 2", 93], ["Terras →", 136]])).forEach(([t, x]) => {
      const px = x * TS, y = groundTop(x) * TS - 150, w = g.measureText(t).width + 16;
      g.fillStyle = "#8a6a2a"; g.fillRect(px - 2, y - 13, w + 4, 26); g.fillStyle = "#e9c873"; g.fillRect(px, y - 11, w, 22);
      g.fillStyle = "#4a3410"; g.fillText(t, px + 8, y + 1);
    });
  });
  return c;
}

/* ---------- Kleine voorgrond-details op de grond ---------- */
function buildGroundDecor() {
  const list = [], th = L.d.tiles && PAL[L.d.tiles] ? L.d.tiles : L.d.theme, sea = L.d.ride && seaRideKind(L.d.ride.kind) ? L.d.ride : null;
  if (th === "huis" || th === "dek") return list;
  for (let x = 0; x < L.w; x++) for (let y = 1; y < ROWS; y++) {
    if (L.grid[y][x] !== "#" || L.grid[y - 1][x] !== " ") continue;
    if (sea && x >= sea.x0 && x <= sea.x1) continue; // no grass or pebbles on the sea of a SUP ride
    if (L.d.ride && L.d.ride.look === "bridge" && x >= L.d.ride.x0 && x <= L.d.ride.x1) continue; // nor on the bridge (Denmark)
    const r = hash(x * 13 + y * 7);
    if (r < .45) continue;
    list.push({ x: x * TS + 4 + hash(x) * 22, y: y * TS + 2, k: fl(hash(x * 3.7 + 1) * 6), r });
  }
  return list;
}
function drawGroundDecor(d, th) {
  const x = d.x, y = d.y;
  if (th === "bos") {
    if (d.k === 0 || d.k === 1) { g.fillStyle = "#3f8a35"; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + i * 3, y); g.lineTo(x + i * 3 + 1 + Math.sin(frame / 30 + x + i) * 1.2, y - 7 - (i % 2) * 3); g.lineTo(x + i * 3 + 2.5, y); g.fill(); } }
    else if (d.k === 2) { const c = ["#ffffff", "#ffd25e", "#e8553f"][fl(d.r * 30) % 3]; g.fillStyle = "#3f8a35"; g.fillRect(x + 3, y - 8, 1.5, 8); g.fillStyle = c; [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([a, b]) => { g.beginPath(); g.arc(x + 3.8 + a * 2.4, y - 9 + b * 2.4, 2, 0, 7); g.fill(); }); g.fillStyle = "#f2b53c"; g.beginPath(); g.arc(x + 3.8, y - 9, 1.5, 0, 7); g.fill(); }
    else if (d.k === 3) { g.fillStyle = OUT; g.fillRect(x + 2, y - 7, 2.5, 7); g.fillStyle = "#f4ead8"; g.fillRect(x + 2.5, y - 7, 1.5, 7); g.fillStyle = OUT; g.beginPath(); g.arc(x + 3.2, y - 7, 5.5, Math.PI, 0); g.fill(); g.fillStyle = "#d8323a"; g.beginPath(); g.arc(x + 3.2, y - 7, 4.5, Math.PI, 0); g.fill(); g.fillStyle = "#fff"; g.fillRect(x + 1, y - 10, 1.5, 1.5); g.fillRect(x + 4.5, y - 9.5, 1.5, 1.5); }
    else if (d.k === 4) { g.fillStyle = "#2a1a10"; g.beginPath(); g.ellipse(x + 5, y - 2, 6.5, 4, 0, Math.PI, 0); g.fill(); g.fillStyle = "#9b958a"; g.beginPath(); g.ellipse(x + 5, y - 2, 5.5, 3, 0, Math.PI, 0); g.fill(); g.fillStyle = "#c8c2b5"; g.fillRect(x + 2, y - 4, 3, 1); }
    else { g.strokeStyle = "#4f9e3c"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x + 4, y); g.quadraticCurveTo(x - 2, y - 6, x - 3, y - 10); g.moveTo(x + 4, y); g.quadraticCurveTo(x + 10, y - 6, x + 11, y - 10); g.moveTo(x + 4, y); g.lineTo(x + 4, y - 12); g.stroke(); }
  } else if (th === "lava") {
    // little cushions of moss, a lava pebble, a tuft of grass or a tiny purple flower (thyme)
    if (d.k < 2) { g.fillStyle = "#6f8a52"; g.beginPath(); g.ellipse(x + 4, y, 6, 3.5, 0, Math.PI, 0); g.ellipse(x + 9, y, 4, 2.5, 0, Math.PI, 0); g.fill(); g.fillStyle = "#a4ba7e"; g.fillRect(x + 1, y - 3, 3, 1); }
    else if (d.k === 2) { g.fillStyle = "#1a191e"; g.beginPath(); g.ellipse(x + 4, y - 1, 4, 2.5, 0, Math.PI, 0); g.fill(); g.fillStyle = "#4c4954"; g.fillRect(x + 2, y - 3, 2, 1); }
    else if (d.k === 3) { g.fillStyle = "#6a8a4a"; g.fillRect(x + 3, y - 4, 1.2, 4); g.fillStyle = "#b67ad0"; g.beginPath(); g.arc(x + 3.6, y - 5, 1.8, 0, 7); g.fill(); }
    else if (d.k === 4) { g.strokeStyle = "#9aa86a"; g.lineWidth = 1.1; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + i * 3, y); g.lineTo(x + i * 3 + 1, y - 5 - (i % 2) * 2); g.stroke(); } }
  } else if (th === "granit" || th === "rose") {
    // a tuft of sea grass, a sea pink, or a little shell on the granite
    if (d.k < 2) { g.strokeStyle = "#6a9a4a"; g.lineWidth = 1.1; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + i * 2.5, y); g.lineTo(x + i * 2.5 + 1, y - 4 - (i % 2) * 2); g.stroke(); } }
    else if (d.k === 2) { g.fillStyle = "#6a8a4a"; g.fillRect(x + 3, y - 4, 1, 4); g.fillStyle = "#e88aa8"; g.beginPath(); g.arc(x + 3.5, y - 5, 2, 0, 7); g.fill(); }
    else if (d.k === 3) { g.fillStyle = "#f0e6d8"; g.beginPath(); g.ellipse(x + 3, y - 1, 3, 1.8, 0, Math.PI, 0); g.fill(); }
  } else if (th === "klods") {
    // a single loose brick on the baseplate, or a little brick flower
    if (d.k < 2) drawLegoBrick(x + 5, y - 6, ["#d8232a", "#1e5aa8", "#f5c518", "#f57d20"][fl(d.r * 40) % 4], 9);
    else if (d.k === 2) { g.fillStyle = "#2a9a4a"; g.fillRect(x + 3, y - 8, 2, 8); g.fillStyle = ["#d8232a", "#f5c518", "#f4f4f0"][fl(d.r * 30) % 3]; g.fillRect(x, y - 12, 8, 4); g.fillRect(x + 2, y - 14, 4, 8); }
  } else if (th === "kridt") {
    // a tuft of grass, a black flint pebble or a fossil sea urchin on the chalk
    if (d.k < 2) { g.strokeStyle = "#5aa040"; g.lineWidth = 1.1; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + i * 2.5, y); g.lineTo(x + i * 2.5 + 1, y - 5 - (i % 2) * 2); g.stroke(); } }
    else if (d.k === 2) { g.fillStyle = "#2e2e34"; g.beginPath(); g.ellipse(x + 3, y - 1, 3.5, 2, 0, Math.PI, 0); g.fill(); }
    else if (d.k === 3) { g.fillStyle = "#d8d0bc"; g.beginPath(); g.arc(x + 4, y - 1, 3, Math.PI, 0); g.fill(); g.fillStyle = "#a8a08a"; for (let i = 0; i < 5; i++) g.fillRect(x + 1.5 + i * 1.2, y - 3 + Math.abs(i - 2) * .5, .8, .8); }
  } else if (th === "travertino") {
    // a little puddle of warm water, a wisp of steam or a tuft of grass on the travertine
    if (d.k < 2) { g.fillStyle = "rgba(110,200,214,.8)"; g.beginPath(); g.ellipse(x + 4, y - .5, 4, 1.2, 0, 0, 7); g.fill(); }
    else if (d.k === 2) { g.fillStyle = "rgba(255,255,255,.4)"; g.beginPath(); g.arc(x + 3, y - 5 - (frame / 8 + x) % 6, 2.5, 0, 7); g.fill(); }
    else if (d.k === 3) { g.strokeStyle = "#8aa85a"; g.lineWidth = 1.1; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + i * 2.5, y); g.lineTo(x + i * 2.5 + 1, y - 4 - (i % 2) * 2); g.stroke(); } }
  } else if (th === "marmer") {
    // a pebble, a tuft of dry grass or a little red poppy between the slabs
    if (d.k < 2) { g.fillStyle = "#c8bea8"; g.beginPath(); g.ellipse(x + 3, y - 1, 3, 1.8, 0, Math.PI, 0); g.fill(); }
    else if (d.k === 2) { g.strokeStyle = "#a89a4a"; g.lineWidth = 1.1; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + i * 2.5, y); g.lineTo(x + i * 2.5 + 1, y - 5 - (i % 2) * 2); g.stroke(); } }
    else if (d.k === 3) { g.fillStyle = "#6a8a4a"; g.fillRect(x + 3, y - 5, 1.2, 5); g.fillStyle = "#e8402a"; g.beginPath(); g.arc(x + 3.6, y - 6, 2, 0, 7); g.fill(); }
  } else if (th === "zwart") {
    // pebbles and a little foam left by the waves
    if (d.k < 2) { g.fillStyle = "#4e4e58"; g.beginPath(); g.ellipse(x + 3, y - 1, 3, 1.8, 0, Math.PI, 0); g.fill(); }
    else if (d.k === 3) { g.fillStyle = "rgba(240,248,255,.35)"; g.beginPath(); g.ellipse(x + 6, y - .5, 7, 1.3, 0, 0, 7); g.fill(); }
  } else if (th === "grot") {
    if (d.k < 2) { g.fillStyle = "#4a3e30"; g.beginPath(); g.ellipse(x + 4, y - 1, 4, 2, 0, Math.PI, 0); g.fill(); g.fillStyle = "#7a6a52"; g.fillRect(x + 2, y - 2.5, 2, 1); }
    else if (d.k === 3) { g.fillStyle = "rgba(150,190,200,.45)"; g.beginPath(); g.ellipse(x + 6, y - .5, 8, 1.5, 0, 0, 7); g.fill(); }
  } else if (th === "straat") {
    if (d.k < 2) { g.fillStyle = "#5f8a3e"; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + i * 3, y); g.lineTo(x + i * 3 + 1, y - 4 - (i % 2) * 2); g.lineTo(x + i * 3 + 2, y); g.fill(); } }
    else if (d.k === 3) { g.fillStyle = "#5f8a3e"; g.fillRect(x + 3, y - 6, 1.2, 6); g.fillStyle = "#f5d23a"; g.beginPath(); g.arc(x + 3.6, y - 7, 2, 0, 7); g.fill(); }
  } else if (th === "kust") {
    if (d.k < 2) { g.strokeStyle = "#a89a4a"; g.lineWidth = 1.2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + i * 2.5, y); g.lineTo(x + i * 2.5 + 1.5, y - 6 - (i % 2) * 3); g.stroke(); } }
    else if (d.k === 2) { g.fillStyle = "#f4f1ea"; g.beginPath(); g.ellipse(x + 3, y - 1.5, 3, 2, 0, 0, 7); g.ellipse(x + 8, y - 1, 2, 1.5, 0, 0, 7); g.fill(); }
    else if (d.k === 3) { g.strokeStyle = "#6a8a4a"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 4, y); g.lineTo(x + 4, y - 9); g.stroke(); g.fillStyle = "#9a7ad9"; for (let i = 0; i < 4; i++) g.fillRect(x + 3, y - 9 - i * 2, 2.5, 1.5); }
    else if (d.k === 4) { g.fillStyle = "#e8a8a0"; g.beginPath(); g.arc(x + 4, y - 1, 3, Math.PI, 0); g.fill(); g.strokeStyle = "#b8786a"; g.lineWidth = .8; g.beginPath(); g.moveTo(x + 4, y - 1); g.lineTo(x + 2, y - 3.5); g.moveTo(x + 4, y - 1); g.lineTo(x + 6, y - 3.5); g.stroke(); }
  } else {
    if (d.k < 2) { g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x + 5, y, 8, 4, 0, Math.PI, 0); g.fill(); g.fillStyle = "#d6e3f4"; g.fillRect(x - 2, y - 1, 14, 1); }
    else if (d.k === 2 && th === "sneeuw") pineShape(x + 4, y, 22, "#1f4152", "#173444", "#f4f8ff", "#0f2230");
    else if (d.k === 3) { g.fillStyle = "#2a6a3a"; g.beginPath(); g.ellipse(x + 2, y - 3, 3.5, 2, .5, 0, 7); g.ellipse(x + 7, y - 3, 3.5, 2, -.5, 0, 7); g.fill(); g.fillStyle = "#d32a2a"; g.beginPath(); g.arc(x + 4.5, y - 4, 1.6, 0, 7); g.arc(x + 6, y - 2.5, 1.6, 0, 7); g.fill(); }
    else if (d.k === 4) { g.strokeStyle = "#8aa3c4"; g.lineWidth = 1.2; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + i * 3, y); g.lineTo(x + i * 3 + 1, y - 6 - i); g.stroke(); } }
    else if ((frame + d.x) % 90 < 8) sparkle(x + 4, y - 3, 3, 0);
  }
}

/* ---------- Achtergrond tekenen ---------- */
// Verloopkleuren één keer maken en hergebruiken (ze hangen alleen af van de schermbreedte): scheelt werk per beeld.
const GRADS = {};
let gradsW = 0;
function grad(key, make) {
  if (gradsW !== viewW) { for (const k in GRADS) delete GRADS[k]; gradsW = viewW; }
  return GRADS[key] || (GRADS[key] = make());
}
// Still, full-screen pieces (a sky, the vignette) are drawn once at the canvas's own resolution and then copied 1:1
// every frame. Filling a gradient over every pixel each frame costs many times more, on TVs and slower phones most of
// all. A very large canvas (4K) draws them directly, so the copies don't eat too much memory.
const SCREEN_CACHE = new Map();
function screenCached(key, draw) {
  const W = cv.width, H = cv.height;
  if (W * H > 4200000) { draw(); return; }
  const k = key + "|" + W + "x" + H + "|" + viewW;
  let c = SCREEN_CACHE.get(k);
  if (!c) {
    if (SCREEN_CACHE.size >= 3) SCREEN_CACHE.clear();
    c = mk(W, H); const cg = c.getContext("2d"); cg.setTransform(scale, 0, 0, scale, 0, 0);
    withCtx(cg, draw); SCREEN_CACHE.set(k, c);
  }
  const m = g.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.setTransform(m);
}
function drawBackground(theme, camX) {
  const effects = worldEffectsLevel();
  const scene = arguments.length > 2 ? arguments[2] : L && sceneOf(L.d);
  if (SCENES.has(scene)) {
    const Ls = getSceneLayers(scene);
    const sailing = scene === "ocean" && L && L.d.theme === "dek" && !["title", "map", "hero", "save"].includes(state) && effects > 0;
    const drift = sailing ? frame * (effects === 1 ? .35 : .7) : 0;
    drawSceneSky(scene);
    drawLayer(Ls.far, camX * .15 + drift * .35);
    drawLayer(Ls.mid, camX * .3 + drift); drawBgAnimals(camX, Ls.mid, "mid");
    if (scene === "alps") drawAlpsCableCars(camX);
    drawLayer(Ls.near, camX * .5 + drift * 1.5); drawBgAnimals(camX, Ls.near, "near");
    return;
  }
  if (theme === "huis") {
    if (!L.interior) L.interior = buildInterior();
    const sx = Math.max(0, camX), w = Math.min(viewW, L.interior.width - sx);
    g.fillStyle = "#efe3cf"; g.fillRect(0, 0, viewW, VIEW_H);
    if (w > 0) g.drawImage(L.interior, sx, 0, w, VIEW_H, sx - camX, 0, w, VIEW_H);
    return;
  }
  const Ls = getLayers(theme);
  if (theme === "bos") {
    screenCached("sky-bos", () => {
      g.fillStyle = grad("sky-bos", () => { const gr = g.createLinearGradient(0, 0, 0, VIEW_H); gr.addColorStop(0, "#3a8ad6"); gr.addColorStop(.6, "#9fd3f0"); gr.addColorStop(1, "#d8f0f6"); return gr; });
      g.fillRect(0, 0, viewW, VIEW_H);
      g.fillStyle = grad("sun", () => { const sun = g.createRadialGradient(viewW * .2, 80, 10, viewW * .2, 80, 120); sun.addColorStop(0, "rgba(255,250,210,1)"); sun.addColorStop(.25, "rgba(255,240,170,.8)"); sun.addColorStop(1, "rgba(255,240,170,0)"); return sun; }); g.fillRect(0, 0, viewW, 260);
    });
    drawLayer(Ls.clouds, camX * .08 + frame * .15 * effects / 2);
    drawLayer(Ls.far, camX * .15);
    g.fillStyle = "rgba(220,240,250,.25)"; g.fillRect(0, 250, viewW, 120);
    drawLayer(Ls.mid, camX * .3); drawBgAnimals(camX, Ls.mid, "mid");
    drawLayer(Ls.near, camX * .5); drawBgAnimals(camX, Ls.near, "near");
    // vogeltjes
    g.strokeStyle = "#2a3a4a"; g.lineWidth = 1.5;
    for (let i = 0; i < (effects === 0 ? 0 : effects === 1 ? 1 : 3); i++) { const bx = ((frame * (.6 + i * .2) + i * 400) % (viewW + 200)) - 100, by = 70 + i * 26 + Math.sin(frame / 40 + i) * 6, w = Math.sin(frame / 6 + i) * 3;
      g.beginPath(); g.moveTo(bx - 6, by - w); g.lineTo(bx, by); g.lineTo(bx + 6, by - w); g.stroke(); }
  } else if (theme === "stad") {
    screenCached("sky-stad", () => { g.fillStyle = grad("sky-stad", () => { const gr = g.createLinearGradient(0, 0, 0, VIEW_H); gr.addColorStop(0, "#142247"); gr.addColorStop(.55, "#4b4f86"); gr.addColorStop(1, "#d9967a"); return gr; }); g.fillRect(0, 0, viewW, VIEW_H); });
    g.fillStyle = "#fff";
    for (let i = 0, count = effects === 0 ? 15 : effects === 1 ? 25 : 40; i < count; i++) {
      g.globalAlpha = effects === 0 ? .55 : .3 + .5 * Math.abs(Math.sin(frame / 40 + i));
      g.fillRect(((hash(i * 3) * 3000 - camX * .04) % viewW + viewW) % viewW, hash(i * 7) * 160, 2, 2);
    }
    g.globalAlpha = 1;
    drawLayer(Ls.far, camX * .15);
    g.fillStyle = "rgba(230,170,150,.18)"; g.fillRect(0, 250, viewW, 120);
    drawLayer(Ls.mid, camX * .3); drawBgAnimals(camX, Ls.mid, "mid");
    drawLayer(Ls.near, camX * .5); drawBgAnimals(camX, Ls.near, "near");
  } else {
    screenCached("sky-sneeuw", () => { g.fillStyle = grad("sky-sneeuw", () => { const gr = g.createLinearGradient(0, 0, 0, VIEW_H); gr.addColorStop(0, "#081230"); gr.addColorStop(.7, "#2a4a82"); gr.addColorStop(1, "#4a6fa8"); return gr; }); g.fillRect(0, 0, viewW, VIEW_H); });
    g.fillStyle = "#fff";
    for (let i = 0, count = effects === 0 ? 30 : effects === 1 ? 60 : 90; i < count; i++) {
      const tw = effects === 0 ? .7 : .4 + .6 * Math.abs(Math.sin(frame / (30 + i % 17) + i));
      g.globalAlpha = tw * (.3 + hash(i) * .7);
      const sx = ((hash(i * 3) * 3000 - camX * .04) % viewW + viewW) % viewW; const s = hash(i * 5) > .9 ? 3 : 2;
      g.fillRect(sx, hash(i * 7) * 250, s, s);
    }
    g.globalAlpha = 1;
    const mx = viewW * .8;
    g.fillStyle = grad("moon", () => { const mg = g.createRadialGradient(mx, 90, 20, mx, 90, 110); mg.addColorStop(0, "rgba(255,250,220,.35)"); mg.addColorStop(1, "rgba(255,250,220,0)"); return mg; }); g.fillRect(mx - 110, 0, 220, 220);
    g.fillStyle = "#f7f3dc"; g.beginPath(); g.arc(mx, 90, 28, 0, 7); g.fill();
    g.fillStyle = "#e3dcc0"; [[-8, -6, 6], [9, 7, 4], [4, -12, 3]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(mx + dx, 90 + dy, r, 0, 7); g.fill(); });
    drawLayer(Ls.far, camX * .15);
    g.fillStyle = "rgba(160,190,230,.18)"; g.fillRect(0, 260, viewW, 120);
    drawLayer(Ls.mid, camX * .3); drawBgAnimals(camX, Ls.mid, "mid");
    drawLayer(Ls.near, camX * .5); drawBgAnimals(camX, Ls.near, "near");
  }
}

/* ---------- Tegels ---------- */
/** A ladder tile: two wooden rails and three rungs (indoors a steep attic ladder in light wood). */
function drawLadder(px, py, theme) {
  const wood = theme === "huis" ? "#c8955a" : "#8a5a32", dark = theme === "huis" ? "#8a5a32" : "#5a3a20";
  g.fillStyle = dark; g.fillRect(px + 5, py, 5, TS + .5); g.fillRect(px + 22, py, 5, TS + .5);
  g.fillStyle = wood; g.fillRect(px + 6, py, 3, TS + .5); g.fillRect(px + 23, py, 3, TS + .5);
  for (let i = 0; i < 3; i++) { const y = py + 4 + i * 11; g.fillStyle = dark; g.fillRect(px + 8, y, 16, 4); g.fillStyle = wood; g.fillRect(px + 8, y, 16, 2.5); }
}
// Tiles overlap the next one by one screen pixel: with a scale like ×1.35 their edges fall on half pixels, and the
// background would shine through as thin lines that flicker while the camera moves.
function tile(T, tex, px, py) { const o = 1 / scale; g.drawImage(T.atlas, T.at.get(tex), 1, TS, TS, px, py, TS + o, TS + o); }
function drawTile(c, px, py, theme, tx, ty, T) {
  if (c === "#") {
    const top = cell(tx, ty - 1) !== "#" && cell(tx, ty - 1) !== "S";
    const v = fl(hash(tx * 31 + ty * 17) * 4);
    tile(T, top ? T.top[v] : T.fill[v], px, py);
    const pe = PAL[theme].edge;
    if (cell(tx - 1, ty) !== "#") { g.fillStyle = pe; g.fillRect(px, py, 2, TS); if (top && theme !== "huis") { g.fillStyle = theme === "bos" ? "#4f9e3c" : theme === "kust" ? "#b9a95a" : theme === "straat" ? "#a89f8e" : theme === "grot" ? "#9a8a70" : theme === "lava" ? "#7f9a5e" : theme === "zwart" ? "#3a3a42" : theme === "dek" ? "#b8875a" : theme === "marmer" ? "#f2eee4" : theme === "travertino" ? "#f8f2e2" : theme === "granit" || theme === "rose" ? "#6a9a4a" : theme === "klods" ? "#2a9a4a" : theme === "kridt" ? "#5aa040" : "#f4f8ff"; g.fillRect(px - 3, py + 2, 5, 8); g.fillStyle = pe; g.fillRect(px - 3, py + 10, 5, 2); g.fillRect(px - 5, py + 2, 2, 8); } }
    if (cell(tx + 1, ty) !== "#") { g.fillStyle = pe; g.fillRect(px + TS - 2, py, 2, TS); if (top && theme !== "huis") { g.fillStyle = theme === "bos" ? "#4f9e3c" : theme === "kust" ? "#b9a95a" : theme === "straat" ? "#a89f8e" : theme === "grot" ? "#9a8a70" : theme === "lava" ? "#7f9a5e" : theme === "zwart" ? "#3a3a42" : theme === "dek" ? "#b8875a" : theme === "marmer" ? "#f2eee4" : theme === "travertino" ? "#f8f2e2" : theme === "granit" || theme === "rose" ? "#6a9a4a" : theme === "klods" ? "#2a9a4a" : theme === "kridt" ? "#5aa040" : "#f4f8ff"; g.fillRect(px + TS - 2, py + 2, 5, 8); g.fillStyle = pe; g.fillRect(px + TS - 2, py + 10, 5, 2); g.fillRect(px + TS + 3, py + 2, 2, 8); } }
  } else if (c === "=") tile(T, T.plat, px, py);
  else if (c === "|") drawLadder(px, py, theme);
  else if (c === "S") tile(T, T.block, px, py);
  else if (c === "^") tile(T, T.spike, px, py);
  else if (c === "R") drawRock(px, py, cell(tx, ty - 1) !== "R");
}
/** A rock in the river (the Ardèche): pale limestone, rounded on top, wet at the bottom. Jump over it in the canoe. */
function drawRock(px, py, top) {
  g.strokeStyle = OUT; g.lineWidth = 2; g.lineJoin = "round";
  const h = hash(px * .37);
  g.fillStyle = "#b8a888"; g.beginPath();
  if (top) { g.moveTo(px + 1, py + TS); g.quadraticCurveTo(px - 1, py + 6 + h * 6, px + 10, py + 3 + h * 4); g.quadraticCurveTo(px + 20, py - 1, px + 28, py + 6 + h * 5); g.quadraticCurveTo(px + 33, py + 16, px + 31, py + TS); }
  else { g.moveTo(px + 1, py); g.lineTo(px + 31, py); g.lineTo(px + 32, py + TS); g.lineTo(px, py + TS); }
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#d4c6a6"; if (top) { g.beginPath(); g.ellipse(px + 12, py + 9 + h * 3, 7, 3, -.3, 0, 7); g.fill(); }
  g.fillStyle = "#8a7a5e"; g.fillRect(px + 6 + h * 10, py + 18, 9, 2); g.fillRect(px + 18 - h * 6, py + 24, 7, 2);
}

/* ---------- Hek (opdracht) en codedeur ---------- */
function drawGates(theme) {
  g.lineJoin = "round"; g.lineCap = "round";
  if (L.gateFade > 0) {
    const [gx, y1, y2] = L.d.gate, px = gx * TS, top = y1 * TS, bot = (y2 + 1) * TS;
    g.globalAlpha = L.gateFade;
    if (theme === "huis") {
      g.fillStyle = "#e8e0d2"; g.fillRect(px - 6, top, TS + 12, bot - top);
      g.fillStyle = "#cfc4b2"; g.fillRect(px - 6, top, 3, bot - top); g.fillRect(px + TS + 3, top, 3, bot - top);
      g.fillStyle = "#6b5a46"; g.fillRect(px - 4, bot - 78, TS + 8, 78);
      g.fillStyle = "#f6f2ea"; g.fillRect(px, bot - 74, TS, 74); g.strokeStyle = "#cfc4b2"; g.lineWidth = 2; g.strokeRect(px + 5, bot - 68, TS - 10, 28); g.strokeRect(px + 5, bot - 34, TS - 10, 28);
      g.fillStyle = "#c9a34a"; g.beginPath(); g.arc(px + TS - 7, bot - 38, 2.5, 0, 7); g.fill();
      sign2(px - 14, bot - 120, 60, 26, "#fff", L.d.fixedInterior ? "🛁 Privé" : `${L.d.questHud} eerst!`, "#2a4a6a");
    } else {
      const wood = theme === "bos" ? "#8a5a32" : "#6e4e34", woodL = theme === "bos" ? "#b07a44" : "#8f6a48";
      g.strokeStyle = OUT; g.lineWidth = 2;
      for (const x of [px - 2, px + TS - 8]) { g.fillStyle = wood; g.fillRect(x, top - 10, 10, bot - top + 10); g.strokeRect(x, top - 10, 10, bot - top + 10); g.fillStyle = woodL; g.fillRect(x + 2, top - 8, 3, bot - top + 6); }
      for (let y = top + 10; y < bot - 10; y += 34) { g.fillStyle = woodL; g.fillRect(px - 6, y, TS + 12, 9); g.strokeRect(px - 6, y, TS + 12, 9); }
      g.strokeStyle = wood; g.lineWidth = 6; g.beginPath(); g.moveTo(px, bot - 12); g.lineTo(px + TS, top + 14); g.stroke();
      if (theme === "sneeuw") { g.fillStyle = "#f4f8ff"; g.fillRect(px - 4, top - 14, 14, 5); g.fillRect(px + TS - 10, top - 14, 14, 5); for (let y = top + 10; y < bot - 10; y += 34) g.fillRect(px - 6, y - 3, TS + 12, 4); }
      sign2(px - 18, bot - 120, 68, 28, "#f4e2b8", `${L.d.questHud} eerst!`, "#4a2a10");
    }
    g.globalAlpha = 1;
  }
  if (L.codeFade > 0) {
    const c = L.d.code, px = c.x * TS, top = c.y1 * TS, bot = (c.y2 + 1) * TS;
    g.globalAlpha = L.codeFade;
    g.strokeStyle = OUT; g.lineWidth = 2;
    if (theme === "huis") {
      g.fillStyle = "#e8e0d2"; g.fillRect(px - 6, top, TS + 12, bot - top);
      g.fillStyle = "#5a3e28"; g.fillRect(px - 2, bot - 80, TS + 4, 80); g.fillStyle = "#7a5638"; g.fillRect(px + 2, bot - 76, TS - 4, 76);
      g.fillStyle = "#5a3e28"; for (let i = 0; i < 3; i++) g.fillRect(px + 2, bot - 70 + i * 24, TS - 4, 2);
    } else {
      g.fillStyle = "#3a4250"; g.fillRect(px - 4, top - 6, 8, bot - top + 6); g.fillRect(px + TS - 4, top - 6, 8, bot - top + 6);
      g.strokeRect(px - 4, top - 6, 8, bot - top + 6); g.strokeRect(px + TS - 4, top - 6, 8, bot - top + 6);
      g.fillStyle = "#4b5566"; for (let i = 0; i < 3; i++) { const x = px + 6 + i * 8; g.fillRect(x, top, 4, bot - top); g.beginPath(); g.moveTo(x - 2, top); g.lineTo(x + 2, top - 10); g.lineTo(x + 6, top); g.fill(); }
      g.fillStyle = "#5f6b7e"; for (let y = top + 20; y < bot; y += 60) { g.fillRect(px - 4, y, TS + 8, 6); g.strokeRect(px - 4, y, TS + 8, 6); }
      if (theme === "sneeuw") { g.fillStyle = "#f4f8ff"; for (let y = top + 20; y < bot; y += 60) g.fillRect(px - 4, y - 3, TS + 8, 3); }
    }
    emoji("🔒", px + 16, bot - 46, 20);
    g.globalAlpha = 1;
  }
}
function sign2(x, y, w, h, bg, text, fg) {
  g.fillStyle = OUT; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = bg; g.fillRect(x, y, w, h);
  g.fillStyle = "rgba(0,0,0,.08)"; g.fillRect(x, y + h - 4, w, 4);
  g.fillStyle = fg; g.font = "700 12px Fredoka, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, x + w / 2, y + h / 2 + 1);
}

/* ---------- Decoratie ---------- */
/** Animals in the scenery that stand still: drawn in the background by drawBgAnimals() (behind the path, smaller,
 *  hazy, with parallax), so you can see at once that they are not something to bump into or stand on. */
const BG_ANIMALS = BG_KINDS; // levelgen.js
function drawDeco(kind, x, theme, far) {
  if (!far && BG_ANIMALS.has(kind)) return; // drawn in the background by drawBgAnimals()
  const by = groundTop(x) * TS, px = x * TS;
  g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = OUT; g.lineWidth = 2;
  const H = hash(x * 5.3);
  if (kind === "tent") {
    // a dome tent with guy lines
    const c = ["#e8823a", "#3a8ad8", "#4aa860"][Math.floor(H * 3)];
    shadowAt(px + 32, by, 40);
    g.fillStyle = c; g.beginPath(); g.moveTo(px, by); g.quadraticCurveTo(px + 32, by - 80, px + 64, by); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = shade(c, -.25); g.beginPath(); g.moveTo(px + 22, by); g.quadraticCurveTo(px + 32, by - 34, px + 42, by); g.closePath(); g.fill();
    g.strokeStyle = "#f4f1ea"; g.lineWidth = 1; g.beginPath(); g.moveTo(px + 32, by - 60); g.lineTo(px + 32, by - 30); g.moveTo(px + 6, by - 20); g.lineTo(px - 14, by); g.moveTo(px + 58, by - 20); g.lineTo(px + 78, by); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
  } else if (kind === "caravan") {
    // a white caravan with an awning
    shadowAt(px + 50, by, 56);
    g.fillStyle = "#f4f1ea"; g.beginPath(); rp(px, by - 62, 100, 52, 14); g.fill(); g.stroke();
    g.fillStyle = "#3a8ad8"; g.fillRect(px + 2, by - 30, 96, 5);
    g.fillStyle = "#9ad0f0"; g.beginPath(); rp(px + 12, by - 52, 30, 16, 4); g.fill(); g.stroke(); g.beginPath(); rp(px + 70, by - 52, 20, 30, 3); g.fill(); g.stroke();
    g.fillStyle = "#2a2f3c"; g.beginPath(); g.arc(px + 40, by - 8, 9, 0, 7); g.fill(); g.fillStyle = "#9aa"; g.beginPath(); g.arc(px + 40, by - 8, 4, 0, 7); g.fill();
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#f4f1ea" : "#e8823a"; g.beginPath(); g.moveTo(px + 100 + i * 8, by - 62); g.lineTo(px + 108 + i * 8, by - 62); g.lineTo(px + 112 + i * 8, by - 48); g.lineTo(px + 104 + i * 8, by - 48); g.fill(); }
    g.fillStyle = "#6a6a6a"; g.fillRect(px + 146, by - 50, 3, 50);
  } else if (kind === "lavender") {
    shadowAt(px + 20, by, 22);
    for (let i = 0; i < 12; i++) { const lx = px + 4 + i * 3, h = 18 + (i % 3) * 5; g.strokeStyle = "#6a8a4a"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(lx, by); g.lineTo(lx + (i - 6) * .6, by - h); g.stroke(); g.fillStyle = "#9a6ad8"; g.fillRect(lx + (i - 6) * .6 - 1.5, by - h - 6, 3, 7); }
    g.strokeStyle = OUT; g.lineWidth = 2;
  } else if (kind === "parasol") {
    // a striped beach umbrella with a towel
    g.fillStyle = "#4a3a2a"; g.fillRect(px + 22, by - 70, 3, 70);
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#f4f1ea" : "#e8323a"; g.beginPath(); g.moveTo(px + 23, by - 74); g.lineTo(px - 14 + i * 12.5, by - 54); g.lineTo(px - 1.5 + i * 12.5, by - 54); g.closePath(); g.fill(); }
    g.beginPath(); g.moveTo(px + 23, by - 74); g.lineTo(px - 14, by - 54); g.lineTo(px + 61, by - 54); g.closePath(); g.stroke();
    g.fillStyle = "#3aa0d8"; g.fillRect(px + 30, by - 4, 40, 4); g.fillStyle = "#f2c230"; g.fillRect(px + 30, by - 4, 40, 1.5);
  } else if (kind === "cypress") {
    shadowAt(px + 16, by, 12);
    g.fillStyle = "#1f4a2a"; g.beginPath(); g.ellipse(px + 16, by - 60, 12, 60, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#2e6a3a"; g.beginPath(); g.ellipse(px + 13, by - 64, 6, 50, 0, 0, 7); g.fill();
  } else if (kind === "olive") {
    // an old olive tree: twisted trunk, silvery leaves
    shadowAt(px + 20, by, 30);
    g.fillStyle = "#6a5a48"; g.beginPath(); g.moveTo(px + 12, by); g.quadraticCurveTo(px + 22, by - 30, px + 14, by - 54); g.lineTo(px + 24, by - 54); g.quadraticCurveTo(px + 32, by - 28, px + 26, by); g.closePath(); g.fill(); g.stroke();
    [[20, -66, 22], [2, -58, 16], [38, -58, 16], [20, -82, 14]].forEach(([dx, dy, r]) => { g.fillStyle = OUT; g.beginPath(); g.arc(px + dx, by + dy, r + 2, 0, 7); g.fill(); });
    [[20, -66, 22], [2, -58, 16], [38, -58, 16], [20, -82, 14]].forEach(([dx, dy, r], i) => { g.fillStyle = i % 2 ? "#8a9a6a" : "#9aaa7a"; g.beginPath(); g.arc(px + dx, by + dy, r, 0, 7); g.fill(); });
  } else if (kind === "palm") {
    shadowAt(px + 16, by, 18);
    g.strokeStyle = "#8a6a42"; g.lineWidth = 8; g.beginPath(); g.moveTo(px + 14, by); g.quadraticCurveTo(px + 22, by - 60, px + 12, by - 110); g.stroke();
    g.strokeStyle = "#6a4e30"; g.lineWidth = 1.5; for (let y = 8; y < 108; y += 8) { g.beginPath(); g.moveTo(px + 9 + (y / 108) * 4, by - y); g.lineTo(px + 19 + (y / 108) * 2, by - y - 2); g.stroke(); }
    for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6 + Math.sin(frame / 50 + i) * .04; g.strokeStyle = "#2e7a3a"; g.lineWidth = 5; g.beginPath(); g.moveTo(px + 12, by - 110); g.quadraticCurveTo(px + 12 + Math.cos(a) * 28, by - 124 + Math.sin(a) * 10, px + 12 + Math.cos(a) * 52, by - 104 + Math.sin(a) * 30 + 14); g.stroke(); }
    g.strokeStyle = OUT; g.lineWidth = 2;
  } else if (kind === "stonehouse") {
    // a Dalmatian stone house: pale stone, terracotta roof, green shutters, a bougainvillea
    shadowAt(px + 40, by, 46);
    g.fillStyle = "#e8dcc0"; g.fillRect(px, by - 90, 80, 90); g.strokeRect(px, by - 90, 80, 90);
    g.fillStyle = "#d4c6a6"; for (let y = by - 84; y < by; y += 12) for (let xx = px + ((y / 12) % 2) * 8; xx < px + 80; xx += 16) g.fillRect(xx, y, 14, 1);
    g.fillStyle = "#c8583a"; g.beginPath(); g.moveTo(px - 8, by - 88); g.lineTo(px + 40, by - 114); g.lineTo(px + 88, by - 88); g.closePath(); g.fill(); g.stroke();
    [[px + 12, by - 74], [px + 52, by - 74], [px + 12, by - 38]].forEach(([wx, wy]) => { g.fillStyle = "#3a2a1a"; g.fillRect(wx, wy, 16, 22); g.fillStyle = "#3a7a4a"; g.fillRect(wx - 7, wy, 6, 22); g.fillRect(wx + 17, wy, 6, 22); });
    g.fillStyle = "#6a4a2a"; g.fillRect(px + 50, by - 34, 18, 34); g.strokeRect(px + 50, by - 34, 18, 34);
    g.fillStyle = "#d83a8a"; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(px + 72 + Math.sin(i * 2.1) * 8, by - 20 - i * 4, 3, 0, 7); g.fill(); }
  } else if (kind === "highlandhouse") {
    shadowAt(px + 42, by, 42);
    g.fillStyle = "#77796f"; g.fillRect(px, by - 54, 84, 54); g.strokeRect(px, by - 54, 84, 54);
    g.fillStyle = "#686d66";
    for (let y = by - 48; y < by - 4; y += 11) for (let xx = px + (y % 2 ? 7 : 0); xx < px + 84; xx += 18) g.fillRect(xx, y, 15, 2);
    g.fillStyle = "#424b4d"; g.beginPath(); g.moveTo(px - 8, by - 52); g.lineTo(px + 42, by - 86); g.lineTo(px + 92, by - 52); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#525952"; g.fillRect(px + 63, by - 82, 9, 29); g.strokeRect(px + 63, by - 82, 9, 29);
    [[px + 12, by - 40], [px + 52, by - 40]].forEach(([wx, wy]) => { g.fillStyle = "#3e4c50"; g.fillRect(wx, wy, 14, 17); g.strokeRect(wx, wy, 14, 17); g.fillStyle = "#e5d19c"; g.fillRect(wx + 2, wy + 2, 10, 13); });
    g.fillStyle = "#4c4940"; g.fillRect(px + 33, by - 29, 18, 29); g.strokeRect(px + 33, by - 29, 18, 29);
  } else if (kind === "deuche") {
    // a Citroën 2CV: round roof, ribbed bonnet, round headlamps on the wings, a canvas roof. No number plates.
    const col = ["#9cc4d8", "#e8d27a", "#c8483a", "#9aa49a"][Math.floor(H * 4)];
    shadowAt(px + 64, by, 66);
    g.fillStyle = col; g.beginPath(); g.moveTo(px + 4, by - 16); g.lineTo(px + 4, by - 30); g.quadraticCurveTo(px + 8, by - 62, px + 40, by - 64);
    g.lineTo(px + 70, by - 64); g.quadraticCurveTo(px + 80, by - 62, px + 86, by - 44); g.lineTo(px + 116, by - 38); g.quadraticCurveTo(px + 126, by - 34, px + 124, by - 16); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = shade(col, -.25); g.beginPath(); g.moveTo(px + 14, by - 54); g.quadraticCurveTo(px + 20, by - 62, px + 40, by - 63); g.lineTo(px + 68, by - 63); g.lineTo(px + 70, by - 58); g.lineTo(px + 16, by - 56); g.closePath(); g.fill();
    g.fillStyle = "#2a3542"; g.beginPath(); rp(px + 16, by - 54, 26, 16, 4); g.fill(); g.beginPath(); rp(px + 46, by - 54, 28, 16, 4); g.fill();
    g.strokeStyle = shade(col, -.35); g.lineWidth = 1.2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(px + 90 + i * 5, by - 42 + i); g.lineTo(px + 90 + i * 5, by - 34 + i); g.stroke(); }
    g.beginPath(); g.moveTo(px + 44, by - 54); g.lineTo(px + 44, by - 18); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
    [[28], [104]].forEach(([dx]) => { g.fillStyle = shade(col, -.15); g.beginPath(); g.ellipse(px + dx, by - 16, 17, 13, 0, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = "#1c1c20"; g.beginPath(); g.arc(px + dx, by - 10, 10, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#d8dce0"; g.beginPath(); g.arc(px + dx, by - 10, 5, 0, 7); g.fill(); });
    g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(px + 114, by - 40, 5, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#c9ced6"; g.fillRect(px + 118, by - 22, 8, 3); g.fillRect(px, by - 22, 6, 3);
  } else if (kind === "fiat500") {
    // an old Fiat 500 (Tuscany): small and round, in a pastel colour, round headlamps, a chrome bumper, a canvas sunroof
    // and now and then a roof rack with a suitcase. No number plates.
    const col = ["#f0e4c4", "#9ed8c4", "#d8483a", "#9cc8e8", "#f2c84a"][Math.floor(H * 5)];
    shadowAt(px + 44, by, 46);
    g.fillStyle = col; g.beginPath(); g.moveTo(px + 4, by - 12); g.quadraticCurveTo(px + 2, by - 30, px + 14, by - 32); g.quadraticCurveTo(px + 24, by - 56, px + 46, by - 56);
    g.quadraticCurveTo(px + 66, by - 56, px + 72, by - 34); g.quadraticCurveTo(px + 86, by - 32, px + 86, by - 12); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#2a3542"; g.beginPath(); rp(px + 24, by - 50, 18, 14, 4); g.fill(); g.beginPath(); rp(px + 46, by - 50, 20, 14, 4); g.fill();
    g.fillStyle = shade(col, -.3); g.fillRect(px + 30, by - 57, 30, 3);
    g.strokeStyle = shade(col, -.35); g.lineWidth = 1.2; g.beginPath(); g.moveTo(px + 44, by - 48); g.lineTo(px + 44, by - 14); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
    if (H > .6) { g.fillStyle = "#3a3a40"; g.fillRect(px + 26, by - 62, 40, 3); g.fillStyle = "#8a5a32"; g.beginPath(); rp(px + 30, by - 74, 28, 12, 3); g.fill(); g.stroke(); g.fillStyle = "#c8a060"; g.fillRect(px + 42, by - 74, 4, 12); }
    for (const dx of [20, 70]) { g.fillStyle = "#1c1c20"; g.beginPath(); g.arc(px + dx, by - 8, 9, 0, 7); g.fill(); g.fillStyle = "#c9ced6"; g.beginPath(); g.arc(px + dx, by - 8, 4, 0, 7); g.fill(); }
    g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(px + 80, by - 26, 4.5, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#d8dce2"; g.fillRect(px + 78, by - 16, 10, 3); g.fillRect(px, by - 16, 8, 3);
  } else if (kind === "pisatower") {
    // the leaning tower of Pisa: eight floors of white marble arches, the bell chamber on top, leaning to the right.
    // Someone propped a little sign against it.
    shadowAt(px + 40, by, 50);
    g.save(); g.translate(px + 34, by); g.rotate(.09);
    const w = 48, fh = 20;
    g.fillStyle = "#f6f2ea"; g.fillRect(-w / 2, -8 * fh, w, 8 * fh); g.strokeRect(-w / 2, -8 * fh, w, 8 * fh);
    for (let k = 0; k < 8; k++) {
      const y = -8 * fh + k * fh;
      g.fillStyle = "#d8d0c0"; g.fillRect(-w / 2, y + fh - 3, w, 3);
      for (let i = 0; i < 5; i++) { g.fillStyle = k === 7 ? "#c8bfae" : "#b8ae9c"; g.beginPath(); rp(-w / 2 + 3 + i * 9, y + 4, 6, fh - 9, 3); g.fill(); }
    }
    g.fillStyle = "#efe8da"; g.fillRect(-w / 2 + 8, -8 * fh - 18, w - 16, 18); g.strokeRect(-w / 2 + 8, -8 * fh - 18, w - 16, 18);
    g.fillStyle = "#8a7a5a"; g.beginPath(); g.arc(0, -8 * fh - 9, 4, 0, 7); g.fill();
    g.restore();
    g.font = "700 8px Fredoka, sans-serif"; const sign = T("NO PUSHING", "NIET DUWEN"), sw = g.measureText(sign).width + 10;
    g.fillStyle = "#c9955a"; g.fillRect(px + 72, by - 22, 4, 22); g.beginPath(); rp(px + 74 - sw / 2, by - 36, sw, 16, 3); g.fill(); g.stroke();
    g.fillStyle = "#3a2a1a"; g.textAlign = "center"; g.fillText(sign, px + 74, by - 25); g.textAlign = "left";
  } else if (kind === "pisapose") {
    // a tourist "holding up" the leaning tower with both hands, and a friend crouching with a camera
    const shirt = ["#e8823a", "#3a8ad8", "#d84a6a", "#4aa860"][Math.floor(H * 4)], skin = ["#f2c8a4", "#d8a07a", "#a8704a"][Math.floor(H * 7) % 3];
    shadowAt(px + 10, by, 12); shadowAt(px + 50, by, 12);
    g.fillStyle = "#3a4a6a"; g.fillRect(px + 4, by - 16, 5, 16); g.fillRect(px + 12, by - 16, 5, 16);
    blob(shirt, () => rp(px + 2, by - 34, 17, 20, 5));
    g.strokeStyle = skin; g.lineWidth = 4; g.beginPath(); g.moveTo(px + 4, by - 30); g.lineTo(px + 6, by - 52); g.moveTo(px + 17, by - 30); g.lineTo(px + 22, by - 50); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
    g.fillStyle = skin; g.beginPath(); g.ellipse(px + 7, by - 55, 3.5, 4.5, -.3, 0, 7); g.fill(); g.beginPath(); g.ellipse(px + 23, by - 53, 3.5, 4.5, .3, 0, 7); g.fill();
    blob(skin, () => g.arc(px + 11, by - 40, 7, 0, 7));
    g.fillStyle = "#3a2a1a"; g.beginPath(); g.arc(px + 11, by - 43, 7, Math.PI, 0); g.fill();
    // the friend with the camera, crouching
    blob("#f4f0e6", () => rp(px + 42, by - 20, 15, 14, 4));
    g.fillStyle = "#3a3a40"; g.fillRect(px + 42, by - 8, 15, 8);
    blob(skin, () => g.arc(px + 50, by - 26, 6, 0, 7));
    g.fillStyle = "#1c1c22"; g.beginPath(); rp(px + 36, by - 30, 10, 8, 2); g.fill(); g.fillStyle = "#8ac0e8"; g.beginPath(); g.arc(px + 38, by - 26, 2, 0, 7); g.fill();
  } else if (kind === "pizzaoven") {
    // a wood-fired pizza oven: a dome of stone and brick, with the fire glowing inside and a pizza peel beside it
    shadowAt(px + 20, by, 40);
    g.fillStyle = "#c8a070"; g.fillRect(px - 20, by - 26, 80, 26); g.strokeRect(px - 20, by - 26, 80, 26);
    blob("#b8653a", () => { g.moveTo(px - 16, by - 26); g.quadraticCurveTo(px - 14, by - 76, px + 20, by - 78); g.quadraticCurveTo(px + 54, by - 76, px + 56, by - 26); g.closePath(); });
    g.fillStyle = "#9a5030"; for (let k = 0; k < 3; k++) g.fillRect(px - 6 + k * 18, by - 60 + (k % 2) * 8, 12, 3);
    g.fillStyle = "#2a1a14"; g.beginPath(); g.moveTo(px + 6, by - 26); g.quadraticCurveTo(px + 20, by - 54, px + 34, by - 26); g.fill();
    const fl1 = Math.sin(frame / 6 + x) * 2;
    g.fillStyle = "#f2a030"; g.beginPath(); g.moveTo(px + 12, by - 27); g.quadraticCurveTo(px + 20, by - 46 - fl1, px + 28, by - 27); g.fill();
    g.fillStyle = "#ffe07a"; g.beginPath(); g.moveTo(px + 16, by - 27); g.quadraticCurveTo(px + 20, by - 38 + fl1, px + 24, by - 27); g.fill();
    g.fillStyle = "#6a6a70"; g.fillRect(px + 34, by - 96, 8, 26); g.fillStyle = "rgba(220,220,220,.5)"; g.beginPath(); g.arc(px + 38 + Math.sin(frame / 20) * 3, by - 104 - (frame % 40) / 4, 6, 0, 7); g.fill();
    g.strokeStyle = "#8a5a32"; g.lineWidth = 3; g.beginPath(); g.moveTo(px + 66, by); g.lineTo(px + 66, by - 50); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
    blob("#c8964a", () => g.ellipse(px + 66, by - 56, 9, 10, 0, 0, 7));
  } else if (kind === "haybale") {
    // a round bale of straw (Val d'Orcia), with the spiral on its side
    drawHayBale(px + 16, by);
  } else if (kind === "contradaflag") {
    // a flag of one of Siena's contrade, on a pole by the wall, in two colours with a band
    const cols = [["#2a8a3a", "#f08a2a"], ["#f4f0e6", "#4a9ad8"], ["#f2c84a", "#2a2a30"], ["#d8342a", "#2a8a3a"], ["#f2c84a", "#3a6ad8"]][Math.floor(H * 5)];
    g.fillStyle = "#8a6a4a"; g.fillRect(px + 14, by - 92, 4, 92); g.strokeRect(px + 14, by - 92, 4, 92);
    g.fillStyle = "#d8b048"; g.beginPath(); g.arc(px + 16, by - 94, 4, 0, 7); g.fill(); g.stroke();
    const wv = Math.sin(frame / 12 + x) * 3;
    g.fillStyle = cols[0]; g.beginPath(); g.moveTo(px + 18, by - 88); g.lineTo(px + 54, by - 86 + wv); g.lineTo(px + 54, by - 52 + wv); g.lineTo(px + 18, by - 54); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = cols[1]; g.beginPath(); g.moveTo(px + 18, by - 76); g.lineTo(px + 54, by - 74 + wv); g.lineTo(px + 54, by - 66 + wv); g.lineTo(px + 18, by - 68); g.closePath(); g.fill();
  } else if (kind === "farmhouse") {
    // a Tuscan farmhouse (a casale) of warm stone, with a square dovecote tower, green shutters and a pergola with vines
    const x0 = px - 22, w = 100, h = 50;
    shadowAt(px + 28, by, 60);
    g.fillStyle = "#dcc092"; g.fillRect(x0, by - h, w, h); g.strokeRect(x0, by - h, w, h);
    g.fillStyle = "#dcc092"; g.fillRect(x0 + 62, by - h - 24, 30, 24); g.strokeRect(x0 + 62, by - h - 24, 30, 24);
    g.fillStyle = "#b8583a"; g.beginPath(); g.moveTo(x0 - 6, by - h); g.lineTo(x0 + w / 2, by - h - 14); g.lineTo(x0 + w + 6, by - h); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x0 + 58, by - h - 24); g.lineTo(x0 + 77, by - h - 32); g.lineTo(x0 + 96, by - h - 24); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#3a2a1a"; g.fillRect(x0 + 72, by - h - 18, 4, 6); g.fillRect(x0 + 80, by - h - 18, 4, 6);
    for (const wx of [8, 70]) { g.fillStyle = "#3a6a3a"; g.fillRect(x0 + wx - 4, by - h + 10, 4, 14); g.fillRect(x0 + wx + 10, by - h + 10, 4, 14); g.fillStyle = "#2a2a30"; g.fillRect(x0 + wx, by - h + 10, 10, 14); }
    g.fillStyle = "#6a4a2a"; g.beginPath(); rp(x0 + 40, by - 30, 18, 30, 3); g.fill(); g.stroke();
    g.strokeStyle = "#8a6a4a"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + w, by); g.lineTo(x0 + w, by - 36); g.moveTo(x0 + w + 30, by); g.lineTo(x0 + w + 30, by - 36); g.moveTo(x0 + w - 2, by - 36); g.lineTo(x0 + w + 32, by - 36); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
    // wisteria in bloom over the pergola: young leaves and hanging purple flowers
    g.fillStyle = "#6a9a3a"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x0 + w + 2 + i * 7, by - 36 + (i % 2) * 2, 5, 0, 7); g.fill(); }
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#b090d8" : "#9070c0"; g.beginPath(); g.moveTo(x0 + w + 2 + i * 9, by - 34); g.lineTo(x0 + w + 8 + i * 9, by - 34); g.lineTo(x0 + w + 5 + i * 9, by - 22 - (i % 2) * 3); g.fill(); }
  } else if (kind === "well") {
    // an old stone well with a little roof and a bucket on a rope
    shadowAt(px + 16, by, 22);
    g.fillStyle = "#c8b496"; g.beginPath(); rp(px, by - 24, 32, 24, 4); g.fill(); g.stroke();
    g.fillStyle = "#a8967a"; for (let i = 0; i < 3; i++) g.fillRect(px + 2 + i * 10, by - 16, 8, 2);
    g.fillStyle = "#8a6a4a"; g.fillRect(px + 2, by - 60, 4, 36); g.fillRect(px + 26, by - 60, 4, 36);
    g.fillStyle = "#b8583a"; g.beginPath(); g.moveTo(px - 6, by - 58); g.lineTo(px + 16, by - 72); g.lineTo(px + 38, by - 58); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "#6a5a4a"; g.lineWidth = 1; g.beginPath(); g.moveTo(px + 16, by - 58); g.lineTo(px + 16, by - 40); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
    g.fillStyle = "#7a7a80"; g.beginPath(); rp(px + 11, by - 42, 10, 8, 2); g.fill(); g.stroke();
  } else if (kind === "umbrellas") {
    // a row of beach umbrellas in the same stripes, with sun loungers under them (an Italian lido)
    const c = ["#2a7ac0", "#e8823a", "#3aa86a"][Math.floor(H * 3)];
    for (let i = 0; i < 3; i++) {
      const ux = px - 20 + i * 44;
      g.fillStyle = "#f4f0e6"; g.beginPath(); rp(ux - 14, by - 10, 30, 6, 2); g.fill(); g.stroke(); g.fillRect(ux - 12, by - 4, 2, 4); g.fillRect(ux + 12, by - 4, 2, 4);
      g.fillStyle = "#8a7a62"; g.fillRect(ux - 1, by - 52, 3, 42);
      for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? "#f4f0e6" : c; g.beginPath(); g.moveTo(ux, by - 58); g.lineTo(ux - 22 + k * 7.4, by - 44); g.lineTo(ux - 22 + (k + 1) * 7.4, by - 44); g.closePath(); g.fill(); }
      g.beginPath(); g.moveTo(ux - 22, by - 44); g.quadraticCurveTo(ux, by - 64, ux + 22, by - 44); g.closePath(); g.stroke();
    }
  } else if (kind === "menhirs") {
    // a short row of standing stones (Carnac): grey, rough, with lichen, the tallest in the middle
    shadowAt(px + 36, by, 44);
    [[0, 34], [24, 52], [50, 40], [72, 26]].forEach(([dx, h], i) => {
      const x0 = px + dx, w = 14 + (i % 2) * 4;
      blob(["#8a8a88", "#7e7e7c"][i % 2], () => { g.moveTo(x0, by); g.quadraticCurveTo(x0 - 2, by - h, x0 + w / 2, by - h - 3); g.quadraticCurveTo(x0 + w + 2, by - h, x0 + w, by); g.closePath(); });
      g.fillStyle = "#c8c05a"; g.beginPath(); g.ellipse(x0 + w * .3, by - h * .55, 3, 2, 0, 0, 7); g.fill();
      g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(x0 + w * .6, by - h * .8, 2, h * .6);
    });
  } else if (kind === "sommerhus") {
    // a Danish summer house in the dunes: black-tarred wooden boards, white window frames, a red door and a low roof
    const x0 = px - 22, w = 112, h = 46;
    shadowAt(px + 34, by, 60);
    g.fillStyle = "#26282c"; g.fillRect(x0, by - h, w, h); g.strokeRect(x0, by - h, w, h);
    g.strokeStyle = "#3a3d42"; g.lineWidth = 1; for (let i = 7; i < w; i += 7) { g.beginPath(); g.moveTo(x0 + i, by - h + 2); g.lineTo(x0 + i, by - 1); g.stroke(); }
    g.strokeStyle = OUT; g.lineWidth = 2;
    blob("#3c3e44", () => { g.moveTo(x0 - 8, by - h + 2); g.lineTo(x0 + w / 2, by - h - 24); g.lineTo(x0 + w + 8, by - h + 2); g.closePath(); });
    for (const wx of [x0 + 10, x0 + w - 36]) { g.fillStyle = "#f4f4f0"; g.fillRect(wx, by - h + 10, 26, 20); g.strokeRect(wx, by - h + 10, 26, 20); g.fillStyle = "#9ac4dc"; g.fillRect(wx + 3, by - h + 13, 9, 14); g.fillRect(wx + 14, by - h + 13, 9, 14); }
    g.fillStyle = "#c8302a"; g.fillRect(x0 + w / 2 - 8, by - 30, 16, 30); g.strokeRect(x0 + w / 2 - 8, by - 30, 16, 30);
    g.fillStyle = "#f4f4f0"; g.fillRect(x0 + w / 2 - 10, by - 32, 20, 3);
    // a wooden terrace with a little brick castle somebody built
    g.fillStyle = "#a8835a"; g.fillRect(x0 + w, by - 5, 26, 5); g.strokeRect(x0 + w, by - 5, 26, 5);
    [[0, "#d8232a"], [9, "#f5c518"], [4, "#1e5aa8"]].forEach(([dx, c], i) => drawLegoBrick(x0 + w + 8 + dx, by - 12 - i * 9, c, 9));
  } else if (kind === "flagpole") {
    // a white flagpole with a gold knob and the Dannebrog, red with a white cross, waving in the wind
    const x = px + 16;
    g.fillStyle = "#f4f4f0"; g.fillRect(x - 2, by - 96, 4, 96); g.strokeRect(x - 2, by - 96, 4, 96);
    g.fillStyle = "#e8c84a"; g.beginPath(); g.arc(x, by - 99, 4, 0, 7); g.fill(); g.stroke();
    for (let i = 0; i < 14; i++) {
      const wav = Math.sin(frame / 9 - i * .5) * (1 + i * .3);
      for (let r = 0; r < 7; r++) { g.fillStyle = i === 4 || i === 5 || r === 3 ? "#ffffff" : "#c8102e"; g.fillRect(x + 2 + i * 2.6, by - 92 + r * 3.4 + wav, 2.9, 3.7); }
    }
  } else if (kind === "brickmodel") {
    // a giant model built from toy bricks (the brick park, and here and there in Denmark): a giraffe, a castle tower or a
    // red-and-white lighthouse. Every letter is one brick unit; drawBrickArt() adds the studs on top.
    const art = [
      ["        YY  ", "        YYYO", "        YY  ", "        OY  ", "        YY  ", "       YO   ", "       YY   ", "  YOYYYOY   ", " YYYYOYYY   ", "  YOYYYYO   ", "  Y Y  Y Y  ", "  Y Y  Y Y  ", "  Y Y  Y Y  ", "  N N  N N  "],
      [" G G G G ", " GGGGGGG ", " GGGKGGG ", " GGGGGGG ", " GGKGKGG ", " GGGGGGG ", "GGGGGGGGG", "GGGGGGGGG", "GGGNNNGGG", "GGGNNNGGG"],
      ["   KKK   ", "   YYY   ", "  RRRRR  ", "   WWW   ", "   RRR   ", "   WWW   ", "   RRR   ", "  WWWWW  ", "  RRRRR  ", "  WWWWW  ", " BBBBBBB "]
    ][Math.floor(H * 3)];
    shadowAt(px + 32, by, 44);
    drawBrickArt(px + 32 - art[0].length * 4, by, art);
    if (art[0].length === 12) { g.fillStyle = "#1d1d1d"; g.fillRect(px + 32 - 48 + 9 * 8 + 2, by - art.length * 7 + 9, 3, 3); }
  } else if (kind === "brickpile") {
    // a heap of loose toy bricks with a blue tub, and one half-finished little house
    shadowAt(px + 24, by, 30);
    blob("#1e5aa8", () => { g.moveTo(px + 30, by); g.lineTo(px + 28, by - 18); g.lineTo(px + 54, by - 18); g.lineTo(px + 52, by); g.closePath(); });
    g.fillStyle = "#4a7ac8"; g.fillRect(px + 28, by - 18, 26, 3);
    [[2, 0, "#d8232a", 18], [16, 0, "#f5c518", 9], [8, -9, "#2a9a4a", 18], [-6, 0, "#f57d20", 9], [22, -9, "#ffffff", 9], [14, -18, "#d8232a", 9], [38, -20, "#f5c518", 9], [46, -20, "#2a9a4a", 9]]
      .forEach(([dx, dy, c, w]) => drawLegoBrick(px + dx, by - 7 + dy, c, w));
  } else if (kind === "nyhavnhouse") {
    // a tall, narrow old house of Nyhavn, painted yellow, red, blue or orange, with white windows and a gable roof
    const c = ["#f2c44a", "#c8483a", "#4a7ab8", "#e8883a", "#d8a850"][Math.floor(H * 5)], x0 = px - 22, w = 76, h = 118 + Math.floor(H * 3) * 14;
    shadowAt(px + 16, by, 46);
    g.fillStyle = c; g.fillRect(x0, by - h, w, h); g.strokeRect(x0, by - h, w, h);
    blob("#5a3e36", () => { g.moveTo(x0 - 4, by - h); g.lineTo(x0 + w / 2, by - h - 26); g.lineTo(x0 + w + 4, by - h); g.closePath(); });
    g.fillStyle = "#f4f2ec"; for (let y = by - h + 12; y < by - 38; y += 24) for (let k = 0; k < 3; k++) { g.fillRect(x0 + 7 + k * 23, y, 16, 18); g.fillStyle = "#2a3440"; g.fillRect(x0 + 9 + k * 23, y + 2, 12, 14); g.fillStyle = "#f4f2ec"; g.fillRect(x0 + 14 + k * 23, y + 2, 1.5, 14); }
    g.fillStyle = shade(c, -.3); g.fillRect(x0 + w / 2 - 9, by - 32, 18, 32); g.strokeRect(x0 + w / 2 - 9, by - 32, 18, 32);
  } else if (kind === "polsevogn") {
    // a Danish hot-dog wagon (pølsevogn): white with a red stripe, a little roof, a big sausage on top and wheels
    shadowAt(px + 32, by, 40);
    g.fillStyle = "#2a2f3c"; g.beginPath(); g.arc(px + 14, by - 8, 8, 0, 7); g.arc(px + 54, by - 8, 8, 0, 7); g.fill();
    blob("#f4f2ec", () => rp(px, by - 54, 68, 44, 6));
    g.fillStyle = "#c8302a"; g.fillRect(px + 2, by - 26, 64, 6);
    g.fillStyle = "#2a3440"; g.fillRect(px + 8, by - 48, 52, 16);
    g.fillStyle = "#c8302a"; g.fillRect(px - 4, by - 60, 76, 7); g.strokeRect(px - 4, by - 60, 76, 7);
    g.fillStyle = "#c86a3a"; g.beginPath(); rp(px + 14, by - 74, 40, 10, 5); g.fill(); g.stroke();
    g.fillStyle = "#e8c050"; g.beginPath(); g.moveTo(px + 18, by - 70); for (let k = 0; k < 6; k++) g.lineTo(px + 20 + k * 5, by - 68 - (k % 2) * 3); g.stroke();
    g.fillStyle = "#fff"; g.font = "700 9px Fredoka, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("PØLSER", px + 34, by - 17);
  } else if (kind === "mermaid") {
    // the Little Mermaid: a bronze statue, green with age, sitting on a big rock at the water's edge, her head bowed,
    // one hand on the rock and her fish tail curled round beside her
    const cx = px + 26;
    shadowAt(cx, by, 40);
    g.fillStyle = "rgba(80,140,180,.55)"; g.beginPath(); g.ellipse(cx, by - 1, 46, 6, 0, 0, 7); g.fill();
    blob("#7a7a78", () => g.ellipse(cx, by - 4, 36, 22, 0, Math.PI, 0));
    blob("#8a8a86", () => g.ellipse(cx - 6, by - 20, 24, 12, -.08, Math.PI, 0));
    g.fillStyle = "rgba(255,255,255,.18)"; g.beginPath(); g.ellipse(cx - 14, by - 22, 10, 3, -.2, 0, 7); g.fill();
    const bz = "#4e8a72", top = by - 30;
    // the tail: from the hips down over the rock, ending in a fin
    blob(bz, () => { g.moveTo(cx - 2, top - 2); g.quadraticCurveTo(cx - 22, top - 2, cx - 26, top + 8); g.lineTo(cx - 20, top + 9); g.quadraticCurveTo(cx - 14, top + 4, cx + 2, top + 5); g.closePath(); });
    blob(bz, () => { g.moveTo(cx - 24, top + 7); g.lineTo(cx - 36, top + 2); g.lineTo(cx - 30, top + 9); g.lineTo(cx - 34, top + 16); g.closePath(); });
    // the hips and the body, leaning forward a little
    blob(bz, () => g.ellipse(cx + 2, top, 9, 5, 0, 0, 7));
    blob(bz, () => { g.moveTo(cx - 3, top - 2); g.quadraticCurveTo(cx - 3, top - 18, cx + 2, top - 24); g.lineTo(cx + 9, top - 22); g.quadraticCurveTo(cx + 8, top - 12, cx + 7, top - 2); g.closePath(); });
    // her arm down to the rock
    g.strokeStyle = bz; g.lineWidth = 3.6; g.beginPath(); g.moveTo(cx + 6, top - 20); g.quadraticCurveTo(cx + 14, top - 10, cx + 13, top + 2); g.stroke();
    g.strokeStyle = OUT; g.lineWidth = 2;
    // the head, bowed, with the hair tied back
    blob(bz, () => g.arc(cx + 8, top - 29, 5.5, 0, 7));
    blob("#3e7660", () => g.arc(cx + 3, top - 31, 3.6, 0, 7));
    g.fillStyle = "#7ab8a0"; g.fillRect(cx + 2, top - 20, 2, 12); g.fillRect(cx + 9, top - 32, 2, 2); g.fillRect(cx - 14, top, 6, 1.5);
  } else if (kind === "vikingship") {
    // a Viking longship pulled up on the shore: a curved hull of overlapping planks, a dragon's head at the bow and a
    // curled tail at the stern, a row of round shields, and a mast with a red-and-white striped sail
    const x0 = px - 26, w = 150;
    shadowAt(px + 48, by, 80);
    blob("#5a3a22", () => { g.moveTo(x0, by - 30); g.quadraticCurveTo(x0 + w / 2, by + 6, x0 + w, by - 30); g.lineTo(x0 + w - 14, by - 26); g.lineTo(x0 + 14, by - 26); g.closePath(); });
    g.strokeStyle = "#7a5a3a"; g.lineWidth = 1.2; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x0 + 8 + k * 2, by - 28 + k * 2); g.quadraticCurveTo(x0 + w / 2, by + 2 - k * 4 + 8, x0 + w - 8 - k * 2, by - 28 + k * 2); g.stroke(); }
    g.strokeStyle = OUT; g.lineWidth = 2;
    // the dragon's head and the tail
    blob("#5a3a22", () => { g.moveTo(x0 + w - 4, by - 28); g.quadraticCurveTo(x0 + w + 8, by - 50, x0 + w, by - 66); g.lineTo(x0 + w + 14, by - 64); g.lineTo(x0 + w + 4, by - 58); g.quadraticCurveTo(x0 + w + 12, by - 44, x0 + w + 4, by - 28); g.closePath(); });
    g.fillStyle = "#f5c518"; g.beginPath(); g.arc(x0 + w + 4, by - 62, 1.6, 0, 7); g.fill();
    g.strokeStyle = "#5a3a22"; g.lineWidth = 5; g.beginPath(); g.moveTo(x0 + 4, by - 28); g.quadraticCurveTo(x0 - 10, by - 50, x0 + 2, by - 60); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
    // the mast and the striped sail
    g.fillStyle = "#4a3020"; g.fillRect(x0 + w / 2 - 2, by - 112, 4, 86);
    for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? "#f0e8d8" : "#b8302a"; g.fillRect(x0 + w / 2 - 33 + k * 11, by - 106, 11, 52); }
    g.strokeRect(x0 + w / 2 - 33, by - 106, 66, 52);
    // the shields along the side
    ["#d8232a", "#f5c518", "#1e5aa8", "#f0e8d8", "#2a9a4a", "#d8232a", "#f5c518"].forEach((c, k) => { const sx = x0 + 22 + k * 17; blob(c, () => g.arc(sx, by - 26, 7, 0, 7)); g.fillStyle = "#8a8a88"; g.beginPath(); g.arc(sx, by - 26, 2, 0, 7); g.fill(); });
  } else if (kind === "dolmen") {
    // a dolmen: two standing stones with a big flat stone on top
    shadowAt(px + 30, by, 40);
    blob("#7e7e7c", () => rp(px + 2, by - 34, 14, 34, 3)); blob("#86868a", () => rp(px + 44, by - 32, 14, 32, 3));
    blob("#8e8e8c", () => { g.moveTo(px - 6, by - 32); g.quadraticCurveTo(px + 30, by - 46, px + 66, by - 34); g.lineTo(px + 64, by - 26); g.quadraticCurveTo(px + 30, by - 34, px - 4, by - 26); g.closePath(); });
    g.fillStyle = "#c8c05a"; g.beginPath(); g.ellipse(px + 20, by - 36, 4, 2, 0, 0, 7); g.fill();
  } else if (kind === "pinkrock") {
    // a heap of rounded pink granite boulders (Ploumanac'h), one of them shaped a bit like an animal
    shadowAt(px + 30, by, 42);
    blob("#c88a7a", () => g.ellipse(px + 18, by - 18, 24, 18, 0, 0, 7));
    blob("#d49a88", () => g.ellipse(px + 44, by - 14, 18, 14, 0, 0, 7));
    blob("#b87868", () => g.ellipse(px + 28, by - 40, 16, 12, -.3, 0, 7));
    g.fillStyle = "rgba(255,230,220,.45)"; g.beginPath(); g.ellipse(px + 12, by - 26, 8, 4, -.4, 0, 7); g.fill();
    g.fillStyle = "#4a2a24"; g.beginPath(); g.arc(px + 36, by - 43, 1.6, 0, 7); g.fill();
  } else if (kind === "breizhhouse") {
    // a Breton cottage of grey granite, a steep slate roof with a chimney at each end, blue shutters and a blue door,
    // and a big hydrangea by the door
    const x0 = px - 18, w = 92, h = 46;
    shadowAt(px + 28, by, 54);
    g.fillStyle = "#8e8a82"; g.fillRect(x0, by - h, w, h); g.strokeRect(x0, by - h, w, h);
    g.fillStyle = "#7e7a72"; for (let k = 0; k < 8; k++) g.fillRect(x0 + 4 + (k * 23) % (w - 12), by - h + 6 + (k * 11) % (h - 14), 9, 5);
    blob("#3e4450", () => { g.moveTo(x0 - 4, by - h); g.lineTo(x0 + 16, by - h - 30); g.lineTo(x0 + w - 16, by - h - 30); g.lineTo(x0 + w + 4, by - h); g.closePath(); });
    g.fillStyle = "#7e7a72"; g.fillRect(x0 + 6, by - h - 40, 9, 14); g.fillRect(x0 + w - 15, by - h - 40, 9, 14);
    for (const wx of [x0 + 10, x0 + w - 30]) { g.fillStyle = "#2a3a4a"; g.fillRect(wx + 4, by - h + 12, 12, 14); g.fillStyle = "#3a6ab0"; g.fillRect(wx, by - h + 12, 4, 14); g.fillRect(wx + 16, by - h + 12, 4, 14); }
    g.fillStyle = "#3a6ab0"; g.beginPath(); rp(x0 + 40, by - 30, 14, 30, 3); g.fill(); g.stroke();
    const hc = ["#8aa0e0", "#e08ab8", "#b8a0e8"][Math.floor(H * 3)];
    blob("#4e7a3a", () => g.ellipse(x0 + w + 6, by - 8, 13, 9, 0, 0, 7));
    g.fillStyle = hc; [[0, -14], [-8, -10], [8, -11], [-3, -6], [5, -5]].forEach(([dx, dy]) => { g.beginPath(); g.arc(x0 + w + 6 + dx, by + dy, 4.5, 0, 7); g.fill(); });
  } else if (kind === "lobsterpots") {
    // a stack of lobster pots on the quay, with a coil of rope and an orange buoy
    shadowAt(px + 20, by, 26);
    // each pot: a wooden base and a rounded cage of hoops with green netting
    for (const [dx, dy] of [[0, 0], [24, 0], [12, -18]]) {
      const x0 = px + dx, y0 = by + dy;
      g.fillStyle = "#7a5a3a"; g.fillRect(x0, y0 - 4, 22, 4);
      g.fillStyle = "rgba(60,110,80,.35)"; g.beginPath(); g.moveTo(x0, y0 - 4); g.quadraticCurveTo(x0 + 11, y0 - 26, x0 + 22, y0 - 4); g.fill();
      g.strokeStyle = "#2e5a40"; g.lineWidth = 1; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x0 + 11 + k * 4, y0 - 4); g.lineTo(x0 + 11 + k * 2, y0 - 15); g.stroke(); }
      g.beginPath(); g.moveTo(x0 + 3, y0 - 10); g.lineTo(x0 + 19, y0 - 10); g.stroke();
      g.strokeStyle = "#8a6a44"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0 - 4); g.quadraticCurveTo(x0 + 11, y0 - 26, x0 + 22, y0 - 4); g.stroke();
      g.strokeStyle = OUT; g.lineWidth = 2;
    }
    blob("#f2802a", () => g.arc(px + 48, by - 6, 6, 0, 7));
  } else if (kind === "creperie") {
    // a crêperie stall: a striped awning, the round hot plate with a crêpe on it, and a jar of salted-butter caramel
    shadowAt(px + 28, by, 40);
    g.fillStyle = "#8a6a44"; g.fillRect(px, by - 64, 4, 64); g.fillRect(px + 60, by - 64, 4, 64);
    for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "#f4f0e6" : "#2a5aa0"; g.fillRect(px - 4 + k * 9, by - 72, 9, 12); }
    g.strokeRect(px - 4, by - 72, 72, 12);
    blob("#c8a070", () => rp(px + 2, by - 28, 60, 28, 3));
    g.fillStyle = "#3a3a40"; g.beginPath(); g.ellipse(px + 24, by - 30, 16, 4, 0, 0, 7); g.fill();
    g.fillStyle = "#f2c878"; g.beginPath(); g.ellipse(px + 24, by - 31, 13, 3, 0, 0, 7); g.fill();
    g.fillStyle = "#b8742a"; g.beginPath(); rp(px + 46, by - 40, 9, 11, 2); g.fill(); g.stroke();
    g.fillStyle = "rgba(240,240,240,.55)"; g.beginPath(); g.arc(px + 24 + Math.sin(frame / 15) * 2, by - 42 - (frame % 40) / 5, 3, 0, 7); g.fill();
  } else if (kind === "ciderpress") {
    // an old wooden cider press with a big screw, a basket of apples beside it and a barrel
    shadowAt(px + 26, by, 36);
    blob("#7a5a3a", () => rp(px, by - 18, 40, 18, 2));
    g.fillStyle = "#6a4a2e"; g.fillRect(px + 2, by - 58, 6, 40); g.fillRect(px + 32, by - 58, 6, 40); g.fillRect(px, by - 60, 40, 6);
    g.strokeStyle = "#5a5a60"; g.lineWidth = 4; g.beginPath(); g.moveTo(px + 20, by - 54); g.lineTo(px + 20, by - 24); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
    blob("#a8743a", () => rp(px + 10, by - 26, 20, 10, 3));
    blob("#8a5a2e", () => g.ellipse(px + 54, by - 12, 10, 12, 0, 0, 7));
    g.fillStyle = "#c8342a"; [[-5, -10], [0, -14], [5, -10], [-2, -6], [3, -5]].forEach(([dx, dy]) => { g.beginPath(); g.arc(px + 54 + dx, by + dy - 10, 3, 0, 7); g.fill(); });
  } else if (kind === "appletree") {
    // an apple tree in autumn, full of red apples, with a few fallen in the grass
    shadowAt(px + 16, by, 34);
    g.fillStyle = "#5a4030"; g.beginPath(); g.moveTo(px + 12, by); g.lineTo(px + 14, by - 30); g.lineTo(px + 20, by - 30); g.lineTo(px + 22, by); g.fill(); g.stroke();
    // the crown: three outlined circles, then filled again without outline, so only the outside edge shows
    const crown = [[4, -44, 16], [28, -46, 17], [16, -60, 16]];
    crown.forEach(([dx, dy, r]) => blob("#5a8a3a", () => g.arc(px + dx, by + dy, r, 0, 7)));
    crown.forEach(([dx, dy, r]) => blob("#5a8a3a", () => g.arc(px + dx, by + dy, r - 1.5, 0, 7), false));
    g.fillStyle = "#c8342a"; [[-2, -42], [8, -54], [20, -40], [30, -52], [16, -64], [36, -44]].forEach(([dx, dy]) => { g.beginPath(); g.arc(px + dx, by + dy, 3, 0, 7); g.fill(); });
    [[-8, -2], [40, -2]].forEach(([dx, dy]) => { g.beginPath(); g.arc(px + dx, by + dy, 3, 0, 7); g.fill(); });
  } else if (kind === "grasshouse") {
    // a Faroese or Icelandic house of tarred black wood (now and then red), with grass growing on the roof
    const wall = H < .3 ? "#a8302a" : "#26262c", x0 = px - 22, w = 104, h = 46;
    shadowAt(px + 30, by, 56);
    g.fillStyle = wall; g.fillRect(x0, by - h, w, h); g.strokeRect(x0, by - h, w, h);
    g.strokeStyle = shade(wall, .15); g.lineWidth = 1; for (let i = 8; i < w; i += 8) { g.beginPath(); g.moveTo(x0 + i, by - h + 2); g.lineTo(x0 + i, by - 1); g.stroke(); }
    g.strokeStyle = OUT; g.lineWidth = 2;
    // the grass roof, with a few flowers
    blob("#5a9a46", () => { g.moveTo(x0 - 8, by - h + 2); g.lineTo(x0 + w / 2, by - h - 30); g.lineTo(x0 + w + 8, by - h + 2); g.closePath(); });
    g.fillStyle = "#7ab85a"; g.beginPath(); g.moveTo(x0 - 4, by - h); g.lineTo(x0 + w / 2, by - h - 26); g.lineTo(x0 + w / 2, by - h - 20); g.lineTo(x0 + 4, by - h - 1); g.fill();
    [[.25, "#f5d23a"], [.55, "#f4f4f0"], [.75, "#f5d23a"]].forEach(([f, c]) => { const fx = x0 + w * f, fy = by - h - 26 * (1 - Math.abs(f - .5) * 2) - 1; g.fillStyle = c; g.beginPath(); g.arc(fx, fy, 2, 0, 7); g.fill(); });
    g.fillStyle = "#f4f4f0"; [[10, 12], [w - 30, 12]].forEach(([dx, dy]) => { g.fillRect(x0 + dx, by - h + dy, 18, 16); g.strokeRect(x0 + dx, by - h + dy, 18, 16); });
    g.fillStyle = wall === "#26262c" ? "#a8302a" : "#26262c"; g.fillRect(x0 + w / 2 - 9, by - 28, 18, 28); g.strokeRect(x0 + w / 2 - 9, by - 28, 18, 28);
  } else if (kind === "sheep") {
    // a woolly sheep (the Faroes have more sheep than people), now and then a dark one
    const wool = H < .25 ? "#4a3e38" : "#f0ece0", face = H < .25 ? "#2a2420" : "#3a3430", f = H < .5 ? 1 : -1, cx = px + 24;
    shadowAt(cx, by, 22);
    g.strokeStyle = face; g.lineWidth = 3; [[-9, 0], [-4, 1], [5, 0], [10, 1]].forEach(([dx]) => { g.beginPath(); g.moveTo(cx + dx, by - 12); g.lineTo(cx + dx, by - 1); g.stroke(); });
    g.strokeStyle = OUT; g.lineWidth = 2;
    // a woolly body of round puffs: first a dark outline, then the wool (each puff its own circle)
    const puffs = r => { g.beginPath(); for (let i = -2; i <= 2; i++) { const wx = cx + i * 6, wy = by - 20 + Math.abs(i) * 1.5; g.moveTo(wx + r, wy); g.arc(wx, wy, r, 0, 7); } g.fill(); };
    g.fillStyle = OUT; puffs(9.5); g.fillStyle = wool; puffs(8);
    g.fillStyle = shade(wool, .12); g.beginPath(); g.arc(cx - 4, by - 24, 3, 0, 7); g.arc(cx + 6, by - 23, 2.5, 0, 7); g.fill();
    blob(face, () => g.ellipse(cx + 17 * f, by - 22, 5, 7, .3 * f, 0, 7));
    g.fillStyle = "#fff"; g.beginPath(); g.arc(cx + 18 * f, by - 24, 1.2, 0, 7); g.fill();
    g.fillStyle = face; g.beginPath(); g.ellipse(cx + 12 * f, by - 27, 4, 2, -.5 * f, 0, 7); g.fill();
  } else if (kind === "lifebuoy") {
    // an orange lifebuoy on a white post at the railing of the ship
    g.fillStyle = "#f4f4f0"; g.fillRect(px + 13, by - 52, 6, 52); g.strokeRect(px + 13, by - 52, 6, 52);
    g.lineWidth = 9; g.strokeStyle = OUT; g.beginPath(); g.arc(px + 16, by - 34, 12, 0, 7); g.stroke();
    g.lineWidth = 6.5; g.strokeStyle = "#f2702a"; g.beginPath(); g.arc(px + 16, by - 34, 12, 0, 7); g.stroke();
    g.strokeStyle = "#f4f4f0"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(px + 16, by - 34, 12, i * Math.PI / 2 + .3, i * Math.PI / 2 + .7); g.stroke(); }
    g.lineWidth = 2; g.strokeStyle = OUT;
  } else if (kind === "deckchair") {
    // a striped deckchair, and a blanket for the cold sea wind
    const c = ["#3a7ad8", "#e8423a", "#4cb860"][Math.floor(H * 3)];
    shadowAt(px + 30, by, 24);
    g.strokeStyle = "#8a5a30"; g.lineWidth = 3; g.beginPath(); g.moveTo(px + 12, by); g.lineTo(px + 40, by - 40); g.moveTo(px + 48, by); g.lineTo(px + 26, by - 22); g.moveTo(px + 20, by - 12); g.lineTo(px + 50, by - 12); g.stroke();
    g.strokeStyle = OUT; g.lineWidth = 2;
    g.fillStyle = c; g.beginPath(); g.moveTo(px + 18, by - 12); g.lineTo(px + 38, by - 40); g.lineTo(px + 44, by - 36); g.lineTo(px + 46, by - 12); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#f4f4f0"; g.beginPath(); g.moveTo(px + 26, by - 21); g.lineTo(px + 34, by - 33); g.lineTo(px + 37, by - 31); g.lineTo(px + 30, by - 20); g.fill();
    g.fillStyle = "#c8a878"; g.fillRect(px + 30, by - 16, 18, 5);
  } else if (kind === "lifeboat") {
    // an orange lifeboat hanging from two white davits
    shadowAt(px + 32, by, 50);
    g.fillStyle = "#f4f4f0"; [px - 20, px + 76].forEach(dx => { g.fillRect(dx, by - 76, 7, 76); g.strokeRect(dx, by - 76, 7, 76); g.fillRect(dx, by - 80, 18 * (dx < px ? 1 : -1), 6); });
    g.strokeStyle = "#2a2f3c"; g.lineWidth = 1.2; [px - 4, px + 70].forEach(dx => { g.beginPath(); g.moveTo(dx, by - 76); g.lineTo(dx, by - 60); g.stroke(); });
    g.strokeStyle = OUT; g.lineWidth = 2;
    blob("#f2702a", () => { g.moveTo(px - 14, by - 60); g.lineTo(px + 80, by - 60); g.quadraticCurveTo(px + 78, by - 40, px + 64, by - 36); g.lineTo(px, by - 36); g.quadraticCurveTo(px - 14, by - 40, px - 14, by - 60); g.closePath(); });
    g.fillStyle = "#f4f4f0"; g.fillRect(px - 6, by - 70, 78, 10); g.strokeRect(px - 6, by - 70, 78, 10);
    g.fillStyle = "#3a6ad8"; for (let i = 0; i < 5; i++) g.fillRect(px + 2 + i * 14, by - 68, 7, 6);
  } else if (kind === "funnel") {
    // the ship's funnel: red with a white band and black at the top, and a little smoke
    shadowAt(px + 32, by, 46);
    g.fillStyle = "#c83a2a"; g.beginPath(); g.moveTo(px - 18, by); g.lineTo(px - 10, by - 120); g.lineTo(px + 74, by - 120); g.lineTo(px + 82, by); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#f4f4f0"; g.fillRect(px - 14, by - 70, 92, 14); g.fillStyle = "#1d1d26"; g.fillRect(px - 10, by - 120, 84, 16);
    g.strokeRect(px - 14, by - 70, 92, 14);
    for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(200,205,212,${.5 - k * .1})`; g.beginPath(); g.arc(px + 30 - k * 14 + Math.sin(frame / 40 + k) * 3, by - 132 - k * 14, 10 + k * 4, 0, 7); g.fill(); }
  } else if (kind === "icehouse") {
    // a house in Reykjavík: corrugated iron in a bright colour, a red or dark roof, white windows
    const wall = ["#d8423a", "#3a7ad8", "#f5d23a", "#4cb860", "#e8823a", "#7a5ad8"][Math.floor(H * 6)], x0 = px - 20, w = 100, h = 70;
    shadowAt(px + 30, by, 54);
    g.fillStyle = wall; g.fillRect(x0, by - h, w, h); g.strokeRect(x0, by - h, w, h);
    g.strokeStyle = shade(wall, -.18); g.lineWidth = 1; for (let i = 4; i < w; i += 5) { g.beginPath(); g.moveTo(x0 + i, by - h + 1); g.lineTo(x0 + i, by - 1); g.stroke(); }
    g.strokeStyle = OUT; g.lineWidth = 2;
    blob(H < .5 ? "#b83a2a" : "#3a4250", () => { g.moveTo(x0 - 6, by - h); g.lineTo(x0 + w / 2, by - h - 30); g.lineTo(x0 + w + 6, by - h); g.closePath(); });
    g.fillStyle = "#f4f4f0"; [[10, 12], [w - 28, 12], [10, 42]].forEach(([dx, dy]) => { g.fillRect(x0 + dx, by - h + dy, 18, 18); g.strokeRect(x0 + dx, by - h + dy, 18, 18); });
    g.fillStyle = "#3a2a1e"; g.fillRect(x0 + w - 30, by - 30, 18, 30); g.strokeRect(x0 + w - 30, by - 30, 18, 30);
  } else if (kind === "steam") {
    // a steaming vent in the ground (a fumarole), with yellow sulphur around it
    g.fillStyle = "#d8b84a"; g.beginPath(); g.ellipse(px + 16, by - 1, 15, 4, 0, 0, 7); g.fill();
    g.fillStyle = "#6a4a2a"; g.beginPath(); g.ellipse(px + 16, by - 1, 6, 2, 0, 0, 7); g.fill();
    for (let k = 0; k < 5; k++) { const t = ((frame / 70 + k / 5 + H) % 1); g.fillStyle = `rgba(245,248,250,${.55 * (1 - t)})`; g.beginPath(); g.arc(px + 16 + Math.sin(t * 6 + k) * 6, by - 6 - t * 70, 6 + t * 14, 0, 7); g.fill(); }
  } else if (kind === "cairn") {
    // a cairn (a varða): a pile of stones that shows the way across the lava
    shadowAt(px + 16, by, 14);
    [[16, -4, 11, 5], [15, -12, 9, 5], [17, -19, 7, 4], [16, -25, 5, 3.5]].forEach(([dx, dy, rx, ry], i) => blob(["#5a5860", "#6a6872", "#4e4c56", "#7a7882"][i], () => g.ellipse(px + dx, by + dy, rx, ry, 0, 0, 7)));
  } else if (kind === "basalt") {
    // a little group of six-sided basalt columns, like organ pipes
    shadowAt(px + 16, by, 30);
    [[-22, 34], [-12, 54], [-2, 44], [8, 62], [18, 48], [28, 36], [38, 26]].forEach(([dx, h]) => {
      g.fillStyle = "#34343c"; g.fillRect(px + dx, by - h, 10, h); g.strokeRect(px + dx, by - h, 10, h);
      g.fillStyle = "#4a4a54"; g.fillRect(px + dx + 1, by - h + 1, 8, 3); g.fillStyle = "#26262c"; g.fillRect(px + dx + 7, by - h + 4, 2, h - 5);
    });
  } else if (kind === "icechunk") {
    // a chunk of glacier ice on the black sand, clear and blue, glittering like a diamond
    const s = 12 + H * 10;
    shadowAt(px + 20, by, s);
    blob("#dff2ff", () => { g.moveTo(px + 20 - s, by); g.lineTo(px + 20 - s * .6, by - s * .9); g.lineTo(px + 20 + s * .2, by - s * 1.2); g.lineTo(px + 20 + s, by - s * .4); g.lineTo(px + 20 + s * .8, by); g.closePath(); });
    g.fillStyle = "#8ad0f4"; g.beginPath(); g.moveTo(px + 20 + s * .2, by - s * 1.2); g.lineTo(px + 20 + s, by - s * .4); g.lineTo(px + 20 + s * .8, by); g.lineTo(px + 20, by); g.fill();
    if ((frame + x * 13) % 100 < 10) sparkle(px + 20 - s * .3, by - s * .7, 4, frame / 8);
  } else if (kind === "seal") {
    // a seal resting on the shore, looking around
    const cx = px + 26, f = H < .5 ? 1 : -1, look = Math.sin(frame / 90 + x) > .7 ? -3 : 0;
    shadowAt(cx, by, 26);
    blob("#7a7a86", () => { g.moveTo(cx - 24 * f, by - 4); g.quadraticCurveTo(cx - 10 * f, by - 22, cx + 12 * f, by - 18); g.quadraticCurveTo(cx + 22 * f, by - 14, cx + 20 * f, by - 2); g.lineTo(cx - 24 * f, by - 1); g.closePath(); });
    g.fillStyle = "#9a9aa6"; g.beginPath(); g.ellipse(cx, by - 5, 14, 3, 0, 0, 7); g.fill();
    blob("#7a7a86", () => g.arc(cx + 16 * f, by - 22 + look, 8, 0, 7));
    g.fillStyle = "#1d1d26"; g.beginPath(); g.arc(cx + 19 * f, by - 24 + look, 1.6, 0, 7); g.arc(cx + 23 * f, by - 21 + look, 1.2, 0, 7); g.fill();
    g.strokeStyle = "#e8e8f0"; g.lineWidth = .7; g.beginPath(); g.moveTo(cx + 22 * f, by - 20 + look); g.lineTo(cx + 29 * f, by - 21 + look); g.moveTo(cx + 22 * f, by - 19 + look); g.lineTo(cx + 29 * f, by - 17 + look); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
    blob("#6a6a76", () => g.ellipse(cx - 26 * f, by - 4, 6, 3, .6 * f, 0, 7));
  } else if (kind === "puffins") {
    // three puffins on a rock, standing very upright
    blob("#4a4a54", () => g.ellipse(px + 30, by - 4, 30, 8, 0, Math.PI, 0));
    [[12, 0], [30, -3], [48, 1]].forEach(([dx, dy], i) => {
      const x0 = px + dx, y0 = by - 8 + dy, bob = Math.sin(frame / 25 + i * 2 + x) * .8;
      g.lineWidth = 1.4;
      blob("#1d1d26", () => g.ellipse(x0, y0 - 10 + bob, 6, 9, 0, 0, 7));
      blob("#f4f4f0", () => g.ellipse(x0 + 2, y0 - 9 + bob, 3.5, 6, 0, 0, 7), false);
      blob("#1d1d26", () => g.arc(x0 + 1, y0 - 21 + bob, 5, 0, 7));
      blob("#f4f4f0", () => g.arc(x0 + 2.5, y0 - 20.5 + bob, 3, 0, 7), false);
      blob("#f2782a", () => { g.moveTo(x0 + 5, y0 - 24 + bob); g.quadraticCurveTo(x0 + 11, y0 - 22 + bob, x0 + 10, y0 - 18 + bob); g.lineTo(x0 + 5, y0 - 18 + bob); g.closePath(); });
      g.fillStyle = "#1d1d26"; g.beginPath(); g.arc(x0 + 3, y0 - 21.5 + bob, .9, 0, 7); g.fill();
      g.fillStyle = "#f2782a"; g.fillRect(x0 - 3, y0 - 1, 3, 1.5); g.fillRect(x0 + 1, y0 - 1, 3, 1.5);
      g.lineWidth = 2;
    });
  } else if (kind === "sunvoyager") {
    // the Sun Voyager by the sea in Reykjavík: a shiny steel sculpture like the skeleton of a Viking ship
    shadowAt(px + 32, by, 50);
    g.fillStyle = "#6a6e78"; g.fillRect(px - 26, by - 8, 116, 8); g.strokeRect(px - 26, by - 8, 116, 8);
    g.strokeStyle = "#c8ccd4"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(px - 22, by - 30); g.quadraticCurveTo(px + 32, by - 6, px + 86, by - 30); g.stroke();
    g.beginPath(); g.moveTo(px - 22, by - 30); g.quadraticCurveTo(px - 30, by - 50, px - 14, by - 60); g.moveTo(px + 86, by - 30); g.quadraticCurveTo(px + 96, by - 46, px + 84, by - 56); g.stroke();
    for (let i = 0; i < 6; i++) { const rx = px - 6 + i * 16; g.beginPath(); g.moveTo(rx, by - 20 + Math.abs(i - 2.5) * 2); g.lineTo(rx + 6, by - 48 + Math.abs(i - 2.5) * 3); g.stroke(); }
    g.strokeStyle = "#f4f6fa"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(px - 18, by - 32); g.quadraticCurveTo(px + 32, by - 10, px + 82, by - 32); g.stroke();
    g.strokeStyle = OUT; g.lineWidth = 2;
  } else if (kind === "greenhouse") {
    // a greenhouse heated by the hot water from the ground: tomatoes in Iceland, even in winter
    const x0 = px - 22, w = 104, h = 52;
    shadowAt(px + 30, by, 54);
    g.fillStyle = "rgba(200,235,240,.55)"; g.beginPath(); g.moveTo(x0, by); g.lineTo(x0, by - h + 16); g.lineTo(x0 + w / 2, by - h); g.lineTo(x0 + w, by - h + 16); g.lineTo(x0 + w, by); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "#e8eef0"; g.lineWidth = 1.5; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x0 + i * w / 6, by); g.lineTo(x0 + i * w / 6, by - h + 16 - (i <= 3 ? i : 6 - i) * 5); g.stroke(); }
    g.strokeStyle = OUT; g.lineWidth = 2;
    for (let i = 0; i < 5; i++) { const tx = x0 + 12 + i * 20; g.fillStyle = "#3a8a3a"; g.fillRect(tx, by - 30, 3, 30); g.fillStyle = "#e8423a"; [[-3, -24], [4, -18], [-2, -12]].forEach(([dx, dy]) => { g.beginPath(); g.arc(tx + 1 + dx, by + dy, 2.6, 0, 7); g.fill(); }); }
  } else if (kind === "icehorse") {
    // An Icelandic horse: small and sturdy, with a thick mane and forelock, in many colours. Some graze, head down.
    const coat = ["#a0582a", "#2a2420", "#d8d4cc", "#c8a878", "#6a4a30", "#8a8a8a"][Math.floor(H * 6)], mane = coat === "#d8d4cc" ? "#f4f2ec" : coat === "#c8a878" ? "#2a2420" : shade(coat, -.35);
    const sx = px - 4, graze = H > .55, leg = (x, far) => { g.fillStyle = far ? shade(coat, -.15) : coat; g.beginPath(); rp(x - 3, by - 18, 6, 16, 2); g.fill(); g.stroke(); g.fillStyle = "#2a2420"; g.fillRect(x - 3, by - 4, 6, 4); };
    shadowAt(sx + 30, by, 30);
    leg(sx + 14, true); leg(sx + 42, true);
    blob(mane, () => { g.moveTo(sx + 6, by - 32); g.quadraticCurveTo(sx - 6, by - 26, sx - 2, by - 8); g.quadraticCurveTo(sx + 4, by - 20, sx + 8, by - 26); g.closePath(); });
    blob(coat, () => g.ellipse(sx + 28, by - 28, 24, 12, 0, 0, 7));
    leg(sx + 10, false); leg(sx + 46, false);
    // neck and head: up, or down to the grass
    if (graze) {
      blob(coat, () => { g.moveTo(sx + 44, by - 34); g.quadraticCurveTo(sx + 58, by - 30, sx + 60, by - 12); g.lineTo(sx + 52, by - 10); g.quadraticCurveTo(sx + 50, by - 22, sx + 42, by - 22); g.closePath(); });
      blob(coat, () => g.ellipse(sx + 58, by - 8, 6, 8, .3, 0, 7));
      blob(mane, () => { g.moveTo(sx + 44, by - 38); g.quadraticCurveTo(sx + 60, by - 36, sx + 62, by - 16); g.lineTo(sx + 58, by - 18); g.quadraticCurveTo(sx + 54, by - 30, sx + 42, by - 32); g.closePath(); });
    } else {
      blob(coat, () => { g.moveTo(sx + 42, by - 34); g.quadraticCurveTo(sx + 50, by - 50, sx + 54, by - 54); g.lineTo(sx + 60, by - 46); g.quadraticCurveTo(sx + 54, by - 34, sx + 50, by - 24); g.closePath(); });
      blob(coat, () => g.ellipse(sx + 62, by - 48, 9, 6, .5, 0, 7));
      blob(mane, () => { g.moveTo(sx + 40, by - 36); g.quadraticCurveTo(sx + 46, by - 54, sx + 56, by - 60); g.lineTo(sx + 60, by - 52); g.quadraticCurveTo(sx + 50, by - 48, sx + 46, by - 32); g.closePath(); });
      g.fillStyle = "#1d1d26"; g.beginPath(); g.arc(sx + 62, by - 51, 1.4, 0, 7); g.fill();
    }
  } else if (kind === "whale") {
    // A humpback whale in the sea: its back comes up now and then and it blows a spout; sometimes its tail shows.
    const cx = px + 32, t = ((frame / 260 + H) % 1), up = .3 + .7 * Math.max(0, Math.sin(Math.min(1, t / .55) * Math.PI));
    // twice as big as the other scenery animals: they are far out at sea, and you have to be able to count them
    g.save(); g.translate(cx, by); g.scale(2, 2); g.translate(-cx, -by);
    if (H > .5 && t > .55 && t < .9) {
      // the tail, lifted out of the water
      const k = Math.sin((t - .55) / .35 * Math.PI);
      g.fillStyle = "#2a3440"; g.beginPath(); g.moveTo(cx - 4, by); g.lineTo(cx - 2, by - 26 * k); g.quadraticCurveTo(cx - 28, by - 36 * k, cx - 34, by - 30 * k); g.quadraticCurveTo(cx - 14, by - 30 * k, cx, by - 30 * k);
      g.quadraticCurveTo(cx + 14, by - 30 * k, cx + 34, by - 30 * k); g.quadraticCurveTo(cx + 28, by - 36 * k, cx + 2, by - 26 * k); g.lineTo(cx + 4, by); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#d8dce4"; g.beginPath(); g.ellipse(cx - 14, by - 31 * k, 8, 2, 0, 0, 7); g.ellipse(cx + 14, by - 31 * k, 8, 2, 0, 0, 7); g.fill();
    } else {
      g.fillStyle = "#2a3440"; g.beginPath(); g.moveTo(cx - 50, by); g.quadraticCurveTo(cx - 10, by - 22 * up, cx + 40, by - 8 * up); g.lineTo(cx + 46, by); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#2a3440"; g.beginPath(); g.moveTo(cx + 10, by - 16 * up); g.lineTo(cx + 18, by - 26 * up); g.lineTo(cx + 24, by - 13 * up); g.fill();
      if (t > .1 && t < .3) { const s = (t - .1) / .2; g.fillStyle = `rgba(240,248,255,${.85 * (1 - s)})`; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(cx - 24 + (i - 2) * 5 * s, by - 24 - s * 50 - (i % 2) * 6, 5 + s * 6, 0, 7); g.fill(); } }
    }
    g.fillStyle = "rgba(240,248,255,.6)"; g.beginPath(); g.ellipse(cx, by, 54, 3, 0, 0, 7); g.fill();
    g.restore();
  } else if (kind === "whitehouse") {
    // a whitewashed Cycladic house: a white cube with a flat roof, a blue door and blue shutters, a pot of geraniums
    const x0 = px - 22, w = 100, h = 64, blue = H < .5 ? "#1f5fb0" : "#2a8ad0";
    shadowAt(px + 28, by, 52);
    g.fillStyle = "#fbfbf7"; g.beginPath(); rp(x0, by - h, w, h, 4); g.fill(); g.stroke();
    g.fillStyle = "#e4e6ea"; g.fillRect(x0 + w - 10, by - h + 2, 8, h - 2);
    g.fillStyle = "#fbfbf7"; g.fillRect(x0 - 3, by - h - 4, w + 6, 6); g.strokeRect(x0 - 3, by - h - 4, w + 6, 6);
    g.fillStyle = blue; g.beginPath(); rp(x0 + 14, by - 36, 20, 36, 8); g.fill(); g.stroke();
    [[48, 20], [72, 20]].forEach(([dx, dy]) => { g.fillStyle = blue; g.fillRect(x0 + dx, by - h + dy, 16, 16); g.strokeRect(x0 + dx, by - h + dy, 16, 16); g.fillStyle = "#2a3a5a"; g.fillRect(x0 + dx + 7, by - h + dy, 2, 16); });
    g.fillStyle = "#b8643a"; g.beginPath(); rp(x0 + 40, by - 12, 12, 12, 2); g.fill(); g.stroke();
    g.fillStyle = "#3a8a3a"; g.beginPath(); g.arc(x0 + 46, by - 15, 6, 0, 7); g.fill(); g.fillStyle = "#e8325a"; [[-3, -2], [2, -4], [3, 1]].forEach(([a, b]) => { g.beginPath(); g.arc(x0 + 46 + a, by - 15 + b, 1.8, 0, 7); g.fill(); });
  } else if (kind === "bluedome") {
    // a little white church with a bright blue dome and a bell in an open arch
    const cx = px + 16;
    shadowAt(cx + 10, by, 46);
    g.fillStyle = "#fbfbf7"; g.fillRect(cx - 34, by - 56, 76, 56); g.strokeRect(cx - 34, by - 56, 76, 56);
    blob("#1f5fb0", () => { g.moveTo(cx - 26, by - 56); g.arc(cx + 4, by - 56, 30, Math.PI, 0); g.closePath(); });
    g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.arc(cx - 6, by - 70, 8, 0, 7); g.fill();
    g.fillStyle = "#fbfbf7"; g.fillRect(cx + 2, by - 98, 4, 14); g.fillRect(cx - 2, by - 94, 12, 3);
    g.fillStyle = "#fbfbf7"; g.fillRect(cx + 30, by - 86, 22, 30); g.strokeRect(cx + 30, by - 86, 22, 30);
    g.fillStyle = "#2a2a34"; g.beginPath(); rp(cx + 35, by - 80, 12, 14, 6); g.fill();
    g.fillStyle = "#d8a030"; g.beginPath(); g.arc(cx + 41, by - 70, 4, Math.PI, 0); g.fill();
    g.fillStyle = "#1f5fb0"; g.beginPath(); rp(cx - 4, by - 30, 18, 30, 9); g.fill(); g.stroke();
  } else if (kind === "greekcolumn") {
    // one marble column with flutes and a scroll capital (some are broken off)
    const cx = px + 16, broken = H < .35, h = broken ? 56 + H * 40 : 96;
    shadowAt(cx, by, 18);
    g.fillStyle = "#e8e0cc"; g.fillRect(cx - 15, by - 8, 30, 8); g.strokeRect(cx - 15, by - 8, 30, 8);
    g.fillStyle = "#f6f0e2"; g.beginPath(); g.moveTo(cx - 10, by - 8); g.lineTo(cx - 9, by - h); g.lineTo(cx + 9, by - h); g.lineTo(cx + 10, by - 8); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "#d4c8ac"; g.lineWidth = 1; for (let i = -6; i <= 6; i += 4) { g.beginPath(); g.moveTo(cx + i, by - 10); g.lineTo(cx + i, by - h + 2); g.stroke(); }
    g.strokeStyle = OUT; g.lineWidth = 2;
    if (broken) { g.fillStyle = "#f6f0e2"; g.beginPath(); g.moveTo(cx - 9, by - h); g.lineTo(cx - 3, by - h - 6); g.lineTo(cx + 2, by - h + 2); g.lineTo(cx + 9, by - h - 4); g.lineTo(cx + 9, by - h); g.fill(); }
    else { g.fillStyle = "#efe6d0"; g.fillRect(cx - 16, by - h - 10, 32, 10); g.strokeRect(cx - 16, by - h - 10, 32, 10); [-14, 14].forEach(d => { g.beginPath(); g.arc(cx + d, by - h - 4, 5, 0, 7); g.fill(); g.stroke(); }); }
  } else if (kind === "temple") {
    // a small temple ruin: three steps, five columns, the roof beam and half a gable
    const x0 = px - 58, w = 180;
    shadowAt(px + 32, by, 92);
    for (let k = 0; k < 3; k++) { g.fillStyle = k % 2 ? "#e4dac2" : "#ece4d0"; g.fillRect(x0 - 8 + k * 6, by - 6 - k * 6, w + 16 - k * 12, 6); g.strokeRect(x0 - 8 + k * 6, by - 6 - k * 6, w + 16 - k * 12, 6); }
    for (let i = 0; i < 5; i++) { const cx = x0 + 18 + i * 36; g.fillStyle = "#f6f0e2"; g.fillRect(cx - 7, by - 92, 14, 74); g.strokeRect(cx - 7, by - 92, 14, 74); g.fillStyle = "#d8ccb0"; g.fillRect(cx + 1, by - 92, 3, 74); }
    g.fillStyle = "#efe6d0"; g.fillRect(x0 + 4, by - 104, w - 8, 12); g.strokeRect(x0 + 4, by - 104, w - 8, 12);
    g.beginPath(); g.moveTo(x0 + 4, by - 104); g.lineTo(x0 + w * .5, by - 124); g.lineTo(x0 + w * .62, by - 114); g.lineTo(x0 + w * .55, by - 104); g.closePath(); g.fill(); g.stroke();
  } else if (kind === "amphora") {
    // a big amphora, orange clay with a black pattern (and a running athlete on it)
    const cx = px + 16;
    shadowAt(cx, by, 12);
    blob("#c8642a", () => { g.moveTo(cx - 5, by); g.quadraticCurveTo(cx - 16, by - 18, cx - 6, by - 36); g.lineTo(cx - 5, by - 44); g.lineTo(cx + 5, by - 44); g.lineTo(cx + 6, by - 36); g.quadraticCurveTo(cx + 16, by - 18, cx + 5, by); g.closePath(); });
    g.strokeStyle = "#1d1d26"; g.lineWidth = 2; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(cx + s * 5, by - 42); g.quadraticCurveTo(cx + s * 13, by - 42, cx + s * 9, by - 32); g.stroke(); });
    g.fillStyle = "#1d1d26"; g.fillRect(cx - 9, by - 28, 18, 2); g.fillRect(cx - 10, by - 12, 20, 2);
    g.beginPath(); g.arc(cx, by - 23, 2, 0, 7); g.fill(); g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx, by - 21); g.lineTo(cx, by - 17); g.moveTo(cx, by - 20); g.lineTo(cx + 4, by - 22); g.moveTo(cx, by - 20); g.lineTo(cx - 4, by - 18); g.moveTo(cx, by - 17); g.lineTo(cx + 3, by - 14); g.moveTo(cx, by - 17); g.lineTo(cx - 4, by - 15); g.stroke();
    g.strokeStyle = OUT; g.lineWidth = 2;
  } else if (kind === "greekmill") {
    // a round white Cycladic windmill with a thatched cone roof and sails of little triangles
    const cx = px + 16, t = frame / 90 + H * 6;
    shadowAt(cx, by, 26);
    g.fillStyle = "#fbfbf7"; g.beginPath(); g.moveTo(cx - 22, by); g.lineTo(cx - 18, by - 70); g.lineTo(cx + 18, by - 70); g.lineTo(cx + 22, by); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#1f5fb0"; g.beginPath(); rp(cx - 6, by - 22, 12, 22, 6); g.fill(); g.stroke();
    blob("#a8885a", () => { g.moveTo(cx - 22, by - 70); g.lineTo(cx, by - 92); g.lineTo(cx + 22, by - 70); g.closePath(); });
    g.strokeStyle = "#6a4a2a"; g.lineWidth = 2;
    for (let k = 0; k < 8; k++) { const a = t + k * Math.PI / 4, ex = cx + Math.cos(a) * 40, ey = by - 78 + Math.sin(a) * 40; g.beginPath(); g.moveTo(cx, by - 78); g.lineTo(ex, ey); g.stroke();
      g.fillStyle = "#f4f0e6"; g.beginPath(); g.moveTo(cx + Math.cos(a) * 14, by - 78 + Math.sin(a) * 14); g.lineTo(ex, ey); g.lineTo(cx + Math.cos(a + .35) * 32, by - 78 + Math.sin(a + .35) * 32); g.closePath(); g.fill(); }
    g.strokeStyle = OUT; g.fillStyle = "#3a2a1a"; g.beginPath(); g.arc(cx, by - 78, 4, 0, 7); g.fill();
  } else if (kind === "taverna") {
    // a taverna table under a vine: a blue-and-white checked cloth, two blue chairs, a pile of plates
    const x0 = px - 20, w = 96;
    shadowAt(px + 28, by, 50);
    g.strokeStyle = "#6a4a2a"; g.lineWidth = 3; [x0 - 6, x0 + w + 6].forEach(x => { g.beginPath(); g.moveTo(x, by); g.lineTo(x, by - 92); g.stroke(); }); g.beginPath(); g.moveTo(x0 - 10, by - 90); g.lineTo(x0 + w + 10, by - 90); g.stroke();
    g.fillStyle = "#4a8a3a"; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(x0 - 6 + i * (w + 12) / 11, by - 90 + Math.sin(i * 2) * 3, 8, 0, 7); g.fill(); }
    g.fillStyle = "#6a3a6a"; [[16, -82], [60, -80], [86, -84]].forEach(([dx, dy]) => { for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x0 + dx + (k % 2) * 3, by + dy + k * 3, 2.2, 0, 7); g.fill(); } });
    g.strokeStyle = OUT; g.lineWidth = 2;
    g.fillStyle = "#fbfbf7"; g.fillRect(x0 + 10, by - 34, w - 20, 8); g.strokeRect(x0 + 10, by - 34, w - 20, 8);
    g.fillStyle = "#2a6ad0"; for (let i = 0; i < 8; i++) g.fillRect(x0 + 10 + i * (w - 20) / 8, by - 34 + (i % 2) * 4, (w - 20) / 16, 4);
    g.strokeStyle = "#6a4a2a"; g.lineWidth = 3; [x0 + 16, x0 + w - 16].forEach(x => { g.beginPath(); g.moveTo(x, by - 26); g.lineTo(x, by); g.stroke(); });
    g.strokeStyle = "#1f5fb0"; [x0 - 4, x0 + w + 4].forEach((x, s) => { g.beginPath(); g.moveTo(x, by); g.lineTo(x, by - 16); g.lineTo(x + (s ? -10 : 10), by - 16); g.lineTo(x + (s ? -10 : 10), by); g.moveTo(x, by - 16); g.lineTo(x, by - 34); g.stroke(); });
    g.strokeStyle = OUT; g.lineWidth = 1.5;
    for (let k = 0; k < 5; k++) { g.fillStyle = "#f8f8f4"; g.beginPath(); g.ellipse(x0 + 40, by - 36 - k * 3, 10, 2.5, 0, 0, 7); g.fill(); g.stroke(); }
    g.lineWidth = 2;
  } else if (kind === "cats") {
    // two Greek cats: one curled up asleep, one sitting and watching you (with a flicking tail)
    const cx = px + 12, cols = ["#e8a050", "#4a4a50", "#f4f0e6", "#b88a5a"], c1 = cols[Math.floor(H * 4)], c2 = cols[(Math.floor(H * 4) + 2) % 4];
    shadowAt(cx + 14, by, 22);
    blob(c1, () => g.ellipse(cx, by - 6, 11, 6, 0, 0, 7));
    blob(c1, () => g.arc(cx - 9, by - 8, 5, 0, 7));
    g.fillStyle = c1; [[-12, -12], [-7, -13]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(cx + dx, by + dy); g.lineTo(cx + dx + 2, by + dy - 4); g.lineTo(cx + dx + 4, by + dy); g.fill(); });
    g.strokeStyle = "#1d1d26"; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 11, by - 8); g.lineTo(cx - 9, by - 8); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
    const sx = cx + 26, tail = Math.sin(frame / 14 + x) * 4;
    g.strokeStyle = c2; g.lineWidth = 3; g.beginPath(); g.moveTo(sx + 6, by - 3); g.quadraticCurveTo(sx + 14, by - 6, sx + 12 + tail, by - 16); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
    blob(c2, () => g.ellipse(sx, by - 10, 7, 10, 0, 0, 7));
    blob(c2, () => g.arc(sx, by - 23, 6, 0, 7));
    g.fillStyle = c2; [[-5, -27], [2, -27]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(sx + dx, by + dy); g.lineTo(sx + dx + 1.5, by + dy - 6); g.lineTo(sx + dx + 3.5, by + dy); g.fill(); });
    g.fillStyle = "#6ab84a"; g.beginPath(); g.arc(sx - 2.5, by - 24, 1.5, 0, 7); g.arc(sx + 2.5, by - 24, 1.5, 0, 7); g.fill();
  } else if (kind === "statue") {
    // a bronze statue of Poseidon on a marble base, with his trident (his beard is very impressive)
    const cx = px + 16;
    shadowAt(cx, by, 20);
    g.fillStyle = "#ece4d0"; g.fillRect(cx - 18, by - 22, 36, 22); g.strokeRect(cx - 18, by - 22, 36, 22);
    const br = "#4a7a6a", bd = "#3a5a50";
    g.strokeStyle = br; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 4, by - 22); g.lineTo(cx - 6, by - 46); g.moveTo(cx + 4, by - 22); g.lineTo(cx + 8, by - 46); g.stroke();
    g.strokeStyle = OUT; g.lineWidth = 2;
    blob(br, () => { g.moveTo(cx - 10, by - 46); g.lineTo(cx + 12, by - 46); g.lineTo(cx + 9, by - 74); g.lineTo(cx - 8, by - 74); g.closePath(); });
    blob(br, () => g.arc(cx, by - 82, 8, 0, 7));
    g.fillStyle = bd; g.beginPath(); g.moveTo(cx - 7, by - 80); g.quadraticCurveTo(cx, by - 62, cx + 7, by - 80); g.fill();
    g.strokeStyle = br; g.lineWidth = 4; g.beginPath(); g.moveTo(cx + 9, by - 70); g.lineTo(cx + 20, by - 84); g.stroke();
    g.strokeStyle = "#c8a040"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx + 22, by - 30); g.lineTo(cx + 22, by - 112); g.moveTo(cx + 14, by - 112); g.lineTo(cx + 14, by - 102); g.lineTo(cx + 30, by - 102); g.lineTo(cx + 30, by - 112); g.moveTo(cx + 22, by - 102); g.lineTo(cx + 22, by - 118); g.stroke();
    g.strokeStyle = OUT; g.lineWidth = 2;
  } else if (kind === "trojanhorse") {
    // the Trojan horse: a big wooden horse on wheels, with a little hatch in its belly (somebody is peeking out)
    const x0 = px - 22, peek = Math.sin(frame / 60 + x) > .5;
    shadowAt(px + 30, by, 56);
    g.fillStyle = "#6a4a2a"; g.fillRect(x0 + 4, by - 26, 96, 10); g.strokeRect(x0 + 4, by - 26, 96, 10);
    [x0 + 16, x0 + 88].forEach(cx => { g.fillStyle = "#4a3020"; g.beginPath(); g.arc(cx, by - 10, 10, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#8a6a4a"; g.beginPath(); g.arc(cx, by - 10, 3, 0, 7); g.fill(); });
    const leg = lx => { g.fillStyle = "#a87a4a"; g.fillRect(lx, by - 66, 12, 42); g.strokeRect(lx, by - 66, 12, 42); };
    leg(x0 + 14); leg(x0 + 78);
    blob("#b8884e", () => { g.moveTo(x0 + 6, by - 96); g.lineTo(x0 + 96, by - 96); g.lineTo(x0 + 96, by - 62); g.lineTo(x0 + 6, by - 62); g.closePath(); });
    g.strokeStyle = "#8a6038"; g.lineWidth = 1.5; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x0 + 6, by - 96 + i * 8.5); g.lineTo(x0 + 96, by - 96 + i * 8.5); g.stroke(); }
    g.strokeStyle = OUT; g.lineWidth = 2;
    blob("#b8884e", () => { g.moveTo(x0 + 78, by - 94); g.lineTo(x0 + 96, by - 140); g.lineTo(x0 + 112, by - 136); g.lineTo(x0 + 96, by - 92); g.closePath(); });
    blob("#b8884e", () => { g.moveTo(x0 + 92, by - 142); g.lineTo(x0 + 124, by - 132); g.lineTo(x0 + 122, by - 120); g.lineTo(x0 + 98, by - 126); g.closePath(); });
    g.fillStyle = "#5a3a20"; for (let i = 0; i < 5; i++) g.fillRect(x0 + 84 + i * 4, by - 142 + i * 4 - (i % 2) * 2, 4, 10);
    g.fillStyle = "#1d1d26"; g.beginPath(); g.arc(x0 + 110, by - 132, 2, 0, 7); g.fill();
    g.strokeStyle = "#8a6038"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + 6, by - 90); g.quadraticCurveTo(x0 - 8, by - 80, x0 - 4, by - 58); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
    g.fillStyle = "#4a3020"; g.fillRect(x0 + 40, by - 70, 20, 8);
    if (peek) { g.fillStyle = "#e8b890"; g.beginPath(); g.arc(x0 + 50, by - 72, 4, Math.PI, 0); g.fill(); g.fillStyle = "#c8a040"; g.fillRect(x0 + 45, by - 78, 10, 3); }
  } else if (kind === "donkey") {
    // a grey donkey with long ears and a pale nose (Santorini's donkeys carry people up the steps)
    const sx = px, ears = Math.sin(frame / 40 + x) * .15;
    shadowAt(sx + 28, by, 26);
    const leg = (lx, far) => { g.fillStyle = far ? "#7a747a" : "#8a8488"; g.fillRect(lx - 3, by - 18, 6, 17); g.strokeRect(lx - 3, by - 18, 6, 17); g.fillStyle = "#2a2a30"; g.fillRect(lx - 3, by - 3, 6, 3); };
    leg(sx + 14, true); leg(sx + 38, true);
    g.strokeStyle = "#5a5458"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(sx + 6, by - 30); g.quadraticCurveTo(sx - 2, by - 24, sx + 1, by - 14); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
    blob("#8a8488", () => g.ellipse(sx + 26, by - 28, 21, 11, 0, 0, 7));
    g.fillStyle = "#c8c2c4"; g.beginPath(); g.ellipse(sx + 26, by - 21, 14, 4, 0, 0, 7); g.fill();
    leg(sx + 10, false); leg(sx + 42, false);
    blob("#8a8488", () => { g.moveTo(sx + 40, by - 34); g.lineTo(sx + 50, by - 48); g.lineTo(sx + 56, by - 44); g.lineTo(sx + 48, by - 28); g.closePath(); });
    blob("#8a8488", () => g.ellipse(sx + 58, by - 44, 9, 6, .4, 0, 7));
    g.fillStyle = "#e8e2e4"; g.beginPath(); g.ellipse(sx + 63, by - 41, 4, 3.5, .4, 0, 7); g.fill();
    [[50, -54, -.3], [55, -55, .1]].forEach(([dx, dy, a]) => { g.save(); g.translate(sx + dx, by + dy); g.rotate(a + ears); blob("#8a8488", () => g.ellipse(0, -8, 3, 9, 0, 0, 7)); g.fillStyle = "#e8c8c8"; g.beginPath(); g.ellipse(0, -8, 1.4, 6, 0, 0, 7); g.fill(); g.restore(); });
    g.fillStyle = "#1d1d26"; g.beginPath(); g.arc(sx + 58, by - 47, 1.5, 0, 7); g.fill();
  } else if (kind === "flamingo") {
    // a flamingo on one leg, its neck in an S
    const f = H < .5 ? 1 : -1;
    g.strokeStyle = "#d8707e"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(px + 16, by); g.lineTo(px + 16, by - 34); g.moveTo(px + 16, by - 22); g.lineTo(px + 16 - 7 * f, by - 28); g.lineTo(px + 16, by - 32); g.stroke();
    g.strokeStyle = OUT; g.lineWidth = 2;
    blob("#f49aaa", () => g.ellipse(px + 16, by - 40, 13, 8, -.15 * f, 0, 7));
    g.fillStyle = "#e0707e"; g.beginPath(); g.ellipse(px + 16 - 6 * f, by - 40, 6, 4, 0, 0, 7); g.fill();
    g.strokeStyle = OUT; g.lineWidth = 6; g.beginPath(); g.moveTo(px + 16 + 9 * f, by - 44); g.quadraticCurveTo(px + 16 + 24 * f, by - 54, px + 16 + 12 * f, by - 62); g.quadraticCurveTo(px + 16 + 4 * f, by - 70, px + 16 + 12 * f, by - 76); g.stroke();
    g.strokeStyle = "#f49aaa"; g.lineWidth = 3.5; g.stroke();
    blob("#f49aaa", () => g.arc(px + 16 + 13 * f, by - 77, 5, 0, 7));
    g.fillStyle = "#1d1d26"; g.beginPath(); g.moveTo(px + 16 + 17 * f, by - 78); g.lineTo(px + 16 + 24 * f, by - 72); g.lineTo(px + 16 + 17 * f, by - 74); g.fill();
    g.fillStyle = "#f4f4f0"; g.beginPath(); g.moveTo(px + 16 + 17 * f, by - 79); g.lineTo(px + 16 + 21 * f, by - 76); g.lineTo(px + 16 + 17 * f, by - 76); g.fill();
    g.fillStyle = "#1d1d26"; g.beginPath(); g.arc(px + 16 + 14 * f, by - 79, 1.2, 0, 7); g.fill();
  } else if (kind === "vespa") {
    // a mint-green Vespa scooter
    shadowAt(px + 30, by, 30);
    g.fillStyle = "#9ad8c0"; g.beginPath(); g.moveTo(px + 6, by - 14); g.quadraticCurveTo(px + 4, by - 34, px + 24, by - 32); g.lineTo(px + 36, by - 22); g.lineTo(px + 46, by - 22); g.quadraticCurveTo(px + 50, by - 34, px + 52, by - 46); g.lineTo(px + 58, by - 46); g.quadraticCurveTo(px + 60, by - 26, px + 56, by - 14); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#6a4a3a"; g.beginPath(); rp(px + 12, by - 38, 20, 6, 3); g.fill(); g.stroke();
    g.strokeStyle = "#5a5a62"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(px + 54, by - 46); g.lineTo(px + 48, by - 56); g.lineTo(px + 60, by - 56); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
    g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(px + 58, by - 46, 3, 0, 7); g.fill();
    [[14], [52]].forEach(([dx]) => { g.fillStyle = "#1c1c20"; g.beginPath(); g.arc(px + dx, by - 7, 7, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#c9ced6"; g.beginPath(); g.arc(px + dx, by - 7, 3, 0, 7); g.fill(); });
  } else if (kind === "capanna") {
    // a striped wooden beach hut on the Lido
    shadowAt(px + 28, by, 30);
    for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? "#f4f1ea" : ["#3a8ad8", "#e8582a", "#2a9a6a"][Math.floor(H * 3)]; g.fillRect(px + 4 + i * 7, by - 50, 7, 50); }
    g.strokeRect(px + 4, by - 50, 49, 50);
    g.fillStyle = "#e8e0d0"; g.beginPath(); g.moveTo(px - 2, by - 48); g.lineTo(px + 28, by - 66); g.lineTo(px + 58, by - 48); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#5a4a3a"; g.fillRect(px + 20, by - 30, 16, 30); g.strokeRect(px + 20, by - 30, 16, 30);
  } else if (kind === "palazzo") {
    // a Venetian palace: pastel plaster, pointed Gothic windows, a balcony and a mooring pole
    const col = ["#e8c8a8", "#d89a7a", "#f0d8b0", "#c8a088"][Math.floor(H * 4)];
    shadowAt(px + 44, by, 46);
    g.fillStyle = col; g.fillRect(px, by - 104, 88, 104); g.strokeRect(px, by - 104, 88, 104);
    g.fillStyle = "#e8e0d0"; g.fillRect(px - 3, by - 108, 94, 6); g.strokeRect(px - 3, by - 108, 94, 6);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) {
      const wx = px + 10 + i * 19, wy = by - 92 + r * 38;
      g.fillStyle = "#2a3542"; g.beginPath(); g.moveTo(wx, wy + 24); g.lineTo(wx, wy + 8); g.quadraticCurveTo(wx + 6, wy - 2, wx + 6, wy - 4); g.quadraticCurveTo(wx + 6, wy - 2, wx + 12, wy + 8); g.lineTo(wx + 12, wy + 24); g.closePath(); g.fill();
    }
    g.fillStyle = "#e8e0d0"; g.fillRect(px + 6, by - 52, 76, 4); g.strokeRect(px + 6, by - 52, 76, 4);
    g.fillStyle = "#5a3a2a"; g.fillRect(px + 34, by - 30, 20, 30); g.strokeRect(px + 34, by - 30, 20, 30);
  } else if (kind === "gondola") {
    // a moored black gondola with its curly iron prow, and a striped pole
    shadowAt(px + 50, by, 50);
    g.fillStyle = "#1d1d26"; g.beginPath(); g.moveTo(px, by - 16); g.quadraticCurveTo(px + 50, by + 4, px + 96, by - 16); g.quadraticCurveTo(px + 100, by - 26, px + 104, by - 34); g.lineTo(px + 96, by - 10); g.quadraticCurveTo(px + 50, by + 8, px + 4, by - 10); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#c9ced6"; g.fillRect(px + 98, by - 36, 6, 2); g.fillRect(px + 99, by - 32, 6, 2); g.fillRect(px + 100, by - 28, 6, 2);
    g.fillStyle = "#b8302a"; g.beginPath(); rp(px + 40, by - 16, 22, 7, 3); g.fill();
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#f4f1ea" : "#2a5ab8"; g.fillRect(px - 10, by - 70 + i * 12, 6, 12); }
    g.strokeRect(px - 10, by - 70, 6, 70); g.fillStyle = "#c8a838"; g.beginPath(); g.arc(px - 7, by - 72, 4, 0, 7); g.fill(); g.stroke();
  } else if (kind === "lion") {
    // the winged lion of St Mark on a column
    shadowAt(px + 20, by, 18);
    g.fillStyle = "#d8d0c0"; g.fillRect(px + 12, by - 70, 16, 70); g.strokeRect(px + 12, by - 70, 16, 70); g.fillRect(px + 6, by - 76, 28, 7); g.strokeRect(px + 6, by - 76, 28, 7);
    // a golden lion lying down, with a big mane, a raised wing and a tail with a tuft
    const ly = by - 76;
    g.strokeStyle = "#a07a28"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(px + 6, ly - 8); g.quadraticCurveTo(px - 4, ly - 16, px + 2, ly - 24); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
    blob("#a07a28", () => g.arc(px + 2, ly - 25, 3, 0, 7));
    blob("#d8b048", () => g.ellipse(px + 18, ly - 8, 15, 7, 0, 0, 7));
    blob("#d8b048", () => { g.moveTo(px + 28, ly - 2); g.lineTo(px + 40, ly - 2); g.lineTo(px + 40, ly + 1); g.lineTo(px + 26, ly + 1); g.closePath(); });
    blob("#e8c868", () => { g.moveTo(px + 12, ly - 12); g.quadraticCurveTo(px + 2, ly - 30, px + 8, ly - 44); g.quadraticCurveTo(px + 16, ly - 30, px + 24, ly - 26); g.quadraticCurveTo(px + 22, ly - 18, px + 20, ly - 12); g.closePath(); });
    g.strokeStyle = "#b08a30"; g.lineWidth = 1; [[10, -20, 20, -24], [8, -28, 18, -30], [8, -36, 14, -36]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(px + a, ly + b); g.lineTo(px + c, ly + d); g.stroke(); }); g.strokeStyle = OUT; g.lineWidth = 2;
    blob("#b8862a", () => { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 9 : 11; g.lineTo(px + 33 + Math.cos(a) * r, ly - 16 + Math.sin(a) * r); } g.closePath(); });
    blob("#e0b850", () => g.arc(px + 34, ly - 16, 6, 0, 7));
    g.fillStyle = "#1d1d26"; g.beginPath(); g.arc(px + 36, ly - 18, 1.2, 0, 7); g.fill(); g.fillRect(px + 37, ly - 13, 3, 1.2);
  } else if (kind === "gaudihouse") {
    // Gaudí's houses in Barcelona. Each one exists only once, so a level has at most one of each (GAUDI_MAX in
    // levelgen.js), in this order: the Casa Batlló, the Casa Milà (La Pedrera) and the Casa Vicens
    const all = typeof L !== "undefined" && L && L.d && L.d.deco ? L.d.deco.filter(d => d[0] === "gaudihouse").map(d => d[1]).sort((a, b) => a - b) : [];
    const which = Math.max(0, all.indexOf(x)) % 3;
    shadowAt(px + 34, by, 38);
    if (which === 0) {
      // the Casa Batlló: a wavy front covered in little blue and green tiles, balconies like masks, bone-like columns
      // at the bottom and a roof like the scaly back of a dragon
      g.fillStyle = "#8ac8c8"; g.beginPath(); g.moveTo(px, by); g.lineTo(px, by - 96);
      for (let i = 0; i <= 4; i++) g.quadraticCurveTo(px + i * 17 - 8, by - 104 + (i % 2) * 8, px + i * 17, by - 96 - (i % 2) * 4);
      g.lineTo(px + 68, by); g.closePath(); g.fill(); g.stroke();
      // the little tiles (the same for the same house: the pattern comes from H)
      const tiles = ["#3a8ad8", "#4ab8a8", "#f4f4f0", "#7ad0d8", "#5a6ad8"];
      for (let ty = by - 92; ty < by - 30; ty += 6) for (let tx = px + 3; tx < px + 65; tx += 6) { g.fillStyle = tiles[Math.floor(hash(tx * 3 + ty + H * 99) * 5)]; g.fillRect(tx, ty, 3, 3); }
      // the dragon roof: round scales in orange and green, and a little tower with a cross
      g.fillStyle = "#e8784a"; g.beginPath(); g.moveTo(px - 2, by - 96); g.quadraticCurveTo(px + 34, by - 132, px + 70, by - 96); g.fill(); g.stroke();
      g.fillStyle = "#4ab868"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(px + 10 + i * 12, by - 104 - Math.sin(i / 4 * Math.PI) * 12, 4, 0, 7); g.fill(); }
      g.fillStyle = "#f4ecd8"; g.fillRect(px + 6, by - 122, 6, 22); g.strokeRect(px + 6, by - 122, 6, 22); g.strokeStyle = "#3a8ad8"; g.lineWidth = 2; g.beginPath(); g.moveTo(px + 9, by - 130); g.lineTo(px + 9, by - 122); g.moveTo(px + 5, by - 126); g.lineTo(px + 13, by - 126); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
      // balconies like masks
      for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { const bx = px + 8 + i * 20, byy = by - 84 + r * 24; g.fillStyle = "#e8e4d8"; g.beginPath(); g.moveTo(bx, byy); g.quadraticCurveTo(bx + 8, byy - 6, bx + 16, byy); g.lineTo(bx + 14, byy + 10); g.lineTo(bx + 2, byy + 10); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = "#2a2a30"; g.beginPath(); g.arc(bx + 5, byy + 3, 1.6, 0, 7); g.arc(bx + 11, byy + 3, 1.6, 0, 7); g.fill(); }
      // the ground floor: big windows with bone-like columns
      g.fillStyle = "#d8ccb0"; g.fillRect(px, by - 30, 68, 30); g.strokeRect(px, by - 30, 68, 30);
      g.fillStyle = "#3a4a5a"; g.beginPath(); g.ellipse(px + 34, by - 14, 26, 12, 0, 0, 7); g.fill();
      g.fillStyle = "#e8e0cc"; for (const cx of [14, 26, 42, 54]) { g.beginPath(); g.ellipse(px + cx, by - 14, 2.5, 13, 0, 0, 7); g.fill(); }
    } else if (which === 1) {
      // the Casa Milà, "La Pedrera" (the quarry): a front of pale stone that waves like the sea, balconies of dark iron
      // that look like seaweed, and on the roof the chimneys that look like knights with helmets
      const wave = (yy, k) => { g.moveTo(px - 2, yy); for (let i = 0; i <= 6; i++) g.quadraticCurveTo(px - 2 + i * 12 - 6, yy - 5 * (i % 2 ? 1 : -1) * k, px - 2 + i * 12, yy); };
      g.fillStyle = "#ece2cc"; g.beginPath(); wave(by - 100, 1); g.lineTo(px + 70, by); g.lineTo(px - 2, by); g.closePath(); g.fill(); g.stroke();
      // the floors: wavy bands of stone
      g.strokeStyle = "#c8b896"; g.lineWidth = 2; for (const fy of [by - 76, by - 52, by - 30]) { g.beginPath(); wave(fy, .7); g.stroke(); }
      g.strokeStyle = OUT; g.lineWidth = 2;
      // dark windows with seaweed balconies of twisted iron
      for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const bx = px + 6 + i * 21, byy = by - 94 + r * 24 + (i % 2) * 3;
        g.fillStyle = "#3a3a40"; g.beginPath(); g.ellipse(bx + 8, byy + 6, 7, 6, 0, 0, 7); g.fill();
        g.strokeStyle = "#2a2a2a"; g.lineWidth = 1.6; g.beginPath(); for (let k = 0; k < 5; k++) { g.moveTo(bx + 1 + k * 3.5, byy + 14); g.bezierCurveTo(bx + 4 + k * 3.5, byy + 10, bx - 1 + k * 3.5, byy + 8, bx + 2 + k * 3.5, byy + 4); } g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2; }
      // the warrior chimneys: a twisted body and a helmet, one with little white tiles
      for (const [cx, hh] of [[12, 22], [30, 28], [52, 20]]) { const cy = by - 100 + (cx === 30 ? -4 : 2);
        g.fillStyle = cx === 30 ? "#f4f0e6" : "#d8ccb2"; g.beginPath(); g.moveTo(px + cx - 5, cy); g.quadraticCurveTo(px + cx - 8, cy - hh / 2, px + cx - 4, cy - hh); g.lineTo(px + cx + 4, cy - hh); g.quadraticCurveTo(px + cx + 8, cy - hh / 2, px + cx + 5, cy); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(px + cx, cy - hh - 2, 6, 4, 0, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = "#3a3a40"; g.fillRect(px + cx - 3, cy - hh + 2, 6, 2); }
      // the ground floor: a big wavy door of iron and glass
      g.fillStyle = "#3a4a5a"; g.beginPath(); g.moveTo(px + 20, by); g.quadraticCurveTo(px + 22, by - 24, px + 34, by - 26); g.quadraticCurveTo(px + 46, by - 24, px + 48, by); g.fill();
    } else {
      // the Casa Vicens, Gaudí's first house: red brick and stone, stripes and chequers of green and white tiles,
      // yellow tiles with orange flowers, and little round towers on the corners
      g.fillStyle = "#c86a4a"; g.fillRect(px, by - 92, 68, 92); g.strokeRect(px, by - 92, 68, 92);
      // the tiles: green-and-white chequers in bands, and a band of yellow flower tiles
      for (const [y0, rows] of [[by - 88, 2], [by - 60, 2], [by - 34, 1]]) for (let r = 0; r < rows; r++) for (let i = 0; i < 17; i++) { g.fillStyle = (i + r) % 2 ? "#f4f4ee" : "#2e8a5a"; g.fillRect(px + i * 4, y0 + r * 4, 4, 4); }
      g.fillStyle = "#f2c42a"; g.fillRect(px, by - 72, 68, 6); g.fillStyle = "#e8783a"; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(px + 4 + i * 7.5, by - 69, 1.8, 0, 7); g.fill(); }
      // windows with green shutters
      for (const wx of [8, 28, 48]) for (const wy of [by - 52, by - 26]) { g.fillStyle = "#3a4a5a"; g.fillRect(px + wx, wy, 12, 14); g.fillStyle = "#2e8a5a"; g.fillRect(px + wx - 3, wy, 3, 14); g.fillRect(px + wx + 12, wy, 3, 14); }
      // the corner towers with tiled domes
      for (const tx of [-4, 62]) { g.fillStyle = "#c86a4a"; g.fillRect(px + tx, by - 112, 10, 22); g.strokeRect(px + tx, by - 112, 10, 22);
        for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#f4f4ee" : "#2e8a5a"; g.fillRect(px + tx + 1, by - 108 + i * 4, 8, 4); }
        g.fillStyle = "#2e8a5a"; g.beginPath(); g.arc(px + tx + 5, by - 112, 6, Math.PI, 0); g.fill(); g.stroke(); }
      // the roof between them
      g.fillStyle = "#8a4a3a"; g.beginPath(); g.moveTo(px + 6, by - 92); g.lineTo(px + 34, by - 108); g.lineTo(px + 62, by - 92); g.fill(); g.stroke();
    }
  } else if (kind === "lizard") {
    // the mosaic dragon (a salamander) on the steps of Park Güell: everyone wants a photo with it
    shadowAt(px + 18, by, 22);
    g.fillStyle = "#e8dcc0"; g.fillRect(px - 2, by - 12, 40, 12); g.strokeRect(px - 2, by - 12, 40, 12);
    g.save(); g.translate(px + 18, by - 22);
    g.fillStyle = "#4ab868"; g.beginPath(); g.moveTo(-26, 4); g.quadraticCurveTo(-10, -12, 10, -6); g.quadraticCurveTo(22, -4, 26, 2); g.quadraticCurveTo(18, 6, 8, 6); g.quadraticCurveTo(-8, 10, -22, 12); g.quadraticCurveTo(-34, 14, -36, 4); g.closePath(); g.fill(); g.stroke();
    const tiles = ["#f2c42a", "#3a8ad8", "#e8423a", "#f4f4f0", "#f28a2a"];
    for (let i = 0; i < 26; i++) { g.fillStyle = tiles[i % 5]; g.fillRect(-24 + (i * 7) % 44, -4 + Math.floor(i / 7) * 3.5, 3, 3); }
    g.fillStyle = "#2a2a30"; g.beginPath(); g.arc(18, -2, 1.8, 0, 7); g.fill();
    // legs, and water coming out of its mouth
    g.strokeStyle = "#3a9a58"; g.lineWidth = 3; [[-16, 10], [-4, 8], [8, 6]].forEach(([lx, ly]) => { g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx - 3, ly + 8); g.stroke(); });
    g.strokeStyle = "rgba(170,220,255,.9)"; g.lineWidth = 2; g.beginPath(); g.moveTo(26, 2); g.quadraticCurveTo(34, 2 + Math.sin(frame / 6), 36, 14); g.stroke();
    g.restore(); g.strokeStyle = OUT; g.lineWidth = 2;
  } else if (kind === "flamenco") {
    // a little flamenco stage: wooden boards, a chair with a guitar, a red curtain and a fringed shawl
    shadowAt(px + 32, by, 36);
    g.fillStyle = "#b8332c"; g.fillRect(px - 2, by - 78, 70, 62); g.strokeRect(px - 2, by - 78, 70, 62);
    g.fillStyle = "#8a1f1a"; for (let i = 0; i < 7; i++) g.fillRect(px + 2 + i * 10, by - 78, 2, 62);
    g.fillStyle = "#f2c42a"; g.beginPath(); for (let i = 0; i < 7; i++) { g.moveTo(px + i * 10, by - 78); g.lineTo(px + 5 + i * 10, by - 70); g.lineTo(px + 10 + i * 10, by - 78); } g.fill();
    g.fillStyle = "#8a5a32"; g.fillRect(px - 6, by - 16, 78, 16); g.strokeRect(px - 6, by - 16, 78, 16);
    g.fillStyle = "#6a4022"; for (let i = 1; i < 6; i++) g.fillRect(px - 6 + i * 13, by - 16, 1.5, 16);
    // the chair and the guitar leaning against it
    g.fillStyle = "#5a3a22"; g.fillRect(px + 10, by - 40, 3, 24); g.fillRect(px + 22, by - 30, 3, 14); g.fillRect(px + 10, by - 32, 15, 3);
    g.fillStyle = "#d8984a"; g.beginPath(); g.ellipse(px + 42, by - 24, 7, 8, 0, 0, 7); g.ellipse(px + 42, by - 36, 5, 6, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#2a1a10"; g.beginPath(); g.arc(px + 42, by - 28, 2.5, 0, 7); g.fill(); g.fillRect(px + 41, by - 58, 2, 22);
  } else if (kind === "pedalodeco") {
    // a pedal boat pulled up on the beach, with its yellow slide
    g.save(); drawPedalo(px + 34, by - 6, 1, 0, 0, "back"); drawPedalo(px + 34, by - 6, 1, 0, 0, "front"); g.restore();
    g.strokeStyle = OUT; g.lineWidth = 2;
  } else if (kind === "gelatocart") {
    // a gelato cart with a striped umbrella
    shadowAt(px + 26, by, 26);
    g.fillStyle = "#f4f1ea"; g.beginPath(); rp(px + 4, by - 40, 44, 28, 4); g.fill(); g.stroke();
    ["#f4a0b0", "#9ad8c0", "#f2d07a", "#8a5a3a"].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(px + 12 + i * 9, by - 41, 4.5, Math.PI, 0); g.fill(); });
    g.fillStyle = "#1c1c20"; [[12], [40]].forEach(([dx]) => { g.beginPath(); g.arc(px + dx, by - 7, 6, 0, 7); g.fill(); g.stroke(); });
    g.strokeStyle = "#6a6a6a"; g.lineWidth = 2; g.beginPath(); g.moveTo(px + 26, by - 40); g.lineTo(px + 26, by - 74); g.stroke(); g.strokeStyle = OUT;
    for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? "#f4f1ea" : "#e8582a"; g.beginPath(); g.moveTo(px + 26, by - 82); g.lineTo(px - 4 + i * 12, by - 70); g.lineTo(px + 8 + i * 12, by - 70); g.closePath(); g.fill(); }
  } else if (kind === "buranohouse") {
    // a house on Burano, painted a bright colour so the fishermen find it in the fog
    const col = ["#e84a4a", "#f2c42a", "#3a8ad8", "#4ab868", "#e87ab0", "#8a5ad8"][Math.floor(H * 6)];
    shadowAt(px + 34, by, 36);
    g.fillStyle = col; g.fillRect(px, by - 76, 68, 76); g.strokeRect(px, by - 76, 68, 76);
    g.fillStyle = "#f4f1ea"; g.fillRect(px - 2, by - 80, 72, 5); g.strokeRect(px - 2, by - 80, 72, 5);
    [[px + 10, by - 64], [px + 42, by - 64], [px + 10, by - 34]].forEach(([wx, wy]) => { g.fillStyle = "#f4f1ea"; g.fillRect(wx - 2, wy - 2, 18, 22); g.fillStyle = "#2a3542"; g.fillRect(wx, wy, 14, 18); g.fillStyle = "#3a6a3a"; g.fillRect(wx - 6, wy, 4, 18); g.fillRect(wx + 16, wy, 4, 18); });
    g.fillStyle = "#5a3a2a"; g.fillRect(px + 42, by - 30, 16, 30); g.strokeRect(px + 42, by - 30, 16, 30);
    g.strokeStyle = "#6a6a6a"; g.lineWidth = 1; g.beginPath(); g.moveTo(px + 2, by - 50); g.lineTo(px + 66, by - 50); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
    ["#f4f1ea", "#e8423a", "#3a8ad8"].forEach((c, i) => { g.fillStyle = c; g.fillRect(px + 14 + i * 16, by - 50, 8, 9); });
  } else if (kind === "glassshop") {
    // a glass blower's workshop on Murano: an orange glowing furnace and glass in the window
    shadowAt(px + 40, by, 42);
    g.fillStyle = "#c8a888"; g.fillRect(px, by - 70, 80, 70); g.strokeRect(px, by - 70, 80, 70);
    g.fillStyle = "#b8584a"; g.beginPath(); g.moveTo(px - 6, by - 68); g.lineTo(px + 40, by - 86); g.lineTo(px + 86, by - 68); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#3a2a22"; g.beginPath(); rp(px + 8, by - 46, 30, 46, 14); g.fill(); g.stroke();
    g.fillStyle = `rgba(255,${150 + Math.sin(frame / 6) * 30 | 0},60,.95)`; g.beginPath(); g.arc(px + 23, by - 22, 8, 0, 7); g.fill();
    g.fillStyle = "#e8f4f8"; g.fillRect(px + 46, by - 50, 28, 22); g.strokeRect(px + 46, by - 50, 28, 22);
    ["#3a8ad8", "#e8423a", "#4ab868"].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.ellipse(px + 52 + i * 8, by - 36, 3, 6, 0, 0, 7); g.fill(); });
  } else if (kind === "casone") {
    // a fisherman's hut on stilts in the lagoon, with a thatched roof
    shadowAt(px + 30, by, 30);
    g.fillStyle = "#6a5a48"; [6, 26, 46].forEach(dx => g.fillRect(px + dx, by - 26, 4, 26));
    g.fillStyle = "#a07a4a"; g.fillRect(px, by - 50, 56, 26); g.strokeRect(px, by - 50, 56, 26);
    g.fillStyle = "#c8a868"; g.beginPath(); g.moveTo(px - 8, by - 48); g.lineTo(px + 28, by - 78); g.lineTo(px + 64, by - 48); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#3a2a1a"; g.fillRect(px + 22, by - 44, 12, 20);
  } else if (kind === "balcony") {
    // a stone balcony on an old house, with flowers: Juliet's balcony in Verona
    shadowAt(px + 36, by, 38);
    g.fillStyle = "#d8b890"; g.fillRect(px, by - 110, 72, 110); g.strokeRect(px, by - 110, 72, 110);
    g.fillStyle = "#3a2a22"; g.beginPath(); g.moveTo(px + 24, by - 66); g.lineTo(px + 24, by - 90); g.arc(px + 36, by - 90, 12, Math.PI, 0); g.lineTo(px + 48, by - 66); g.fill();
    g.fillStyle = "#e8e0d0"; g.beginPath(); rp(px + 12, by - 68, 48, 14, 3); g.fill(); g.stroke();
    g.strokeStyle = "#b8a888"; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(px + 16 + i * 8, by - 66); g.lineTo(px + 16 + i * 8, by - 56); g.stroke(); } g.strokeStyle = OUT; g.lineWidth = 2;
    g.fillStyle = "#4a8a3a"; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(px + 14 + i * 6, by - 54 + (i % 2) * 3, 3, 0, 7); g.fill(); }
    g.fillStyle = "#e8423a"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(px + 18 + i * 12, by - 54, 2, 0, 7); g.fill(); }
    g.fillStyle = "#5a3a2a"; g.fillRect(px + 26, by - 34, 20, 34); g.strokeRect(px + 26, by - 34, 20, 34);
  } else if (kind === "rifugio") {
    // a mountain hut: stone below, wood above, red-and-white shutters and a flag
    shadowAt(px + 44, by, 46);
    g.fillStyle = "#a8a098"; g.fillRect(px, by - 30, 88, 30); g.strokeRect(px, by - 30, 88, 30);
    g.fillStyle = "#8a5a32"; g.fillRect(px, by - 64, 88, 34); g.strokeRect(px, by - 64, 88, 34);
    g.fillStyle = "#5a4a3a"; g.beginPath(); g.moveTo(px - 10, by - 62); g.lineTo(px + 44, by - 92); g.lineTo(px + 98, by - 62); g.closePath(); g.fill(); g.stroke();
    [[px + 12, by - 56], [px + 62, by - 56]].forEach(([wx, wy]) => { g.fillStyle = "#2a3542"; g.fillRect(wx, wy, 14, 14); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#f4f1ea" : "#c4202a"; g.fillRect(wx - 6, wy + i * 3.5, 5, 3.5); g.fillRect(wx + 15, wy + i * 3.5, 5, 3.5); } });
    g.fillStyle = "#5a3a2a"; g.fillRect(px + 38, by - 28, 14, 28);
    g.fillStyle = "#6a6a6a"; g.fillRect(px + 92, by - 100, 2.5, 100); ["#009246", "#ffffff", "#ce2b37"].forEach((c, i) => { g.fillStyle = c; g.fillRect(px + 94.5 + i * 7, by - 100, 7, 14); });
  } else if (kind === "larch") {
    // a larch: a soft, light-green conifer of the Alps
    pineShape(px + 16, by, 90 + H * 30, "#5a9a4a", "#4a8a3a", null, OUT);
  } else if (kind === "canoe") {
    // canoes pulled up on the bank, with a paddle against them
    shadowAt(px + 40, by, 44);
    [["#d8402a", 0], ["#3a8ad8", 10]].forEach(([c, dy]) => { g.fillStyle = c; g.beginPath(); g.moveTo(px, by - 14 - dy); g.quadraticCurveTo(px + 6, by - dy, px + 24, by - dy); g.lineTo(px + 56, by - dy); g.quadraticCurveTo(px + 74, by - dy, px + 80, by - 14 - dy); g.quadraticCurveTo(px + 40, by - 8 - dy, px, by - 14 - dy); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#f2c42a"; g.fillRect(px + 8, by - 9 - dy, 64, 2); });
    g.strokeStyle = "#6a4426"; g.lineWidth = 3; g.beginPath(); g.moveTo(px + 66, by); g.lineTo(px + 80, by - 44); g.stroke(); g.fillStyle = "#f2c42a"; g.strokeStyle = OUT; g.lineWidth = 1.5; g.beginPath(); g.ellipse(px + 81, by - 46, 4, 8, .3, 0, 7); g.fill(); g.stroke(); g.lineWidth = 2;
  } else if (kind === "sunflowers") {
    // a patch of sunflowers, their heads turned towards the sun
    shadowAt(px + 30, by, 30);
    [[6, 58], [18, 70], [30, 52], [42, 66], [54, 60]].forEach(([dx, h], i) => {
      const fx = px + dx, fy = by - h;
      g.strokeStyle = "#4a7a2a"; g.lineWidth = 3; g.beginPath(); g.moveTo(fx, by); g.lineTo(fx + 1, fy); g.stroke();
      g.fillStyle = "#5a8a32"; g.beginPath(); g.ellipse(fx + (i % 2 ? 6 : -6), by - h * .45, 7, 3.5, i % 2 ? -.5 : .5, 0, 7); g.fill();
      g.fillStyle = "#f2c42a"; for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; g.beginPath(); g.ellipse(fx + 1 + Math.cos(a) * 7, fy + Math.sin(a) * 7, 4, 2.2, a, 0, 7); g.fill(); }
      g.fillStyle = "#6a4020"; g.beginPath(); g.arc(fx + 1, fy, 5, 0, 7); g.fill(); g.fillStyle = "#8a5a2a"; g.fillRect(fx - 1, fy - 2, 2, 2);
    });
    g.strokeStyle = OUT; g.lineWidth = 2;
  } else if (kind === "vines") {
    // a row of grapevines on wires, with bunches of purple grapes (in spring only young leaves)
    shadowAt(px + 46, by, 48);
    g.fillStyle = "#7a5a3a"; g.fillRect(px + 2, by - 46, 4, 46); g.fillRect(px + 86, by - 46, 4, 46);
    g.strokeStyle = "#8a8a80"; g.lineWidth = 1; [-40, -26].forEach(dy => { g.beginPath(); g.moveTo(px + 4, by + dy); g.lineTo(px + 88, by + dy); g.stroke(); });
    for (let i = 0; i < 4; i++) {
      const vx = px + 14 + i * 21;
      g.strokeStyle = "#5a3e24"; g.lineWidth = 3; g.beginPath(); g.moveTo(vx, by); g.quadraticCurveTo(vx - 3, by - 14, vx + 1, by - 26); g.stroke();
      [[-7, -36], [6, -34], [0, -44], [-4, -26], [8, -24]].forEach(([dx, dy], k) => { g.fillStyle = k % 2 ? "#5a8a32" : "#4a7a2a"; g.beginPath(); g.ellipse(vx + dx, by + dy, 7, 5, 0, 0, 7); g.fill(); });
      // (in spring the vines only have young leaves and tiny green flower buds: no grapes yet)
      if (L && L.d && L.d.spring) { g.fillStyle = "#b8d070"; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(vx - 2 + k * 3, by - 22, 1.4, 0, 7); g.fill(); } }
      else { g.fillStyle = "#5a2a6a"; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(vx - 2 + (k % 3) * 3 - (k > 2 ? -1.5 : 0), by - 22 + Math.floor(k / 3) * 3 + (k === 5 ? 3 : 0), 2, 0, 7); g.fill(); } }
    }
    g.strokeStyle = OUT; g.lineWidth = 2;
  } else if (kind === "barrel") {
    // an oak wine barrel with iron hoops
    shadowAt(px + 16, by, 18);
    g.fillStyle = "#8a5a32"; g.beginPath(); g.moveTo(px + 4, by); g.quadraticCurveTo(px - 2, by - 22, px + 4, by - 44); g.lineTo(px + 28, by - 44); g.quadraticCurveTo(px + 34, by - 22, px + 28, by); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "#6a4426"; g.lineWidth = 1; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(px + 4 + i * 6, by - 43); g.quadraticCurveTo(px + 2 + i * 6.5, by - 22, px + 4 + i * 6, by - 1); g.stroke(); }
    g.strokeStyle = "#3a3a40"; g.lineWidth = 2.5; [-38, -26, -16, -6].forEach(dy => { g.beginPath(); g.moveTo(px + 2, by + dy); g.lineTo(px + 30, by + dy); g.stroke(); });
    g.strokeStyle = OUT; g.lineWidth = 2;
  } else if (kind === "mas") {
    // a mas: an old stone farmhouse of the south, with a tiled roof and blue shutters
    shadowAt(px + 50, by, 54);
    g.fillStyle = "#e0c896"; g.fillRect(px, by - 64, 100, 64); g.strokeRect(px, by - 64, 100, 64);
    g.fillStyle = "#cdb27e"; for (let i = 0; i < 18; i++) g.fillRect(px + 4 + hash(x + i) * 88, by - 60 + hash(x * 3 + i) * 54, 8, 3);
    g.fillStyle = "#c0603a"; g.beginPath(); g.moveTo(px - 8, by - 62); g.lineTo(px + 50, by - 84); g.lineTo(px + 108, by - 62); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#9a4a2a"; for (let i = 0; i < 9; i++) g.fillRect(px - 4 + i * 13, by - 64, 8, 3);
    [[px + 12, by - 50], [px + 70, by - 50]].forEach(([wx, wy]) => { g.fillStyle = "#3a2a1a"; g.fillRect(wx, wy, 14, 18); g.fillStyle = "#4a7ab0"; g.fillRect(wx - 7, wy, 6, 18); g.fillRect(wx + 15, wy, 6, 18); });
    g.fillStyle = "#4a7ab0"; g.fillRect(px + 42, by - 32, 18, 32); g.strokeRect(px + 42, by - 32, 18, 32);
    g.fillStyle = "#5a8a32"; for (let i = 0; i < 10; i++) { g.beginPath(); g.arc(px + 34 + Math.sin(i * 1.7) * 4, by - 4 - i * 5, 3.5, 0, 7); g.fill(); }
  } else if (kind === "stalagmite") {
    // stalagmites on the cave floor, growing a centimetre every hundred years
    shadowAt(px + 24, by, 26);
    [[6, 30, 6], [20, 56, 9], [36, 40, 7], [48, 22, 5]].forEach(([dx, h, w]) => {
      g.fillStyle = "#9a8668"; g.beginPath(); g.moveTo(px + dx - w, by); g.quadraticCurveTo(px + dx - w * .4, by - h * .6, px + dx, by - h); g.quadraticCurveTo(px + dx + w * .4, by - h * .6, px + dx + w, by); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "rgba(240,225,190,.45)"; g.fillRect(px + dx - 1.5, by - h + 6, 1.5, h - 10);
    });
  } else if (kind === "column") {
    // a column: a stalactite and a stalagmite that grew into each other
    const w = 14;
    g.fillStyle = "#8a7658"; g.beginPath(); g.moveTo(px + 16 - w * 1.6, by); g.quadraticCurveTo(px + 16 - w * .4, by - 120, px + 16 - w * .5, by - 220);
    g.lineTo(px + 16 - w * 1.4, by - 400); g.lineTo(px + 16 + w * 1.4, by - 400); g.lineTo(px + 16 + w * .5, by - 220); g.quadraticCurveTo(px + 16 + w * .4, by - 120, px + 16 + w * 1.6, by); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "rgba(240,225,190,.35)"; g.fillRect(px + 12, by - 380, 3, 370);
  } else if (kind === "heather") {
    // a low clump of purple heather on the hillside
    shadowAt(px + 22, by, 26);
    [[8, 9, 0], [22, 12, 1], [36, 9, 2], [15, 7, 3], [29, 8, 4]].forEach(([dx, r, i]) => {
      g.fillStyle = i % 2 ? "#4a6a3a" : "#3e5e32"; g.beginPath(); g.ellipse(px + dx, by - r * .7, r, r * .8, 0, Math.PI, 0); g.fill();
    });
    for (let i = 0; i < 26; i++) {
      const hx = px + 2 + hash(x * 7 + i) * 40, hy = by - 2 - hash(x * 11 + i * 3) * 14;
      g.fillStyle = ["#9a5aa8", "#b878c4", "#7e4690"][i % 3]; g.fillRect(hx, hy, 2.2, 2.2);
    }
  } else if (kind === "castle") {
    shadowAt(px + 48, by, 50);
    g.fillStyle = "#77796f"; g.fillRect(px + 8, by - 66, 76, 66); g.strokeRect(px + 8, by - 66, 76, 66);
    g.fillStyle = "#666b65"; g.fillRect(px, by - 88, 24, 88); g.strokeRect(px, by - 88, 24, 88);
    g.fillRect(px + 68, by - 80, 24, 80); g.strokeRect(px + 68, by - 80, 24, 80);
    g.fillStyle = "#62675f";
    battlements(px, px + 24, by - 88, 6, true); battlements(px + 29, px + 63, by - 66, 6, true); battlements(px + 68, px + 92, by - 80, 6, true);
    g.fillStyle = "#424b4d"; g.fillRect(px + 39, by - 34, 16, 34); g.strokeRect(px + 39, by - 34, 16, 34);
    g.fillStyle = "#a9a48d"; g.fillRect(px + 16, by - 59, 5, 12); g.fillRect(px + 76, by - 70, 5, 12);
  } else if (kind === "tartan") {
    shadowAt(px + 34, by, 24);
    g.fillStyle = "#264d3a"; g.fillRect(px, by - 48, 68, 42); g.strokeRect(px, by - 48, 68, 42);
    g.fillStyle = "#9c2935";
    for (let xx = px + 7; xx < px + 68; xx += 18) g.fillRect(xx, by - 48, 5, 42);
    for (let yy = by - 42; yy < by - 6; yy += 16) g.fillRect(px, yy, 68, 5);
    g.fillStyle = "rgba(240,210,120,.72)";
    for (let xx = px + 2; xx < px + 68; xx += 18) g.fillRect(xx, by - 48, 1.5, 42);
    for (let yy = by - 42; yy < by - 6; yy += 16) g.fillRect(px, yy, 68, 1.5);
    g.fillStyle = "#795333"; g.fillRect(px + 10, by - 6, 4, 6); g.fillRect(px + 54, by - 6, 4, 6);
  } else if (kind === "bagpipes") {
    shadowAt(px + 32, by, 22);
    g.strokeStyle = "#26352e"; g.lineWidth = 5; g.beginPath(); g.moveTo(px + 27, by - 16); g.lineTo(px + 22, by - 72); g.moveTo(px + 39, by - 18); g.lineTo(px + 48, by - 70); g.stroke();
    g.fillStyle = "#8b2934"; g.beginPath(); g.ellipse(px + 31, by - 22, 21, 17, -.2, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = "#d5b96e"; g.lineWidth = 2; g.beginPath(); g.moveTo(px + 18, by - 34); g.lineTo(px + 44, by - 33); g.stroke();
    g.strokeStyle = "#26352e"; g.lineWidth = 4; g.beginPath(); g.moveTo(px + 19, by - 29); g.quadraticCurveTo(px + 4, by - 17, px + 12, by - 2); g.stroke();
    g.strokeStyle = OUT; g.lineWidth = 2;
  } else if (kind === "waterfall") {
    // a waterfall over limestone, splashing into a pool (Krka, Plitvice)
    // (in Iceland and on the Faroes it falls over dark basalt)
    const h = 150, w = 46;
    g.fillStyle = L && ["fossar", "faroe"].includes(L.d.scene) ? "#3a3c44" : "#b8a888"; g.beginPath(); g.moveTo(px - 10, by); g.lineTo(px - 6, by - h - 10); g.lineTo(px + w + 6, by - h - 10); g.lineTo(px + w + 10, by); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#4a7a3a"; g.beginPath(); g.ellipse(px + w / 2, by - h - 12, w / 2 + 14, 9, 0, 0, 7); g.fill();
    const wg = g.createLinearGradient(0, by - h, 0, by); wg.addColorStop(0, "#e8fbff"); wg.addColorStop(1, "#8ad8e8");
    g.fillStyle = wg; g.fillRect(px + 4, by - h - 6, w - 8, h + 6);
    g.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 5; i++) { const sx = px + 8 + i * (w - 16) / 4; for (let k = 0; k < 4; k++) { const yy = by - h + ((frame * 3 + k * 40 + i * 13) % h); g.fillRect(sx, yy, 2, 14); } }
    g.fillStyle = "#f4ffff"; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(px + w / 2 + Math.sin(frame / 7 + i * 1.7) * (w / 2), by - 4 - Math.abs(Math.sin(frame / 9 + i)) * 6, 4, 0, 7); g.fill(); }
  } else if (kind === "boatdeco") {
    // a little wooden fishing boat pulled up on the shore
    shadowAt(px + 36, by, 40);
    g.fillStyle = "#f4f1ea"; g.beginPath(); g.moveTo(px, by - 18); g.lineTo(px + 74, by - 18); g.quadraticCurveTo(px + 70, by, px + 54, by); g.lineTo(px + 14, by); g.quadraticCurveTo(px + 2, by - 4, px, by - 18); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#3a8ad8"; g.fillRect(px + 4, by - 16, 68, 4); g.fillStyle = "#d8402e"; g.fillRect(px + 10, by - 8, 50, 2);
    g.strokeStyle = "#5a3a22"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(px + 30, by - 18); g.lineTo(px + 50, by - 30); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
  } else if (kind === "windmill") {
    // a Dutch windmill: a dark octagonal body, a thatched cap, a stage around it and sails that turn in the wind
    shadowAt(px + 30, by, 44);
    g.fillStyle = "#3e4a3a"; g.beginPath(); g.moveTo(px + 6, by); g.lineTo(px + 16, by - 120); g.lineTo(px + 44, by - 120); g.lineTo(px + 54, by); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#4e5c48"; g.beginPath(); g.moveTo(px + 30, by); g.lineTo(px + 30, by - 120); g.lineTo(px + 44, by - 120); g.lineTo(px + 54, by); g.closePath(); g.fill();
    g.fillStyle = "#6e4426"; g.fillRect(px - 4, by - 58, 68, 5); g.strokeRect(px - 4, by - 58, 68, 5);
    for (let xx = px; xx <= px + 60; xx += 10) g.fillRect(xx, by - 53, 2, 14);
    g.fillStyle = "#f1ece0"; g.fillRect(px + 24, by - 24, 12, 24); g.strokeRect(px + 24, by - 24, 12, 24); g.fillStyle = "#ffd88a"; g.fillRect(px + 26, by - 92, 8, 10);
    g.fillStyle = "#8a6a3a"; g.beginPath(); g.moveTo(px + 12, by - 118); g.quadraticCurveTo(px + 30, by - 146, px + 48, by - 118); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#f4f8ff"; g.beginPath(); g.moveTo(px + 14, by - 122); g.quadraticCurveTo(px + 30, by - 144, px + 46, by - 122); g.quadraticCurveTo(px + 30, by - 136, px + 14, by - 122); g.fill();
    const hx = px + 30, hy = by - 118, a0 = frame * .012 + H * 6;
    for (let k = 0; k < 4; k++) {
      const a = a0 + k * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      g.strokeStyle = "#4a3020"; g.lineWidth = 3; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + ca * 64, hy + sa * 64); g.stroke();
      g.save(); g.translate(hx, hy); g.rotate(a);
      g.fillStyle = "rgba(244,240,228,.85)"; g.fillRect(10, 1, 52, 11); g.strokeStyle = "#4a3020"; g.lineWidth = 1; for (let i = 14; i < 62; i += 6) { g.beginPath(); g.moveTo(i, 1); g.lineTo(i, 12); g.stroke(); }
      g.restore();
    }
    g.strokeStyle = OUT; g.lineWidth = 2; g.fillStyle = "#3a2a1a"; g.beginPath(); g.arc(hx, hy, 4, 0, 7); g.fill();
  } else if (kind === "gablehouse") {
    // a narrow canal house with a stepped, neck or bell gable, white window frames and a hoist beam
    const v = Math.floor(H * 3), cols = ["#7a3a2a", "#3e4a5a", "#8a5a3a", "#5a3a3a"], w = 52, h = 140;
    shadowAt(px + w / 2, by, 34);
    g.fillStyle = cols[Math.floor(H * 4)]; g.beginPath(); g.moveTo(px, by); g.lineTo(px, by - h);
    if (v === 0) [[0, 12], [8, 12], [8, 24], [16, 24], [16, 36], [36, 36], [36, 24], [44, 24], [44, 12], [52, 12], [52, 0]].forEach(([dx, dy]) => g.lineTo(px + dx, by - h - dy));
    else if (v === 1) { g.lineTo(px + 12, by - h); g.quadraticCurveTo(px + 12, by - h - 20, px + 16, by - h - 30); g.lineTo(px + 36, by - h - 30); g.quadraticCurveTo(px + 40, by - h - 20, px + 40, by - h); g.lineTo(px + w, by - h); }
    else { g.quadraticCurveTo(px + 4, by - h - 26, px + w / 2, by - h - 34); g.quadraticCurveTo(px + w - 4, by - h - 26, px + w, by - h); }
    g.lineTo(px + w, by); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#f4f1ea"; g.fillRect(px + w / 2 - 2, by - h - 26, 4, 10);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const wx = px + 8 + c * 22, wy = by - h + 10 + r * 30; g.fillStyle = "#f4f1ea"; g.fillRect(wx - 2, wy - 2, 18, 22); g.fillStyle = (hash(x * 3 + r * 7 + c) > .45) ? "#ffd88a" : "#2a3550"; g.fillRect(wx, wy, 14, 18); }
    g.fillStyle = "#2a3a2a"; g.fillRect(px + 18, by - 26, 16, 26); g.strokeRect(px + 18, by - 26, 16, 26);
    g.fillStyle = "#f4f8ff"; g.fillRect(px - 2, by - h - 2, w + 4, 3);
  } else if (kind === "polarbear") {
    // A polar bear standing on the ice, facing right (scenery: it minds its own business, so its legs stay still).
    // The rump is higher than the shoulders, a long neck, a narrow head with a Roman nose, big paws, a cream-white coat.
    const fur = "#f3f0e4", shadow = "#d9d6c6", far = "#e2dfd0", sx = px - 2;
    shadowAt(sx + 36, by, 38);
    const leg = (x, top, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - 6, top); g.lineTo(x + 6, top); g.quadraticCurveTo(x + 7, by - 10, x + 6, by - 4);
      g.quadraticCurveTo(x + 9, by, x + 4, by); g.lineTo(x - 6, by); g.quadraticCurveTo(x - 7, by - 4, x - 6, top); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = shadow; g.lineWidth = 1; [-2, 1, 4].forEach(d => { g.beginPath(); g.moveTo(x + d, by - 2.5); g.lineTo(x + d, by); g.stroke(); }); g.strokeStyle = OUT; g.lineWidth = 2; };
    // far legs first, a little darker
    leg(sx + 18, by - 24, far); leg(sx + 50, by - 22, far);
    // the body: high rump at the back, the back slopes down to the shoulders, a heavy belly
    const body = () => { g.beginPath(); g.moveTo(sx + 6, by - 30); g.quadraticCurveTo(sx + 6, by - 46, sx + 22, by - 46); g.quadraticCurveTo(sx + 40, by - 45, sx + 52, by - 40);
      g.quadraticCurveTo(sx + 60, by - 37, sx + 60, by - 28); g.quadraticCurveTo(sx + 58, by - 18, sx + 46, by - 18); g.quadraticCurveTo(sx + 30, by - 15, sx + 14, by - 19);
      g.quadraticCurveTo(sx + 6, by - 21, sx + 6, by - 30); g.closePath(); };
    g.fillStyle = fur; body(); g.fill();
    g.save(); body(); g.clip(); g.fillStyle = shadow; g.beginPath(); g.ellipse(sx + 32, by - 16, 30, 7, 0, 0, 7); g.fill(); g.restore();
    body(); g.stroke();
    // a little tail
    g.fillStyle = fur; g.beginPath(); g.ellipse(sx + 6, by - 36, 3, 2.5, 0, 0, 7); g.fill(); g.stroke();
    // near legs
    leg(sx + 13, by - 26, fur); leg(sx + 45, by - 26, fur);
    // the long neck and the head, held a little low and forward
    g.fillStyle = fur; g.beginPath(); g.moveTo(sx + 50, by - 41); g.quadraticCurveTo(sx + 62, by - 44, sx + 70, by - 38); g.lineTo(sx + 70, by - 28); g.quadraticCurveTo(sx + 62, by - 26, sx + 56, by - 26); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(sx + 52, by - 41); g.quadraticCurveTo(sx + 62, by - 44, sx + 68, by - 40); g.stroke();
    g.beginPath(); g.moveTo(sx + 66, by - 40); g.quadraticCurveTo(sx + 72, by - 44, sx + 78, by - 40); g.quadraticCurveTo(sx + 86, by - 36, sx + 88, by - 33);
    g.quadraticCurveTo(sx + 89, by - 29, sx + 85, by - 28); g.quadraticCurveTo(sx + 76, by - 26, sx + 68, by - 28); g.quadraticCurveTo(sx + 64, by - 33, sx + 66, by - 40); g.closePath(); g.fill(); g.stroke();
    // ear, eye, nose, mouth
    g.beginPath(); g.arc(sx + 70, by - 42, 3, Math.PI * .9, Math.PI * 2.1); g.fill(); g.stroke();
    g.fillStyle = "#1d1d26"; g.beginPath(); g.arc(sx + 77, by - 36.5, 1.5, 0, 7); g.fill();
    g.beginPath(); g.ellipse(sx + 87, by - 32, 2.6, 2, 0, 0, 7); g.fill();
    g.strokeStyle = "#1d1d26"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(sx + 86, by - 29); g.quadraticCurveTo(sx + 82, by - 28, sx + 79, by - 29); g.stroke();
    g.strokeStyle = OUT; g.lineWidth = 2;
  } else if (kind === "walrus") {
    // a walrus resting on the ice, with long tusks and a moustache
    shadowAt(px + 26, by, 30);
    g.fillStyle = "#8a5a44"; g.beginPath(); g.moveTo(px, by); g.quadraticCurveTo(px + 2, by - 30, px + 30, by - 34); g.quadraticCurveTo(px + 52, by - 34, px + 54, by); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#a8745a"; g.beginPath(); g.ellipse(px + 18, by - 24, 10, 4, -.3, 0, 7); g.fill();
    g.fillStyle = "#6a4232"; g.beginPath(); g.ellipse(px + 4, by - 3, 9, 4, .3, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#c89a7a"; g.beginPath(); g.ellipse(px + 46, by - 22, 7, 5, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#fff8e8"; g.beginPath(); g.moveTo(px + 42, by - 18); g.lineTo(px + 43, by - 4); g.lineTo(px + 45, by - 18); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(px + 48, by - 18); g.lineTo(px + 49, by - 4); g.lineTo(px + 51, by - 18); g.fill(); g.stroke();
    g.fillStyle = "#1d1d26"; g.fillRect(px + 40, by - 32, 2, 2); g.fillRect(px + 49, by - 32, 2, 2);
  } else if (kind === "muskox") {
    // a musk ox: a shaggy brown blanket with horns
    shadowAt(px + 26, by, 28);
    g.fillStyle = "#3a2a1e"; [[10], [18], [34], [42]].forEach(([dx]) => g.fillRect(px + dx, by - 12, 5, 12));
    g.fillStyle = "#5a4030"; g.beginPath(); g.moveTo(px + 2, by - 8); g.quadraticCurveTo(px, by - 38, px + 26, by - 40); g.quadraticCurveTo(px + 50, by - 40, px + 50, by - 8);
    for (let i = 0; i <= 8; i++) g.lineTo(px + 50 - i * 6, by - 8 + (i % 2) * 4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#7a5a40"; g.beginPath(); g.ellipse(px + 20, by - 34, 14, 4, 0, 0, 7); g.fill();
    g.fillStyle = "#4a3426"; g.beginPath(); rp(px + 44, by - 30, 14, 16, 5); g.fill(); g.stroke();
    g.strokeStyle = "#e8dcc4"; g.lineWidth = 3; g.beginPath(); g.moveTo(px + 46, by - 30); g.quadraticCurveTo(px + 38, by - 26, px + 44, by - 18); g.moveTo(px + 56, by - 30); g.quadraticCurveTo(px + 62, by - 26, px + 58, by - 18); g.stroke();
    g.strokeStyle = OUT; g.lineWidth = 2;
    g.fillStyle = "#1d1d26"; g.fillRect(px + 48, by - 24, 2, 2); g.fillRect(px + 53, by - 24, 2, 2);
  } else if (kind === "cow") {
    // A cow in the field, facing right. In the Netherlands mostly a black-and-white Holstein, now and then a red-and-white
    // one; in the Dolomites a brown Alpine cow with a bell. The patches are clipped to the body, so they follow its shape.
    const alp = L && L.d && L.d.scene === "dolomiti", red = !alp && H > .72;
    const hide = alp ? "#9a6a44" : "#f7f5ef", spot = red ? "#9a3f26" : "#22222a", hoof = "#3a3036", sx = px - 4;
    shadowAt(sx + 30, by, 30);
    // legs (far pair a little darker), with knees and hooves
    const leg = (x, far, k) => { g.lineWidth = 1.4; g.fillStyle = far ? shade(hide, -.14) : hide; g.beginPath(); g.moveTo(x - 4, by - 21); g.lineTo(x + 4, by - 21); g.lineTo(x + 3.5 + k, by - 10); g.lineTo(x + 3, by - 3); g.lineTo(x - 3, by - 3); g.lineTo(x - 3.5 + k, by - 10); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = hoof; g.beginPath(); rp(x - 3.5, by - 4.5, 7, 4.5, 1.5); g.fill(); g.lineWidth = 2; };
    leg(sx + 14, true, -1); leg(sx + 40, true, 1);
    // tail with a tuft
    g.strokeStyle = shade(hide, -.25); g.lineWidth = 2; g.beginPath(); g.moveTo(sx + 5, by - 33); g.quadraticCurveTo(sx - 2, by - 26, sx + 1, by - 13); g.stroke();
    g.fillStyle = alp ? "#5a3a22" : spot; g.beginPath(); g.ellipse(sx + 1, by - 11, 2.5, 4, 0, 0, 7); g.fill();
    g.strokeStyle = OUT; g.lineWidth = 2;
    // the body: a straight back with hip bones, a round belly
    const body = () => { g.beginPath(); g.moveTo(sx + 6, by - 34); g.quadraticCurveTo(sx + 9, by - 39, sx + 14, by - 37); g.quadraticCurveTo(sx + 30, by - 35, sx + 46, by - 38);
      g.quadraticCurveTo(sx + 52, by - 37, sx + 52, by - 30); g.quadraticCurveTo(sx + 52, by - 20, sx + 44, by - 19); g.quadraticCurveTo(sx + 28, by - 15, sx + 12, by - 19);
      g.quadraticCurveTo(sx + 3, by - 21, sx + 4, by - 28); g.closePath(); };
    g.fillStyle = hide; body(); g.fill();
    if (!alp) { g.save(); body(); g.clip(); g.fillStyle = spot;
      [[14, -32, 9, 7, .4], [33, -33, 8, 5, -.3], [27, -21, 7, 4, .2], [47, -27, 5, 6, 0], [6, -24, 4, 5, .5]].forEach(([dx, dy, rx, ry, a], i) => {
        if (red && i === 4) return; g.beginPath(); g.ellipse(sx + dx + (H - .5) * 4, by + dy, rx, ry, a, 0, 7); g.fill(); });
      g.restore(); }
    else { g.fillStyle = "#c79a70"; g.beginPath(); g.ellipse(sx + 28, by - 20, 14, 3, 0, 0, 7); g.fill(); }
    g.strokeStyle = OUT; body(); g.stroke();
    // udder
    g.lineWidth = 1.4; g.fillStyle = "#f2b6b0"; g.beginPath(); g.ellipse(sx + 18, by - 17.5, 3.6, 2.4, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = 2;
    // near legs, in front of the body
    leg(sx + 10, false, -1); leg(sx + 44, false, 1);
    // the head: neck, a long face, ears, short horns, a pink muzzle
    g.fillStyle = hide; g.beginPath(); g.moveTo(sx + 46, by - 37); g.quadraticCurveTo(sx + 54, by - 42, sx + 58, by - 41); g.lineTo(sx + 56, by - 27); g.quadraticCurveTo(sx + 51, by - 26, sx + 48, by - 28); g.closePath(); g.fill();
    g.strokeStyle = "#d8cfb8"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(sx + 56, by - 44); g.quadraticCurveTo(sx + 55, by - 49, sx + 52, by - 50); g.moveTo(sx + 61, by - 44); g.quadraticCurveTo(sx + 63, by - 49, sx + 66, by - 50); g.stroke();
    g.strokeStyle = OUT; g.lineWidth = 2;
    g.fillStyle = hide; g.beginPath(); g.ellipse(sx + 52, by - 41, 5, 2.6, -.3, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(sx + 54, by - 45); g.quadraticCurveTo(sx + 59, by - 47, sx + 64, by - 44); g.quadraticCurveTo(sx + 67, by - 36, sx + 67, by - 29); g.lineTo(sx + 57, by - 28); g.quadraticCurveTo(sx + 53, by - 37, sx + 54, by - 45); g.closePath(); g.fill(); g.stroke();
    if (!alp && !red) { g.fillStyle = spot; g.beginPath(); g.ellipse(sx + 57.5, by - 41, 3.5, 3, .3, 0, 7); g.fill(); }
    g.fillStyle = "#f0b4ac"; g.beginPath(); rp(sx + 56, by - 33, 12, 7, 3.5); g.fill(); g.stroke();
    g.fillStyle = "#8a4a4a"; g.fillRect(sx + 60, by - 31, 1.6, 1.6); g.fillRect(sx + 64, by - 31, 1.6, 1.6);
    g.fillStyle = "#1d1d26"; g.beginPath(); g.arc(sx + 63, by - 39, 1.6, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.fillRect(sx + 63, by - 40, .8, .8);
    // an Alpine cow wears a bell
    if (alp) { g.strokeStyle = "#7a3a2a"; g.lineWidth = 3; g.beginPath(); g.moveTo(sx + 52, by - 29); g.lineTo(sx + 56, by - 27); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
      g.fillStyle = "#e0b24a"; g.beginPath(); g.moveTo(sx + 51, by - 27); g.lineTo(sx + 57, by - 27); g.lineTo(sx + 58, by - 20); g.lineTo(sx + 50, by - 20); g.closePath(); g.fill(); g.stroke(); }
  } else if (kind === "clogs") {
    // a giant pair of wooden clogs: a classic photo spot
    shadowAt(px + 30, by, 34);
    [[0, "#f2c230"], [30, "#f2c230"]].forEach(([dx, c]) => {
      g.fillStyle = c; g.beginPath(); g.moveTo(px + dx, by - 4); g.quadraticCurveTo(px + dx - 2, by - 26, px + dx + 8, by - 28); g.lineTo(px + dx + 18, by - 28);
      g.quadraticCurveTo(px + dx + 24, by - 16, px + dx + 30, by - 12); g.quadraticCurveTo(px + dx + 36, by - 8, px + dx + 30, by); g.lineTo(px + dx + 4, by); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#3a2a1a"; g.beginPath(); g.ellipse(px + dx + 11, by - 26, 6, 2.5, 0, 0, 7); g.fill();
      g.fillStyle = "#d8232a"; g.beginPath(); g.arc(px + dx + 20, by - 12, 3, 0, 7); g.fill();
    });
  } else if (kind === "tulips") {
    // tulips in a wooden crate (from the greenhouse: it's winter)
    shadowAt(px + 22, by, 24);
    for (let i = 0; i < 7; i++) {
      const tx = px + 4 + i * 6, ty = by - 30 - (i % 2) * 6;
      g.strokeStyle = "#3a7a3a"; g.lineWidth = 2; g.beginPath(); g.moveTo(tx, by - 14); g.lineTo(tx, ty); g.stroke();
      g.fillStyle = ["#e8323a", "#f2c230", "#e85aa0", "#f08a2a"][i % 4]; g.beginPath(); g.moveTo(tx - 4, ty); g.lineTo(tx - 4, ty - 7); g.lineTo(tx - 1.5, ty - 4); g.lineTo(tx, ty - 8); g.lineTo(tx + 1.5, ty - 4); g.lineTo(tx + 4, ty - 7); g.lineTo(tx + 4, ty); g.closePath(); g.fill();
    }
    g.strokeStyle = OUT; g.lineWidth = 2; g.fillStyle = "#a87a4a"; g.fillRect(px, by - 16, 46, 16); g.strokeRect(px, by - 16, 46, 16);
    g.fillStyle = "#8a5a32"; g.fillRect(px, by - 9, 46, 2);
  } else if (kind === "cheese") {
    // a stack of Gouda cheese wheels on a wooden barrow
    shadowAt(px + 28, by, 34);
    g.fillStyle = "#8a5a32"; g.fillRect(px, by - 10, 58, 6); g.strokeRect(px, by - 10, 58, 6);
    g.fillStyle = "#3a2a1a"; g.beginPath(); g.arc(px + 10, by - 3, 4, 0, 7); g.arc(px + 48, by - 3, 4, 0, 7); g.fill();
    [[4, 0], [30, 0], [17, 1]].forEach(([dx, row]) => { const cy = by - 18 - row * 14; g.fillStyle = "#f2b630"; g.beginPath(); g.ellipse(px + dx + 12, cy, 13, 8, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#f8d060"; g.beginPath(); g.ellipse(px + dx + 12, cy - 3, 11, 4, 0, 0, 7); g.fill(); });
  } else if (kind === "bike") {
    // a Dutch bike (upright, with a crate on the front)
    const c = ["#1d1d26", "#2e5a9a", "#c43a3a", "#f4f1ea"][Math.floor(H * 4)];
    g.strokeStyle = "#2a2f3c"; g.lineWidth = 2.5; [px + 8, px + 44].forEach(cx => { g.beginPath(); g.arc(cx, by - 11, 11, 0, 7); g.stroke(); });
    g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(px + 8, by - 11); g.lineTo(px + 22, by - 11); g.lineTo(px + 18, by - 30); g.moveTo(px + 22, by - 11); g.lineTo(px + 38, by - 28); g.lineTo(px + 44, by - 11); g.moveTo(px + 18, by - 26); g.lineTo(px + 38, by - 26); g.stroke();
    g.strokeStyle = "#2a2f3c"; g.lineWidth = 2; g.beginPath(); g.moveTo(px + 38, by - 28); g.lineTo(px + 36, by - 36); g.lineTo(px + 30, by - 38); g.stroke();
    g.fillStyle = "#3a2a1a"; g.fillRect(px + 13, by - 33, 10, 3);
    g.strokeStyle = OUT; g.lineWidth = 2; g.fillStyle = "#a87a4a"; g.fillRect(px + 40, by - 40, 14, 10); g.strokeRect(px + 40, by - 40, 14, 10);
  } else if (kind === "thatch") {
    // a farmhouse with a thatched roof (Giethoorn), with a little bridge to the door
    shadowAt(px + 48, by, 56);
    g.fillStyle = "#8a4a32"; g.fillRect(px, by - 40, 96, 40); g.strokeRect(px, by - 40, 96, 40);
    g.fillStyle = "#a07a42"; g.beginPath(); g.moveTo(px - 10, by - 36); g.quadraticCurveTo(px + 48, by - 112, px + 106, by - 36); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#f4f8ff"; g.beginPath(); g.moveTo(px - 10, by - 36); g.quadraticCurveTo(px + 48, by - 112, px + 106, by - 36); g.quadraticCurveTo(px + 48, by - 98, px - 10, by - 36); g.fill();
    g.fillStyle = "#2a5a3a"; g.fillRect(px + 40, by - 30, 16, 30); g.strokeRect(px + 40, by - 30, 16, 30);
    [[px + 10, by - 30], [px + 70, by - 30]].forEach(([wx, wy]) => { g.fillStyle = "#f4f1ea"; g.fillRect(wx - 2, wy - 2, 18, 18); g.fillStyle = "#ffd88a"; g.fillRect(wx, wy, 14, 14); });
  } else if (kind === "willow") {
    // a pollard willow by the ditch: a short thick trunk with a crown of thin branches
    shadowAt(px + 16, by, 16);
    g.fillStyle = "#5a4a3a"; g.beginPath(); g.moveTo(px + 8, by); g.lineTo(px + 10, by - 50); g.lineTo(px + 24, by - 50); g.lineTo(px + 26, by); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "#6a5a48"; g.lineWidth = 1.5;
    for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i - 6.5) * .16; g.beginPath(); g.moveTo(px + 17, by - 50); g.quadraticCurveTo(px + 17 + Math.cos(a) * 20, by - 50 + Math.sin(a) * 30, px + 17 + Math.cos(a) * 34, by - 50 + Math.sin(a) * 44); g.stroke(); }
    g.strokeStyle = OUT; g.lineWidth = 2; g.fillStyle = "#f4f8ff"; g.fillRect(px + 9, by - 52, 16, 3);
  } else if (kind === "dune") {
    // a dune with marram grass
    g.fillStyle = "#e6d4a8"; g.beginPath(); g.moveTo(px - 30, by); g.quadraticCurveTo(px + 24, by - 60, px + 80, by); g.closePath(); g.fill();
    g.fillStyle = "#f4f8ff"; g.beginPath(); g.moveTo(px - 10, by - 18); g.quadraticCurveTo(px + 24, by - 52, px + 60, by - 18); g.quadraticCurveTo(px + 24, by - 40, px - 10, by - 18); g.fill();
    g.strokeStyle = "#8a9a4a"; g.lineWidth = 1.5; for (let i = 0; i < 16; i++) { const gx = px - 10 + i * 6, gy = by - 6 - Math.sin(i / 16 * Math.PI) * 44; g.beginPath(); g.moveTo(gx, gy + 6); g.lineTo(gx + 4, gy - 8); g.moveTo(gx, gy + 6); g.lineTo(gx - 3, gy - 6); g.stroke(); }
    g.strokeStyle = OUT; g.lineWidth = 2;
  } else if (kind === "lighthouse") {
    // a red-and-white lighthouse with a turning light
    const w = 34, h = 190;
    shadowAt(px + w / 2, by, 30);
    g.save(); g.beginPath(); g.moveTo(px, by); g.lineTo(px + 6, by - h); g.lineTo(px + w - 6, by - h); g.lineTo(px + w, by); g.closePath(); g.clip();
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#f4f1ea" : "#c8323a"; g.fillRect(px - 2, by - (i + 1) * h / 6, w + 4, h / 6); }
    g.restore();
    g.beginPath(); g.moveTo(px, by); g.lineTo(px + 6, by - h); g.lineTo(px + w - 6, by - h); g.lineTo(px + w, by); g.closePath(); g.stroke();
    g.fillStyle = "#2a2f3c"; g.fillRect(px + 2, by - h - 6, w - 4, 6); g.fillStyle = "#ffe8a0"; g.fillRect(px + 8, by - h - 26, w - 16, 20); g.strokeRect(px + 8, by - h - 26, w - 16, 20);
    g.fillStyle = "#c8323a"; g.beginPath(); g.moveTo(px + 4, by - h - 26); g.lineTo(px + w / 2, by - h - 40); g.lineTo(px + w - 4, by - h - 26); g.closePath(); g.fill(); g.stroke();
    const a = frame * .03, beam = g.createLinearGradient(px + w / 2, 0, px + w / 2 + Math.cos(a) * 200, 0);
    beam.addColorStop(0, "rgba(255,240,170,.55)"); beam.addColorStop(1, "rgba(255,240,170,0)");
    g.fillStyle = beam; g.beginPath(); g.moveTo(px + w / 2, by - h - 16); g.lineTo(px + w / 2 + Math.cos(a) * 200, by - h - 16 - 24); g.lineTo(px + w / 2 + Math.cos(a) * 200, by - h - 16 + 24); g.closePath(); g.fill();
  } else if (kind === "candycane") {
    // a candy-cane pole, red and white
    g.lineWidth = 9; g.strokeStyle = OUT; g.beginPath(); g.moveTo(px + 16, by); g.lineTo(px + 16, by - 64); g.arc(px + 26, by - 64, 10, Math.PI, 0); g.stroke();
    g.lineWidth = 6; g.strokeStyle = "#f8f4ec"; g.stroke();
    g.strokeStyle = "#d8232a"; g.lineWidth = 6; g.setLineDash([6, 6]); g.stroke(); g.setLineDash([]);
    g.lineWidth = 2; g.strokeStyle = OUT;
  } else if (kind === "presents") {
    shadowAt(px + 22, by, 26);
    [[0, 22, 20, "#d8232a", "#ffd25e"], [24, 18, 16, "#2a9a4a", "#ffffff"], [8, 14, 14, "#1e5aa8", "#ff9b45"]].forEach(([dx, w, h, c, rib], i) => {
      const yy = by - h - (i === 2 ? 20 : 0);
      g.fillStyle = c; g.fillRect(px + dx, yy, w, h); g.strokeRect(px + dx, yy, w, h);
      g.fillStyle = rib; g.fillRect(px + dx + w / 2 - 2, yy, 4, h); g.fillRect(px + dx, yy + h / 2 - 2, w, 4);
      g.beginPath(); g.ellipse(px + dx + w / 2 - 4, yy - 2, 4, 2.5, -.4, 0, 7); g.ellipse(px + dx + w / 2 + 4, yy - 2, 4, 2.5, .4, 0, 7); g.fill();
    });
  } else if (kind === "igloo") {
    shadowAt(px + 30, by, 40);
    g.fillStyle = "#f4f8ff"; g.beginPath(); g.arc(px + 30, by, 38, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "#b9cde6"; g.lineWidth = 1.5;
    for (let r = 1; r < 4; r++) { const yy = by - r * 10; const hw = Math.sqrt(38 * 38 - (r * 10) ** 2); g.beginPath(); g.moveTo(px + 30 - hw, yy); g.lineTo(px + 30 + hw, yy); g.stroke(); }
    g.strokeStyle = OUT; g.lineWidth = 2;
    g.fillStyle = "#24324a"; g.beginPath(); g.arc(px + 52, by, 12, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,210,120,.5)"; g.beginPath(); g.arc(px + 52, by, 8, Math.PI, 0); g.fill();
  } else if (kind === "sleigh") {
    shadowAt(px + 30, by, 40);
    g.strokeStyle = "#e8c45a"; g.lineWidth = 3; g.beginPath(); g.moveTo(px - 4, by - 3); g.lineTo(px + 58, by - 3); g.quadraticCurveTo(px + 70, by - 3, px + 66, by - 14); g.stroke();
    g.strokeStyle = OUT; g.lineWidth = 2;
    g.fillStyle = "#b8232a"; g.beginPath(); g.moveTo(px, by - 10); g.lineTo(px + 52, by - 10); g.quadraticCurveTo(px + 62, by - 22, px + 56, by - 38); g.lineTo(px + 44, by - 30); g.lineTo(px + 8, by - 30); g.quadraticCurveTo(px - 4, by - 40, px, by - 10); g.fill(); g.stroke();
    g.fillStyle = "#e8c45a"; g.fillRect(px + 6, by - 22, 42, 3);
    [["#2a9a4a", 10], ["#1e5aa8", 24], ["#ffd25e", 36]].forEach(([c, dx]) => { g.fillStyle = c; g.fillRect(px + dx, by - 42, 12, 12); g.strokeRect(px + dx, by - 42, 12, 12); });
  } else if (kind === "chalet") {
    // an Alpine chalet: wooden walls, a wide snowy roof and a balcony
    shadowAt(px + 50, by, 60);
    g.fillStyle = "#f1ece0"; g.fillRect(px, by - 44, 100, 44); g.strokeRect(px, by - 44, 100, 44);
    g.fillStyle = "#8a5a34"; g.fillRect(px, by - 96, 100, 52); g.strokeRect(px, by - 96, 100, 52);
    g.fillStyle = "#6e4426"; for (let yy = by - 90; yy < by - 44; yy += 8) g.fillRect(px, yy, 100, 1.5);
    g.fillStyle = "#4a2f22"; g.beginPath(); g.moveTo(px - 16, by - 92); g.lineTo(px + 50, by - 132); g.lineTo(px + 116, by - 92); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#f4f8ff"; g.beginPath(); g.moveTo(px - 16, by - 92); g.lineTo(px + 50, by - 132); g.lineTo(px + 116, by - 92); g.lineTo(px + 106, by - 96); g.lineTo(px + 50, by - 126); g.lineTo(px - 6, by - 96); g.closePath(); g.fill();
    g.fillStyle = "#5a3a22"; g.fillRect(px - 4, by - 58, 108, 5); for (let xx = px; xx < px + 100; xx += 8) g.fillRect(xx, by - 70, 3, 12); g.fillRect(px - 4, by - 72, 108, 3);
    g.fillStyle = "#d8423a"; for (let xx = px + 6; xx < px + 96; xx += 14) { g.beginPath(); g.arc(xx, by - 74, 3, 0, 7); g.fill(); }
    [[px + 12, by - 36], [px + 70, by - 36], [px + 20, by - 88], [px + 62, by - 88]].forEach(([wx, wy]) => { g.fillStyle = "#ffd88a"; g.fillRect(wx, wy, 18, 14); g.strokeRect(wx, wy, 18, 14); g.fillStyle = "#3a5a2a"; g.fillRect(wx - 5, wy, 4, 14); g.fillRect(wx + 19, wy, 4, 14); });
    g.fillStyle = "#6e4426"; g.fillRect(px + 40, by - 30, 18, 30); g.strokeRect(px + 40, by - 30, 18, 30);
  } else if (kind === "skis") {
    // skis and poles stuck in the snow
    [[0, "#d8423a"], [9, "#1e5aa8"]].forEach(([dx, c]) => { g.fillStyle = c; g.save(); g.translate(px + 12 + dx, by); g.rotate(-.08 + dx * .012); g.beginPath(); rp(-3, -62, 6, 62, 3); g.fill(); g.stroke(); g.restore(); });
    g.strokeStyle = "#3a3f4b"; g.lineWidth = 2; [[30, .12], [36, .2]].forEach(([dx, a]) => { g.beginPath(); g.moveTo(px + dx, by); g.lineTo(px + dx + Math.sin(a) * 56, by - 56); g.stroke(); });
    g.strokeStyle = OUT; g.fillStyle = "#f4f8ff"; g.beginPath(); g.ellipse(px + 22, by - 2, 22, 4, 0, 0, 7); g.fill();
  } else if (kind === "rorbu") {
    // a red Norwegian cabin with a turf roof under the snow
    shadowAt(px + 44, by, 52);
    g.fillStyle = "#b2322a"; g.fillRect(px, by - 54, 88, 54); g.strokeRect(px, by - 54, 88, 54);
    g.fillStyle = "#952820"; for (let xx = px + 6; xx < px + 88; xx += 8) g.fillRect(xx, by - 54, 1.5, 54);
    g.fillStyle = "#4a3a2a"; g.beginPath(); g.moveTo(px - 10, by - 50); g.lineTo(px + 44, by - 82); g.lineTo(px + 98, by - 50); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#f4f8ff"; g.beginPath(); g.moveTo(px - 10, by - 50); g.lineTo(px + 44, by - 82); g.lineTo(px + 98, by - 50); g.lineTo(px + 90, by - 54); g.lineTo(px + 44, by - 76); g.lineTo(px - 2, by - 54); g.closePath(); g.fill();
    [[px + 10, by - 40], [px + 62, by - 40]].forEach(([wx, wy]) => { g.fillStyle = "#f8f4ec"; g.fillRect(wx - 2, wy - 2, 20, 18); g.fillStyle = "#ffd27a"; g.fillRect(wx, wy, 16, 14); g.strokeRect(wx, wy, 16, 14); g.fillStyle = "#f8f4ec"; g.fillRect(wx + 7, wy, 2, 14); g.fillRect(wx, wy + 6, 16, 2); });
    g.fillStyle = "#f8f4ec"; g.fillRect(px + 34, by - 32, 20, 32); g.fillStyle = "#3a5a7a"; g.fillRect(px + 36, by - 30, 16, 30); g.strokeRect(px + 34, by - 32, 20, 32);
    g.fillStyle = "#ffe08a"; star(px + 44, by - 62, 6);
  } else if (kind === "kicksled") {
    // a Norwegian kicksled: a little chair on long runners
    g.strokeStyle = "#3a3f4b"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(px - 6, by - 2); g.lineTo(px + 52, by - 2); g.quadraticCurveTo(px + 60, by - 2, px + 58, by - 8); g.stroke();
    g.beginPath(); g.moveTo(px + 6, by - 2); g.lineTo(px + 6, by - 46); g.lineTo(px + 14, by - 52); g.moveTo(px + 30, by - 2); g.lineTo(px + 30, by - 20); g.stroke();
    g.strokeStyle = OUT; g.lineWidth = 2; g.fillStyle = "#b2322a"; g.fillRect(px + 6, by - 24, 26, 5); g.strokeRect(px + 6, by - 24, 26, 5); g.fillRect(px + 6, by - 40, 5, 18); g.strokeRect(px + 6, by - 40, 5, 18);
  } else if (kind === "stave") {
    // a stave church: dark wood, stacked roofs and dragon heads
    const w = 120, top = by - 120;
    shadowAt(px + w / 2, by, 70);
    g.fillStyle = "#4a3020"; g.fillRect(px, top + 40, w, 80); g.strokeRect(px, top + 40, w, 80);
    g.fillStyle = "#3a2418"; for (let xx = px + 6; xx < px + w; xx += 9) g.fillRect(xx, top + 40, 2, 80);
    [[0, 40, 1], [16, 10, .75], [34, -18, .45]].forEach(([inset, y, s]) => {
      g.fillStyle = "#2e1e14"; g.beginPath(); g.moveTo(px + inset - 10, top + y + 6); g.lineTo(px + w / 2, top + y - 34 * s); g.lineTo(px + w - inset + 10, top + y + 6); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#f4f8ff"; g.beginPath(); g.moveTo(px + inset - 10, top + y + 6); g.lineTo(px + w / 2, top + y - 34 * s); g.lineTo(px + w - inset + 10, top + y + 6); g.lineTo(px + w / 2, top + y - 26 * s); g.closePath(); g.fill();
    });
    g.strokeStyle = "#2e1e14"; g.lineWidth = 3; [[px + 24, top + 2, -1], [px + w - 24, top + 2, 1]].forEach(([dx, dy, d]) => { g.beginPath(); g.moveTo(dx, dy + 10); g.quadraticCurveTo(dx + d * 6, dy - 4, dx + d * 14, dy - 2); g.stroke(); });
    g.strokeStyle = OUT; g.lineWidth = 2;
    g.fillStyle = "#ffd88a"; g.beginPath(); rp(px + w / 2 - 12, by - 40, 24, 40, 10); g.fill(); g.stroke();
  } else if (kind === "tree") {
    shadowAt(px + 16, by, 26);
    g.fillStyle = "#4a2e18"; g.beginPath(); g.moveTo(px + 9, by); g.lineTo(px + 13, by - 70); g.lineTo(px + 20, by - 70); g.lineTo(px + 24, by); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#6b4426"; g.fillRect(px + 15, by - 60, 3, 56);
    g.strokeStyle = "#4a2e18"; g.lineWidth = 4; g.beginPath(); g.moveTo(px + 16, by - 55); g.lineTo(px - 4, by - 80); g.moveTo(px + 17, by - 60); g.lineTo(px + 38, by - 86); g.stroke();
    const cols = H < .5 ? ["#e0862e", "#f2b53c", "#c9562b"] : ["#d24a2a", "#e98a2e", "#f4c44a"];
    const bl = [[16, -100, 30], [-6, -84, 22], [38, -88, 22], [2, -118, 22], [30, -116, 22], [16, -76, 20]];
    g.fillStyle = OUT; bl.forEach(([dx, dy, r]) => { g.beginPath(); g.arc(px + dx, by + dy, r + 2.5, 0, 7); g.fill(); });
    bl.forEach(([dx, dy, r], i) => { g.fillStyle = cols[i % 3]; g.beginPath(); g.arc(px + dx, by + dy, r, 0, 7); g.fill(); });
    g.fillStyle = "rgba(255,255,255,.22)"; bl.forEach(([dx, dy, r]) => { g.beginPath(); g.arc(px + dx - r * .3, by + dy - r * .35, r * .35, 0, 7); g.fill(); });
    g.fillStyle = "rgba(90,30,10,.25)"; bl.forEach(([dx, dy, r]) => { g.beginPath(); g.arc(px + dx + r * .3, by + dy + r * .4, r * .4, 0, 7); g.fill(); });
  } else if (kind === "pine") {
    shadowAt(px + 16, by, 22);
    pineShape(px + 16, by, 110 + H * 30, "#24543f", "#1b4332", theme === "sneeuw" ? "#f4f8ff" : null, OUT);
  } else if (kind === "redhouse") {
    // a Falu-red cottage with white corners, white windows and a small Swedish flag
    shadowAt(px + 40, by, 46);
    g.fillStyle = "#a8322a"; g.fillRect(px, by - 54, 80, 54); g.strokeRect(px, by - 54, 80, 54);
    g.fillStyle = "#93291f"; for (let i = 1; i < 8; i++) g.fillRect(px + i * 10, by - 54, 1.5, 54);
    g.fillStyle = "#f4f1ea"; g.fillRect(px, by - 54, 5, 54); g.fillRect(px + 75, by - 54, 5, 54);
    g.fillStyle = "#3a3a40"; g.beginPath(); g.moveTo(px - 8, by - 54); g.lineTo(px + 40, by - 82); g.lineTo(px + 88, by - 54); g.closePath(); g.fill(); g.stroke();
    [[12], [56]].forEach(([dx]) => { g.fillStyle = "#f4f1ea"; g.fillRect(px + dx - 2, by - 44, 16, 18); g.fillStyle = "#9ad0f0"; g.fillRect(px + dx, by - 42, 5, 6); g.fillRect(px + dx + 7, by - 42, 5, 6); g.fillRect(px + dx, by - 34, 5, 6); g.fillRect(px + dx + 7, by - 34, 5, 6); });
    g.fillStyle = "#f4f1ea"; g.fillRect(px + 33, by - 28, 14, 28); g.strokeRect(px + 33, by - 28, 14, 28);
    g.fillStyle = "#e8e4dc"; g.fillRect(px + 92, by - 76, 2.5, 76);
    const w = Math.sin(frame / 10) * 1.5; g.fillStyle = "#006aa7"; g.fillRect(px + 94, by - 76 + w, 16, 10); g.fillStyle = "#fecc02"; g.fillRect(px + 99, by - 76 + w, 3, 10); g.fillRect(px + 94, by - 72.5 + w, 16, 3);
  } else if (kind === "birch") {
    // a birch: white trunk with black marks, bright green leaves
    g.fillStyle = "#f4f1ea"; g.fillRect(px + 14, by - 96, 7, 96); g.strokeRect(px + 14, by - 96, 7, 96);
    g.fillStyle = "#2a2a2a"; for (let i = 0; i < 9; i++) g.fillRect(px + 14 + (i % 2) * 2, by - 88 + i * 10, 3 + (i % 3), 2);
    [[17, -112, 22, 26, "#5a9a3a"], [6, -100, 14, 16, "#6aa84a"], [30, -98, 14, 16, "#6aa84a"], [17, -122, 14, 14, "#8ac85a"]].forEach(([dx, dy, rx, ry, c]) => { g.fillStyle = c; g.beginPath(); g.ellipse(px + dx, by + dy, rx, ry, 0, 0, 7); g.fill(); });
  } else if (kind === "dalahorse") {
    // a big red Dala horse with its painted harness
    shadowAt(px + 20, by, 22);
    g.fillStyle = "#6b4528"; g.fillRect(px + 2, by - 6, 38, 6); g.strokeRect(px + 2, by - 6, 38, 6);
    g.fillStyle = "#c8232a"; g.beginPath(); g.moveTo(px + 6, by - 6); g.lineTo(px + 8, by - 26); g.lineTo(px + 28, by - 26); g.lineTo(px + 32, by - 40); g.lineTo(px + 38, by - 44); g.lineTo(px + 42, by - 36); g.lineTo(px + 36, by - 30); g.lineTo(px + 34, by - 6); g.lineTo(px + 28, by - 6); g.lineTo(px + 27, by - 16); g.lineTo(px + 14, by - 16); g.lineTo(px + 13, by - 6); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "#2a5ab0"; g.lineWidth = 2; g.beginPath(); g.moveTo(px + 9, by - 20); g.quadraticCurveTo(px + 18, by - 14, px + 27, by - 20); g.stroke();
    g.strokeStyle = "#f5d23a"; g.beginPath(); g.moveTo(px + 30, by - 30); g.lineTo(px + 36, by - 38); g.stroke();
    g.fillStyle = "#f4f4f0"; [[12, -22], [18, -20], [24, -22]].forEach(([dx, dy]) => { g.beginPath(); g.arc(px + dx, by + dy, 1.6, 0, 7); g.fill(); });
    g.fillStyle = "#1d1d26"; g.beginPath(); g.arc(px + 37, by - 39, 1.3, 0, 7); g.fill();
    g.strokeStyle = OUT;
  } else if (kind === "moosedeco") {
    // a moose standing in the trees (scenery)
    shadowAt(px + 34, by, 36);
    g.fillStyle = "#3a2a1e"; [[12], [20], [44], [52]].forEach(([dx]) => { g.fillRect(px + dx, by - 34, 5, 34); });
    g.fillStyle = "#5a4030"; g.beginPath(); rp(px + 6, by - 62, 54, 30, 12); g.fill(); g.stroke();
    g.fillStyle = "#4a3426"; g.beginPath(); g.moveTo(px + 52, by - 58); g.lineTo(px + 66, by - 66); g.lineTo(px + 82, by - 54); g.lineTo(px + 80, by - 46); g.lineTo(px + 64, by - 48); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#c8a878"; g.beginPath(); g.moveTo(px + 60, by - 66); g.lineTo(px + 52, by - 82); g.lineTo(px + 58, by - 76); g.lineTo(px + 60, by - 86); g.lineTo(px + 64, by - 76); g.lineTo(px + 70, by - 84); g.lineTo(px + 68, by - 68); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#1d1d26"; g.fillRect(px + 70, by - 58, 2.5, 2.5);
  } else if (kind === "volvo") {
    // a classic boxy Volvo estate in dark blue
    shadowAt(px + 70, by, 70);
    g.fillStyle = "#24477a"; g.beginPath(); g.moveTo(px + 2, by - 12); g.lineTo(px + 2, by - 58); g.lineTo(px + 96, by - 58); g.lineTo(px + 112, by - 38); g.lineTo(px + 140, by - 36); g.lineTo(px + 142, by - 12); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#2a3542"; g.fillRect(px + 8, by - 53, 26, 14); g.fillRect(px + 38, by - 53, 26, 14); g.fillRect(px + 68, by - 53, 26, 14);
    g.fillStyle = "#c9ced6"; g.fillRect(px + 2, by - 22, 140, 4); g.fillRect(px + 128, by - 32, 14, 6);
    g.fillStyle = "#fff6d8"; g.fillRect(px + 134, by - 31, 7, 4); g.fillStyle = "#c4202a"; g.fillRect(px + 2, by - 40, 4, 12);
    [[30], [118]].forEach(([dx]) => { g.fillStyle = "#1c1c20"; g.beginPath(); g.arc(px + dx, by - 12, 12, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#c9ced6"; g.beginPath(); g.arc(px + dx, by - 12, 6, 0, 7); g.fill(); });
  } else if (kind === "scania") {
    // a Scania timber truck: a red cab and a load of logs from the forest
    shadowAt(px + 100, by, 100);
    g.fillStyle = "#3a3a40"; g.fillRect(px, by - 26, 196, 10);
    g.fillStyle = "#c4202a"; g.beginPath(); rp(px + 150, by - 76, 48, 56, 5); g.fill(); g.stroke();
    g.fillStyle = "#2a3542"; g.fillRect(px + 158, by - 70, 34, 18); g.fillStyle = "#e8e4dc"; g.fillRect(px + 186, by - 38, 12, 14);
    g.fillStyle = "#c9ced6"; g.fillRect(px + 196, by - 44, 3, 20);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - row; i++) { const cx = px + 30 + i * 30 + row * 15, cy = by - 38 - row * 22; g.fillStyle = "#8a5a32"; g.fillRect(cx - 28, cy - 11, 110 - i * 26 - row * 8, 22); g.fillStyle = "#d8b07a"; g.beginPath(); g.arc(cx - 28, cy, 11, 0, 7); g.fill(); g.stroke(); g.strokeStyle = "#a8743e"; g.beginPath(); g.arc(cx - 28, cy, 5, 0, 7); g.stroke(); g.strokeStyle = OUT; }
    g.fillStyle = "#3a3a40"; g.fillRect(px + 140, by - 96, 4, 76);
    [[30], [64], [170]].forEach(([dx]) => { g.fillStyle = "#1c1c20"; g.beginPath(); g.arc(px + dx, by - 12, 12, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#8a9099"; g.beginPath(); g.arc(px + dx, by - 12, 5, 0, 7); g.fill(); });
  } else if (kind === "maypole") {
    // the midsummer pole with leaves, flowers and two rings
    g.fillStyle = "#6b4528"; g.fillRect(px + 30, by - 150, 6, 150); g.fillRect(px + 8, by - 140, 50, 5);
    g.strokeStyle = "#4a8a3a"; g.lineWidth = 5; g.beginPath(); g.moveTo(px + 33, by - 150); g.lineTo(px + 33, by); g.stroke();
    [[14, -118], [52, -118]].forEach(([dx, dy]) => { g.strokeStyle = "#4a8a3a"; g.lineWidth = 4; g.beginPath(); g.arc(px + dx, by + dy, 12, 0, 7); g.stroke(); });
    g.strokeStyle = OUT; g.lineWidth = 2;
    for (let i = 0; i < 18; i++) { g.fillStyle = ["#f5d23a", "#f4f4f0", "#9a5ad8", "#e8423a", "#2a6ad8"][i % 5]; g.beginPath(); g.arc(px + 33 + (i % 2 ? 3 : -3), by - 146 + i * 8, 2.5, 0, 7); g.fill(); }
    g.fillStyle = "#006aa7"; g.fillRect(px + 36, by - 160, 14, 9); g.fillStyle = "#fecc02"; g.fillRect(px + 40, by - 160, 3, 9); g.fillRect(px + 36, by - 157, 14, 3);
  } else if (kind === "fika") {
    // a fika table: a checked cloth, cinnamon buns, a cake and a teapot (Paul and Laura drink tea)
    g.fillStyle = "#6b4528"; g.fillRect(px + 4, by - 26, 4, 26); g.fillRect(px + 56, by - 26, 4, 26);
    g.fillStyle = "#f4f4f0"; g.fillRect(px - 2, by - 32, 68, 8); g.strokeRect(px - 2, by - 32, 68, 8);
    g.fillStyle = "#3a7ad8"; for (let i = 0; i < 9; i++) if (i % 2) g.fillRect(px - 2 + i * 7.5, by - 32, 7.5, 8);
    [[10], [22]].forEach(([dx]) => { g.fillStyle = "#c8894a"; g.beginPath(); g.arc(px + dx, by - 36, 5, 0, 7); g.fill(); g.stroke(); g.strokeStyle = "#8a5a2a"; g.beginPath(); g.arc(px + dx, by - 36, 2.5, 0, 5); g.stroke(); g.strokeStyle = OUT; });
    g.fillStyle = "#8ac85a"; g.beginPath(); rp(px + 32, by - 46, 14, 14, 3); g.fill(); g.stroke(); g.fillStyle = "#ff9ab8"; g.beginPath(); g.arc(px + 39, by - 47, 2.5, 0, 7); g.fill();
    g.fillStyle = "#f4f1ea"; g.beginPath(); g.ellipse(px + 56, by - 40, 7, 7, 0, 0, 7); g.fill(); g.stroke(); g.fillRect(px + 62, by - 42, 5, 2);
  } else if (kind === "saab93") { drawSaab("93", px, by);
  } else if (kind === "saab900") { drawSaab("900", px, by);
  } else if (kind === "saab96") { drawSaab("96", px, by);
  } else if (kind === "legoset") {
    // Lego for the birthday boy: a little tower, "40" in bricks (Paul turns 40) and a Saab made of Lego
    g.fillStyle = "#2a9a4a"; g.fillRect(px - 4, by - 6, 120, 6); g.strokeRect(px - 4, by - 6, 120, 6);
    for (let r = 0; r < 7; r++) drawLegoBrick(px + 10, by - 12 - r * 11, LEGO_COLS[r % LEGO_COLS.length]);
    const four = [[0, 0], [0, 1], [0, 2], [1, 2], [2, 0], [2, 1], [2, 2], [2, 3], [2, 4]];
    const zero = [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2], [0, 3], [2, 3], [0, 4], [1, 4], [2, 4]];
    [[32, four], [62, zero]].forEach(([ox, digit]) => digit.forEach(([c, r]) => drawLegoBrick(px + ox + c * 9, by - 56 + r * 10, "#d8232a", 9)));
    g.save(); g.translate(px + 92, by - 6); g.scale(.22, .22); drawSaab("900", -72, 0, { tree: false, color: "#d8232a" }); g.restore();
  } else if (kind === "stall") {
    // kerstmarktkraam
    const names = L.d.stalls || T(["Mulled wine", "Waffles", "Chips", "Baubles", "Chocolate", "Pretzels"], ["Glühwein", "Wafels", "Frieten", "Kerstballen", "Chocolade", "Krakelingen"]), name = names[Math.floor(H * names.length)];
    shadowAt(px + 48, by, 50);
    g.fillStyle = "#7a4a26"; g.fillRect(px, by - 70, 96, 70); g.strokeRect(px, by - 70, 96, 70);
    g.fillStyle = "#6b3f20"; for (let x = px + 8; x < px + 96; x += 12) g.fillRect(x, by - 70, 2, 70);
    const warm = g.createLinearGradient(0, by - 56, 0, by - 26); warm.addColorStop(0, "#ffd88a"); warm.addColorStop(1, "#f0a050");
    g.fillStyle = warm; g.fillRect(px + 8, by - 56, 80, 28); g.strokeRect(px + 8, by - 56, 80, 28);
    g.fillStyle = "#5a3416"; g.fillRect(px + 4, by - 30, 88, 6); g.strokeRect(px + 4, by - 30, 88, 6);
    for (let i = 0; i < 5; i++) { g.fillStyle = ["#c43a3a", "#fff", "#e8b44a", "#59c28a", "#fff"][i]; g.beginPath(); g.arc(px + 18 + i * 15, by - 36, 4, 0, 7); g.fill(); }
    g.fillStyle = "#3a2010"; g.beginPath(); g.moveTo(px - 10, by - 68); g.lineTo(px + 48, by - 104); g.lineTo(px + 106, by - 68); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#f4f8ff"; g.beginPath(); g.moveTo(px - 10, by - 68); g.lineTo(px + 48, by - 104); g.lineTo(px + 106, by - 68); g.lineTo(px + 96, by - 72); g.lineTo(px + 48, by - 98); g.lineTo(px, by - 72); g.closePath(); g.fill();
    for (let i = 0; i < 9; i++) { const t = i / 8; g.fillStyle = (Math.floor(frame / 18) + i) % 2 ? "#ffe08a" : "#ff8a6a"; g.beginPath(); g.arc(px - 6 + t * 108, by - 66 - Math.sin(t * Math.PI) * 30, 2.4, 0, 7); g.fill(); }
    sign2(px + 10, by - 92, 76, 16, "#f4e2b8", name, "#4a2a10");
  } else if (kind === "xtree") {
    shadowAt(px + 16, by, 40);
    pineShape(px + 16, by, 170, "#1f5a3a", "#174a2f", "#f4f8ff", OUT);
    for (let i = 0; i < 22; i++) { g.fillStyle = (Math.floor(frame / 15) + i) % 3 ? "#ffd25e" : "#ff6b6b"; const t = hash(i * 9 + x); g.beginPath(); g.arc(px + 16 + (hash(i + x) - .5) * 70 * (1 - t), by - 26 - t * 120, 2.6, 0, 7); g.fill(); }
    g.fillStyle = "#ffe066"; star(px + 16, by - 168, 11);
  } else if (kind === "streetlamp") {
    const lg = g.createRadialGradient(px + 16, by - 96, 2, px + 16, by - 96, 60); lg.addColorStop(0, "rgba(255,226,150,.55)"); lg.addColorStop(1, "rgba(255,226,150,0)");
    g.fillStyle = lg; g.fillRect(px - 44, by - 156, 120, 120);
    g.fillStyle = "#1e1e24"; g.fillRect(px + 13, by - 90, 6, 90); g.fillRect(px + 8, by - 6, 16, 6);
    g.beginPath(); g.moveTo(px + 6, by - 90); g.lineTo(px + 26, by - 90); g.lineTo(px + 22, by - 108); g.lineTo(px + 10, by - 108); g.closePath(); g.fill();
    g.fillStyle = "#ffe8a8"; g.fillRect(px + 11, by - 104, 10, 12);
    g.fillStyle = "#1e1e24"; g.beginPath(); g.moveTo(px + 8, by - 108); g.lineTo(px + 16, by - 116); g.lineTo(px + 24, by - 108); g.fill();
    g.fillStyle = "#f4f8ff"; g.fillRect(px + 9, by - 112, 14, 3);
  } else if (kind === "church") {
    // een stenen kerk; de deur staat open en binnen is het warm
    const w = 176, top = by - 196;
    g.fillStyle = "#b9ae9a"; g.fillRect(px, top, w, 196); g.strokeRect(px, top, w, 196);
    g.fillStyle = "#a89d88"; for (let y = top + 12; y < by; y += 16) for (let xx = px + ((y / 16) % 2) * 12; xx < px + w; xx += 24) g.fillRect(xx, y, 22, 1.5);
    g.fillStyle = "#b9ae9a"; g.beginPath(); g.moveTo(px - 8, top); g.lineTo(px + w / 2, top - 50); g.lineTo(px + w + 8, top); g.closePath(); g.fill(); g.stroke();
    g.fillRect(px + w / 2 - 16, top - 96, 32, 56); g.strokeRect(px + w / 2 - 16, top - 96, 32, 56);
    g.fillStyle = "#4f5f5a"; g.beginPath(); g.moveTo(px + w / 2 - 20, top - 96); g.lineTo(px + w / 2, top - 150); g.lineTo(px + w / 2 + 20, top - 96); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#e8c45a"; g.fillRect(px + w / 2 - 1, top - 164, 2, 14); g.fillRect(px + w / 2 - 5, top - 160, 10, 2);
    g.fillStyle = "#f4f8ff"; g.beginPath(); g.moveTo(px - 8, top); g.lineTo(px + w / 2, top - 50); g.lineTo(px + w / 2, top - 43); g.lineTo(px, top + 2); g.closePath(); g.fill();
    // roosvenster en ramen met warm licht
    const glow = (x, y, ww, hh) => { g.fillStyle = "#5a3a2a"; g.beginPath(); g.moveTo(x, y + hh); g.lineTo(x, y + ww / 2); g.arc(x + ww / 2, y + ww / 2, ww / 2, Math.PI, 0); g.lineTo(x + ww, y + hh); g.closePath(); g.fill(); g.stroke(); const gg = g.createLinearGradient(0, y, 0, y + hh); gg.addColorStop(0, "#ffd88a"); gg.addColorStop(1, "#e88a4a"); g.fillStyle = gg; g.beginPath(); g.moveTo(x + 3, y + hh - 3); g.lineTo(x + 3, y + ww / 2); g.arc(x + ww / 2, y + ww / 2, ww / 2 - 3, Math.PI, 0); g.lineTo(x + ww - 3, y + hh - 3); g.closePath(); g.fill(); };
    glow(px + 20, top + 40, 30, 60); glow(px + w - 50, top + 40, 30, 60);
    g.fillStyle = "#5a3a2a"; g.beginPath(); g.arc(px + w / 2, top + 40, 22, 0, 7); g.fill(); g.stroke();
    for (let i = 0; i < 8; i++) { g.fillStyle = ["#e85a5a", "#5aa8ff", "#ffd25e", "#59c28a"][i % 4]; g.beginPath(); g.moveTo(px + w / 2, top + 40); g.arc(px + w / 2, top + 40, 18, i * Math.PI / 4, (i + 1) * Math.PI / 4); g.closePath(); g.fill(); }
    g.fillStyle = "#ffe8a8"; g.beginPath(); g.arc(px + w / 2, top + 40, 5, 0, 7); g.fill();
    glow(px + w / 2 - 30, by - 96, 60, 96);
  } else if (kind === "deer") {
    shadowAt(px + 16, by, 16);
    g.fillStyle = "#9a6a3e"; [[4, 0], [8, 1], [22, 0], [26, 1]].forEach(([dx]) => { g.fillRect(px + dx, by - 16, 3, 16); });
    g.beginPath(); g.ellipse(px + 16, by - 20, 15, 8, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#f4e6d0"; g.beginPath(); g.ellipse(px + 3, by - 20, 3, 4, 0, 0, 7); g.fill();
    g.fillStyle = "#9a6a3e"; g.beginPath(); g.moveTo(px + 24, by - 24); g.lineTo(px + 30, by - 38); g.lineTo(px + 34, by - 36); g.lineTo(px + 30, by - 22); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(px + 34, by - 38, 6, 4.5, .3, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#1e1622"; g.fillRect(px + 35, by - 40, 2, 2); g.fillRect(px + 39, by - 37, 2, 2);
    g.strokeStyle = "#e9d7b4"; g.lineWidth = 2; g.beginPath(); g.moveTo(px + 32, by - 42); g.lineTo(px + 28, by - 54); g.lineTo(px + 24, by - 58); g.moveTo(px + 29, by - 50); g.lineTo(px + 34, by - 56); g.moveTo(px + 35, by - 42); g.lineTo(px + 38, by - 54); g.lineTo(px + 42, by - 58); g.stroke();
    if (theme === "sneeuw") { g.fillStyle = "#f4f8ff"; g.beginPath(); g.ellipse(px + 16, by - 27, 10, 2.5, 0, 0, 7); g.fill(); }
  } else if (kind === "bench") {
    g.fillStyle = "#6b4528"; [[px, by - 20, 46, 6], [px + 2, by - 14, 5, 14], [px + 39, by - 14, 5, 14], [px, by - 34, 46, 6], [px + 4, by - 30, 4, 10], [px + 38, by - 30, 4, 10]].forEach(r => { g.fillRect(...r); g.strokeRect(...r); });
    // snow on the seat and the backrest, except in summer, spring and autumn
    if (!(L && L.d && L.d.summer)) { g.fillStyle = "#fff"; g.fillRect(px, by - 24, 46, 4); g.fillRect(px, by - 38, 46, 4); }
  } else if (kind === "sofa") {
    shadowAt(px + 40, by, 42);
    g.fillStyle = "#4f6280"; g.beginPath(); rp(px, by - 40, 84, 28, 8); g.fill(); g.stroke();
    g.fillStyle = "#5f7496"; g.beginPath(); rp(px - 4, by - 26, 92, 22, 6); g.fill(); g.stroke();
    g.fillStyle = "#71879f"; [[px + 6, by - 36], [px + 44, by - 36]].forEach(([x, y]) => { g.beginPath(); rp(x, y, 34, 14, 5); g.fill(); g.stroke(); });
    g.fillStyle = "#f2a93b"; g.beginPath(); rp(px + 2, by - 44, 16, 16, 4); g.fill(); g.stroke();
    g.fillStyle = "#4a3020"; g.fillRect(px + 2, by - 4, 5, 4); g.fillRect(px + 77, by - 4, 5, 4);
  } else if (kind === "lamp") {
    g.fillStyle = "#333"; g.fillRect(px + 15, by - 86, 3, 82); g.fillRect(px + 6, by - 4, 21, 4);
    const lg = g.createRadialGradient(px + 16, by - 88, 2, px + 16, by - 88, 50); lg.addColorStop(0, "rgba(255,230,160,.6)"); lg.addColorStop(1, "rgba(255,230,160,0)");
    g.fillStyle = lg; g.fillRect(px - 34, by - 138, 100, 100);
    g.fillStyle = "#ffe7a8"; g.beginPath(); g.moveTo(px + 2, by - 84); g.lineTo(px + 30, by - 84); g.lineTo(px + 23, by - 104); g.lineTo(px + 9, by - 104); g.closePath(); g.fill(); g.stroke();
  } else if (kind === "table") {
    shadowAt(px + 56, by, 60);
    g.fillStyle = "#5a3e28"; g.fillRect(px, by - 36, 112, 8); g.strokeRect(px, by - 36, 112, 8); g.fillRect(px + 8, by - 28, 6, 28); g.fillRect(px + 98, by - 28, 6, 28);
    [px - 14, px + 120].forEach(cx => { g.fillStyle = "#3a3a3a"; g.fillRect(cx, by - 46, 4, 46); g.fillRect(cx, by - 22, 14, 4); g.fillRect(cx + 10, by - 22, 4, 22); });
    g.fillStyle = "#fff"; g.beginPath(); g.ellipse(px + 30, by - 38, 10, 3, 0, 0, 7); g.ellipse(px + 80, by - 38, 10, 3, 0, 0, 7); g.fill();
    g.fillStyle = "#e9e3d6"; g.fillRect(px + 52, by - 52, 8, 14); g.fillStyle = "#ffd25e"; g.beginPath(); g.ellipse(px + 56, by - 56 + Math.sin(frame / 8), 2, 4, 0, 0, 7); g.fill();
  } else if (kind === "stove") {
    g.fillStyle = "#1e1e22"; g.beginPath(); rp(px, by - 62, 54, 62, 4); g.fill(); g.stroke();
    g.fillStyle = "#3a3a40"; g.fillRect(px + 4, by - 58, 46, 6); g.fillRect(px + 22, by - 110, 10, 48);
    const fg2 = g.createLinearGradient(0, by - 44, 0, by - 12); fg2.addColorStop(0, "#ffd25e"); fg2.addColorStop(1, "#ff5a2a");
    g.fillStyle = "#120a08"; g.fillRect(px + 8, by - 46, 38, 34);
    for (let i = 0; i < 5; i++) { g.fillStyle = fg2; const h = 14 + Math.abs(Math.sin(frame / 7 + i * 1.3)) * 12; g.beginPath(); g.moveTo(px + 10 + i * 7, by - 13); g.quadraticCurveTo(px + 13 + i * 7, by - 13 - h, px + 16 + i * 7, by - 13); g.fill(); }
    const glow = g.createRadialGradient(px + 27, by - 28, 4, px + 27, by - 28, 70); glow.addColorStop(0, "rgba(255,160,80,.3)"); glow.addColorStop(1, "rgba(255,160,80,0)");
    g.fillStyle = glow; g.fillRect(px - 44, by - 98, 140, 100);
  } else if (kind === "kitchen") {
    g.fillStyle = "#f2f0ea"; g.fillRect(px, by - 42, 128, 42); g.strokeRect(px, by - 42, 128, 42);
    for (let i = 0; i < 4; i++) { g.strokeStyle = "#c9c5bb"; g.strokeRect(px + i * 32 + 3, by - 36, 26, 32); g.fillStyle = "#8f8b82"; g.fillRect(px + i * 32 + 12, by - 32, 8, 2); }
    g.strokeStyle = OUT; g.fillStyle = "#2f2f33"; g.fillRect(px - 3, by - 47, 134, 6); g.strokeRect(px - 3, by - 47, 134, 6);
    g.fillStyle = "#f2f0ea"; g.fillRect(px + 4, by - 150, 120, 46); g.strokeRect(px + 4, by - 150, 120, 46); g.fillStyle = "#c9c5bb"; g.fillRect(px + 64, by - 146, 2, 38);
    g.fillStyle = "#1e1e22"; g.fillRect(px + 10, by - 68, 20, 21); g.fillStyle = "#c0392b"; g.fillRect(px + 13, by - 64, 14, 4);
    g.fillStyle = "#d9d9d9"; g.beginPath(); g.ellipse(px + 50, by - 55, 9, 8, 0, 0, 7); g.fill(); g.stroke(); g.fillRect(px + 47, by - 66, 6, 4);
    emoji("🧀", px + 82, by - 58, 18); emoji("🍞", px + 108, by - 58, 18);
  } else if (kind === "bed") {
    shadowAt(px + 32, by, 34);
    g.fillStyle = "#6b4a33"; g.fillRect(px, by - 24, 66, 20); g.strokeRect(px, by - 24, 66, 20); g.fillRect(px - 2, by - 48, 8, 48); g.strokeRect(px - 2, by - 48, 8, 48);
    g.fillStyle = "#fff"; g.beginPath(); rp(px + 6, by - 32, 22, 10, 4); g.fill(); g.stroke();
    const qc = ["#9db7d6", "#e8a1a1", "#a6d4a0"][fl(H * 3)];
    g.fillStyle = qc; g.beginPath(); rp(px + 22, by - 32, 44, 14, 4); g.fill(); g.stroke();
    g.fillStyle = shade(qc.length === 7 ? qc : "#9db7d6", -.15); for (let i = 0; i < 3; i++) g.fillRect(px + 28 + i * 13, by - 30, 6, 10);
    g.fillStyle = "#4a3020"; g.fillRect(px + 2, by - 4, 5, 4); g.fillRect(px + 60, by - 4, 5, 4);
  } else if (kind === "sauna") {
    g.fillStyle = "#c48a52"; g.fillRect(px, by - 100, 96, 100); g.strokeRect(px, by - 100, 96, 100);
    g.fillStyle = "#a8703c"; for (let i = 0; i < 10; i++) g.fillRect(px, by - 100 + i * 10, 96, 2);
    g.fillStyle = "rgba(210,236,255,.75)"; g.fillRect(px + 32, by - 80, 32, 80); g.strokeRect(px + 32, by - 80, 32, 80);
    g.fillStyle = "rgba(255,255,255,.6)"; g.fillRect(px + 36, by - 76, 4, 60);
    for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(255,255,255,${.25 + .15 * Math.sin(frame / 20 + i)})`; g.beginPath(); g.arc(px + 40 + i * 8, by - 90 - ((frame / 2 + i * 15) % 30), 6, 0, 7); g.fill(); }
    sign2(px + 18, by - 120, 60, 18, "#5a3416", "SAUNA", "#ffe0b0");
  } else if (kind === "bath") {
    g.fillStyle = "#fff"; g.beginPath(); rp(px, by - 34, 86, 34, 12); g.fill(); g.stroke();
    g.fillStyle = "#9bd3f2"; g.fillRect(px + 6, by - 30, 74, 6);
    g.fillStyle = "#fff"; [[18, -36], [30, -40], [46, -37], [60, -41]].forEach(([dx, dy]) => { g.beginPath(); g.arc(px + dx, by + dy, 6, 0, 7); g.fill(); });
    g.fillStyle = "#ffd25e"; g.beginPath(); g.ellipse(px + 66, by - 40, 6, 5, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#ff8a2a"; g.fillRect(px + 71, by - 41, 4, 2);
    g.fillStyle = "#bbb"; g.fillRect(px + 78, by - 54, 4, 20);
  } else if (kind === "garland") {
    const cols = ["#ff5a7a", "#ffd25e", "#59c28a", "#5aa8ff"];
    g.strokeStyle = "#7a5a3a"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px - 70, 52); g.quadraticCurveTo(px + 30, 78, px + 130, 52); g.stroke();
    for (let i = 0; i < 11; i++) { const t = i / 10, xx = px - 70 + t * 200, yy = 52 + Math.sin(t * Math.PI) * 13; g.fillStyle = cols[i % 4]; g.beginPath(); g.moveTo(xx - 7, yy); g.lineTo(xx + 7, yy); g.lineTo(xx, yy + 16); g.closePath(); g.fill(); g.strokeStyle = OUT; g.lineWidth = 1; g.stroke(); }
    // Only on Paul's birthday does the garland say his age; elsewhere it's just a Christmas garland.
    sign2(px - 10, 92, 90, 24, "#fff4e6", L.d.birthday ? "PAUL 40" : "HO HO HO", "#c43a3a");
    [[-40, 130, "#ff5a7a"], [100, 124, "#5aa8ff"]].forEach(([dx, y, c2]) => { g.strokeStyle = "#888"; g.lineWidth = 1; g.beginPath(); g.moveTo(px + dx, y + 14); g.lineTo(px + dx + 2, y + 50); g.stroke(); g.fillStyle = c2; g.beginPath(); g.ellipse(px + dx, y + Math.sin(frame / 30 + dx) * 3, 10, 13, 0, 0, 7); g.fill(); g.strokeStyle = OUT; g.stroke(); g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(px + dx - 3, y - 4, 2.5, 4, -.4, 0, 7); g.fill(); });
  } else if (kind === "fire") {
    [[0, 0], [10, 2], [22, 0], [32, 1]].forEach(([dx, dy]) => { g.fillStyle = "#7a7a72"; g.beginPath(); g.ellipse(px - 2 + dx, by - 3 + dy, 6, 4, 0, 0, 7); g.fill(); g.stroke(); });
    g.fillStyle = "#5a3a20"; g.fillRect(px + 2, by - 10, 28, 5); g.strokeRect(px + 2, by - 10, 28, 5);
    if (L.questDone) {
      const glow = g.createRadialGradient(px + 16, by - 20, 4, px + 16, by - 20, 80); glow.addColorStop(0, "rgba(255,170,80,.45)"); glow.addColorStop(1, "rgba(255,170,80,0)");
      g.fillStyle = glow; g.fillRect(px - 64, by - 100, 160, 110);
      [["#ff5a2a", 30], ["#ff9b45", 22], ["#ffd25e", 13]].forEach(([c2, h0], i) => { g.fillStyle = c2; for (let k = 0; k < 3; k++) { const h = h0 + Math.sin(frame / 5 + k + i) * 5; g.beginPath(); g.moveTo(px + 6 + k * 8, by - 9); g.quadraticCurveTo(px + 10 + k * 8, by - 9 - h, px + 14 + k * 8, by - 9); g.fill(); } });
      g.fillStyle = "#ffd25e"; for (let k = 0; k < 4; k++) { const t = (frame * 1.5 + k * 25) % 60; g.fillRect(px + 14 + Math.sin(k * 3 + t / 8) * 8, by - 30 - t, 2, 2); }
    }
  } else if (kind === "cake") {
    g.fillStyle = "#6b4528"; g.fillRect(px - 8, by - 28, 48, 5); g.strokeRect(px - 8, by - 28, 48, 5); g.fillRect(px - 4, by - 23, 4, 23); g.fillRect(px + 32, by - 23, 4, 23);
    g.fillStyle = "#fff4e6"; g.beginPath(); rp(px, by - 50, 32, 22, 3); g.fill(); g.stroke();
    g.fillStyle = "#ff7aa8"; g.fillRect(px, by - 50, 32, 6); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(px + 4 + i * 8, by - 44, 3, 0, Math.PI); g.fill(); }
    g.fillStyle = "#c43a3a"; g.font = "700 11px Fredoka, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("40", px + 16, by - 35);
    for (let i = 0; i < 4; i++) { g.fillStyle = ["#5aa8ff", "#ffd25e", "#59c28a", "#ff7aa8"][i]; g.fillRect(px + 5 + i * 7, by - 58, 2.5, 8); g.fillStyle = "#ffd25e"; g.beginPath(); g.ellipse(px + 6 + i * 7, by - 61 + Math.sin(frame / 5 + i) * .8, 1.6, 3, 0, 0, 7); g.fill(); }
    [[-30, "#d33a3a", "#ffd25e"], [44, "#3d7fd9", "#fff"]].forEach(([dx, c1, c2]) => { g.fillStyle = c1; g.fillRect(px + dx, by - 18, 20, 18); g.strokeRect(px + dx, by - 18, 20, 18); g.fillStyle = c2; g.fillRect(px + dx + 8, by - 18, 4, 18); g.fillRect(px + dx, by - 11, 20, 4); });
  }
}
function groundTop(x) { for (let y = 0; y < ROWS; y++) if (L.grid[y][x] === "#") return y; return ROWS; }

/* ---------- Saabs ---------- */
/** Een Saab van opzij, met de neus naar rechts. x = links, by = de grond. */
function drawSaab(model, x, by, opts = {}) {
  g.save(); g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = OUT; g.lineWidth = 2;
  const wheel = (cx, r) => {
    g.fillStyle = "#1c1c20"; g.beginPath(); g.arc(cx, by - r, r, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#c9ced6"; g.beginPath(); g.arc(cx, by - r, r * .58, 0, 7); g.fill();
    g.strokeStyle = "#8a9099"; g.lineWidth = 1.4; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 + .3; g.beginPath(); g.moveTo(cx, by - r); g.lineTo(cx + Math.cos(a) * r * .55, by - r + Math.sin(a) * r * .55); g.stroke(); }
    g.strokeStyle = OUT; g.lineWidth = 2;
  };
  // witte aero-velg van de Saab 900, met drie gebogen sleuven
  const aero = (cx, r) => {
    g.fillStyle = "#1c1c20"; g.beginPath(); g.arc(cx, by - r, r, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#f2f2ee"; g.beginPath(); g.arc(cx, by - r, r * .66, 0, 7); g.fill();
    g.strokeStyle = "#9a9ca4"; g.lineWidth = 1.6; for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + frame * 0; g.beginPath(); g.arc(cx, by - r, r * .42, a, a + .9); g.stroke(); }
    g.fillStyle = "#9a9ca4"; g.beginPath(); g.arc(cx, by - r, 1.6, 0, 7); g.fill();
    g.strokeStyle = OUT; g.lineWidth = 2;
  };
  if (model === "93") {
    // Saab 9-3 SportCombi in Snow Silver metallic, met een dakkoffer
    const body = opts.color || "#bfc4cb", dark = shade(body, -.2);
    shadowAt(x + 75, by, 74);
    g.fillStyle = "#3a3f48"; g.fillRect(x + 22, by - 64, 4, 6); g.fillRect(x + 80, by - 64, 4, 6);
    if (opts.roofbox !== false) { g.fillStyle = "#dfe3e8"; g.beginPath(); rp(x + 16, by - 80, 74, 16, 8); g.fill(); g.stroke(); g.fillStyle = "#c3c8cf"; g.fillRect(x + 22, by - 70, 62, 3); }
    g.fillStyle = body; g.beginPath();
    g.moveTo(x + 3, by - 12); g.lineTo(x + 2, by - 42); g.quadraticCurveTo(x + 4, by - 58, x + 14, by - 59); g.lineTo(x + 86, by - 59);
    g.quadraticCurveTo(x + 96, by - 58, x + 112, by - 42); g.quadraticCurveTo(x + 138, by - 40, x + 148, by - 34); g.quadraticCurveTo(x + 152, by - 26, x + 150, by - 14); g.lineTo(x + 3, by - 12); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = dark; g.fillRect(x + 4, by - 22, 145, 8);
    // metallic glans
    g.fillStyle = "rgba(255,255,255,.45)"; g.fillRect(x + 8, by - 38, 128, 2.5); g.fillStyle = "rgba(255,255,255,.2)"; g.fillRect(x + 108, by - 40, 30, 2);
    g.fillStyle = "#2a3542"; g.beginPath(); g.moveTo(x + 10, by - 54); g.lineTo(x + 86, by - 54); g.quadraticCurveTo(x + 94, by - 53, x + 106, by - 42); g.lineTo(x + 10, by - 42); g.closePath(); g.fill();
    g.fillStyle = body; g.fillRect(x + 38, by - 55, 4, 14); g.fillRect(x + 66, by - 55, 4, 14);
    g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(x + 14, by - 52, 20, 3);
    g.strokeStyle = dark; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 40, by - 41); g.lineTo(x + 40, by - 18); g.moveTo(x + 68, by - 41); g.lineTo(x + 70, by - 18); g.stroke();
    g.fillStyle = "#9aa0a8"; g.fillRect(x + 50, by - 36, 6, 2); g.fillRect(x + 78, by - 36, 6, 2);
    g.fillStyle = body; g.beginPath(); g.ellipse(x + 104, by - 43, 4, 2.5, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#fff6d8"; g.beginPath(); g.ellipse(x + 142, by - 33, 6, 2.6, -.2, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#c4202a"; g.fillRect(x + 2, by - 42, 5, 12);
    g.fillStyle = "#1c1c20"; g.fillRect(x + 140, by - 24, 10, 6);
    g.fillStyle = "#c4202a"; g.beginPath(); g.arc(x + 146, by - 28, 1.8, 0, 7); g.fill();
    g.fillStyle = "#3a3f48"; g.fillRect(x + 12, by - 61, 72, 2);
    wheel(x + 30, 13); wheel(x + 120, 13);
  } else if (model === "900") {
    // klassieke Saab 900 driedeurs: lange motorkap, steile voorruit, schuine achterklep met spoilertje,
    // grijze onderrand en witte aero-velgen; met een kerstboom op het dak zoals op de kersttrui
    const body = opts.color || "#b8232a", dark = shade(body, -.25), trim = "#3c3d44";
    shadowAt(x + 75, by, 74);
    g.fillStyle = body; g.beginPath();
    g.moveTo(x + 3, by - 16); g.lineTo(x + 3, by - 36); g.lineTo(x + 8, by - 41); g.lineTo(x + 16, by - 43);
    g.lineTo(x + 52, by - 63); g.quadraticCurveTo(x + 56, by - 65, x + 62, by - 65); g.lineTo(x + 90, by - 65);
    g.quadraticCurveTo(x + 94, by - 64, x + 108, by - 45); g.quadraticCurveTo(x + 132, by - 42, x + 146, by - 36);
    g.quadraticCurveTo(x + 149, by - 30, x + 148, by - 16); g.closePath(); g.fill(); g.stroke();
    // spoilertje op de achterklep
    g.fillStyle = "#1c1c20"; g.beginPath(); g.moveTo(x + 10, by - 44); g.lineTo(x + 22, by - 47); g.lineTo(x + 22, by - 44); g.closePath(); g.fill();
    // grijze onderrand en bumpers
    g.fillStyle = trim; g.beginPath(); rp(x + 1, by - 27, 149, 13, 3); g.fill(); g.stroke();
    g.fillStyle = "#8a8c94"; g.fillRect(x + 3, by - 24, 145, 1.5);
    // ramen: portierruit en een kleine zijruit; daarachter de brede C-stijl in de kleur van de auto,
    // smal bij het dak en breed onderin, en de achterruit als smalle strook langs de schuine achterklep
    g.fillStyle = "#2a3542";
    g.beginPath(); g.moveTo(x + 44, by - 45); g.lineTo(x + 56, by - 60); g.lineTo(x + 64, by - 61); g.lineTo(x + 64, by - 45); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(x + 68, by - 45); g.lineTo(x + 68, by - 61); g.lineTo(x + 89, by - 61); g.quadraticCurveTo(x + 92, by - 60, x + 102, by - 45); g.closePath(); g.fill();
    g.fillStyle = "#1c1c20"; g.fillRect(x + 64, by - 61, 4, 16);
    g.strokeStyle = "#2a3542"; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 19, by - 45); g.lineTo(x + 50, by - 63); g.stroke();
    g.strokeStyle = shade(body, .25); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 26, by - 44); g.lineTo(x + 52, by - 60); g.stroke();
    g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(x + 72, by - 57, 14, 2.5);
    g.beginPath(); g.moveTo(x + 50, by - 49); g.lineTo(x + 56, by - 57); g.lineTo(x + 58, by - 56); g.lineTo(x + 52, by - 48); g.fill();
    g.strokeStyle = OUT; g.lineWidth = 2;
    // lange portier, kruk, ventilatierooster, richtingaanwijzer, lampen
    g.strokeStyle = dark; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 66, by - 44); g.lineTo(x + 66, by - 27); g.moveTo(x + 104, by - 44); g.quadraticCurveTo(x + 106, by - 36, x + 104, by - 27); g.stroke();
    g.fillStyle = "#1c1c20"; g.fillRect(x + 71, by - 38, 6, 2); g.fillRect(x + 22, by - 38, 16, 2.5);
    g.fillStyle = "#e8a020"; g.fillRect(x + 112, by - 34, 4, 3);
    g.fillStyle = body; g.beginPath(); g.ellipse(x + 103, by - 46, 3.5, 2.4, 0, 0, 7); g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = "#fff6d8"; g.fillRect(x + 138, by - 35, 9, 5); g.strokeRect(x + 138, by - 35, 9, 5);
    g.fillStyle = "#e8a020"; g.fillRect(x + 134, by - 35, 4, 5);
    g.fillStyle = "#c4202a"; g.fillRect(x + 3, by - 36, 4, 8); g.fillStyle = "#e8a020"; g.fillRect(x + 3, by - 30, 4, 3);
    g.strokeStyle = OUT; g.lineWidth = 2;
    if (opts.tree !== false) {
      // de boom ligt over de lengte op het dak, met touwtjes vast
      const ry = by - 67;
      g.fillStyle = "#5a3a20"; g.fillRect(x + 14, ry - 5, 14, 5); g.strokeRect(x + 14, ry - 5, 14, 5);
      for (let i = 0; i < 5; i++) { const tx = x + 24 + i * 15, h = 18 - i * 3; g.fillStyle = OUT; g.beginPath(); g.moveTo(tx - 1, ry - h - 1); g.lineTo(tx + 24, ry - 2); g.lineTo(tx - 1, ry + 1); g.fill(); g.fillStyle = i % 2 ? "#226b40" : "#1a5634"; g.beginPath(); g.moveTo(tx, ry - h); g.lineTo(tx + 22, ry - 2); g.lineTo(tx, ry); g.fill(); g.fillStyle = "#f4f8ff"; g.fillRect(tx + 2, ry - h + 3, 9, 2); }
      g.strokeStyle = "#c9a34a"; g.lineWidth = 1.5; [x + 40, x + 74].forEach(rx => { g.beginPath(); g.moveTo(rx, ry - 18); g.lineTo(rx - 3, by - 60); g.stroke(); });
      for (let i = 0; i < 6; i++) { g.fillStyle = (Math.floor(frame / 15) + i) % 2 ? "#ffd25e" : "#ff6b6b"; g.beginPath(); g.arc(x + 30 + i * 12, ry - 6 - (i % 2) * 5, 2.2, 0, 7); g.fill(); }
      g.strokeStyle = OUT; g.lineWidth = 2;
    }
    aero(x + 30, 13); aero(x + 120, 13);
  } else if (model === "96") {
    // Saab 96: rond als een druppel
    const body = opts.color || "#7fb0a8";
    shadowAt(x + 55, by, 56);
    g.fillStyle = body; g.beginPath(); g.moveTo(x + 4, by - 14); g.quadraticCurveTo(x + 2, by - 34, x + 18, by - 40); g.quadraticCurveTo(x + 48, by - 70, x + 76, by - 44); g.quadraticCurveTo(x + 104, by - 40, x + 110, by - 26); g.lineTo(x + 108, by - 14); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#2a3542"; g.beginPath(); g.moveTo(x + 24, by - 42); g.quadraticCurveTo(x + 48, by - 64, x + 70, by - 44); g.closePath(); g.fill();
    g.fillStyle = body; g.fillRect(x + 46, by - 60, 4, 18);
    g.fillStyle = "#e9e6dc"; g.fillRect(x + 4, by - 20, 104, 3);
    g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(x + 104, by - 30, 4, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#c4202a"; g.fillRect(x + 4, by - 32, 4, 6);
    wheel(x + 26, 11); wheel(x + 88, 11);
  }
  g.restore();
}

/* ---------- Lego ---------- */
function drawLegoBrick(cx, cy, col, w = 18) {
  g.save(); g.strokeStyle = OUT; g.lineWidth = 1.4;
  g.fillStyle = col; g.beginPath(); rp(cx - w / 2, cy - 4, w, 11, 1.5); g.fill(); g.stroke();
  for (let i = 0; i < Math.round(w / 9); i++) { g.beginPath(); rp(cx - w / 2 + 2 + i * 9, cy - 8, 5, 4, 1); g.fill(); g.stroke(); }
  g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(cx - w / 2 + 2, cy - 2, w - 4, 2);
  g.restore();
}
const LEGO_COLS = ["#d8232a", "#1e5aa8", "#f5c518", "#2a9a4a", "#f57d20", "#ffffff"];
/** A model built from toy bricks: `art` is a list of rows (top first), every letter one brick unit (8 × 7 px) in a
    colour, a space is empty. Neighbouring units of the same colour join up into longer bricks, and a unit with nothing
    above it gets studs. Used by the brick models of Denmark (drawDeco "brickmodel"). */
const BRICK_ART = { R: "#d8232a", B: "#1e5aa8", Y: "#f5c518", G: "#8a8f96", O: "#f57d20", W: "#f4f4f0", K: "#2a2a30", N: "#6a3a1a", L: "#2a9a4a" };
function drawBrickArt(x0, by, art) {
  const u = 8, v = 7, rows = art.length;
  g.save(); g.lineWidth = 1; g.strokeStyle = OUT;
  art.forEach((row, r) => {
    const y = by - (rows - r) * v;
    for (let c = 0; c < row.length; c++) {
      const ch = row[c]; if (ch === " ") continue;
      const col = BRICK_ART[ch] || "#d8232a", x = x0 + c * u;
      // a brick is at most two units long: a seam every other unit, and where the colour changes
      g.fillStyle = col; g.fillRect(x, y, u, v);
      g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(x, y, u, 1.5);
      g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(x, y + v - 1.2, u, 1.2);
      if (row[c + 1] !== ch || (c + r) % 2) g.fillRect(x + u - 1, y, 1, v);
      if (r === 0 || art[r - 1][c] === " " || art[r - 1][c] === undefined) { g.fillStyle = col; g.fillRect(x + 2, y - 2, 4, 2.4); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(x + 2, y - 2, 4, 1); }
    }
  });
  g.restore();
}

/* ---------- Uitgang ---------- */
function drawExit(theme) {
  const e = L.exit, x = e.x, by = e.y + e.h;
  g.lineJoin = "round"; g.strokeStyle = OUT; g.lineWidth = 2;
  const style = L.d.exitStyle;
  if (style === "arch") {
    const sn = !["bos", "kust", "straat", "grot", "lava", "zwart", "dek", "marmer", "travertino", "granit", "rose"].includes(theme);
    [x - 26, x + 50].forEach(px => { g.fillStyle = "#6b4528"; g.fillRect(px, by - 110, 10, 110); g.strokeRect(px, by - 110, 10, 110); g.fillStyle = "#8a5a32"; g.fillRect(px + 2, by - 108, 3, 106); });
    g.font = "700 14px Fredoka, sans-serif"; const w = Math.max(96, g.measureText(L.d.exitLabel).width + 24);
    g.fillStyle = "#c9955a"; g.beginPath(); rp(x + 14 - w / 2, by - 132, w, 30, 4); g.fill(); g.stroke();
    g.fillStyle = "#3a200c"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(L.d.exitLabel, x + 14, by - 116);
    if (sn) { g.fillStyle = "#f4f8ff"; g.beginPath(); rp(x + 10 - w / 2, by - 137, w + 8, 7, 3); g.fill(); }
    else { g.fillStyle = "#4f9e3c"; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(x + 14 - w / 2 + i * w / 7, by - 132, 5, 0, 7); g.fill(); } }
    const ok = L.keys >= L.need;
    g.fillStyle = ok ? "#59c28a" : "#ff6b6b"; g.beginPath(); g.arc(x + 14, by - 145, 6, 0, 7); g.fill(); g.stroke();
    return;
  }
  if (style === "car") {
    // de twee auto's van de families: de witte Saab 9-3 met dakkoffer en een donkere stationwagen
    drawSaab("93", x - 190, by, { color: "#3a3f4a", roofbox: false });
    drawSaab("93", x - 30, by);
    if (L.keys >= L.need) { emoji("🧦", x + 30, by - 92, 14); emoji("🧳", x + 60, by - 94, 16); }
    return;
  }
  if (style === "door") theme = "huis";
  else if (style === "tree") theme = "sneeuw";
  else if (style === "house") theme = "bos";
  if (theme === "bos") {
    const fx = x - 4 * TS, fw = 9 * TS, top = by - 7 * TS;
    // schoorsteen + rook
    g.fillStyle = "#6b5a52"; g.fillRect(fx + fw - 70, top - 120, 18, 60); g.strokeRect(fx + fw - 70, top - 120, 18, 60);
    for (let i = 0; i < 4; i++) { const t = (frame * .5 + i * 30) % 120; g.fillStyle = `rgba(230,230,235,${.5 - t / 260})`; g.beginPath(); g.arc(fx + fw - 61 + Math.sin(t / 15) * 6 + t * .2, top - 126 - t, 6 + t / 10, 0, 7); g.fill(); }
    // muur
    g.fillStyle = "#cdbdbc"; g.fillRect(fx, top, fw, 7 * TS); g.strokeRect(fx, top, fw, 7 * TS);
    g.fillStyle = "#bfaead"; for (let i = 0; i < 40; i++) g.fillRect(fx + hash(i) * fw, top + hash(i * 3) * 7 * TS, 3, 2);
    g.fillStyle = "#f4f2ee"; for (let y = top; y < by - 24; y += 22) { g.fillRect(fx, y, 12, 12); g.fillRect(fx + fw - 12, y, 12, 12); }
    g.fillStyle = "#8f6e64"; g.fillRect(fx, by - 24, fw, 24); g.strokeRect(fx, by - 24, fw, 24);
    // dak
    g.fillStyle = "#3a3f4b"; g.beginPath(); g.moveTo(fx - 18, top + 6); g.lineTo(fx + fw / 2, top - 118); g.lineTo(fx + fw + 18, top + 6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#4a505e"; for (let i = 1; i < 8; i++) { const yy = top + 6 - i * 15, half = (fw / 2 + 18) * (1 - i / 8.2); g.fillRect(fx + fw / 2 - half, yy, half * 2, 2); }
    g.fillStyle = "#cfd8e2"; g.fillRect(fx + 30, top - 40, 16, 12); g.fillRect(fx + fw - 50, top - 40, 16, 12);
    g.strokeStyle = "#fff"; g.lineWidth = 6; g.beginPath(); g.moveTo(fx + 24, top - 2); g.quadraticCurveTo(fx + fw / 2, top - 126, fx + fw - 24, top - 2); g.stroke();
    g.lineWidth = 2.5; for (let i = 1; i < 9; i++) { const t = i / 9; const ax = fx + 24 + t * (fw - 48); const ay = top - 2 - Math.sin(t * Math.PI) * 60; g.beginPath(); g.moveTo(ax, ay); g.lineTo(fx + fw / 2, top - 70); g.stroke(); }
    g.lineWidth = 2; g.strokeStyle = OUT;
    // ramen
    const lit = L.keys >= 3;
    [[fx + 30, top + 40], [fx + fw - 80, top + 40], [fx + 30, top + 128], [fx + fw - 80, top + 128], [fx + fw / 2 - 25, top - 54]].forEach(([wx, wy]) => {
      g.fillStyle = "#f6f4ef"; g.fillRect(wx - 7, wy - 7, 64, 74); g.strokeRect(wx - 7, wy - 7, 64, 74);
      g.fillStyle = "#435c7a"; g.fillRect(wx, wy, 50, 60);
      g.fillStyle = lit ? "#ffe7a8" : "#6f8aa8"; g.fillRect(wx + 3, wy + 3, 20, 26); g.fillRect(wx + 27, wy + 3, 20, 26);
      g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(wx + 5, wy + 33, 4, 22);
      g.fillStyle = "#f6f4ef"; g.fillRect(wx + 23, wy, 4, 60); g.fillRect(wx, wy + 29, 50, 4);
      g.fillStyle = "#e7e2d8"; g.fillRect(wx - 10, wy + 66, 70, 6);
    });
    if (lit) { for (let i = 0; i < 16; i++) { g.fillStyle = ["#ff5a5a", "#ffd25e", "#59c28a", "#5aa8ff"][(i + fl(frame / 20)) % 4]; g.beginPath(); g.arc(fx + 10 + i * (fw - 20) / 15, top + 10 + Math.sin(i * .8) * 4, 3, 0, 7); g.fill(); } }
    // deur
    g.fillStyle = "#f6f4ef"; g.fillRect(x - 10, e.y - 14, e.w + 20, e.h + 14); g.strokeRect(x - 10, e.y - 14, e.w + 20, e.h + 14);
    g.fillStyle = lit ? "#ffe7a8" : "#ffffff"; g.fillRect(x - 2, e.y - 6, e.w + 4, e.h + 6); g.strokeRect(x - 2, e.y - 6, e.w + 4, e.h + 6);
    g.strokeStyle = "#d8d2c6"; g.strokeRect(x + 3, e.y, e.w - 6, 24); g.strokeRect(x + 3, e.y + 30, e.w - 6, 28); g.strokeStyle = OUT;
    g.fillStyle = "#c9a34a"; g.beginPath(); g.arc(x + 25, e.y + 30, 2.5, 0, 7); g.fill();
    g.fillStyle = "#2a2a2a"; g.fillRect(x + 50, by - 54, 22, 14); g.strokeRect(x + 50, by - 54, 22, 14); g.fillStyle = "#c9a34a"; g.fillRect(x + 54, by - 50, 14, 2);
    g.fillStyle = "#d8d0c4"; g.fillRect(x - 16, by - 4, e.w + 32, 4);
  } else if (theme === "huis") {
    g.fillStyle = "#3a3a3a"; g.fillRect(x - 10, e.y - 40, e.w + 20, e.h + 40); g.strokeRect(x - 10, e.y - 40, e.w + 20, e.h + 40);
    const sky = g.createLinearGradient(0, e.y - 34, 0, by); sky.addColorStop(0, "#1b2b4a"); sky.addColorStop(1, "#4d6ea6");
    g.fillStyle = sky; g.fillRect(x - 4, e.y - 34, e.w + 8, e.h + 34);
    g.fillStyle = "#e3ecf7"; g.fillRect(x - 4, by - 20, e.w + 8, 20);
    pineShape(x + 6, by - 14, 30, "#1e3b4c", "#163040", "#eef4ff");
    g.fillStyle = "#c7b9a6"; g.beginPath(); g.moveTo(x + 14, e.y - 10); g.lineTo(x + 44, e.y + 2); g.lineTo(x + 14, e.y + 2); g.fill();
    g.fillStyle = "#3a3a3a"; g.fillRect(x + 14, e.y - 34, 4, e.h + 34);
    g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(x - 2, e.y - 30, 4, e.h + 20);
  } else {
    const cx = x + 16, top = by - 180;
    shadowAt(cx, by, 60);
    g.fillStyle = "#5a3a20"; g.fillRect(cx - 8, by - 24, 16, 24); g.strokeRect(cx - 8, by - 24, 16, 24);
    for (let i = 0; i < 5; i++) {
      const w = 76 - i * 14, yy = by - 22 - i * 30;
      g.fillStyle = OUT; g.beginPath(); g.moveTo(cx - w - 2, yy + 2); g.lineTo(cx + w + 2, yy + 2); g.lineTo(cx, yy - 62); g.fill();
      g.fillStyle = "#226b40"; g.beginPath(); g.moveTo(cx - w, yy); g.lineTo(cx + w, yy); g.lineTo(cx, yy - 58); g.fill();
      g.fillStyle = "#1a5634"; g.beginPath(); g.moveTo(cx, yy); g.lineTo(cx + w, yy); g.lineTo(cx, yy - 58); g.fill();
      g.fillStyle = "#f4f8ff"; g.beginPath(); g.moveTo(cx - w, yy); g.quadraticCurveTo(cx, yy - 8, cx + w, yy); g.lineTo(cx + w - 6, yy - 4); g.quadraticCurveTo(cx, yy - 12, cx - w + 6, yy - 4); g.fill();
    }
    g.strokeStyle = "#ffd25e"; g.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(cx - 50 + i * 12, by - 40 - i * 34); g.quadraticCurveTo(cx, by - 26 - i * 34, cx + 46 - i * 12, by - 46 - i * 34); g.stroke(); }
    for (let i = 0; i < 18; i++) { g.fillStyle = (fl(frame / 15) + i) % 3 ? "#ffd25e" : "#ff8a8a"; g.beginPath(); g.arc(cx - 54 + hash(i) * 108 * (1 - (i % 5) / 6), by - 34 - (i % 5) * 28, 2.5, 0, 7); g.fill(); }
    [[-30, -50], [28, -84], [-12, -118]].forEach(([dx, dy], i) => {
      if (i < L.keys) drawItem("bauble", cx + dx, by + dy, frame * 16);
      else { g.strokeStyle = "rgba(255,255,255,.6)"; g.setLineDash([3, 3]); g.lineWidth = 1.5; g.beginPath(); g.arc(cx + dx, by + dy + 2, 8, 0, 7); g.stroke(); g.setLineDash([]); }
    });
    g.strokeStyle = OUT; g.lineWidth = 2;
    const done = L.keys >= 3;
    if (done) { const sg = g.createRadialGradient(cx, top + 2, 2, cx, top + 2, 40); sg.addColorStop(0, "rgba(255,230,120,.7)"); sg.addColorStop(1, "rgba(255,230,120,0)"); g.fillStyle = sg; g.fillRect(cx - 40, top - 38, 80, 80); }
    g.fillStyle = done ? "#ffe066" : "#8a8a8a"; star(cx, top + 2, 13); g.stroke();
    [[-58, "#d33a3a", "#ffd25e"], [40, "#3d7fd9", "#fff"], [-20, "#59c28a", "#ff5a7a"]].forEach(([dx, c1, c2], i) => {
      const w = 22 - i * 3; g.fillStyle = c1; g.fillRect(cx + dx, by - w, w + 4, w); g.strokeRect(cx + dx, by - w, w + 4, w);
      g.fillStyle = c2; g.fillRect(cx + dx + w / 2, by - w, 4, w); g.fillRect(cx + dx, by - w * .6, w + 4, 3);
    });
  }
}
function star(cx, cy, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * .45 : r; g.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } g.closePath(); g.fill(); }

/* ---------- Bordjes, vlaggen, codepaal, lantaarn ---------- */
function drawSign(s) {
  g.strokeStyle = OUT; g.lineWidth = 2;
  g.fillStyle = "#6b4528"; g.fillRect(s.x + 13, s.y + 2, 6, 30); g.strokeRect(s.x + 13, s.y + 2, 6, 30);
  g.fillStyle = "#c9955a"; g.beginPath(); rp(s.x - 3, s.y - 18, 38, 24, 3); g.fill(); g.stroke();
  g.fillStyle = "#b07e48"; g.fillRect(s.x - 1, s.y - 7, 34, 2);
  g.fillStyle = "#5a3416"; g.fillRect(s.x + 4, s.y - 14, 24, 2); g.fillRect(s.x + 4, s.y - 3, 16, 2);
  g.fillStyle = "#e0e0d8"; g.fillRect(s.x, s.y - 15, 2, 2); g.fillRect(s.x + 30, s.y - 15, 2, 2);
  if (L.d.theme === "sneeuw" || L.d.theme === "stad") { g.fillStyle = "#f4f8ff"; g.beginPath(); rp(s.x - 4, s.y - 22, 40, 6, 3); g.fill(); }
}
/** Checkpoint flags: white until you pass, then the flag of the region (Belgium, Austria, Norway, or a North Pole flag). */
const FLAGS = {
  ardennes: [3, (i, r) => ["#1d1d1d", "#fdda24", "#ef3340"][fl(i / 4)]],
  ardeche: [3, (i, r) => ["#002395", "#ffffff", "#ed2939"][fl(i / 4)]],
  veneto: [3, (i, r) => ["#009246", "#ffffff", "#ce2b37"][fl(i / 4)]],
  tuscany: [3, (i, r) => ["#009246", "#ffffff", "#ce2b37"][fl(i / 4)]],
  // the Gwenn-ha-Du of Brittany: black and white stripes, and a white corner with black ermine spots
  brittany: [9, (i, r) => (i < 5 && r < 5) ? ((i + r) % 2 === 0 && i % 2 === 1 ? "#1d1d1d" : "#ffffff") : (r % 2 ? "#ffffff" : "#1d1d1d")],
  // Denmark: the Dannebrog, a white cross on red
  denmark: [7, (i, r) => i === 4 || r === 3 ? "#ffffff" : "#c8102e"],
  // the Senyera of Catalonia: four red stripes on yellow
  catalonia: [9, (i, r) => r % 2 ? "#da121a" : "#fcdd09"],
  // Greece: nine blue and white stripes, and a white cross on blue in the corner
  greece: [9, (i, r) => (i < 5 && r < 5) ? (i === 2 || r === 2 ? "#ffffff" : "#0d5eaf") : (r % 2 ? "#ffffff" : "#0d5eaf")],
  tirol: [3, (i, r) => r === 1 ? "#ffffff" : "#c8102e"],
  norway: [7, (i, r) => { const v = i === 4 || r === 3, w = i >= 3 && i <= 5 || r >= 2 && r <= 4; return v ? "#00205b" : w ? "#ffffff" : "#ba0c2f"; }],
  // Lapland: the Sámi flag. Red, a green and a yellow stripe, blue, and a ring that is blue on the red side and red on
  // the blue side (12 columns by 8 rows; the ring is centred on the two stripes)
  pole: [8, (i, r) => { const d = Math.hypot(i + .5 - 5, r + .5 - 4); if (Math.abs(d - 2.5) < .62) return i + .5 < 5 ? "#0035ad" : "#d52b1e"; return i < 4 ? "#d52b1e" : i === 4 ? "#007a3d" : i === 5 ? "#ffce00" : "#0035ad"; }],
  netherlands: [3, (i, r) => ["#ae1c28", "#ffffff", "#21468b"][r]],
  smaland: [5, (i, r) => r === 2 || i === 3 || i === 4 ? "#fecc02" : "#006aa7"],
  // the saltire: a white diagonal cross on blue
  scotland: [9, (i, r) => { const d = i * 8 / 11; return Math.abs(r - d) < 1.1 || Math.abs(r - (8 - d)) < 1.1 ? "#ffffff" : "#0065bd"; }],
  // Iceland: a red cross with a white edge on blue, like the Norwegian flag in other colours
  iceland: [7, (i, r) => { const v = i === 4 || r === 3, w = i >= 3 && i <= 5 || r >= 2 && r <= 4; return v ? "#dc1e35" : w ? "#ffffff" : "#02529c"; }],
  dalmatia: [6, (i, r) => i >= 5 && i <= 6 && r >= 1 && r <= 3 ? ((i + r) % 2 ? "#ffffff" : "#d8232a") : ["#d8232a", "#d8232a", "#ffffff", "#ffffff", "#1a3a8a", "#1a3a8a"][r]]
};
function drawCheck(c) {
  g.strokeStyle = OUT; g.lineWidth = 1.5;
  g.fillStyle = "#d8d8d8"; g.fillRect(c.x + 13, c.y - 30, 4, TS + 30); g.strokeRect(c.x + 13, c.y - 30, 4, TS + 30);
  g.fillStyle = "#ffd25e"; g.beginPath(); g.arc(c.x + 15, c.y - 32, 3.5, 0, 7); g.fill(); g.stroke();
  const [rows, col] = FLAGS[REGION.id] || FLAGS.ardennes, h = 18 / rows;
  for (let i = 0; i < 12; i++) {
    const wav = Math.sin(frame / 8 - i * .5) * (1 + i * .25);
    for (let r = 0; r < rows; r++) { g.fillStyle = c.on ? col(i, r) : r % 2 ? "#b9c6d6" : "#d6dee8"; g.fillRect(c.x + 17 + i * 2, c.y - 28 + r * h + wav, 2.2, h + .3); }
  }
}
function drawPad() {
  const p = L.pad;
  g.strokeStyle = OUT; g.lineWidth = 1.5;
  g.fillStyle = "#4a4a4a"; g.fillRect(p.x + 13, p.y + 4, 6, 28); g.strokeRect(p.x + 13, p.y + 4, 6, 28);
  g.fillStyle = "#59647a"; g.beginPath(); rp(p.x + 2, p.y - 20, 28, 28, 4); g.fill(); g.stroke();
  g.fillStyle = "#0b1520"; g.fillRect(p.x + 6, p.y - 16, 20, 7);
  g.fillStyle = L.codeOpen ? "#59c28a" : (fl(frame / 30) % 2 ? "#ff6b6b" : "#a83a3a"); g.fillRect(p.x + 8, p.y - 14, 16, 3);
  g.fillStyle = "#d6dbe6"; for (let i = 0; i < 9; i++) g.fillRect(p.x + 7 + (i % 3) * 7, p.y - 7 + fl(i / 3) * 4.5, 4.5, 3);
}
function drawLantern(l) {
  if (L.d.theme === "stad") return drawCandles(l);
  const lx = l.x + 16, ly = l.y - 14;
  if (l.lit) { const gl = g.createRadialGradient(lx, ly, 2, lx, ly, 90); gl.addColorStop(0, "rgba(255,220,150,.5)"); gl.addColorStop(1, "rgba(255,220,150,0)"); g.fillStyle = gl; g.fillRect(lx - 90, ly - 90, 180, 180); }
  g.strokeStyle = OUT; g.lineWidth = 1.5;
  g.fillStyle = "#2b2b30"; g.fillRect(lx - 2.5, ly + 10, 5, 36); g.fillRect(lx - 7, ly + 42, 14, 4);
  g.fillStyle = "#2b2b30"; g.beginPath(); g.moveTo(lx - 11, ly - 12); g.lineTo(lx + 11, ly - 12); g.lineTo(lx, ly - 22); g.closePath(); g.fill();
  g.fillStyle = l.lit ? "#ffe8b0" : "#56607a"; g.fillRect(lx - 8, ly - 12, 16, 22); g.strokeRect(lx - 8, ly - 12, 16, 22);
  g.fillStyle = "#2b2b30"; g.fillRect(lx - 1, ly - 12, 2, 22);
  if (l.lit) { g.fillStyle = "#ff9b45"; g.beginPath(); g.ellipse(lx, ly - 1 + Math.sin(frame / 12) * .6, 2.6, 5, 0, 0, 7); g.fill(); g.fillStyle = "#fff3c4"; g.beginPath(); g.ellipse(lx, ly, 1.2, 2.5, 0, 0, 7); g.fill(); }
  g.fillStyle = "#f4f8ff"; g.beginPath(); rp(lx - 12, ly - 16, 24, 4, 2); g.fill();
}

/* ---------- The gate halfway: levers, lamps, the bell and the animal; clues for the lock ---------- */
function numPlate(cx, cy, n, col = "#fff4e6") {
  g.fillStyle = OUT; g.beginPath(); g.arc(cx, cy, 8.5, 0, 7); g.fill();
  g.fillStyle = col; g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.fill();
  g.fillStyle = "#2a1404"; g.font = "700 11px Fredoka, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n, cx, cy + .5);
}
function drawSwitch(s) {
  const cx = s.x + 16, by = s.y + TS, kind = L.d.task.kind, look = L.d.task.look;
  g.strokeStyle = OUT; g.lineWidth = 1.5;
  if (kind === "levers") {
    // a lever on a little iron box: down and red when off, up and green when on
    const a = s.on ? -.5 : .5;
    g.save(); g.translate(cx, by - 14); g.rotate(a);
    g.fillStyle = "#5a3a20"; g.fillRect(-2.5, -26, 5, 26); g.strokeRect(-2.5, -26, 5, 26);
    g.fillStyle = s.on ? "#59c28a" : "#e8423a"; g.beginPath(); g.arc(0, -27, 5, 0, 7); g.fill(); g.stroke();
    g.restore();
    g.fillStyle = "#5a6070"; g.beginPath(); rp(cx - 13, by - 16, 26, 16, 3); g.fill(); g.stroke();
    g.fillStyle = s.on ? "#8dffb5" : "#3a3f4a"; g.fillRect(cx - 8, by - 10, 4, 4); g.fillStyle = s.on ? "#3a3f4a" : "#ff8a8a"; g.fillRect(cx + 4, by - 10, 4, 4);
    return;
  }
  // a lamp to light: a lantern on a post, or a torch
  const ly = by - 50;
  if (s.on) { g.fillStyle = grad("lampglow", () => { const gl = g.createRadialGradient(0, 0, 2, 0, 0, 70); gl.addColorStop(0, "rgba(255,210,120,.5)"); gl.addColorStop(1, "rgba(255,210,120,0)"); return gl; });
    const m0 = g.getTransform(); g.translate(cx, ly); g.fillRect(-70, -70, 140, 140); g.setTransform(m0); }
  if (look === "torch") {
    g.fillStyle = "#6b4528"; g.fillRect(cx - 3, ly, 6, by - ly); g.strokeRect(cx - 3, ly, 6, by - ly);
    g.fillStyle = "#3a2a1a"; g.fillRect(cx - 5, ly - 4, 10, 7); g.strokeRect(cx - 5, ly - 4, 10, 7);
    if (s.on) [["#ff5a2a", 16], ["#ff9b45", 12], ["#ffd25e", 7]].forEach(([c, h], i) => { const hh = h + Math.sin(frame / 4 + i) * 3; g.fillStyle = c; g.beginPath(); g.moveTo(cx - 5 + i, ly - 4); g.quadraticCurveTo(cx, ly - 4 - hh * 2, cx + 5 - i, ly - 4); g.fill(); });
    return;
  }
  g.fillStyle = "#2b2b30"; g.fillRect(cx - 2.5, ly + 10, 5, by - ly - 10); g.fillRect(cx - 8, by - 4, 16, 4);
  g.beginPath(); g.moveTo(cx - 10, ly - 10); g.lineTo(cx + 10, ly - 10); g.lineTo(cx, ly - 19); g.closePath(); g.fill();
  g.fillStyle = s.on ? "#ffe8b0" : "#56607a"; g.fillRect(cx - 7, ly - 10, 14, 20); g.strokeRect(cx - 7, ly - 10, 14, 20);
  if (s.on) { g.fillStyle = "#ff9b45"; g.beginPath(); g.ellipse(cx, ly + 1 + Math.sin(frame / 12) * .6, 2.6, 5, 0, 0, 7); g.fill(); }
}
function drawBell(b) {
  const cx = b.x + 16, by = b.y + TS, top = by - 64;
  g.strokeStyle = OUT; g.lineWidth = 1.5;
  g.fillStyle = "#6b4528"; g.fillRect(cx - 18, top, 5, by - top); g.strokeRect(cx - 18, top, 5, by - top); g.fillRect(cx + 13, top, 5, by - top); g.strokeRect(cx + 13, top, 5, by - top);
  g.fillRect(cx - 22, top - 6, 44, 7); g.strokeRect(cx - 22, top - 6, 44, 7);
  const a = Math.sin(b.swing / 3) * b.swing / 120;
  g.save(); g.translate(cx, top + 1); g.rotate(a);
  g.fillStyle = "#e8b44a"; g.beginPath(); g.moveTo(-5, 4); g.quadraticCurveTo(-6, 18, -12, 24); g.lineTo(12, 24); g.quadraticCurveTo(6, 18, 5, 4); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#fff3c4"; g.fillRect(-2, 8, 2, 10);
  g.fillStyle = "#8a6a2a"; g.beginPath(); g.arc(0, 26, 3, 0, 7); g.fill();
  g.restore();
  if (L.timer > 0) { g.fillStyle = "#ffd25e"; g.font = "700 14px Fredoka, sans-serif"; g.textAlign = "center"; g.fillText(Math.ceil(L.timer / 60), cx, top - 16); }
}
function drawAnimal(a) {
  const found = a.follow || a.home, cx = a.x + 16, by = a.y + TS, moving = a.follow && Math.abs(P.vx) > .3, bob = moving ? Math.abs(Math.sin(frame / 5)) * 3 : 0;
  shadowAt(cx, by, found ? 15 : 12);
  g.fillStyle = "#000"; // emoji take the alpha of the fill colour: the shadow's see-through colour made the animal look like a ghost
  const m0 = g.getTransform(); g.translate(cx, by - (found ? 16 : 13) - bob); g.scale(-a.face, 1);
  // once found it is bigger, with a white outline, so you always see it walking with you
  if (found) { g.shadowColor = "#ffffff"; g.shadowBlur = 5 * scale; emoji(L.d.task.animal, 0, 0, 34); emoji(L.d.task.animal, 0, 0, 34); g.shadowBlur = 0; g.shadowColor = "transparent"; }
  else { g.globalAlpha = .6; emoji(L.d.task.animal, 0, 0, 28); g.globalAlpha = 1; } // still hiding: a bit see-through, so it takes some looking
  g.setTransform(m0);
  if (a.follow && (frame % 120) < 50) {
    const yy = by - 48 - ((frame % 120) / 50) * 8;
    g.globalAlpha = 1 - (frame % 120) / 50; emoji("💛", cx, yy, 14); g.globalAlpha = 1;
  }
}
function drawClue(c) {
  const cx = c.x + 16, by = c.y + TS;
  g.strokeStyle = OUT; g.lineWidth = 1.5;
  if (c.kind === "melody") {
    // a bell on a post, in the colour of its note
    const col = c.question ? "#d0c5ad" : NOTES[+c.v - 1][3], a = c.ring ? Math.sin(c.ring / 2.5) * c.ring / 100 : 0;
    g.fillStyle = "#6b4528"; g.fillRect(cx - 2.5, by - 52, 5, 52); g.strokeRect(cx - 2.5, by - 52, 5, 52); g.fillRect(cx - 2.5, by - 54, 16, 5); g.strokeRect(cx - 2.5, by - 54, 16, 5);
    g.save(); g.translate(cx + 10, by - 49); g.rotate(a);
    g.fillStyle = col; g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(-4, 10, -9, 15); g.lineTo(9, 15); g.quadraticCurveTo(4, 10, 3, 0); g.closePath(); g.fill(); g.stroke();
    g.restore();
    if (c.ring) { g.strokeStyle = col; g.lineWidth = 2; for (let i = 1; i <= 2; i++) { g.beginPath(); g.arc(cx + 10, by - 40, 10 + i * 6 + (50 - c.ring) / 5, -.9, .9); g.stroke(); } }
    numPlate(cx, by - 20, c.i + 1);
  } else if (c.kind === "colours") {
    // a lamp post with a coloured globe
    const col = c.question ? "#d0c5ad" : COLOURS[c.v][0];
    g.fillStyle = "#2b2b30"; g.fillRect(cx - 2.5, by - 56, 5, 56); g.fillRect(cx - 8, by - 4, 16, 4);
    const glow = g.createRadialGradient(cx, by - 62, 3, cx, by - 62, 40); glow.addColorStop(0, col + "aa"); glow.addColorStop(1, col + "00");
    g.fillStyle = glow; g.fillRect(cx - 40, by - 102, 80, 80);
    g.fillStyle = col; g.beginPath(); g.arc(cx, by - 62, 9, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,.6)"; g.beginPath(); g.arc(cx - 3, by - 65, 2.5, 0, 7); g.fill();
    numPlate(cx, by - 24, c.i + 1);
  } else if (c.kind === "arrows") {
    // a signpost with an arrow
    g.fillStyle = "#6b4528"; g.fillRect(cx - 3, by - 50, 6, 50); g.strokeRect(cx - 3, by - 50, 6, 50);
    g.fillStyle = "#e8d4a8"; g.beginPath(); rp(cx - 17, by - 62, 34, 26, 4); g.fill(); g.stroke();
    if (c.question) {
      g.fillStyle = "#3a3f4a"; g.font = "700 18px Fredoka, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", cx, by - 49);
    } else {
      g.save(); g.translate(cx, by - 49); g.rotate({ "→": 0, "↓": Math.PI / 2, "←": Math.PI, "↑": -Math.PI / 2 }[c.v]);
      g.fillStyle = "#c43a3a"; g.beginPath(); g.moveTo(-9, -3); g.lineTo(2, -3); g.lineTo(2, -8); g.lineTo(10, 0); g.lineTo(2, 8); g.lineTo(2, 3); g.lineTo(-9, 3); g.closePath(); g.fill();
      g.restore();
    }
    numPlate(cx, by - 20, c.i + 1);
  } else {
    // a stone with a carved letter (indoors: a wooden letter block)
    if (L.d.theme === "huis") { g.fillStyle = "#e0b070"; g.beginPath(); rp(cx - 16, by - 32, 32, 32, 4); g.fill(); g.stroke(); g.fillStyle = "#c8955a"; g.fillRect(cx - 12, by - 28, 24, 2); }
    else { g.fillStyle = "#8a8f98"; g.beginPath(); g.ellipse(cx, by - 16, 18, 17, 0, Math.PI, 0); g.lineTo(cx + 18, by); g.lineTo(cx - 18, by); g.closePath(); g.fill(); g.stroke(); }
    if (L.d.theme === "sneeuw") { g.fillStyle = "#f4f8ff"; g.beginPath(); g.ellipse(cx, by - 31, 12, 4, 0, 0, 7); g.fill(); }
    g.fillStyle = "#3a3f4a"; g.font = "700 18px Fredoka, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(c.question ? "?" : c.v, cx, by - 15);
    numPlate(cx + 17, by - 30, c.i + 1);
  }
}

/** Een kaarsenstandaard in de kerk: een paar kaarsjes branden al, en je kunt er een bij aansteken. */
function drawCandles(l) {
  const cx = l.x + 16, by = l.y + TS;
  const lit = [0, 1, 0, 1, 1, 0, 1].map((v, i) => v || (l.lit && i === 2));
  if (lit.some(Boolean)) { const gl = g.createRadialGradient(cx, by - 34, 2, cx, by - 34, 70); gl.addColorStop(0, `rgba(255,214,140,${l.lit ? .55 : .35})`); gl.addColorStop(1, "rgba(255,214,140,0)"); g.fillStyle = gl; g.fillRect(cx - 70, by - 104, 140, 140); }
  g.strokeStyle = OUT; g.lineWidth = 1.5;
  g.fillStyle = "#2b2b30"; g.fillRect(cx - 2, by - 26, 4, 26); g.fillRect(cx - 10, by - 3, 20, 3);
  g.fillStyle = "#3a3a42"; g.beginPath(); rp(cx - 26, by - 30, 52, 6, 2); g.fill(); g.stroke();
  lit.forEach((on, i) => {
    const x = cx - 22 + i * 7.3;
    g.fillStyle = "#f6f1e4"; g.fillRect(x - 1.8, by - 37, 3.6, 7);
    if (on) { g.fillStyle = "#ff9b45"; g.beginPath(); g.ellipse(x, by - 40 + Math.sin(frame / 10 + i) * .4, 1.6, 3, 0, 0, 7); g.fill(); g.fillStyle = "#fff3c4"; g.beginPath(); g.ellipse(x, by - 39.5, .7, 1.5, 0, 0, 7); g.fill(); }
  });
}

/* ---------- Sfeer-deeltjes ---------- */
let leaves = [], motes = [];
function worldEffectsLevel() { return typeof gfxEffectsLevel === "function" ? gfxEffectsLevel() : 2; }
function drawAmbient(theme) {
  const effects = worldEffectsLevel();
  // (in autumn the leaves fall, also in a summer-like world)
  const summerWood = theme === "bos" && !!(L && L.d.summer && !L.d.autumn);
  if (leaves.summer !== summerWood) { leaves = []; leaves.summer = summerWood; }
  if (effects === 0) { leaves.length = 0; motes.length = 0; return; }
  if (summerWood) {
    // a summer forest: butterflies instead of autumn leaves
    const count = effects === 1 ? 5 : 10;
    if (leaves.length > count) leaves.length = count;
    while (leaves.length < count) leaves.push({ x: Math.random() * viewW, y: 60 + Math.random() * (VIEW_H - 160), vy: 0, r: Math.random() * 6, c: ["#f5d23a", "#f4f4f0", "#e8823a", "#9ad0f0"][leaves.length % 4] });
    for (const l of leaves) {
      if (state === "play" && !dialog) { l.x += .6 + Math.sin(frame / 30 + l.r) * .8; l.y += Math.sin(frame / 17 + l.r * 3) * .7; }
      if (l.x > viewW + 10) { l.x = -10; l.y = 60 + Math.random() * (VIEW_H - 160); }
      const f = Math.abs(Math.sin(frame / 4 + l.r)) * 4 + 1;
      g.fillStyle = l.c; g.beginPath(); g.ellipse(l.x - 2.5, l.y, f, 3.5, 0, 0, 7); g.ellipse(l.x + 2.5, l.y, f, 3.5, 0, 0, 7); g.fill();
      g.fillStyle = "#2a2a2a"; g.fillRect(l.x - .7, l.y - 3, 1.4, 6);
    }
    return;
  }
  if (theme === "bos") {
    const count = effects === 1 ? 7 : 14;
    if (leaves.length > count) leaves.length = count;
    while (leaves.length < count) leaves.push({ x: Math.random() * viewW, y: -Math.random() * VIEW_H, vy: .5 + Math.random() * .6, r: Math.random() * 6, c: ["#e0862e", "#f2b53c", "#c9562b"][leaves.length % 3] });
    for (const l of leaves) {
      if (state === "play" && !dialog) { l.y += l.vy; l.x += Math.sin(frame / 40 + l.r) * .8; l.r += .03; }
      if (l.y > VIEW_H) { l.y = -10; l.x = Math.random() * viewW; }
      g.save(); g.translate(l.x, l.y); g.rotate(l.r); g.fillStyle = l.c; g.beginPath(); g.ellipse(0, 0, 5, 2.5, 0, 0, 7); g.fill(); g.restore();
    }
  } else if (theme === "huis") {
    const count = effects === 1 ? 13 : 26;
    if (motes.length > count) motes.length = count;
    while (motes.length < count) motes.push({ x: Math.random() * viewW, y: Math.random() * VIEW_H, p: Math.random() * 6 });
    g.fillStyle = "rgba(255,240,200,.55)";
    for (const m of motes) { m.y -= .12; m.x += Math.sin(frame / 60 + m.p) * .15; if (m.y < 0) m.y = VIEW_H; g.fillRect(m.x, m.y, 1.6, 1.6); }
  }
}
function drawFlakes() {
  const effects = worldEffectsLevel(), count = effects === 0 ? 0 : effects === 1 ? 40 : 120;
  if (flakes.length > count) flakes.length = count;
  while (flakes.length < count) flakes.push({ x: Math.random() * 2000, y: Math.random() * VIEW_H, vy: .4 + Math.random() * 1, r: .8 + Math.random() * 2.2, p: Math.random() * 6 });
  if (!count) { g.globalAlpha = 1; return; }
  g.fillStyle = "#fff";
  for (const f of flakes) { g.globalAlpha = .5 + f.r / 6; g.beginPath(); g.arc(f.x % (viewW + 10), f.y, f.r, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}
function vignette() {
  screenCached("vignette", () => {
    g.fillStyle = grad("vignette", () => {
      const vg = g.createRadialGradient(viewW / 2, VIEW_H * .55, VIEW_H * .45, viewW / 2, VIEW_H * .55, Math.max(viewW, VIEW_H) * .8);
      vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(10,10,30,.32)"); return vg;
    }); g.fillRect(0, 0, viewW, VIEW_H);
  });
}

/* ---------- Region gameplay: water, movers and darkness ---------- */
/** Water in the gaps (North Pole and Norway): you see what you would fall into. */
const ICE_WATER = { faroe: "#2a5a7a", ocean: "#24506e", reykjavik: "#2a5a7a", blackbeach: "#2a5470", glacier: "#4a8aa8", geysir: "#5ab8c8", fossar: "#3a8aa0" };
function waterColour() { const sc = sceneOf(L.d); if (L.d.lava) return "#e8601a"; if (ICE_WATER[sc]) return ICE_WATER[sc]; return L.d.summer ? (sc === "falls" ? "#2aa88a" : sc === "saturnia" ? "#5ac4d2" : sc === "ardeche" ? "#3a9a88" : ["laguna", "venezia", "burano"].includes(sc) ? "#3a8a96" : sc === "smaland" ? "#2a6a9a" : "#2aa0b8") : sc === "pole" ? "#2a5f8f" : "#1d3b66"; }
/** Water in the gaps. Each stretch of water is one rectangle (drawn per tile, the edges would show as thin lines).
 *  With `front` (columns from–to, see-through) it is drawn again in front of a swimmer: the same colour as the water
 *  behind, so you only see that the lower half of the swimmer is under water, not a box. */
function drawWater(cx, front) {
  const effects = worldEffectsLevel();
  let x0 = Math.max(0, fl(cx / TS) - 1), x1 = Math.min(L.w - 1, fl((cx + viewW) / TS) + 1);
  const wet = x => x >= 0 && x < L.w && L.grid[ROWS - 1][x] !== "#";
  if (front) { x0 = front[0]; x1 = front[1]; while (wet(x0 - 1) && waterTop(x0 - 1) === waterTop(x0)) x0--; while (wet(x1 + 1) && waterTop(x1 + 1) === waterTop(x1)) x1++; g.globalAlpha = .8; }
  for (let x = x0; x <= x1; x++) {
    if (!wet(x)) continue;
    // one rectangle per stretch at the same height (the river steps down at its waterfalls)
    const top = waterTop(x);
    let e = x; while (e < x1 && wet(e + 1) && waterTop(e + 1) === top) e++;
    g.fillStyle = waterColour(); g.fillRect(x * TS, top, (e - x + 1) * TS, VIEW_H - top);
    if (!front && L.d.river) {
      const r = L.d.river;
      // a waterfall where the next stretch is lower: a white sheet of water falling down, and foam at the bottom
      if (wet(e + 1) && waterTop(e + 1) > top) {
        const fx = (e + 1) * TS, low = waterTop(e + 1);
        g.fillStyle = "rgba(235,250,250,.9)"; g.fillRect(fx - 4, top, 10, low - top + 4);
        if (effects > 0) {
          g.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < (effects === 1 ? 2 : 3); i++) g.fillRect(fx - 3 + i * 3, top + ((frame * 2 + i * 9) % (low - top)), 1.5, 8);
          for (let i = 0; i < (effects === 1 ? 3 : 6); i++) { g.beginPath(); g.arc(fx + 4 + i * 6, low + 2 + Math.sin(frame / 5 + i) * 1.5, 3.5 - i * .4, 0, 7); g.fill(); }
        }
      }
      // the rapids: fast white foam streaks
      if (effects > 0) {
        g.fillStyle = "rgba(255,255,255,.75)";
        for (const [a, b] of r.rapids) for (let c = Math.max(a, x); c <= Math.min(b, e); c++) for (let i = 0; i < (effects === 1 ? 1 : 3); i++) g.fillRect(c * TS + ((frame * 2.4 + i * 11 + c * 5) % (TS - 6)), top + 2 + i * 6, 6, 1.5);
      } else {
        g.save();
        g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 1.5;
        for (const [a, b] of r.rapids) for (let c = Math.max(a, x); c <= Math.min(b, e); c += 3) {
          const fx = c * TS + 9, fy = top + 8;
          g.beginPath(); g.moveTo(fx, fy - 3); g.lineTo(fx + 4, fy); g.lineTo(fx, fy + 3);
          g.moveTo(fx + 6, fy - 3); g.lineTo(fx + 10, fy); g.lineTo(fx + 6, fy + 3); g.stroke();
        }
        g.restore();
      }
    }
    // lava (the volcano): a glow above it, dark crust drifting on top and bright cracks
    if (L.d.lava && !front) {
      g.fillStyle = "rgba(255,130,40,.22)"; g.fillRect(x * TS, top - 14, (e - x + 1) * TS, 14);
      g.fillStyle = "#ffb03a"; g.fillRect(x * TS, top, (e - x + 1) * TS, 3);
      if (effects > 0) { g.fillStyle = "rgba(60,20,10,.55)"; for (let c = x; c <= e; c++) g.fillRect(c * TS + ((frame * .25 + c * 11) % (TS - 10)), top + 8 + (c % 3) * 7, 10, 3); }
    }
    if (effects > 0) {
      g.fillStyle = L.d.lava ? "rgba(255,230,140,.7)" : "rgba(255,255,255,.45)";
      for (let c = x; c <= e; c++) for (let i = 0; i < (effects === 1 ? 1 : 2); i++) g.fillRect(c * TS + ((frame * .4 + i * 16 + c * 7) % (TS - 8)), top + 3 + i * 9, 8, 1.5);
    }
    x = e;
  }
  g.globalAlpha = 1;
}
/** A canoe around the player (cx, the waterline y): red with a yellow stripe, and a paddle going left and right. */
function drawCanoe(cx, y, face, pace) {
  g.save(); g.strokeStyle = OUT; g.lineWidth = 2; g.lineJoin = "round";
  // the paddle: a shaft in your hands, the blade dipping in on one side, then the other
  const a = Math.sin(frame / (pace ? 8 : 20)) * .7;
  g.save(); g.translate(cx, y - 14); g.rotate(a);
  g.strokeStyle = "#6a4426"; g.lineWidth = 3; g.beginPath(); g.moveTo(-26, 10); g.lineTo(26, -10); g.stroke();
  g.fillStyle = "#f2c42a"; g.strokeStyle = OUT; g.lineWidth = 1.5; [[-26, 10], [26, -10]].forEach(([bx, by]) => { g.beginPath(); g.ellipse(bx, by, 7, 3.5, -.38, 0, 7); g.fill(); g.stroke(); });
  g.restore();
  // the hull, in front of your legs
  g.fillStyle = "#d8402a"; g.beginPath(); g.moveTo(cx - 34, y - 8); g.quadraticCurveTo(cx - 30, y + 8, cx - 10, y + 10); g.lineTo(cx + 10, y + 10);
  g.quadraticCurveTo(cx + 30, y + 8, cx + 34, y - 8); g.quadraticCurveTo(cx, y - 2, cx - 34, y - 8); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#f2c42a"; g.beginPath(); g.moveTo(cx - 31, y - 4); g.quadraticCurveTo(cx, y + 2, cx + 31, y - 4); g.lineTo(cx + 30, y - 1); g.quadraticCurveTo(cx, y + 5, cx - 30, y - 1); g.closePath(); g.fill();
  g.restore();
}
/* ---------- Rides (genLevel(): `ride`): skis, a sledge, skates, bikes, a kicksled, a husky sledge ----------
   Drawn around the player: cx is the middle, y the feet, k the size of the character. The person is drawn by render();
   on a sledge and a bike only the part above the seat (rideClip()), with the legs drawn here. */
/** Two skis with turned-up tips and two poles. */
function drawSkis(cx, y, face, k) {
  g.save(); g.translate(cx, y); g.scale(face, 1); g.lineJoin = "round"; g.lineCap = "round";
  // the poles, from the hands back into the snow
  g.strokeStyle = "#2a2f3c"; g.lineWidth = 2;
  [[2, -18 * k, -16, 0], [6, -17 * k, -10, 1]].forEach(([hx, hy, px, py]) => { g.beginPath(); g.moveTo(hx, hy); g.lineTo(px, py); g.stroke(); g.fillStyle = "#2a2f3c"; g.beginPath(); g.arc(px + 1, py - 3, 2.2, 0, 7); g.fill(); });
  // two skis, the near one a bit lower
  [[-1, "#d8402a"], [1, "#2e5a9a"]].forEach(([o, c]) => {
    g.fillStyle = c; g.strokeStyle = OUT; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(-24, y0(o)); g.lineTo(18, y0(o)); g.quadraticCurveTo(26, y0(o), 27, y0(o) - 6); g.lineTo(24, y0(o) - 5); g.quadraticCurveTo(22, y0(o) - 2, 18, y0(o) - 2.5); g.lineTo(-24, y0(o) - 2.5); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#2a2f3c"; g.fillRect(-4, y0(o) - 4.5, 8, 2);
  });
  function y0(o) { return 1 + o * .8; }
  g.restore();
}
/** A wooden sledge you sit in: slats, a curled front and two runners. Your legs go along the top, forwards. */
function drawSled(cx, y, face, k, pants, overturned = false) {
  g.save(); g.translate(cx, y); g.scale(face, 1); g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = OUT;
  // legs stretched forwards, feet on the front
  if (!overturned) {
    g.lineWidth = 6 * k; g.strokeStyle = shade(pants, -.15); g.beginPath(); g.moveTo(-2, -11); g.lineTo(15, -12); g.stroke();
    g.fillStyle = "#3a2a22"; g.beginPath(); g.ellipse(17, -13, 3.2 * k, 4 * k, 0, 0, 7); g.fill();
  }
  // the runners, curling up at the front
  g.strokeStyle = "#5a3a20"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-24, 0); g.lineTo(18, 0); g.quadraticCurveTo(28, 0, 26, -10); g.stroke();
  // the body of the sledge
  g.fillStyle = "#b8743a"; g.strokeStyle = OUT; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(-24, -10); g.lineTo(20, -10); g.quadraticCurveTo(25, -10, 25, -6); g.lineTo(23, -3); g.lineTo(-24, -3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#d89a5a"; g.fillRect(-22, -9, 42, 2);
  [-16, -4, 8].forEach(x => { g.fillStyle = "#5a3a20"; g.fillRect(x, -3, 2.5, 3); });
  g.restore();
}
/** Ice skates: a shiny blade under each shoe. */
function drawSkates(cx, y, face, k) {
  g.save(); g.translate(cx, y); g.scale(face, 1); g.lineCap = "round";
  [-4, 4].forEach(x => { g.strokeStyle = "#dfe8f2"; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 6 * k, 1); g.lineTo(x + 6 * k, 1); g.quadraticCurveTo(x + 8 * k, 1, x + 7.5 * k, -1); g.stroke();
    g.strokeStyle = "#8a96a8"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 3 * k, 0); g.lineTo(x - 3 * k, -1.5); g.moveTo(x + 3 * k, 0); g.lineTo(x + 3 * k, -1.5); g.stroke(); });
  g.restore();
}
/** A kicksled: long runners, a seat ahead and handles for the standing rider. */
function drawKicksled(cx, y, face) {
  g.save(); g.translate(cx, y); g.scale(face, 1); g.lineCap = "round"; g.lineJoin = "round";
  g.strokeStyle = "#324456"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(-26, 0); g.lineTo(22, 0); g.quadraticCurveTo(29, 0, 27, -6);
  g.moveTo(-8, 0); g.lineTo(-8, -31); g.lineTo(-14, -31);
  g.moveTo(16, 0); g.lineTo(16, -18); g.lineTo(-8, -18); g.stroke();
  g.fillStyle = "#b8743a"; g.strokeStyle = OUT; g.lineWidth = 1.5;
  g.beginPath(); rp(-7, -21, 27, 5, 2); g.fill(); g.stroke();
  g.restore();
}
/** A husky team pulls a traditional standing sledge. */
function drawHuskySled(cx, y, face, phase) {
  g.save(); g.translate(cx, y); g.scale(face, 1); g.lineCap = "round"; g.lineJoin = "round";
  g.strokeStyle = "#795c45"; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(20, -8); g.lineTo(42, -12); g.lineTo(75, -12); g.stroke();
  for (const [x, colour] of [[48, "#7b8998"], [HUSKY_LEAD - 20, "#515d6a"]]) {
    g.save(); g.translate(x, 0); g.lineWidth = 1.3; g.strokeStyle = OUT;
    trotLegs(phase, [[-9, -8, 8, 3], [-5, -8, 8, 3], [5, -8, 8, 3], [9, -8, 8, 3]], .6, "#a2aab4", "#e7ebee", "#59636a");
    g.translate(0, stepBob(phase));
    blob(colour, () => { g.moveTo(-12, -12); g.quadraticCurveTo(-22, -18, -15, -23); g.quadraticCurveTo(-16, -17, -10, -17); g.closePath(); });
    blob(colour, () => g.ellipse(0, -13, 14, 8, 0, 0, 7));
    g.fillStyle = "#e7ebee"; g.beginPath(); g.ellipse(1, -9, 10, 4, 0, 0, 7); g.fill();
    blob(colour, () => g.ellipse(12, -19, 7, 6, 0, 0, 7));
    blob(colour, () => { g.moveTo(8, -23); g.lineTo(9, -30); g.lineTo(13, -24); g.closePath(); });
    blob("#e7ebee", () => g.ellipse(16, -17, 5, 3, 0, 0, 7));
    g.fillStyle = "#25313c"; g.beginPath(); g.arc(20, -18, 1.4, 0, 7); g.fill();
    g.fillStyle = "#83c9e8"; g.beginPath(); g.arc(13, -20, 1.5, 0, 7); g.fill();
    g.strokeStyle = "#b53c32"; g.lineWidth = 2; g.beginPath(); g.moveTo(-4, -19); g.lineTo(2, -8); g.stroke();
    g.restore();
  }
  g.strokeStyle = "#4d3324"; g.lineWidth = 3; g.beginPath();
  g.moveTo(-24, 0); g.lineTo(18, 0); g.quadraticCurveTo(25, 0, 24, -6);
  g.moveTo(-15, 0); g.lineTo(-15, -14); g.lineTo(12, -14); g.lineTo(17, 0);
  g.moveTo(10, -14); g.lineTo(12, -30); g.lineTo(16, -30); g.stroke();
  g.fillStyle = "#b8743a"; g.strokeStyle = OUT; g.lineWidth = 1.5;
  g.beginPath(); rp(-16, -13, 31, 8, 3); g.fill(); g.stroke();
  g.fillStyle = "#d89a5a"; g.fillRect(-12, -11, 23, 2);
  g.restore();
}
const RAILBIKE_GRIP = [19, -31], BIKE_GRIP = [13, -30];
/** A pedal trolley whose wheels stay on the rail. */
function drawRailbike(cx, y, face, k, pedal, damaged = false) {
  g.save(); g.translate(cx, y); g.scale(face * k, k); g.lineCap = "round"; g.lineJoin = "round";
  for (const x of [-18, 18]) {
    g.save(); g.translate(x, -6);
    if (damaged && x > 0) { g.rotate(-.5); g.scale(.55, 1); }
    g.fillStyle = "#344252"; g.strokeStyle = OUT; g.lineWidth = 2;
    g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = "#c9ced8"; g.lineWidth = 1;
    g.beginPath(); g.moveTo(-Math.cos(pedal) * 4, -Math.sin(pedal) * 4); g.lineTo(Math.cos(pedal) * 4, Math.sin(pedal) * 4); g.stroke(); g.restore();
  }
  g.strokeStyle = OUT; g.lineWidth = 5; g.beginPath(); g.moveTo(-22, -13); g.lineTo(22, -13); g.moveTo(-5, -13); g.lineTo(-5, -26); g.moveTo(14, -13); g.lineTo(14, -30); g.lineTo(...RAILBIKE_GRIP); g.stroke();
  g.strokeStyle = "#d99b37"; g.lineWidth = 3; g.beginPath(); g.moveTo(-22, -13); g.lineTo(22, -13); g.moveTo(-5, -13); g.lineTo(-5, -26); g.moveTo(14, -13); g.lineTo(14, -30); g.stroke();
  g.fillStyle = "#633c28"; g.beginPath(); g.ellipse(-5, -27, 8, 2.5, 0, 0, 7); g.fill();
  g.restore();
}
/** The rail and the two kinds of obstacle for the rail bike. */
function drawRailTrack(c0, c1) {
  const r = L.d.ride, y = r.row * TS;
  for (let c = Math.max(c0, r.x0); c <= Math.min(c1, r.x1); c++) {
    const x = c * TS;
    g.fillStyle = "#63452f"; g.fillRect(x + 2, y - 4, 12, 4); g.fillRect(x + 19, y - 4, 11, 4);
    g.fillStyle = "#9caab5"; g.fillRect(x, y - 5, TS + 1, 2);
  }
  for (const c of [r.x0 - 1, r.x1 + 1]) {
    if (c < c0 || c > c1) continue;
    const x = c * TS;
    g.fillStyle = "#343d45"; g.fillRect(x, y - 5, TS, 9);
    g.fillStyle = "#a9b5b8";
    for (let i = 3; i < TS; i += 6) g.fillRect(x + i, y - 4, 2, 7);
    g.fillRect(x, y - 5, TS, 1); g.fillRect(x, y + 3, TS, 1);
  }
}
/** Branches and ribbons along a ride. */
function drawRideHazards(c0, c1) {
  const r = L.d.ride, y = r.row * TS;
  for (const h of r.hazards) {
    if (h.x < c0 - 1 || h.x > c1 + (h.canopy ? 3 : 1)) continue;
    const x = h.x * TS + 16;
    g.save(); g.lineCap = "round"; g.lineJoin = "round";
    if (h.kind === "branch") {
      const by = y - h.clearance - 3;
      if (h.canopy) {
        g.strokeStyle = "#67442b"; g.lineWidth = 8; g.beginPath();
        g.moveTo(x - 64, y); g.lineTo(x - 64, y - RAIL_CANOPY_HEIGHT); g.stroke();
        g.lineWidth = 5; g.beginPath(); g.moveTo(x - 64, y - RAIL_CANOPY_HEIGHT);
        g.quadraticCurveTo(x, y - RAIL_CANOPY_HEIGHT - 8, x, y - RAIL_CANOPY_HEIGHT + 10); g.lineTo(x, by); g.stroke();
        g.fillStyle = "#285f34"; g.beginPath();
        g.ellipse(x - 76, y - RAIL_CANOPY_HEIGHT, 18, 14, -.3, 0, 7);
        g.ellipse(x - 57, y - RAIL_CANOPY_HEIGHT - 7, 18, 15, .2, 0, 7);
        g.ellipse(x - 47, y - RAIL_CANOPY_HEIGHT + 2, 15, 11, .3, 0, 7); g.fill();
        for (let ly = y - RAIL_CANOPY_HEIGHT + 5; ly < by - 3; ly += 12) {
          g.fillStyle = "#285f34"; g.beginPath(); g.ellipse(x - 7, ly, 9, 7, -.4, 0, 7); g.ellipse(x + 7, ly + 5, 9, 7, .4, 0, 7); g.fill();
          g.fillStyle = "#438148"; g.beginPath(); g.ellipse(x - 7, ly - 1, 5, 3, -.4, 0, 7); g.ellipse(x + 7, ly + 4, 5, 3, .4, 0, 7); g.fill();
        }
      }
      g.strokeStyle = "#67442b"; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 13, by); g.lineTo(x + 13, by); g.moveTo(x + 2, by); g.lineTo(x + 11, by - 18); g.stroke();
      g.fillStyle = "#3e793e"; for (const [dx, dy] of [[-12, -4], [11, -18], [13, -4]]) { g.beginPath(); g.ellipse(x + dx, by + dy, 7, 4, -.4, 0, 7); g.fill(); }
    } else {
      g.strokeStyle = "#b9a58a"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 15, y - 90); g.lineTo(x - 15, y - 40); g.moveTo(x + 15, y - 90); g.lineTo(x + 15, y - 40); g.stroke();
      g.fillStyle = "#dc4b37"; g.strokeStyle = OUT; g.lineWidth = 1.5; g.beginPath(); rp(x - 16, y - 43, 32, 9, 2); g.fill(); g.stroke();
      g.fillStyle = "#f8d768"; g.fillRect(x - 12, y - 40, 24, 3);
    }
    g.restore();
  }
}
/** A white bike (the free bikes of the Hoge Veluwe), behind the rider; pedal = how far the wheels have turned. */
function drawBike(cx, y, face, k, pedal, damaged = false) {
  g.save(); g.translate(cx, y); g.scale(face, 1); g.lineJoin = "round"; g.lineCap = "round";
  const r = 10, wy = -r, back = -17, front = 18, crank = [0, -10], seat = [-4, -26], bar = BIKE_GRIP;
  for (const wx of [back, front]) {
    g.save(); g.translate(wx, wy);
    if (damaged && wx === front) { g.rotate(-.5); g.scale(.5, 1); }
    g.strokeStyle = "#2a2f3c"; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
    g.strokeStyle = "#c9ced8"; g.lineWidth = 1; for (let i = 0; i < 3; i++) { const a = pedal + i * Math.PI / 3; g.beginPath(); g.moveTo(-Math.cos(a) * r, -Math.sin(a) * r); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); }
    g.restore();
  }
  g.strokeStyle = OUT; g.lineWidth = 4.5;
  const tubes = () => { g.beginPath(); g.moveTo(back, wy); g.lineTo(...crank); g.lineTo(...seat); g.lineTo(back, wy); g.moveTo(...seat); g.lineTo(bar[0] - 2, bar[1] + 6); g.lineTo(...crank); g.moveTo(bar[0] - 2, bar[1] + 6); g.lineTo(front, wy); g.stroke(); };
  tubes(); g.strokeStyle = "#f4f6f8"; g.lineWidth = 2.5; tubes();
  g.strokeStyle = OUT; g.lineWidth = 2; g.beginPath(); g.moveTo(bar[0] - 3, bar[1]); g.lineTo(bar[0] + 3, bar[1] - 1); g.stroke();
  g.fillStyle = "#3a2a22"; g.beginPath(); g.ellipse(seat[0], seat[1] - 1, 5, 2, 0, 0, 7); g.fill();
  g.restore();
}
/** The pedalling legs on a bike, from the saddle to the pedals (drawn after the rider, in front of the bike). */
function drawBikeLegs(cx, y, face, k, pedal, pants, seatY = -26) {
  g.save(); g.translate(cx, y); g.scale(face, 1); g.lineJoin = "round"; g.lineCap = "round";
  for (const [ph, c] of [[pedal + Math.PI, shade(pants, -.25)], [pedal, pants]]) {
    const px = Math.cos(ph) * 6, py = -10 + Math.sin(ph) * 6, hip = [-3, seatY + 1], knee = [(hip[0] + px) / 2 + 6, (hip[1] + py) / 2 - 2];
    g.strokeStyle = c; g.lineWidth = 5.5 * k; g.beginPath(); g.moveTo(...hip); g.lineTo(...knee); g.lineTo(px, py); g.stroke();
    g.fillStyle = "#3a2a22"; g.beginPath(); g.ellipse(px + 1.5, py, 3.5 * k, 2.2 * k, 0, 0, 7); g.fill();
  }
  g.restore();
}
/** A rider sitting on the ground after falling off a ride. */
function drawFallenRider(ch, x, feet, face, hat, theme, summer) {
  const k = ch.size || 1, hip = ch.kid ? 12 : 13;
  shadowAt(x, feet, 14 * k);
  drawPerson(ch, x, feet + (hip - 5) * k, 1, face, 0, false, hat,
    { t: frame * 16, scarf: theme === "sneeuw" || theme === "stad", summer, hideLegs: true });
  g.save(); g.translate(x, feet); g.scale(face * k, k); g.lineCap = "round"; g.lineJoin = "round";
  g.strokeStyle = ch.pants; g.lineWidth = 5; g.beginPath(); g.moveTo(-2, -5); g.lineTo(7, -6); g.lineTo(13, -2); g.stroke();
  g.fillStyle = ch.shoes || "#3a2a22"; g.beginPath(); g.ellipse(14, -2, 4, 2.5, 0, 0, 7); g.fill();
  g.restore();
}
/** A SUP board on the sea: a long board with a turned-up nose and a stripe, rocking gently on the waves. */
function drawSup(cx, y, face, rock) {
  g.save(); g.translate(cx, y); g.rotate(rock || 0); g.scale(face, 1); g.lineJoin = "round"; g.strokeStyle = OUT; g.lineWidth = 1.5;
  g.fillStyle = "#f4f7f2"; g.beginPath(); g.moveTo(-30, -1); g.lineTo(24, -1); g.quadraticCurveTo(33, -2, 34, -6); g.quadraticCurveTo(35, 0, 28, 4);
  g.lineTo(-27, 4); g.quadraticCurveTo(-32, 3, -30, -1); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#1fa5b5"; g.fillRect(-26, .3, 52, 1.6);
  g.fillStyle = "#f07a3a"; g.fillRect(-4, -1, 9, 1.2);
  g.restore();
}
/** Is this a ride on the sea (SUP board, pedal boat)? world.js keeps its own check (like rideOnSea() in game.js), so a
 *  newer world.js still works next to an older cached levelgen.js without SEA_RIDES. */
function seaRideKind(kind) { return kind === "sup" || kind === "pedalo"; }
/** A pedal boat (Catalonia): two white floats, a seat with a backrest and a little yellow slide behind it, and a
 *  paddle wheel at the back that turns with the pedalling. Drawn in two parts around the rider: "back" (floats, seat,
 *  slide) before, "front" (the near float and the wheel cover, over the legs) after. */
function drawPedalo(cx, y, face, rock, pedal, part) {
  g.save(); g.translate(cx, y); g.rotate(rock || 0); g.scale(face, 1); g.lineJoin = "round"; g.strokeStyle = OUT; g.lineWidth = 1.5;
  const float = (dy, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(-34, dy - 3); g.lineTo(26, dy - 3); g.quadraticCurveTo(38, dy - 4, 38, dy - 9); g.quadraticCurveTo(40, dy + 2, 30, dy + 5); g.lineTo(-31, dy + 5); g.quadraticCurveTo(-37, dy + 4, -34, dy - 3); g.closePath(); g.fill(); g.stroke(); };
  if (part === "back") {
    float(-3, "#e8eef0");
    // the slide: a yellow chute from the back down to the water
    g.fillStyle = "#f2c42a"; g.beginPath(); g.moveTo(-30, -30); g.quadraticCurveTo(-36, -14, -44, -4); g.lineTo(-38, -2); g.quadraticCurveTo(-30, -14, -24, -28); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#f2c42a"; g.fillRect(-31, -34, 9, 6); g.strokeRect(-31, -34, 9, 6);
    // the seat with its backrest
    g.fillStyle = "#2a8ad0"; g.beginPath(); rp(-14, -16, 20, 5, 2); g.fill(); g.stroke();
    g.beginPath(); rp(-17, -34, 6, 22, 2); g.fill(); g.stroke();
  } else {
    // the paddle wheel at the back turns with the pedals
    g.save(); g.translate(-22, -4); g.rotate(-pedal);
    g.strokeStyle = "#5a6070"; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(-8, 0); g.lineTo(8, 0); g.stroke(); }
    g.restore(); g.strokeStyle = OUT; g.lineWidth = 1.5;
    g.fillStyle = "#f4f7f2"; g.beginPath(); g.moveTo(-30, -10); g.quadraticCurveTo(-22, -18, -14, -10); g.lineTo(-14, -6); g.lineTo(-30, -6); g.closePath(); g.fill(); g.stroke();
    float(2, "#f8fbfc");
    g.fillStyle = "#2a8ad0"; g.fillRect(-28, 1.5, 54, 2);
    // the pedals under the front deck
    g.fillStyle = "#f8fbfc"; g.beginPath(); g.moveTo(4, -2); g.lineTo(22, -2); g.quadraticCurveTo(26, -10, 20, -14); g.lineTo(10, -14); g.closePath(); g.fill(); g.stroke();
  }
  g.restore();
}
/** The legs on a pedal boat: from the seat forward to the pedals under the deck, going round. */
function drawPedaloLegs(cx, seatY, face, k, pedal, pants) {
  g.save(); g.translate(cx, seatY); g.scale(face, 1); g.lineJoin = "round"; g.lineCap = "round";
  for (const [ph, c] of [[pedal + Math.PI, shade(pants, -.25)], [pedal, pants]]) {
    const px = 16 + Math.cos(ph) * 4, py = 8 + Math.sin(ph) * 4, hip = [-1, 0], knee = [(hip[0] + px) / 2 + 2, Math.min(hip[1], py) - 5];
    g.strokeStyle = c; g.lineWidth = 5.5 * k; g.beginPath(); g.moveTo(...hip); g.lineTo(...knee); g.lineTo(px, py); g.stroke();
    g.fillStyle = "#3a2a22"; g.beginPath(); g.ellipse(px + 2, py, 3.2 * k, 2 * k, 0, 0, 7); g.fill();
  }
  g.restore();
}
/** The SUP paddle: held with both hands (`hand`, the lower hand), the blade dipping in ahead and pulling back. */
function drawSupPaddle(rx, feet, face, rk, phase, hand) {
  const bx = rx + face * (16 + 10 * Math.sin(phase)) * rk, by = feet + 8, tx = hand.x + face * 2 * rk, ty = hand.y - 13 * rk;
  g.save(); g.lineCap = "round";
  g.strokeStyle = OUT; g.lineWidth = 4.5; g.beginPath(); g.moveTo(tx, ty); g.lineTo(bx, by); g.stroke();
  g.strokeStyle = "#2c3640"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(tx, ty); g.lineTo(bx, by); g.stroke();
  g.strokeStyle = "#2c3640"; g.lineWidth = 4; g.beginPath(); g.moveTo(tx - 3, ty); g.lineTo(tx + 3, ty); g.stroke();
  const a = Math.atan2(by - hand.y, bx - hand.x);
  g.fillStyle = "#f2c42a"; g.strokeStyle = OUT; g.lineWidth = 1.5; g.beginPath(); g.ellipse(bx, by, 9, 4, a, 0, 7); g.fill(); g.stroke();
  // the blade under water, and a little splash where the shaft goes in
  g.globalAlpha = .7; g.fillStyle = waterColour(); g.fillRect(bx - 9, feet + 2, 18, 10); g.globalAlpha = 1;
  g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.ellipse(bx, feet + 2, 5, 1.6, 0, 0, 7); g.fill();
  g.restore();
}
/** The sea of a SUP ride: turquoise water over the ground (the board floats on top), waves, foam at both beaches,
    and red-and-white buoys where the ride has blocks. */
function drawRideSea(c0, c1) {
  const effects = worldEffectsLevel();
  const r = L.d.ride, a = Math.max(c0, r.x0), b = Math.min(c1, r.x1);
  if (a > b) return;
  let row = 0; while (row < ROWS && L.grid[row][a] !== "#") row++;
  const top = row * TS - 2;
  g.fillStyle = waterColour(); g.fillRect(a * TS, top, (b - a + 1) * TS + (b === r.x1 ? 0 : 1), VIEW_H - top);
  if (effects > 0) {
    g.fillStyle = "rgba(255,255,255,.45)";
    for (let c = a; c <= b; c++) for (let i = 0; i < (effects === 1 ? 1 : 2); i++) g.fillRect(c * TS + ((frame * .4 + i * 16 + c * 7) % (TS - 8)), top + 4 + i * 10, 8, 1.5);
  }
  // foam where the sea meets each beach
  if (effects > 0) {
    g.fillStyle = "rgba(255,255,255,.85)";
    [[r.x0, 1], [r.x1 + 1, -1]].forEach(([c, d]) => { if (c < a || c > b + 1) return; for (let i = 0; i < (effects === 1 ? 2 : 4); i++) { g.beginPath(); g.ellipse(c * TS + d * (3 + i * 6), top + 1 + Math.sin(frame / 12 + i) * 1.2, 4 - i * .6, 2, 0, 0, 7); g.fill(); } });
  }
  // buoys
  for (let c = a; c <= b; c++) for (let y = 0; y < ROWS; y++) if (L.grid[y][c] === "S") drawBuoy(c * TS + 16, (y + 1) * TS - 2 + (effects > 0 ? Math.sin(frame / 14 + c) * 1.5 : 0), top, effects);
}
/** A round buoy, red with a white band, floating with its bottom in the water. */
function drawBuoy(x, y, water, effects = 2) {
  g.save(); g.strokeStyle = OUT; g.lineWidth = 2;
  g.fillStyle = "#d8402a"; g.beginPath(); g.arc(x, y - 11, 13, 0, 7); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.arc(x, y - 11, 12, 0, 7); g.clip(); g.fillStyle = "#f4f2ec"; g.fillRect(x - 14, y - 15, 28, 7); g.restore();
  if (effects > 0) { g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.ellipse(x - 5, y - 17, 4, 2.5, -.5, 0, 7); g.fill(); }
  g.strokeStyle = "#3a3a3a"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 24); g.lineTo(x, y - 30); g.stroke();
  g.globalAlpha = .75; g.fillStyle = waterColour(); g.fillRect(x - 15, water, 30, y + 2 - water); g.globalAlpha = 1;
  g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.ellipse(x, water + 1, 15, 2, 0, 0, 7); g.fill();
  g.restore();
}
/** The frozen canal of a skating ride: smooth, pale blue ice over the ground, with white scratches from the skates. */
function drawRideIce(c0, c1) {
  const r = L.d.ride;
  for (let c = Math.max(c0, r.x0); c <= Math.min(c1, r.x1); c++) {
    let row = 0; while (row < ROWS && L.grid[row][c] !== "#") row++;
    if (row >= ROWS) continue;
    const x = c * TS, y = row * TS - 3;
    g.fillStyle = "#b9def2"; g.fillRect(x, y, TS + 1, 13);
    g.fillStyle = "#e6f6ff"; g.fillRect(x, y, TS + 1, 3);
    g.fillStyle = "rgba(255,255,255,.7)"; g.fillRect(x + (c * 13) % 20, y + 6, 9, 1.2); g.fillRect(x + (c * 7) % 22 + 4, y + 9, 6, 1);
    g.fillStyle = "rgba(60,110,150,.35)"; g.fillRect(x, y + 12, TS + 1, 1.5);
  }
}
/** On a sledge or a bike you sit: the rider is moved so the hip is on the seat, and cut off just below the hem of the
    coat (so the whole body shows, for a kid as well as a grown-up); the legs are drawn with the sledge or the bike. */
/** What you ride: a bike ride with look "vespa" is a Vespa. world.js keeps its own copy of game.js's rideLook() on
    purpose: a newer world.js must not stop next to an older cached game.js (AGENTS.md). */
function rideVehicle(kind) { const r = L && L.d && L.d.ride; return kind === "bike" && r && r.look === "vespa" ? "vespa" : kind; }
const VESPA_GRIP = [15, -40];
/** A Vespa, facing right (face −1 mirrors it). part "back": the wheels, the round body over the engine, the seat and
    the floor; part "front": the leg shield and the handlebar with its round headlamp, drawn in front of the legs. */
function drawVespa(cx, y, face, k, part, damaged = false) {
  const col = "#9ed8c4"; // the classic mint green
  g.save(); g.translate(cx, y); g.scale(face * k, k); g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = OUT; g.lineWidth = 2 / k;
  if (part === "back") {
    for (const wx of [-18, 22]) { g.fillStyle = "#1c1c20"; g.beginPath(); g.arc(wx, -7, 7, 0, 7); g.fill(); g.fillStyle = "#c9ced6"; g.beginPath(); g.arc(wx, -7, 3, 0, 7); g.fill(); }
    g.fillStyle = "#6a6a72"; g.fillRect(0, -13, 18, 4);
    // the steering column and the mudguard over the front wheel
    g.strokeStyle = shade(col, -.2); g.lineWidth = 4; g.beginPath(); g.moveTo(21, -12); g.lineTo(17, -38); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2 / k;
    blob(col, () => { g.moveTo(12, -9); g.quadraticCurveTo(22, -20, 31, -9); g.lineTo(28, -8); g.quadraticCurveTo(22, -15, 16, -8); g.closePath(); });
    // the round body over the back wheel
    blob(col, () => { g.moveTo(-31, -11); g.quadraticCurveTo(-32, -26, -18, -28); g.lineTo(-2, -26); g.quadraticCurveTo(3, -20, 2, -11); g.closePath(); });
    g.fillStyle = shade(col, .2); g.beginPath(); g.ellipse(-18, -22, 7, 3, -.2, 0, 7); g.fill();
    blob("#5a3a2a", () => rp(-25, -32, 24, 5, 2.5));
    g.fillStyle = "#d8dce2"; g.fillRect(-34, -14, 4, 3);
  } else {
    // the leg shield, then the handlebar with the headlamp
    blob(col, () => { g.moveTo(7, -11); g.quadraticCurveTo(8, -28, 16, -36); g.lineTo(21, -34); g.quadraticCurveTo(17, -24, 19, -11); g.closePath(); });
    blob(shade(col, -.1), () => rp(10, -43, 15, 7, 3));
    g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(24, -39.5, 3.5, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = "#2a2a30"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(9, -42); g.lineTo(26, -42); g.stroke();
    if (damaged) { g.strokeStyle = "#c9ced6"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(12, -43); g.lineTo(6, -52); g.lineTo(2, -50); g.stroke(); }
    else { g.strokeStyle = "#c9ced6"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(12, -43); g.lineTo(10, -52); g.stroke(); g.fillStyle = "#c9ced6"; g.beginPath(); g.ellipse(10, -53, 3, 2, 0, 0, 7); g.fill(); }
  }
  g.restore();
}
/** The legs of a Vespa rider: from the seat forward to the knees, then down to the floor behind the leg shield. */
function drawVespaLegs(cx, seatY, face, k, pants) {
  g.save(); g.translate(cx, seatY); g.scale(face, 1); g.lineJoin = "round"; g.lineCap = "round";
  for (const [dx, c] of [[1.5, shade(pants, -.25)], [0, pants]]) {
    g.strokeStyle = c; g.lineWidth = 5.5 * k; g.beginPath(); g.moveTo(-3 + dx, 1); g.lineTo(10 * k + dx, 0); g.lineTo(11 * k + dx, 15 * k); g.stroke();
    g.fillStyle = "#3a2a22"; g.beginPath(); g.ellipse(13 * k + dx, 16 * k, 3.4 * k, 2.1 * k, 0, 0, 7); g.fill();
  }
  g.restore();
}
/** A round bale of straw: a hay bale on the Vespa ride (its blocks), or the decoration. */
function drawHayBale(x, by) {
  shadowAt(x, by, 22);
  blob("#e0b85a", () => g.ellipse(x, by - 16, 22, 16, 0, 0, 7));
  g.strokeStyle = "#b88a3a"; g.lineWidth = 1.5; g.beginPath(); for (let t = 0; t < 13; t += .3) g.lineTo(x - 8 + Math.cos(t) * t * .75, by - 16 + Math.sin(t) * t * .85); g.stroke();
  g.strokeStyle = "#f4d888"; g.beginPath(); g.moveTo(x + 4, by - 30); g.quadraticCurveTo(x + 18, by - 26, x + 20, by - 12); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
}
/** The white gravel road (strada bianca) of the Vespa ride, with its hay bales where the ride has blocks. */
function drawVespaRoad(c0, c1) {
  const r = L.d.ride, a = Math.max(c0, r.x0), b = Math.min(c1, r.x1);
  if (a > b) return;
  for (let c = a; c <= b; c++) {
    let row = 0; while (row < ROWS && L.grid[row][c] !== "#") row++;
    const y = row * TS; g.fillStyle = "#e8dcc0"; g.fillRect(c * TS, y, TS + 1, 6);
    g.fillStyle = "#c8b896"; g.fillRect(c * TS + (c * 7) % 24, y + 2, 3, 2); g.fillRect(c * TS + (c * 13) % 26, y + 4, 2, 1.5);
  }
  for (let c = a; c <= b; c++) for (let y = 0; y < ROWS; y++) if (L.grid[y][c] === "S") drawHayBale(c * TS + 16, (y + 1) * TS);
}
/** The long bridge (Denmark, a bike ride with look "bridge"): the deck high above the sea, on concrete pillars, with a
    railing, a pylon with its cables halfway, orange cones where the ride has blocks and piles of toy bricks (lost by a
    lorry) where it has rocks. The rocks and blocks themselves are not drawn as tiles there (see render()). */
function drawBridge(c0, c1) {
  const r = L.d.ride, a = Math.max(c0, r.x0), b = Math.min(c1, r.x1);
  if (a > b) return;
  const dy = r.row * TS, x0 = a * TS, w = (b - a + 1) * TS + 1, effects = worldEffectsLevel();
  // the sea far below, and the pillars standing in it
  g.fillStyle = "#3a76a2"; g.fillRect(x0, dy + 18, w, VIEW_H - dy);
  g.fillStyle = "rgba(255,255,255,.35)"; for (let c = a; c <= b; c++) g.fillRect(c * TS + (c * 11) % 20 + (effects ? Math.sin(frame / 30 + c) * 3 : 0), dy + 40 + (c * 7) % 50, 10, 1.5);
  for (let c = a; c <= b; c++) if ((c - r.x0) % 12 === 6) { const px = c * TS + 7; g.fillStyle = "#a8acb0"; g.fillRect(px, dy + 18, 18, VIEW_H - dy); g.fillStyle = "#8a8e94"; g.fillRect(px + 12, dy + 18, 6, VIEW_H - dy); g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(px - 3, VIEW_H - 22, 24, 2); }
  // the pylon halfway, with fans of cables down to the deck
  const mid = Math.floor((r.x0 + r.x1) / 2);
  if (mid >= a - 30 && mid <= b + 30) {
    const px = mid * TS + 16;
    g.strokeStyle = "rgba(90,96,104,.85)"; g.lineWidth = 1.5;
    for (let k = 1; k <= 8; k++) { g.beginPath(); g.moveTo(px, dy - 190); g.lineTo(px - k * 44, dy - 4); g.moveTo(px, dy - 190); g.lineTo(px + k * 44, dy - 4); g.stroke(); }
    g.fillStyle = "#9aa0a6"; g.fillRect(px - 8, dy - 200, 16, 200 + VIEW_H); g.fillStyle = "#7a8086"; g.fillRect(px + 3, dy - 200, 5, 200 + VIEW_H);
  }
  // the railing behind you: posts and two rails
  g.fillStyle = "#c8ccd0"; for (let x = x0; x < x0 + w; x += 16) g.fillRect(x, dy - 24, 2, 24);
  g.fillRect(x0, dy - 26, w, 3); g.fillRect(x0, dy - 13, w, 2);
  // the deck: a steel girder under grey asphalt, with a dashed white line and the red bike lane
  g.fillStyle = "#7a8288"; g.fillRect(x0, dy + 6, w, 12); g.fillStyle = "#5a6066"; g.fillRect(x0, dy + 15, w, 3);
  g.fillStyle = "#4a4e54"; g.fillRect(x0, dy, w, 7); g.fillStyle = "#c8503a"; g.fillRect(x0, dy, w, 2.5);
  g.fillStyle = "#f4f4f0"; for (let c = a; c <= b; c++) g.fillRect(c * TS + 4, dy + 4, 12, 1.5);
  // the cones and the piles of bricks
  for (let c = a; c <= b; c++) for (let y = 0; y < ROWS; y++) {
    const cell2 = L.grid[y][c];
    if (cell2 === "S") {
      const cx = c * TS + 16, base = (y + 1) * TS; shadowAt(cx, base, 12);
      blob("#f2702a", () => { g.moveTo(cx - 11, base); g.lineTo(cx - 3, base - 26); g.lineTo(cx + 3, base - 26); g.lineTo(cx + 11, base); g.closePath(); });
      g.fillStyle = "#f4f4f0"; g.fillRect(cx - 6, base - 16, 12, 4); g.fillStyle = "#f2702a"; g.fillRect(cx - 13, base - 3, 26, 3);
    } else if (cell2 === "R") {
      // a pile of toy bricks, two rows to a tile; the top of the pile is a little untidy
      const top = L.grid[y - 1] && L.grid[y - 1][c] !== "R";
      for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) {
        if (top && k === 0 && j === 1) continue;
        drawLegoBrick(c * TS + 8 + j * 16 + (k % 2) * 3 - 1, y * TS + 26 - k * 10, LEGO_COLS[(c * 3 + y * 5 + k * 2 + j) % 5], 16);
      }
    }
  }
}
function rideSeat(kind, feet, ch) {
  if (kind !== "sled" && kind !== "bike" && kind !== "railbike" && kind !== "pedalo" && kind !== "vespa") return null;
  const sz = ch.size || 1, hip = (ch.kid ? 12 : 13) * sz, hem = (ch.coat === "long" ? 8 : 3) * sz;
  const seat = kind === "sled" ? feet - 9 : kind === "pedalo" ? feet - 14 : kind === "vespa" ? feet - 30 : feet - 26 * (kind === "railbike" ? sz : 1);
  return { by: seat + hip, clip: seat + hem, seat: seat - feet };
}
/** A geyser (Iceland): a pool with a pale rim. It steams, bubbles and bulges just before it erupts, then shoots a
    column of hot water and steam high up (game.js launches you if you stand on it then). */
function drawGeyser(gs) {
  const ph = geyserPhase(gs), x = gs.x + TS / 2, y = gs.y;
  g.strokeStyle = OUT; g.lineWidth = 2;
  g.fillStyle = "#e8e0c8"; g.beginPath(); g.ellipse(x, y - 1, 22, 5, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#3aa8c8"; g.beginPath(); g.ellipse(x, y - 1.5, 15, 3, 0, 0, 7); g.fill();
  // wisps of steam all the time
  for (let k = 0; k < 3; k++) { const t = ((L.time / 80 + k / 3) % 1); g.fillStyle = `rgba(245,248,250,${.45 * (1 - t)})`; g.beginPath(); g.arc(x + Math.sin(t * 5 + k) * 8, y - 6 - t * 40, 5 + t * 9, 0, 7); g.fill(); }
  if (ph >= GEYSER.erupt - GEYSER.warn && ph < GEYSER.erupt) {
    // it bubbles and a blue dome of water swells up
    const k = (ph - (GEYSER.erupt - GEYSER.warn)) / GEYSER.warn;
    g.fillStyle = "#5ac8e0"; g.beginPath(); g.ellipse(x, y - 2, 14, 2 + k * k * 10, 0, Math.PI, 0); g.fill();
    g.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x - 8 + i * 8, y - 4 - ((L.time * (1 + k) + i * 7) % 8), 1.8, 0, 7); g.fill(); }
  } else if (ph >= GEYSER.erupt && ph < GEYSER.erupt + GEYSER.len) {
    // the eruption: up fast, then it falls back in a cloud of steam
    const k = (ph - GEYSER.erupt) / GEYSER.len, h = Math.sin(Math.min(1, k * 1.6) * Math.PI / 2) * 230 * (k < .7 ? 1 : (1 - k) / .3);
    g.fillStyle = grad("geyser", () => { const gr = g.createLinearGradient(0, -230, 0, 0); gr.addColorStop(0, "rgba(255,255,255,.2)"); gr.addColorStop(.4, "rgba(240,250,255,.9)"); gr.addColorStop(1, "rgba(160,220,240,.95)"); return gr; });
    g.save(); g.translate(0, y);
    g.beginPath(); g.moveTo(x - 7, 0); g.quadraticCurveTo(x - 9, -h * .6, x - 18, -h); g.lineTo(x + 18, -h); g.quadraticCurveTo(x + 9, -h * .6, x + 7, 0); g.fill();
    g.restore();
    g.fillStyle = "rgba(250,252,255,.75)"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x - 20 + i * 10, y - h - 4 + Math.sin(L.time / 4 + i) * 4, 10 + k * 10, 0, 7); g.fill(); }
  }
}
/** An ice floe, a gondola of the cable car, or a little boat: you stand on top of it. */
function drawMover(m) {
  const x = m.x, y = m.y, w = m.w, st = L.d.movers;
  g.strokeStyle = OUT; g.lineWidth = 2; g.lineJoin = "round";
  if (st === "gondola" && L.d.moverLook === "escalator") {
    // A long outdoor escalator (on the way up to Park Güell): a slanted frame with glass sides from the bottom to the
    // top, and a group of steps that carries you up (and comes back down for the next one). You see through the glass.
    const sa = m.x0, sb = m.x1 + w, ya = m.y0, yb = m.y1, k = (yb - ya) / (sb - sa);
    const top = sx => ya + (sx - sa) * k;
    g.fillStyle = "rgba(180,220,235,.28)"; g.beginPath(); g.moveTo(sa, top(sa) - 26); g.lineTo(sb, top(sb) - 26); g.lineTo(sb, top(sb) + 10); g.lineTo(sa, top(sa) + 10); g.closePath(); g.fill();
    g.strokeStyle = "#6a7480"; g.lineWidth = 2;
    for (let sx = sa; sx <= sb; sx += 26) { g.beginPath(); g.moveTo(sx, top(sx) - 26); g.lineTo(sx, top(sx) + 10); g.stroke(); }
    // the frame under the steps and the black handrail on top of the glass
    g.fillStyle = "#8a929c"; g.beginPath(); g.moveTo(sa, top(sa) + 4); g.lineTo(sb, top(sb) + 4); g.lineTo(sb, top(sb) + 12); g.lineTo(sa, top(sa) + 12); g.closePath(); g.fill();
    g.strokeStyle = "#1d2228"; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(sa - 4, top(sa) - 28); g.lineTo(sb + 4, top(sb) - 28); g.stroke(); g.lineCap = "butt";
    // the landings at both ends
    for (const [sx, gy] of [[sa, ya], [sb, yb]]) { g.fillStyle = "#5a6470"; g.fillRect(sx - 6, gy - 34, 6, 40); g.fillStyle = "#c9ced8"; g.fillRect(sx - 6, gy - 34, 6, 3); }
    // the moving steps: grey treads with yellow edges, level so you can stand on them
    g.strokeStyle = OUT; g.lineWidth = 1.5;
    g.fillStyle = "#4a525c"; g.beginPath(); rp(x, y - 2, w, 12, 2); g.fill(); g.stroke();
    g.fillStyle = "#f2c42a"; for (let i = 0; i < 3; i++) g.fillRect(x + 2 + i * (w - 4) / 3, y - 2, (w - 4) / 3 - 2, 2.5);
    g.fillStyle = "#2e343b"; for (let i = 1; i < 3; i++) g.fillRect(x + i * w / 3, y, 1.5, 10);
  } else if (st === "gondola" && L.d.moverLook === "basket") {
    // The monks' basket at Meteora: a rope from a wooden winch house on the top of the rock, and a big net basket
    // that is hauled up the cliff (for centuries this was the only way up, for food, visitors and the monks themselves)
    const k = (m.y1 - m.y0) / (m.x1 - m.x0), cy = sx => m.y0 - 76 + (sx - m.x0 - w / 2) * k;
    const sa = m.x0 - TS / 2, sb = m.x1 + w + TS / 2;
    g.strokeStyle = "#8a6a3a"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(sa, cy(sa)); g.lineTo(sb, cy(sb)); g.stroke();
    // a post at the bottom and the winch house at the top
    g.fillStyle = "#6a4a2a"; g.fillRect(sa - 4, cy(sa) - 2, 8, m.y0 - cy(sa) + 2); g.strokeStyle = OUT; g.lineWidth = 2; g.strokeRect(sa - 4, cy(sa) - 2, 8, m.y0 - cy(sa) + 2);
    g.fillStyle = "#c8b896"; g.fillRect(sb - 18, m.y1 - 54, 36, 54); g.strokeRect(sb - 18, m.y1 - 54, 36, 54);
    g.fillStyle = "#a84a30"; g.beginPath(); g.moveTo(sb - 22, m.y1 - 54); g.lineTo(sb, m.y1 - 68); g.lineTo(sb + 22, m.y1 - 54); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#5a3a20"; g.beginPath(); g.arc(sb - 18, cy(sb), 7, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = "#8a6a3a"; g.lineWidth = 1.5; [[x + 4, y - 40], [x + w - 4, y - 40]].forEach(([bx, byy]) => { g.beginPath(); g.moveTo(x + w / 2, cy(x + w / 2)); g.lineTo(bx, byy); g.stroke(); });
    // the basket: woven brown, with a rope net
    g.strokeStyle = OUT; g.lineWidth = 2;
    g.fillStyle = "#a8783e"; g.beginPath(); g.moveTo(x, y - 40); g.lineTo(x + w, y - 40); g.lineTo(x + w - 4, y + 4); g.lineTo(x + 4, y + 4); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "#7a5228"; g.lineWidth = 1.2; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x + 2, y - 40 + i * 9); g.lineTo(x + w - 2, y - 40 + i * 9); g.stroke(); }
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x + i * w / 6, y - 40); g.lineTo(x + i * w / 6, y + 4); g.stroke(); }
    g.fillStyle = "#c8985a"; g.fillRect(x - 2, y - 2, w + 4, 6); g.strokeStyle = OUT; g.lineWidth = 2; g.strokeRect(x - 2, y - 2, w + 4, 6);
  } else if (st === "gondola") {
    // The cable runs from the station at the bottom to the one at the top (or level, if the ground is level).
    const k = (m.y1 - m.y0) / (m.x1 - m.x0), cy = sx => m.y0 - 70 + (sx - m.x0 - w / 2) * k;
    const sa = m.x0 - TS / 2, sb = m.x1 + w + TS / 2;
    g.strokeStyle = "#2a2f3c"; g.lineWidth = 2; g.beginPath(); g.moveTo(sa, cy(sa)); g.lineTo(sb, cy(sb)); g.stroke();
    for (const [sx, gy] of [[sa, m.y0], [sb, m.y1]]) {
      g.fillStyle = "#5a6070"; g.fillRect(sx - 4, cy(sx) - 4, 8, gy - cy(sx) + 4); g.strokeStyle = OUT; g.strokeRect(sx - 4, cy(sx) - 4, 8, gy - cy(sx) + 4);
      g.fillStyle = "#2a2f3c"; g.beginPath(); g.arc(sx, cy(sx), 7, 0, 7); g.fill();
      g.fillStyle = "#c9ced8"; g.beginPath(); g.arc(sx, cy(sx), 3, 0, 7); g.fill();
    }
    const hy = cy(x + w / 2);
    g.fillStyle = "#2a2f3c"; g.fillRect(x + w / 2 - 2, hy, 4, y - 50 - hy); g.beginPath(); g.arc(x + w / 2, hy, 5, 0, 7); g.fill();
    g.strokeStyle = OUT; g.lineWidth = 2;
    g.fillStyle = "#d8423a"; g.beginPath(); rp(x + 2, y - 50, w - 4, 50, 6); g.fill(); g.stroke();
    g.fillStyle = "#ffe7a8"; g.fillRect(x + 8, y - 42, w - 16, 16); g.strokeRect(x + 8, y - 42, w - 16, 16);
    g.fillStyle = "#f4f8ff"; g.fillRect(x + 2, y - 4, w - 4, 4);
    g.fillStyle = "#b8332c"; g.fillRect(x, y - 2, w, 6); g.strokeRect(x, y - 2, w, 6);
  } else if (st === "boat" && L.d.boatLook === "sailboat") {
    // a little sailing boat (the Costa Brava): a white hull with a blue stripe, a mast with a white sail and a red flag
    const bob = Math.sin(frame / 20 + x * .01) * 1.4, mx = x + w * .3;
    g.fillStyle = "#f6f7f4"; g.beginPath(); g.moveTo(x - 10, y + bob); g.lineTo(x + w + 16, y + bob); g.quadraticCurveTo(x + w + 8, y + 14 + bob, x + w - 4, y + 16 + bob); g.lineTo(x - 4, y + 16 + bob); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#2a6ab8"; g.fillRect(x - 8, y + 6 + bob, w + 20, 3);
    g.strokeStyle = "#5a4a3a"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(mx, y + bob); g.lineTo(mx, y - 92 + bob); g.stroke();
    // the sail fills with wind (it leans a bit with the waves), and the boom along the bottom
    g.strokeStyle = OUT; g.lineWidth = 1.5;
    g.fillStyle = "rgba(250,250,246,.95)"; g.beginPath(); g.moveTo(mx + 2, y - 88 + bob); g.quadraticCurveTo(mx + 30, y - 50 + bob, mx + 40, y - 30 + bob); g.lineTo(mx + 2, y - 30 + bob); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(mx - 2, y - 80 + bob); g.lineTo(mx - 26, y - 34 + bob); g.lineTo(mx - 2, y - 34 + bob); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "#5a4a3a"; g.lineWidth = 2; g.beginPath(); g.moveTo(mx, y - 29 + bob); g.lineTo(mx + 42, y - 29 + bob); g.stroke();
    g.fillStyle = "#e8423a"; g.beginPath(); g.moveTo(mx, y - 92 + bob); g.lineTo(mx + 12, y - 88 + bob); g.lineTo(mx, y - 84 + bob); g.fill();
  } else if (st === "boat" && L.d.boatLook === "viking") {
    // a Viking ship to row across the fjord: a long curved hull, a dragon's head at the front, shields along the side
    const bob = Math.sin(frame / 20 + x * .01) * 1.5;
    g.fillStyle = "#5a3a22"; g.beginPath(); g.moveTo(x - 16, y - 4 + bob); g.quadraticCurveTo(x + w / 2, y + 22 + bob, x + w + 16, y - 4 + bob); g.lineTo(x + w + 6, y + bob); g.lineTo(x - 6, y + bob); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x + w + 12, y - 2 + bob); g.quadraticCurveTo(x + w + 26, y - 18 + bob, x + w + 18, y - 32 + bob); g.lineTo(x + w + 28, y - 30 + bob); g.lineTo(x + w + 22, y - 24 + bob); g.quadraticCurveTo(x + w + 28, y - 12 + bob, x + w + 16, y + 2 + bob); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#f5c518"; g.beginPath(); g.arc(x + w + 21, y - 28 + bob, 1.5, 0, 7); g.fill();
    g.strokeStyle = "#5a3a22"; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 12, y - 2 + bob); g.quadraticCurveTo(x - 24, y - 14 + bob, x - 16, y - 24 + bob); g.stroke(); g.strokeStyle = OUT; g.lineWidth = 2;
    ["#d8232a", "#f5c518", "#1e5aa8", "#f0e8d8"].forEach((c, k) => { const sx = x + 4 + k * (w - 8) / 3; g.fillStyle = c; g.beginPath(); g.arc(sx, y + 5 + bob, 5, 0, 7); g.fill(); g.stroke(); });
  } else if (st === "boat" && L.d.boatLook === "vaporetto") {
    // a vaporetto, the water bus of Venice: a white hull, a blue stripe and a cabin with windows
    const bob = Math.sin(frame / 20 + x * .01) * 1.2;
    g.fillStyle = "#f4f1ea"; g.beginPath(); g.moveTo(x - 10, y + bob); g.lineTo(x + w + 14, y + bob); g.quadraticCurveTo(x + w + 10, y + 14 + bob, x + w, y + 16 + bob); g.lineTo(x - 6, y + 16 + bob); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#2a5ab8"; g.fillRect(x - 8, y + 6 + bob, w + 20, 3); g.fillStyle = "#f2c42a"; g.fillRect(x - 8, y + 10 + bob, w + 18, 2);
    // the cabin roof is behind you, so you stand on the deck in front of it
    g.fillStyle = "#e8e4dc"; g.fillRect(x - 6, y - 26 + bob, 14, 26); g.strokeRect(x - 6, y - 26 + bob, 14, 26);
    g.fillStyle = "#9ad0f0"; g.fillRect(x - 3, y - 22 + bob, 8, 8);
    g.fillStyle = "#2a5ab8"; g.fillRect(x - 8, y - 30 + bob, 18, 5);
  } else if (st === "boat") {
    const bob = Math.sin(frame / 20 + x * .01) * 1.5;
    g.fillStyle = "#8a5a32"; g.beginPath(); g.moveTo(x - 6, y + bob); g.lineTo(x + w + 6, y + bob); g.lineTo(x + w - 6, y + 16 + bob); g.lineTo(x + 6, y + 16 + bob); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#b2322a"; g.fillRect(x - 4, y + 2 + bob, w + 8, 4);
    g.fillStyle = "#f4f8ff"; g.fillRect(x - 6, y - 1 + bob, w + 12, 3);
    g.strokeStyle = "#5a3a22"; g.lineWidth = 2; g.beginPath(); g.moveTo(x + w - 10, y + bob); g.lineTo(x + w + 8, y - 10 + bob); g.stroke();
  } else {
    g.fillStyle = "#cfe4f5"; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + w + 4, y); g.lineTo(x + w - 2, y + 14); g.lineTo(x + 2, y + 14); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#ffffff"; g.fillRect(x - 3, y, w + 6, 4);
    g.fillStyle = "rgba(90,140,200,.35)"; g.fillRect(x + 6, y + 7, w - 20, 2);
  }
}
/** Wind streaks (the Netherlands): they fly the way the wind blows, faster in a gust. */
let gusts = [];
function drawWind() {
  const effects = worldEffectsLevel();
  const w = windNow();
  if (effects === 0) {
    gusts.length = 0;
    const dir = Math.sign(w);
    if (!dir) return;
    g.save(); g.strokeStyle = `rgba(255,255,255,${.35 + Math.min(.3, Math.abs(w) * .5)})`; g.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const x = viewW * (.2 + i * .3), y = 110 + i * 85;
      g.beginPath(); g.moveTo(x - dir * 7, y); g.lineTo(x + dir * 7, y);
      g.moveTo(x + dir * 7, y); g.lineTo(x + dir * 2, y - 4);
      g.moveTo(x + dir * 7, y); g.lineTo(x + dir * 2, y + 4); g.stroke();
    }
    g.restore();
    return;
  }
  const count = effects === 1 ? 11 : 22;
  if (gusts.length > count) gusts.length = count;
  while (gusts.length < count) gusts.push({ x: Math.random() * viewW, y: 40 + Math.random() * (VIEW_H - 120), l: 20 + Math.random() * 40 });
  g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 1.5;
  for (const s of gusts) {
    if (state === "play" && !dialog) s.x += w * 22 + Math.sign(w || 1) * 1.5;
    if (s.x > viewW + 60) s.x = -60; if (s.x < -60) s.x = viewW + 60;
    g.globalAlpha = Math.min(1, Math.abs(w) * 2.2); g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - Math.sign(w || 1) * s.l, s.y + 1); g.stroke();
  }
  g.globalAlpha = 1;
}
/** Changeable weather (Scotland): about ten seconds of sun, then a breeze, then a shower, and round again.
 *  Only to look at: it does not push you (that is `wind`). Drawn in front of the world, like the wind. */
function weatherPhase() { return Math.floor(L.time / 600) % 3; }
function drawWeather() {
  const effects = worldEffectsLevel();
  if (effects === 0) return;
  const phase = weatherPhase();
  if (phase === 0) return;
  g.save();
  g.globalAlpha = phase === 1 ? .35 : .5;
  if (phase === 1) {
    g.strokeStyle = "#f4f8ff"; g.lineWidth = 1.5;
    for (let i = 0; i < (effects === 1 ? 10 : 20); i++) {
      const x = (i * 83 + frame * 2.5) % viewW, y = 70 + (i * 47) % (VIEW_H - 120);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - 26, y + 2); g.stroke();
    }
  } else {
    g.fillStyle = "rgba(55,70,82,.2)"; g.fillRect(0, 0, viewW, VIEW_H);
    g.strokeStyle = "rgba(225,240,248,.72)"; g.lineWidth = 1;
    for (let i = 0; i < (effects === 1 ? 28 : 56); i++) {
      const x = (i * 53 + frame * 1.7) % viewW, y = (i * 71 + frame * 4) % VIEW_H;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 9); g.stroke();
    }
  }
  g.restore();
}
/** Darkness with a circle of light around you (the troll forest, the northern lights night). Finding things makes it bigger. */
/** How far you can see in the dark: more for every thing you find, the task item and every lamp or torch you light. */
function darkRadius() { const dk = L.d.dark; return dk.r + L.keys * (dk.key || 0) + (L.hasQuest || L.questDone ? dk.quest || 0 : 0) + L.switches.filter(s => s.on).length * (dk.lamp || 0); }
/* Darkness (dark levels): a dark layer with holes of light. One around you, and one around every lamp or torch you
   lit: that place stays light when you walk on, so you can see the way back. The layer is drawn at half size on its own
   canvas (DARK_CV) and scaled up: the edges are soft anyway, and it is quick enough for the TV. */
let DARK_CV = null;
const LAMP_LIGHT = 3.6 * TS; // how far a lit lamp lights up its surroundings
function darkLights(cx) {
  const r = darkRadius(), out = [[P.x + P.w / 2 - cx, P.y + P.h / 2, r, .45]];
  for (const s of L.switches) if (s.on && L.d.task && L.d.task.kind === "lights") {
    const lx = s.x + 16 - cx, ly = s.y + TS - 50;
    if (lx > -LAMP_LIGHT && lx < viewW + LAMP_LIGHT) out.push([lx, ly + 10, LAMP_LIGHT * (1 + Math.sin(frame / 9 + s.x) * .03), .35]);
  }
  return out;
}
function drawDark(cx) {
  const k = .5, w = Math.ceil(viewW * k), h = Math.ceil(VIEW_H * k);
  DARK_CV = DARK_CV || document.createElement("canvas");
  if (DARK_CV.width !== w || DARK_CV.height !== h) { DARK_CV.width = w; DARK_CV.height = h; }
  const d = DARK_CV.getContext("2d");
  d.globalCompositeOperation = "source-over"; d.clearRect(0, 0, w, h);
  d.fillStyle = "rgba(4,6,18,.9)"; d.fillRect(0, 0, w, h);
  d.globalCompositeOperation = "destination-out";
  const lights = darkLights(cx);
  for (const [x, y, r, inner] of lights) {
    const gr = d.createRadialGradient(x * k, y * k, r * inner * k, x * k, y * k, r * k);
    gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    d.fillStyle = gr; d.fillRect((x - r) * k, (y - r) * k, 2 * r * k, 2 * r * k);
  }
  g.drawImage(DARK_CV, 0, 0, viewW, VIEW_H);
  // a warm glow around the lit lamps
  const m0 = g.globalCompositeOperation; g.globalCompositeOperation = "lighter";
  for (const [x, y, r] of lights.slice(1)) {
    const gl = g.createRadialGradient(x, y, 4, x, y, r * .8);
    gl.addColorStop(0, "rgba(255,190,110,.22)"); gl.addColorStop(1, "rgba(255,190,110,0)");
    g.fillStyle = gl; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  g.globalCompositeOperation = m0;
}

/** The scenery animals (cows, polar bears, deer, flamingos...) are part of the landscape: they stand on the ground of a
    background layer and move exactly with it, so they never slide against the houses and trees behind them.
    Usually that is the middle layer, with the villages (a layer without a ridge, like the lagoon, gets a flat ground). Where the near layer is a dense forest that would hide them
    (snow, the Alps, the fjord), they stand on the near layer instead: on the strip of snow between its trees and the
    path, in front of the trees. drawBackground() calls this right after that layer. The generator only puts them
    where the path is at its normal height (BG_KINDS in levelgen.js), so the ground behind the path is in view; their
    feet are never lower than BG_CLEAR above the path. They are never left out: some locks count them. Animals you
    can bump into (the enemies, the penguin, the moose) stay on the path. */
const BG_NEAR = new Set(["sneeuw", "bos", "alps", "fjord"]);
const BG_PAR = { mid: .3, near: .5 }, BG_SIZE = { mid: .42, near: .5 }, BG_CLEAR = 12;
/** The scene a level shows. backdrop: a scene that only newer versions know (Greece), next to a scene that every version
 *  knows (scene: "adriatic"), so an older cached world.js next to newer levels draws Dalmatia instead of stopping the game. */
function sceneOf(d) { return d && d.backdrop && SCENES.has(d.backdrop) ? d.backdrop : d && d.scene; }
function bgAnimalLayer() { return L && L.d && BG_NEAR.has(sceneOf(L.d) || L.d.theme) ? "near" : "mid"; }
/** Where a scenery animal is drawn: its x on screen and the y of its feet. */
function bgAnimalAt(x, cx, layer, which) {
  // a layer without a ridge (the lagoon is only water) gets a flat ground at the usual height
  const par = BG_PAR[which], gr = layer._ground || { base: which === "mid" ? 342 : 382, amps: [] };
  // its spot in the layer, chosen so it is on screen when you are at its place in the level
  const lx = x * TS * par + viewW * (1 - par) / 2, sx = lx - cx * par;
  // Its feet stay on the ground of its layer. Only where that ground runs below the normal path (the near layers) are
  // they lifted to just above the path line, so they never sink behind it. Where the path is higher (hills), the path
  // simply covers them, like everything else behind it: they are never pushed up into the air.
  return [sx, Math.min(ridge(gr.base, gr.amps, ((lx % LW) + LW) % LW) + 6, 12 * TS - BG_CLEAR)];
}
function drawBgAnimals(cx, layer, which) {
  if (!L || !L.d || !layer || which !== bgAnimalLayer() || state === "title" || state === "map" || state === "hero" || state === "save") return;
  const size = BG_SIZE[which], theme = L.d.theme;
  for (const [k, x] of L.d.deco) {
    if (!BG_ANIMALS.has(k)) continue;
    const [sx, feet] = bgAnimalAt(x, cx, layer, which);
    if (sx < -60 || sx > viewW + 60) continue;
    const bx = x * TS + 32, gy = groundTop(x) * TS;
    g.save(); g.translate(sx, feet); g.scale(size, size); g.translate(-bx, -gy); g.globalAlpha = .92;
    drawDeco(k, x, theme, true); g.restore();
  }
}

/* ---------- Alles samen ---------- */
function render() {
  // Geen aparte wisbeurt: de achtergrond (lucht of interieur) bedekt altijd het hele canvas.
  g.setTransform(scale, 0, 0, scale, 0, 0);
  g.imageSmoothingEnabled = true;

  if (!L || state === "title" || state === "map" || state === "hero" || state === "save") {
    drawBackground("sneeuw", frame * .6, REGION.scene);
    if (!REGION.summer) drawFlakes();
    vignette();
    return;
  }
  // tiles: a look that only newer versions know (Greek marble), on top of a theme that every version knows (theme),
  // so an older cached world.js next to newer levels still draws something instead of stopping the game.
  const theme = L.d.tiles && PAL[L.d.tiles] ? L.d.tiles : L.d.theme, cx = Math.round(cam);
  drawBackground(theme, cx);
  g.save(); g.translate(-cx, 0);

  for (const [k, x] of L.d.deco) drawDeco(k, x, theme);
  if (L.exit) drawExit(theme);

  const T = getTex(theme, L.d.spikeKind);
  g.imageSmoothingEnabled = false;
  const x0 = Math.max(0, fl(cx / TS) - 1), x1 = Math.min(L.w - 1, fl((cx + viewW) / TS) + 1);
  // on a SUP ride the blocks are buoys, drawn with the sea (drawRideSea())
  const sup = L.d.ride && seaRideKind(L.d.ride.kind) ? L.d.ride : null, vesp = L.d.ride && L.d.ride.look === "vespa" ? L.d.ride : null;
  // on the long bridge (Denmark) the deck, its cones and the piles of bricks are drawn by drawBridge() instead of tiles
  const bridge = L.d.ride && L.d.ride.look === "bridge" ? L.d.ride : null;
  for (let ty = 0; ty < ROWS; ty++) for (let tx = x0; tx <= x1; tx++) { const c = L.grid[ty][tx]; if (c !== " " && c !== "G" && c !== "H" && !(c === "S" && sup && tx >= sup.x0 && tx <= sup.x1) && !(c === "S" && vesp && tx >= vesp.x0 && tx <= vesp.x1) && !(bridge && tx >= bridge.x0 && tx <= bridge.x1)) drawTile(c, tx * TS, ty * TS, theme, tx, ty, T); }
  g.imageSmoothingEnabled = true;

  if (L.d.water) drawWater(cx);
  if (L.d.ride && L.d.ride.kind === "skates") drawRideIce(x0, x1);
  if (sup) drawRideSea(x0, x1);
  if (vesp) drawVespaRoad(x0, x1);
  if (bridge) drawBridge(x0, x1);
  if (L.d.ride && L.d.ride.kind === "railbike") drawRailTrack(x0, x1);
  if (L.d.ride && L.d.ride.hazards) drawRideHazards(x0, x1);
  for (const m of L.movers) drawMover(m);
  for (const gs of L.geysers || []) drawGeyser(gs); // (a level built by an older cached game.js has no geysers)
  for (const ic of L.icicles || []) if (ic.x > cx - 30 && ic.x < cx + viewW + 30) drawIcicle(ic);
  if (!L.groundDecor) L.groundDecor = buildGroundDecor();
  for (const d of L.groundDecor) if (d.x > cx - 20 && d.x < cx + viewW + 20) drawGroundDecor(d, theme);

  drawGates(theme);
  if (L.pad && (!L.codeOpen || L.codeFade > 0)) drawPad();
  for (const c of L.checks) drawCheck(c);
  if (L.lantern) drawLantern(L.lantern);
  for (const s of L.signs) drawSign(s);
  for (const c of L.clues) drawClue(c);
  for (const s of L.switches) drawSwitch(s);
  if (L.bell) drawBell(L.bell);

  for (const it of L.items) if (!it.taken) {
    const cx2 = it.x + 16, cy2 = it.y + 16 + Math.sin(frame / 18 + it.x) * 3;
    if (it.type === "coin" || it.type === "heart") {
      g.fillStyle = "rgba(0,0,0,.15)"; g.beginPath(); g.ellipse(cx2, it.y + 31, 7, 2, 0, 0, 7); g.fill();
      const m0 = g.getTransform(); g.translate(cx2, cy2);
      g.fillStyle = grad("glow", () => { const gl = g.createRadialGradient(0, 0, 2, 0, 0, 16); gl.addColorStop(0, "rgba(255,240,170,.5)"); gl.addColorStop(1, "rgba(255,240,170,0)"); return gl; });
      g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); g.setTransform(m0); // exact terug, zonder afrondingsfout
      if (it.type === "coin" && L.d.coin === "lego") drawLegoBrick(cx2, cy2 + 2, LEGO_COLS[Math.floor(hash(it.x) * 5)]);
      else emoji(it.type === "coin" ? L.d.coin : "🍫", cx2, cy2, it.type === "coin" ? 22 : 24);
      if ((frame + it.x) % 120 < 14) sparkle(cx2 + 8, cy2 - 8, 3, frame / 10);
    } else drawItem(it.type === "key" ? L.d.keyType : L.d.questType, cx2, cy2, frame * 16, it.type === "key" ? L.d.keyLook : null);
  }

  // `cool` (Iceland): no snow, but a summer of 12 degrees, so the coats stay on
  const hat = theme === "sneeuw" ? "xmas" : null, summer = !!L.d.summer && !L.d.cool;
  const scarf = theme === "sneeuw" || theme === "stad";
  for (const n of L.npcs) {
    const face = P.x > n.x ? 1 : -1;
    shadowAt(n.x + 11, n.y + TS, 11);
    drawPerson(n.who, n.x + 11, n.y + TS, 1, face, 0, false, hat, { t: frame * 16 + n.x * 7, scarf, summer, indoor: theme === "huis" });
    g.font = "600 12px Fredoka, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    const tw = g.measureText(n.who.name).width + 12;
    g.fillStyle = OUT; g.beginPath(); rp(n.x + 11 - tw / 2 - 1.5, n.y - 33.5, tw + 3, 19, 6); g.fill();
    g.fillStyle = "#c9955a"; g.beginPath(); rp(n.x + 11 - tw / 2, n.y - 32, tw, 16, 5); g.fill();
    g.fillStyle = "#3a200c"; g.fillText(n.who.name, n.x + 11, n.y - 23.5);
    const needs = n.quest && !L.questDone;
    if (needs || !n.talked) {
      const by = n.y - 48 + Math.sin(frame / 10) * 2;
      g.fillStyle = OUT; g.beginPath(); g.arc(n.x + 11, by, 9.5, 0, 7); g.fill();
      g.fillStyle = needs ? "#ffd25e" : "#ffffff"; g.beginPath(); g.arc(n.x + 11, by, 8, 0, 7); g.fill();
      g.fillStyle = "#3a200c"; g.font = "700 13px Fredoka, sans-serif"; g.fillText(needs ? "!" : "…", n.x + 11, by + 1);
    }
  }
  for (const e of L.enemies) drawEnemy(e, frame * 16);
  if (L.animal && !L.animal.follow) drawAnimal(L.animal);

  if (!(P.inv > 0 && fl(P.inv / 4) % 2)) {
    const ch = heroChar();
    // On the birthday level the birthday boy wears a party hat.
    const pHat = L.d.birthday === ch.name ? "party" : hat;
    if (P.rideCrash) {
      const crash = P.rideCrash, cx = P.x + P.w / 2, feet = crash.feet, k = ch.size || 1, face = P.face;
      if (seaRideKind(crash.kind)) {
        // fallen in: the board (or the pedal boat) drifts on, you bob in the water next to it
        const px = cx - face * 34, water = feet - 2;
        if (crash.kind === "pedalo") { drawPedalo(cx, feet, face, Math.sin(frame / 8) * .05, 0, "back"); drawPedalo(cx, feet, face, Math.sin(frame / 8) * .05, 0, "front"); }
        else drawSup(cx, feet, face, Math.sin(frame / 8) * .06);
        drawFallenRider(ch, px, feet + 14, face, pHat, theme, summer);
        g.globalAlpha = .85; g.fillStyle = waterColour(); g.fillRect(px - 26, water, 52, 34); g.globalAlpha = 1;
        g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 1.5;
        for (let i = 0; i < 2; i++) { const t = (frame / 20 + i / 2) % 1; g.beginPath(); g.ellipse(px, water + 1, 10 + t * 18, 2 + t * 2, 0, 0, 7); g.globalAlpha = 1 - t; g.stroke(); }
        g.globalAlpha = 1;
      } else {
      if (crash.kind === "bike" && rideVehicle("bike") === "vespa") {
        // the Vespa tipped over on its side, with a bent mirror
        g.save(); g.translate(cx, feet); g.rotate(-face * .5); drawVespa(0, 0, face, 1, "back", true); drawVespa(0, 0, face, 1, "front", true); g.restore();
      } else if (crash.kind === "bike") drawBike(cx, feet, face, k, P.x / 10, true);
      if (crash.kind === "railbike") drawRailbike(cx, feet, face, k, P.x / 10, true);
      if (crash.kind === "kicksled") drawKicksled(cx, feet, face);
      if (crash.kind === "sled") {
        g.save(); g.translate(cx, feet - 12); g.scale(1, -1); drawSled(0, 0, face, k, ch.pants, true); g.restore();
      }
      const px = cx - face * (["bike", "railbike", "sled", "kicksled"].includes(crash.kind) ? 34 : 0);
      if (crash.kind === "ski") drawSkis(px + face * 8 * k, feet, face, k);
      if (crash.kind === "skates") drawSkates(px + face * 13 * k, feet, face, k);
      drawFallenRider(ch, px, feet, face, rideVehicle(crash.kind) === "vespa" ? "helmet" : pHat, theme, summer);
      }
    } else if (P.capsize) {
      // capsized: only the bottom of the canoe shows, rocking in the water (you are underneath it)
      const cx = P.x + P.w / 2, wt = waterTop(fl(cx / TS));
      g.save(); g.translate(cx, wt + 2); g.rotate(Math.sin(frame / 5) * .08); g.scale(1, -1); drawCanoe(0, 0, P.face, 0); g.restore();
      drawWater(cx, [fl(P.x / TS) - 1, fl((P.x + P.w) / TS) + 1]);
    } else if (P.slide) {
      // Op de buik: het staande poppetje een kwartslag gedraaid, hoofd vooruit, buik naar beneden, midden op de plek.
      const cx = P.x + P.w / 2, gy = P.y + P.h;
      shadowAt(cx, gy, 20);
      const m0 = g.getTransform();
      g.translate(cx - P.face * P.h / 2, gy - 9 + Math.sin(frame / 3) * .4); g.rotate(P.face * Math.PI / 2);
      drawPerson(ch, 0, 0, 1, P.face, 0, false, pHat, { t: frame * 16, scarf, summer, indoor: theme === "huis", slide: true });
      g.setTransform(m0);
    } else {
      const vespa = rideVehicle(P.ride) === "vespa";
      const rx = P.x + P.w / 2, rd = P.ride, feet = rd === "railbike" ? L.d.ride.row * TS : P.y + P.h, rk = ch.size || 1, railJump = rd === "railbike" && P.railJump > 0;
      const seat = rd && !railJump && rideSeat(vespa ? "vespa" : rd, feet, ch), pedal = P.x / 10;
      let handle = null;
      if (seat && (rd === "bike" || rd === "railbike")) {
        const rail = rd === "railbike", grip = rail ? RAILBIKE_GRIP : vespa ? VESPA_GRIP : BIKE_GRIP, k = rail ? 1 : 1 / rk;
        const dx = grip[0] * k, dy = grip[1] * k - seat.seat / rk, a = P.railDuck ? RAIL_DUCK_ANGLE : 0;
        handle = { x: dx * Math.cos(a) + dy * Math.sin(a), y: -dx * Math.sin(a) + dy * Math.cos(a) - (ch.kid ? 12 : 13) };
      }
      if (rd === "husky") handle = { x: 14 / rk, y: -30 / rk };
      // on a SUP board both hands hold the paddle, which moves with the distance paddled
      const supPhase = P.x * .045, supRock = Math.sin(frame / 16 + P.x * .01) * .04;
      if (rd === "sup") handle = { x: 11 + 3 * Math.sin(supPhase), y: -19 };
      if (P.onGround && !P.canoe && !seaRideKind(rd)) shadowAt(rx, feet, rd ? 24 : 11);
      if (rd === "sup") drawSup(rx, feet, P.face, supRock);
      // a pedal boat: the seat and the slide behind you, then you, then the hull in front of your legs
      if (rd === "pedalo") drawPedalo(rx, feet, P.face, supRock, pedal, "back");
      if (rd === "bike" && vespa) drawVespa(rx, feet, P.face, 1, "back");
      else if (rd === "bike") drawBike(rx, feet, P.face, rk, pedal);
      if (rd === "kicksled") drawKicksled(rx, feet, P.face);
      if (rd === "husky") drawHuskySled(rx, feet, P.face, P.x * .25);
      if (rd === "railbike") drawRailbike(rx, feet, P.face, rk, pedal);
      // in a canoe you sit inside it: only draw what sticks out above the edge (no legs under the boat, also mid-jump);
      // on a sledge or a bike you sit too, and the legs are drawn with it
      if (P.canoe) { g.save(); g.beginPath(); g.rect(P.x - 80, P.y - 120, P.w + 160, 120 + P.h * .45 + 4); g.clip(); }
      if (seat) { g.save(); g.beginPath(); g.rect(P.x - 80, seat.clip - 140, P.w + 160, 140); g.clip(); }
      const bikeDuck = seat && (rd === "bike" || rd === "railbike") && P.railDuck;
      if (bikeDuck) { g.save(); g.translate(rx, feet + seat.seat); g.rotate(P.face * RAIL_DUCK_ANGLE); g.translate(-rx, -feet - seat.seat); }
      // on skis you glide (no steps); on skates and a kicksled you stride
      drawPerson(ch, rx, seat ? seat.by : railJump ? feet - 26 * rk - P.railJump : feet, 1, P.face, rd === "sup" ? 0 : rd === "skates" || rd === "kicksled" ? P.anim * .55 : P.anim, railJump || !P.onGround, vespa ? "helmet" : pHat,
        { t: frame * 16, moving: Math.abs(P.vx) > .3 && !P.canoe && (!rd || rd === "skates" || rd === "kicksled"), scarf, summer, indoor: theme === "huis", duck: !!bikeDuck, hideLegs: rd === "railbike" && !!seat, handle });
      if (bikeDuck) g.restore();
      if (P.canoe || seat) g.restore();
      if (rd === "pedalo") { drawPedaloLegs(rx, feet + seat.seat, P.face, rk, pedal, ch.pants); drawPedalo(rx, feet, P.face, supRock, pedal, "front"); }
      if (rd === "sup") drawSupPaddle(rx, feet, P.face, rk, supPhase, { x: rx + P.face * handle.x * rk, y: feet + handle.y * rk });
      if (rd === "ski") drawSkis(rx, feet, P.face, rk);
      if (rd === "skates") drawSkates(rx, feet, P.face, rk);
      if (rd === "sled") drawSled(rx, feet, P.face, rk, ch.pants);
      if (rd === "bike" && vespa) { drawVespaLegs(rx, feet + seat.seat, P.face, rk, ch.pants); drawVespa(rx, feet, P.face, 1, "front"); }
      else if (rd === "bike") drawBikeLegs(rx, feet, P.face, rk, pedal, ch.pants, seat.seat);
      if (rd === "railbike" && seat) {
        g.save(); g.translate(rx, feet); g.scale(rk, rk); drawBikeLegs(0, 0, P.face, 1, pedal, ch.pants); g.restore();
      }
      // swimming: the water covers you up to your chest
      if (P.swim) {
        drawWater(cx, [fl(P.x / TS), fl((P.x + P.w) / TS)]);
        // a small ripple around the swimmer, only as wide as the swimmer
        if (worldEffectsLevel() > 0) {
          const wt = waterTop(fl((P.x + P.w / 2) / TS));
          g.fillStyle = "rgba(255,255,255,.7)"; g.beginPath(); g.ellipse(P.x + P.w / 2, wt + 1 + Math.sin(frame / 8), P.w * (P.canoe ? 1.4 : .75), 2.2, 0, 0, 7); g.fill();
        }
      }
      // in the river you sit in a canoe, also while you jump with it over a rock
      if (P.canoe) drawCanoe(P.x + P.w / 2, P.y + P.h * .45 + 2, P.face, P.swim ? Math.abs(P.vx) + 1 : 0);
    }
  }
  // a found animal walks with you, drawn in front so you always see it
  if (L.animal && L.animal.follow) drawAnimal(L.animal);

  if (!dialog) {
    const near = nearest(L.npcs) || nearest(L.switches.filter(s => !s.on)) || (L.bell && !L.questDone && nearest([L.bell])) || (L.animal && !L.animal.follow && !L.animal.home && nearest([L.animal], 48))
      || nearest(L.signs) || nearest(L.clues) || (L.lantern && Math.abs(L.lantern.x + 16 - (P.x + P.w / 2)) < 44 ? L.lantern : null)
      || (L.pad && !L.codeOpen && Math.abs(L.pad.x + 16 - (P.x + P.w / 2)) < 50 ? L.pad : null);
    if (near) {
      const label = GP.on ? "□" : isTouch ? "💬" : "E", bx = P.x + P.w / 2, byy = P.y - 22 + Math.sin(frame / 8) * 1.5;
      g.fillStyle = OUT; g.beginPath(); rp(bx - 13.5, byy - 11.5, 27, 23, 7); g.fill();
      g.fillStyle = "#ffd25e"; g.beginPath(); rp(bx - 12, byy - 10, 24, 20, 6); g.fill();
      g.fillStyle = "#2a1404"; g.font = "700 13px Fredoka, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, bx, byy + 1);
    }
  }
  if (L.d.tide) drawTide(cx);
  for (const p of particles) { g.globalAlpha = Math.min(1, p.life / 20); g.fillStyle = p.c; g.fillRect(p.x, p.y, p.s, p.s); }
  g.globalAlpha = 1;
  g.textBaseline = "middle"; g.textAlign = "center"; g.font = "700 15px Fredoka, sans-serif"; g.lineJoin = "round";
  for (const p of popups) { g.globalAlpha = Math.min(1, p.life / 20); g.lineWidth = 4; g.strokeStyle = "rgba(20,10,20,.8)"; g.strokeText(p.text, p.x, p.y); g.fillStyle = p.color; g.fillText(p.text, p.x, p.y); }
  g.globalAlpha = 1;
  g.restore();
  if (L.d.dark) drawDark(cx);
  if (L.d.wind) drawWind();
  if (L.d.weather) drawWeather();
  drawAmbient(theme);
  if (theme === "sneeuw" || theme === "stad") drawFlakes();
  vignette();
  if (L.timer > 0) drawGateTimer();
  else if (L.d.tide) drawTideBar();
}
/* ---------- The tide (Brittany): the sea comes in over the bay and goes out again ----------
   world.js keeps its own copy of the cycle in game.js (TIDE, tideFrac()) on purpose: a newer world.js must not stop next
   to an older cached game.js (AGENTS.md). Without the tide in game.js the water is only drawn, never felt. */
const TIDE_W = { period: 1560, low: 660, rise: 240, high: 360, fall: 300, depth: 50 };
function tideWater(time) {
  const p = ((time % TIDE_W.period) + TIDE_W.period) % TIDE_W.period, a = TIDE_W.low, b = a + TIDE_W.rise, c = b + TIDE_W.high, d = c + TIDE_W.fall;
  return p < a ? { f: 0, phase: "low", left: a - p } : p < b ? { f: (p - a) / TIDE_W.rise, phase: "rise", left: b - p }
    : p < c ? { f: 1, phase: "high", left: c - p } : p < d ? { f: 1 - (p - c) / TIDE_W.fall, phase: "fall", left: d - p } : { f: 0, phase: "low", left: TIDE_W.period - p + a };
}
/** The water over the bay, drawn in front of you (so you wade in it), with foam on top and where it meets the sand. */
function drawTide(cx) {
  const t = L.d.tide, w = tideWater(L.time || 0);
  const top = 12 * TS + 6 - (TIDE_W.depth + 6) * w.f, bottom = 12 * TS + 4, x0 = t.x0 * TS, x1 = (t.x1 + 1) * TS;
  if (w.f) {
    g.globalAlpha = .78; g.fillStyle = waterColour(); g.fillRect(x0, top, x1 - x0, bottom - top); g.globalAlpha = 1;
    const effects = worldEffectsLevel();
    if (effects > 0) {
      g.fillStyle = "rgba(255,255,255,.75)";
      for (let x = x0; x < x1; x += effects === 1 ? 28 : 14) g.fillRect(x + ((frame * .8 + x * 3) % 10), top - 1 + Math.sin(frame / 10 + x / 30) * 1.2, 8, 2);
    }
    // Foam at the waterline stays in front of the banks.
    g.fillStyle = "rgba(255,255,255,.8)";
    for (const ex of [x0 + 6, x1 - 6]) { g.beginPath(); g.ellipse(ex, top + 2, 8, 3, 0, 0, 7); g.fill(); }
  }
}
/** At the top of the screen near the bay: how long the sand stays dry, or that the sea is coming in or going out. */
function drawTideBar() {
  const t = L.d.tide, c = (P.x + P.w / 2) / TS;
  if (c < t.x0 - 14 || c > t.x1 + 4) return;
  const w = tideWater(L.time || 0), secs = w.left / 60, danger = w.phase === "rise" || w.phase === "high";
  const bw = 310, h = 46, x = viewW / 2 - bw / 2, y = 54;
  g.save();
  g.fillStyle = "rgba(8,20,32,.78)"; g.strokeStyle = danger ? "#7ad0ff" : "#ffd25e"; g.lineWidth = 2.5;
  g.beginPath(); rp(x, y, bw, h, 12); g.fill(); g.stroke();
  g.fillStyle = "rgba(255,255,255,.12)"; g.beginPath(); rp(x + 10, y + h - 13, bw - 20, 6, 3); g.fill();
  g.fillStyle = danger ? "#7ad0ff" : "#ffd25e"; g.beginPath(); rp(x + 10, y + h - 13, Math.max(6, (bw - 20) * w.f), 6, 3); g.fill();
  g.textBaseline = "middle"; g.textAlign = "left"; g.font = "700 15px Fredoka, sans-serif"; g.fillStyle = "#fff";
  emoji("🌊", x + 22, y + 17, 18);
  const label = { low: T("Low tide: cross now!", "Eb: steek nu over!"), rise: T("The sea is coming in!", "De zee komt op!"), high: T("High tide: wait on a boardwalk", "Vloed: wacht op een vlonder"), fall: T("The sea is going out", "De zee gaat weg") }[w.phase];
  g.fillStyle = "#fff"; g.fillText(label, x + 38, y + 17);
  g.textAlign = "right"; g.font = "700 18px Fredoka, sans-serif"; g.fillStyle = danger ? "#a8e4ff" : "#ffd25e";
  g.fillText(Math.ceil(secs) + " s", x + bw - 12, y + 17);
  g.restore();
}
/** After ringing the bell: a big countdown at the top of the screen, with a bar that runs out and an arrow towards the gate.
    Gold while there is time, red and pulsing in the last two seconds. */
function drawGateTimer() {
  const total = Math.round((L.d.task.secs || 5) * 60), left = Math.max(0, L.timer), secs = left / 60, hurry = secs <= 2;
  const w = 236, h = 46, x = viewW / 2 - w / 2, y = 54, pulse = hurry ? 1 + Math.sin(frame / 3) * .04 : 1;
  const gx = L.d.gate[0] * TS + 16, dir = gx > P.x + P.w / 2 ? "→" : "←";
  g.save(); g.translate(viewW / 2, y + h / 2); g.scale(pulse, pulse); g.translate(-viewW / 2, -(y + h / 2));
  g.fillStyle = "rgba(20,10,4,.78)"; g.strokeStyle = hurry ? "#ff6a5a" : "#ffd25e"; g.lineWidth = 2.5;
  g.beginPath(); rp(x, y, w, h, 12); g.fill(); g.stroke();
  // the bar that runs out
  g.fillStyle = "rgba(255,255,255,.12)"; g.beginPath(); rp(x + 10, y + h - 13, w - 20, 6, 3); g.fill();
  g.fillStyle = hurry ? "#ff6a5a" : "#ffd25e"; g.beginPath(); rp(x + 10, y + h - 13, Math.max(6, (w - 20) * left / total), 6, 3); g.fill();
  g.textBaseline = "middle"; g.textAlign = "left"; g.font = "700 15px Fredoka, sans-serif"; g.fillStyle = "#fff";
  emoji("🔔", x + 22, y + 17, 18);
  g.fillStyle = "#fff"; g.fillText(T("Gate open", "Hek open") + "  " + dir, x + 38, y + 17);
  g.textAlign = "right"; g.font = "700 20px Fredoka, sans-serif"; g.fillStyle = hurry ? "#ff8a7a" : "#ffd25e";
  g.fillText(secs.toFixed(1) + " s", x + w - 12, y + 17);
  g.restore();
}
