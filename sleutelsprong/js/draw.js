// Sleutelsprong: drawing. Everything is drawn in code; a room's tiles are drawn once
// into a cache canvas and copied, so a big room costs no more than a small one.

const cv = document.getElementById("cv");
const g = cv.getContext("2d", { alpha: false });
let scale = 1;

// how much of the world you see, in world pixels
function view() { return { vw: cv.width / scale, vh: cv.height / scale }; }

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(innerWidth * dpr);
  cv.height = Math.round(innerHeight * dpr);
  // at least 13 rows high and 20 columns wide on screen
  scale = Math.min(cv.height / (13 * TS), cv.width / (20 * TS));
  if (G && R) snapCam();
}

function hash(x, y) {
  let h = (x * 374761393 + y * 668265263) ^ 0x5bd1e995;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const THEMES = {
  forest: { sky: ["#7cc7ef", "#d6f1e3"], far: "#79b48a", near: "#4f8f62", base: "#7a4e2d", dark: "#5e3a20", top: "#4cb34a", topHi: "#7bd66a", plank: "#b98544", spike: "#7bd66a" },
  wood:   { sky: ["#4a2f1c", "#26170c"], far: "#5a3a22", near: "#3d2614", base: "#8a5a32", dark: "#6b4325", top: "#a36d3d", topHi: "#c08a52", plank: "#c79254", spike: "#d9d0c0" },
  cave:   { sky: ["#221d38", "#0d0b17"], far: "#2c2646", near: "#1f1a33", base: "#4b4660", dark: "#37324a", top: "#5f5a7a", topHi: "#6fe3a1", plank: "#8a6a4a", spike: "#cfd3e0" },
  castle: { sky: ["#39406a", "#1b1d31"], far: "#2b2f4d", near: "#23263f", base: "#7d7f96", dark: "#5d5f75", top: "#9a9cb3", topHi: "#b6b8cc", plank: "#9a6b3e", spike: "#d7dbe6" },
  tower:  { sky: ["#3d2d52", "#1b1426"], far: "#33264a", near: "#281d3a", base: "#8a7f96", dark: "#665d72", top: "#a79cb3", topHi: "#c3b9cc", plank: "#9a6b3e", spike: "#d7dbe6" }
};

// ---------- the room's tiles, drawn once ----------
function roomCache(room) {
  if (room.cache && !room.dirty) return room.cache;
  const c = room.cache || document.createElement("canvas");
  c.width = room.w * TS; c.height = room.h * TS;
  const x = c.getContext("2d");
  x.clearRect(0, 0, c.width, c.height);
  const th = THEMES[room.theme] || THEMES.forest;
  const at = (cx, cy) => (cx < 0 || cx >= room.w || cy < 0 || cy >= room.h ? "#" : room.grid[cy][cx]);
  const solidAt = (cx, cy) => at(cx, cy) === "#" || at(cx, cy) === "T";
  for (let cy = 0; cy < room.h; cy++) for (let cx = 0; cx < room.w; cx++) {
    const t = room.grid[cy][cx], px = cx * TS, py = cy * TS, n = hash(cx, cy);
    if (t === "#") drawGround(x, th, room.theme, px, py, n, !solidAt(cx, cy - 1), cx, cy);
    else if (t === "T") drawTrunk(x, px, py, n, at(cx, cy - 1) !== "T", at(cx - 1, cy) !== "T", at(cx + 1, cy) !== "T");
    else if (t === "=") drawPlank(x, th, px, py, at(cx - 1, cy) !== "=", at(cx + 1, cy) !== "=");
    else if (t === "|") drawLadder(x, px, py, at(cx, cy - 1) !== "|");
    else if (t === "^") drawSpikes(x, th, px, py);
    else if ("RGBY".includes(t)) drawLock(x, px, py, KEY_COLOUR[t.toLowerCase()], at(cx, cy - 1) !== t);
  }
  room.cache = c; room.dirty = false;
  return c;
}

function drawGround(x, th, theme, px, py, n, open, cx, cy) {
  x.fillStyle = th.base; x.fillRect(px, py, TS, TS);
  if (theme === "castle" || theme === "tower") { // stone blocks
    x.fillStyle = th.dark;
    const off = cy % 2 ? 0 : TS / 2;
    x.fillRect(px, py + TS / 2 - 1, TS, 2);
    x.fillRect(px + ((off + TS / 4) % TS), py, 2, TS / 2);
    x.fillRect(px + ((off + TS * 0.75) % TS), py + TS / 2, 2, TS / 2);
    x.fillStyle = "#ffffff14"; x.fillRect(px, py, TS, 2);
  } else if (theme === "wood") { // planks with grain
    x.fillStyle = th.dark;
    x.fillRect(px, py + (cy % 2 ? 10 : 20), TS, 2);
    x.fillRect(px + Math.floor(n * 28), py + 4, 1, 10);
  } else { // earth or rock with specks
    x.fillStyle = th.dark;
    for (let i = 0; i < 4; i++) x.fillRect(px + Math.floor(hash(cx + i, cy) * 28), py + Math.floor(hash(cx, cy + i) * 28), 4, 3);
  }
  if (open) { // the top: grass, moss or a stone rim
    x.fillStyle = th.top; x.fillRect(px, py, TS, 8);
    x.fillStyle = th.topHi;
    if (theme === "forest") for (let i = 0; i < 6; i++) x.fillRect(px + i * 6 + Math.floor(n * 3), py - 3 + ((i + cx) % 2), 2, 5);
    else if (theme === "cave") { if (n > 0.6) { x.fillRect(px + 8, py - 4, 3, 4); x.beginPath(); x.arc(px + 9.5, py - 5, 4, Math.PI, 0); x.fill(); } }
    else x.fillRect(px, py, TS, 3);
  }
}

function drawTrunk(x, px, py, n, top, left, right) {
  x.fillStyle = "#6b4326"; x.fillRect(px, py, TS, TS);
  x.fillStyle = "#553419";
  x.fillRect(px + 6 + Math.floor(n * 6), py, 3, TS);
  x.fillRect(px + 20 + Math.floor(n * 5), py + 6, 2, TS - 10);
  if (left) { x.fillStyle = "#4a2c14"; x.fillRect(px, py, 5, TS); }
  if (right) { x.fillStyle = "#4a2c14"; x.fillRect(px + TS - 5, py, 5, TS); }
  if (top) { x.fillStyle = "#4cb34a"; x.fillRect(px, py, TS, 7); x.fillStyle = "#7bd66a"; x.fillRect(px + 4, py - 3, 3, 4); x.fillRect(px + 18, py - 2, 3, 3); }
}

function drawPlank(x, th, px, py, left, right) {
  x.fillStyle = th.plank; x.fillRect(px, py, TS, 9);
  x.fillStyle = "#00000040"; x.fillRect(px, py + 7, TS, 2);
  x.fillStyle = "#ffffff30"; x.fillRect(px, py, TS, 2);
  x.fillStyle = "#00000030"; x.fillRect(px + TS - 1, py, 1, 9);
  if (left) { x.fillStyle = th.plank; x.fillRect(px + 4, py + 9, 4, 8); }
  if (right) { x.fillStyle = th.plank; x.fillRect(px + TS - 8, py + 9, 4, 8); }
}

function drawLadder(x, px, py, top) {
  x.fillStyle = "#a8743f";
  x.fillRect(px + 5, py + (top ? -4 : 0), 4, TS + (top ? 4 : 0));
  x.fillRect(px + TS - 9, py + (top ? -4 : 0), 4, TS + (top ? 4 : 0));
  x.fillStyle = "#c79254";
  for (let i = 4; i < TS; i += 10) x.fillRect(px + 7, py + i, TS - 14, 3);
}

function drawSpikes(x, th, px, py) {
  x.fillStyle = th.spike;
  for (let i = 0; i < 4; i++) {
    x.beginPath();
    x.moveTo(px + i * 8, py + TS); x.lineTo(px + i * 8 + 4, py + 12); x.lineTo(px + i * 8 + 8, py + TS);
    x.fill();
  }
  x.fillStyle = "#00000030"; x.fillRect(px, py + TS - 3, TS, 3);
}

function drawLock(x, px, py, col, top) {
  x.fillStyle = col; x.fillRect(px + 1, py + 1, TS - 2, TS - 2);
  x.fillStyle = "#00000040"; x.fillRect(px + 1, py + TS - 5, TS - 2, 4);
  x.fillStyle = "#ffffff55"; x.fillRect(px + 1, py + 1, TS - 2, 3);
  x.strokeStyle = "#00000055"; x.lineWidth = 2; x.strokeRect(px + 2, py + 2, TS - 4, TS - 4);
  // keyhole
  x.fillStyle = "#1b1530";
  x.beginPath(); x.arc(px + 16, py + 13, 4, 0, Math.PI * 2); x.fill();
  x.fillRect(px + 14, py + 14, 4, 9);
  if (top) { x.fillStyle = "#ffffff30"; x.fillRect(px + 1, py + 1, TS - 2, 6); }
}

// ---------- the background: a gradient and two layers of silhouettes ----------
const BG_CACHE = {};
function bgLayer(theme, which) {
  const k = theme + which;
  if (BG_CACHE[k]) return BG_CACHE[k];
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 400;
  const x = c.getContext("2d"), th = THEMES[theme] || THEMES.forest;
  x.fillStyle = which ? th.near : th.far;
  if (theme === "forest") {
    x.beginPath(); x.moveTo(0, 400);
    for (let i = 0; i <= 1024; i += 16) x.lineTo(i, (which ? 260 : 200) + Math.sin(i / (which ? 90 : 160)) * 40 + Math.sin(i / 37) * 10);
    x.lineTo(1024, 400); x.fill();
    if (which) for (let i = 0; i < 14; i++) { // pines
      const tx = (i * 73 + 20) % 1024, ty = 250 + Math.sin(tx / 90) * 40;
      x.beginPath(); x.moveTo(tx, ty - 90); x.lineTo(tx - 26, ty + 10); x.lineTo(tx + 26, ty + 10); x.fill();
    }
  } else if (theme === "cave") {
    for (let i = 0; i < 1024; i += 40) { // stalactites and stalagmites
      const h = 40 + hash(i, which) * (which ? 130 : 90);
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 20, h); x.lineTo(i + 40, 0); x.fill();
      x.beginPath(); x.moveTo(i + 10, 400); x.lineTo(i + 28, 400 - h * 0.8); x.lineTo(i + 46, 400); x.fill();
    }
    if (!which) for (let i = 0; i < 40; i++) { x.fillStyle = i % 3 ? "#6fe3a155" : "#9ff3ff44"; x.fillRect(hash(i, 3) * 1024, 80 + hash(3, i) * 240, 3, 3); }
  } else if (theme === "wood") {
    x.strokeStyle = which ? th.near : th.far; x.lineWidth = which ? 6 : 10;
    for (let r = 60; r < 700; r += which ? 70 : 110) { x.beginPath(); x.arc(512, which ? 520 : 600, r, Math.PI, 0); x.stroke(); }
  } else { // castle and tower: towers with windows
    for (let i = 0; i < 1024; i += which ? 180 : 120) {
      const w = which ? 90 : 60, h = which ? 260 : 300, bx = i + 20, by = 400 - h;
      x.fillRect(bx, by, w, h);
      for (let j = 0; j < w; j += 20) x.fillRect(bx + j, by - 14, 12, 14);
      x.fillStyle = "#ffd77a66";
      for (let j = 1; j < 4; j++) x.fillRect(bx + w / 2 - 6, by + j * 60, 12, 20);
      x.fillStyle = which ? th.near : th.far;
    }
  }
  return (BG_CACHE[k] = c);
}

function drawBackground(theme, cx, cy) {
  const { vw, vh } = view(), th = THEMES[theme] || THEMES.forest;
  const gr = g.createLinearGradient(0, 0, 0, cv.height);
  gr.addColorStop(0, th.sky[0]); gr.addColorStop(1, th.sky[1]);
  g.fillStyle = gr; g.fillRect(0, 0, cv.width, cv.height);
  if (theme === "forest") { // sun and clouds
    g.fillStyle = "#fff6c8"; g.beginPath(); g.arc(cv.width * 0.8, cv.height * 0.18, 40 * scale, 0, Math.PI * 2); g.fill();
  }
  [[0, 0.2], [1, 0.45]].forEach(([which, f]) => {
    const img = bgLayer(theme, which), lw = img.width * scale, lh = img.height * scale;
    const ox = -((cx * f * scale) % lw);
    const oy = cv.height - lh + Math.min(60, (R.h * TS - vh - cy) * f) * scale * 0.5;
    for (let xx = ox - lw; xx < cv.width; xx += lw) g.drawImage(img, Math.floor(xx), Math.floor(oy), Math.ceil(lw) + 1, Math.ceil(lh));
  });
}

// ---------- things in the room ----------
function drawDoor(d, t, near) {
  const x = d.x * TS, y = (d.y - 1) * TS, hue = (parseInt(d.n, 10) * 67) % 360;
  g.fillStyle = "#3a2414"; roundRect(x + 1, y - 4, TS - 2, TS * 2 + 4, 13); g.fill();
  g.fillStyle = `hsl(${hue} 45% 42%)`; roundRect(x + 4, y, TS - 8, TS * 2, 11); g.fill();
  g.fillStyle = "#00000030"; g.fillRect(x + 15, y + 6, 2, TS * 2 - 8);
  g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(x + 22, y + 36, 2.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#fff7e6"; g.beginPath(); g.arc(x + 16, y + 12, 7, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#3a2414"; g.font = "bold 10px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(d.n, x + 16, y + 12.5);
  if (near) hint(x + 16, y - 14, t);
}

function drawExit(e, t, near) {
  const x = e.x * TS - 8, y = (e.y - 1) * TS - 8, w = TS + 16, h = TS * 2 + 8;
  const glow = 0.6 + Math.sin(t / 12) * 0.2;
  g.fillStyle = `rgba(255, 220, 120, ${glow * 0.35})`; g.beginPath(); g.arc(x + w / 2, y + h / 2, 44, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#6a5a7a"; roundRect(x, y, w, h, 22); g.fill();
  g.fillStyle = `rgba(255, 236, 170, ${glow})`; roundRect(x + 6, y + 6, w - 12, h - 6, 17); g.fill();
  star(x + w / 2, y + 22, 8, "#ff9f3f");
  if (near) hint(x + w / 2, y - 12, t);
}

function hint(x, y, t) {
  g.fillStyle = "#fff"; g.font = "bold 16px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("↑", x, y + Math.sin(t / 6) * 3);
}

function star(x, y, r, col) {
  g.fillStyle = col; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.fill();
}

function roundRect(x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.arcTo(x, y, x + w, y, r); g.closePath();
}

function drawGem(gm, t) {
  const x = (gm.x + 0.5) * TS, y = (gm.y + 0.5) * TS + Math.sin(t / 15 + gm.x) * 3;
  g.fillStyle = "#4fd6f0"; g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + 8, y - 2); g.lineTo(x, y + 10); g.lineTo(x - 8, y - 2); g.closePath(); g.fill();
  g.fillStyle = "#b8f6ff"; g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + 8, y - 2); g.lineTo(x, y - 2); g.closePath(); g.fill();
  if ((t + gm.x * 13) % 90 < 8) { g.fillStyle = "#fff"; g.fillRect(x - 5, y - 6, 2, 2); }
}

function drawKey(k, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = KEY_COLOUR[k]; g.strokeStyle = "#00000066"; g.lineWidth = 2;
  g.beginPath(); g.arc(-7, 0, 7, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillRect(-1, -2.5, 16, 5); g.fillRect(9, 2, 3, 5); g.fillRect(4, 2, 3, 4);
  g.fillStyle = "#1b1530"; g.beginPath(); g.arc(-7, 0, 2.5, 0, Math.PI * 2); g.fill();
  g.restore();
}

function drawEnemy(e, t) {
  if (e.kind === "w") { // a grumpy moss-beetle
    const sq = e.dead ? Math.max(0.2, 1 - e.dead / 8) : 1, x = e.x, y = e.y + e.h * (1 - sq), h = e.h * sq;
    const step = Math.sin(e.x / 5) * 2;
    g.fillStyle = "#3b2a55";
    if (!e.dead) { g.fillRect(x + 4 + step, e.y + e.h - 4, 6, 4); g.fillRect(x + e.w - 10 - step, e.y + e.h - 4, 6, 4); }
    g.fillStyle = "#8a5fd0"; g.beginPath(); g.ellipse(x + e.w / 2, y + h * 0.55, e.w / 2, h * 0.5, 0, Math.PI, 0); g.fill();
    g.fillRect(x, y + h * 0.55, e.w, h * 0.3);
    g.fillStyle = "#6fe3a1"; g.fillRect(x + 4, y + 2, 5, 3); g.fillRect(x + 14, y + 1, 6, 3);
    if (!e.dead) {
      const d = e.vx > 0 ? 3 : -3;
      g.fillStyle = "#fff"; g.fillRect(x + e.w / 2 - 7 + d, y + 8, 6, 6); g.fillRect(x + e.w / 2 + 1 + d, y + 8, 6, 6);
      g.fillStyle = "#1b1530"; g.fillRect(x + e.w / 2 - 5 + d * 1.3, y + 10, 3, 3); g.fillRect(x + e.w / 2 + 3 + d * 1.3, y + 10, 3, 3);
      g.fillRect(x + e.w / 2 - 7 + d, y + 6, 6, 2); g.fillRect(x + e.w / 2 + 1 + d, y + 6, 6, 2);
    }
  } else { // a bat
    const x = e.x + e.w / 2, y = e.y + e.h / 2, flap = Math.sin(t / 3 + e.t * 10) * 6;
    g.globalAlpha = e.dead ? Math.max(0, 1 - e.dead / 20) : 1;
    g.fillStyle = "#4a3566";
    g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x - 16, y - 4 + flap); g.lineTo(x - 10, y + 4); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(x + 4, y); g.lineTo(x + 16, y - 4 + flap); g.lineTo(x + 10, y + 4); g.closePath(); g.fill();
    g.fillStyle = "#6b4f90"; g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill();
    g.fillRect(x - 6, y - 10, 3, 5); g.fillRect(x + 3, y - 10, 3, 5);
    g.fillStyle = "#ffd23f"; g.fillRect(x - 4, y - 2, 3, 3); g.fillRect(x + 1, y - 2, 3, 3);
    g.globalAlpha = 1;
  }
}

// the player: an explorer with an orange beanie, a green jacket and a yellow backpack
function drawPlayer(x, y, t) {
  if (P.inv > 0 && Math.floor(P.inv / 4) % 2) return;
  const f = P.face, cx = x + P.w / 2;
  const moving = P.onGround && Math.abs(P.vx) > 0.3;
  const sw = P.climb ? Math.sin(P.walk / 8) * 4 : moving ? Math.sin(P.walk / 9) * 5 : 0;
  const air = !P.onGround && !P.climb;
  g.save();
  // legs and boots
  g.fillStyle = "#3a5fa8";
  const l1 = air ? -3 : sw, l2 = air ? 3 : -sw;
  g.fillRect(cx - 7 + l1, y + 28, 6, 8); g.fillRect(cx + 1 + l2, y + 28, 6, 8);
  g.fillStyle = "#5a3a20";
  g.fillRect(cx - 8 + l1, y + 35, 8, 5); g.fillRect(cx + l2, y + 35, 8, 5);
  if (P.climb) { // seen from behind: backpack in front of us
    g.fillStyle = "#3f9a5a"; roundRect(cx - 9, y + 14, 18, 16, 4); g.fill();
    g.fillStyle = "#f2c230"; roundRect(cx - 7, y + 15, 14, 13, 3); g.fill();
    g.fillStyle = "#f0c9a0"; g.fillRect(cx - 12, y + 10 - sw, 5, 6); g.fillRect(cx + 7, y + 10 + sw, 5, 6);
    g.fillStyle = "#e08a3a"; g.beginPath(); g.arc(cx, y + 9, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#c46a22"; g.fillRect(cx - 9, y + 9, 18, 4);
    g.fillStyle = "#fff3d6"; g.beginPath(); g.arc(cx, y - 1, 3.5, 0, Math.PI * 2); g.fill();
    g.restore(); return;
  }
  // backpack
  g.fillStyle = "#f2c230"; roundRect(cx - f * 12 - 5, y + 14, 9, 13, 3); g.fill();
  // body
  g.fillStyle = "#3f9a5a"; roundRect(cx - 8, y + 14, 16, 16, 4); g.fill();
  g.fillStyle = "#2f7a46"; g.fillRect(cx - 1, y + 15, 2, 14);
  // arm
  g.fillStyle = "#3f9a5a";
  const arm = air ? -8 : -sw;
  g.save(); g.translate(cx + f * 2, y + 17); g.rotate((arm * f) / 12); g.fillRect(-2.5, 0, 5, 11); g.fillStyle = "#f0c9a0"; g.fillRect(-2.5, 10, 5, 4); g.restore();
  // head
  g.fillStyle = "#f0c9a0"; g.beginPath(); g.arc(cx + f, y + 9, 8.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#1b1530"; g.fillRect(cx + f * 5 - 1, y + 7, 2.5, 3.5);
  g.fillStyle = "#e88b7a"; g.fillRect(cx + f * 7 - 1, y + 11, 2, 2);
  // beanie with pompom
  g.fillStyle = "#e08a3a"; g.beginPath(); g.arc(cx + f, y + 7, 9, Math.PI, 0); g.fill();
  g.fillStyle = "#c46a22"; g.fillRect(cx + f - 9.5, y + 5, 19, 4);
  g.fillStyle = "#fff3d6"; g.beginPath(); g.arc(cx + f - f * 3, y - 2, 3.5, 0, Math.PI * 2); g.fill();
  g.restore();
}

// ---------- one frame ----------
function render(alpha) {
  if (!G || !R) { g.fillStyle = "#1b1530"; g.fillRect(0, 0, cv.width, cv.height); return; }
  const t = G.time;
  const ix = mode === "play" ? alpha : 1;
  const cx = cam.px + (cam.x - cam.px) * ix, cy = cam.py + (cam.y - cam.py) * ix;
  drawBackground(R.theme, cx, cy);
  const { vw, vh } = view();
  // tiles: copy the visible part of the cache
  const cache = roomCache(R);
  const sx = Math.max(0, cx), sy = Math.max(0, cy);
  const sw = Math.min(cache.width - sx, vw - (sx - cx)), sh = Math.min(cache.height - sy, vh - (sy - cy));
  if (sw > 0 && sh > 0) g.drawImage(cache, sx, sy, sw, sh, (sx - cx) * scale, (sy - cy) * scale, sw * scale, sh * scale);

  g.save();
  g.setTransform(scale, 0, 0, scale, -cx * scale, -cy * scale);
  const near = mode === "play" ? doorHere() : null;
  for (const d of R.doors) drawDoor(d, t, near === d);
  for (const e of R.exits) drawExit(e, t, near === "exit");
  for (const gm of R.gems) if (!gm.taken) drawGem(gm, t);
  for (const it of R.items) if (!it.taken) {
    g.fillStyle = KEY_COLOUR[it.k] + "33"; g.beginPath(); g.arc((it.x + 0.5) * TS, (it.y + 0.5) * TS, 16 + Math.sin(t / 10) * 2, 0, Math.PI * 2); g.fill();
    drawKey(it.k, (it.x + 0.5) * TS, (it.y + 0.5) * TS + Math.sin(t / 12) * 3, 1.1);
  }
  for (const e of R.enemies) drawEnemy(e, t);
  drawPlayer(P.px + (P.x - P.px) * ix, P.py + (P.y - P.py) * ix, t);
  for (const p of parts) { g.globalAlpha = Math.min(1, p.t / 20); g.fillStyle = p.col; g.fillRect(p.x - 2, p.y - 2, 4, 4); }
  g.globalAlpha = 1;
  g.font = "bold 13px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  for (const p of pops) {
    g.globalAlpha = Math.min(1, p.t / 20);
    g.fillStyle = "#000a"; g.fillText(p.text, p.x + 1, p.y + 1);
    g.fillStyle = p.col; g.fillText(p.text, p.x, p.y);
  }
  g.globalAlpha = 1;
  g.restore();

  if (fade) {
    const a = fade.t < 14 ? fade.t / 14 : 1 - (fade.t - 14) / 14;
    g.fillStyle = `rgba(10, 8, 20, ${a})`; g.fillRect(0, 0, cv.width, cv.height);
  }
}
