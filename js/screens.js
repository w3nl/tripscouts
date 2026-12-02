"use strict";
// Top bar, screens (intro, completed, finale), code lock, confetti and the title screen.
/* =====================================================================
   HUD & SCHERMEN
   ===================================================================== */
function updateHud() {
  if (!L) return;
  const d = L.d;
  $("hLvl").textContent = `${d.day} · ${d.name}`;
  $("hKeys").hidden = !L.need; $("hQuest").hidden = !d.gate; $("hCode").hidden = !d.code; $("hCoins").hidden = !L.coinTotal;
  $("hKeys").textContent = `${d.keyHud} ${L.keys}/${L.need}`;
  $("hKeys").classList.toggle("done", L.keys >= L.need);
  $("hQuest").textContent = questLabel();
  $("hQuest").classList.toggle("done", L.questDone);
  $("hCode").textContent = L.codeOpen ? "🔓 code" : "🔒 code";
  $("hCode").classList.toggle("done", L.codeOpen);
  $("hCoins").textContent = `${d.coinHud || d.coin} ${L.coins}/${L.coinTotal}`;
  $("hHearts").textContent = "❤️".repeat(Math.max(0, P.hearts)) + "🤍".repeat(Math.max(0, 3 - P.hearts));
  $("hNights").textContent = nightsLabel(L.idx);
}
/** The task halfway in the top bar: what to do, or how far you are. */
function questLabel() {
  const d = L.d, t = d.task, done = T("done", "klaar");
  if (!t) return `${d.questHud} ${L.questDone ? done : L.hasQuest ? T("bring back", "breng terug") : T("find", "zoeken")}`;
  if (L.questDone) return `${t.hud} ${done}`;
  if (t.kind === "timer") return `${t.hud} ${L.timer > 0 ? Math.ceil(L.timer / 60) + "s" : T("ring", "luiden")}`;
  if (t.kind === "follow") return `${t.hud} ${L.animal && L.animal.follow ? T("follows you", "loopt mee") : T("find", "zoeken")}`;
  return `${t.hud} ${L.switches.filter(s => s.on).length}/${L.switches.length}`;
}
// A v91 offline page can load newer scripts when the connection returns between requests.
const legacyMenu = ["settingsWrap", "helpWrap", "settingsOpen", "helpOpen", "settingsBack", "helpBack", "installAgain"].every(id => !$(id));
function setScreen(s) {
  state = s;
  $("title").hidden = s !== "title";
  if (!legacyMenu) {
    $("settingsWrap").hidden = s !== "settings";
    $("helpWrap").hidden = s !== "help";
  }
  $("mapWrap").hidden = s !== "map";
  if (s === "map") fitMapLabels();
  $("heroWrap").hidden = s !== "hero";
  $("saveWrap").hidden = s !== "save";
  $("cardWrap").hidden = !(s === "intro" || s === "card");
  $("padWrap").hidden = s !== "pad";
  $("hud").hidden = !(s === "play" || s === "pad");
  // met een controller zijn de aanraakknoppen niet nodig
  $("touch").hidden = !(isTouch && s === "play" && !GP.on);
  if (s !== "play") { held.left = held.right = held.jump = false; }
  else if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  menuAutoFocus();
  if (typeof ambFollow === "function") ambFollow(s);
  if (typeof musicFollow === "function") musicFollow(s);
  if (typeof updateHints === "function") updateHints();
}
function card(html, buttons) {
  const c = $("card"); c.innerHTML = html;
  const row = document.createElement("div"); row.className = "cta";
  buttons.forEach(([label, fn, ghost]) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn" + (ghost ? " ghost" : ""); b.textContent = label; b.onclick = fn; row.appendChild(b); });
  c.appendChild(row);
  setTimeout(() => row.querySelector("button")?.focus(), 30);
}

function cruiseScene(kind) {
  const land = kind === "arrival" ? `<path d="M216 49l19-15 16-3 15-18 17 10 14-7 23 14v19z" fill="#668c79"/>
      <path d="M241 49l17-17 20 1 11-7 31 16v7z" fill="#42765b"/>
      <path d="M268 40v-7l6-4 6 4v7m5 1v-6l5-3 5 3v6" fill="#f3f1e7" stroke="#424c50" stroke-width="1"/>
      <path d="M270 32l4-3 4 3m9 2l3-2 3 2" stroke="#a53732" stroke-width="2"/>
      <path d="M251 47h69v5h-69z" fill="#7c817b"/>`
    : kind === "departure" ? `<path d="M0 49V23l18-9 16 15 13-7 17 20 17 7z" fill="#555e65"/>
      <path d="M0 49V34l19-7 14 13 13-5 20 14z" fill="#303941"/>
      <path d="M0 48h78v4H0z" fill="#7c817b"/>` : "";
  return `<div class="scene-illustration cruise-intro cruise-${kind}${typeof gfxEffectsLevel === "function" && !gfxEffectsLevel() ? " still" : ""}" aria-hidden="true">
    <svg viewBox="0 0 320 76" preserveAspectRatio="xMidYMid meet">
      <rect width="320" height="76" fill="#a9c8da"/>
      <path d="M0 49h320v27H0z" fill="#2a6280"/>
      ${land}
      <path d="M0 58h320M0 68h320" stroke="#88bacb" stroke-width="1" opacity=".6"/>
      <g class="cruise-vessel">
      <g class="cruise-wake" fill="none" stroke="#e4f5f6" stroke-linecap="round">
        <path d="M27 58h65M48 63h35M8 67h49" stroke-width="2"/>
      </g>
      <g class="cruise-ship">
        <path d="M91 46h144l-15 13H103z" fill="#f3f5ef" stroke="#233f59" stroke-width="1.5"/>
        <path d="M97 52h131l-3 3H100z" fill="#25466c"/>
        <path d="M108 45V31h95l16 14z" fill="#f7f7f2" stroke="#506878" stroke-width="1"/>
        <path d="M120 31V24h63l9 7z" fill="#e9f0f0" stroke="#506878" stroke-width="1"/>
        <path d="M153 24v-9h13v9" fill="#c94b3a" stroke="#514950" stroke-width="1"/>
        <path d="M153 15h13v3h-13z" fill="#293d4b"/>
        <path d="M115 35h8m5 0h8m5 0h8m5 0h8m5 0h8m5 0h8m5 0h8" stroke="#4c8299" stroke-width="3"/>
        <path d="M125 27h52" stroke="#4c8299" stroke-width="2"/>
        <text x="169" y="50" text-anchor="middle" fill="#25466c" font-size="5" font-weight="bold">MS LUNDI</text>
      </g>
      </g>
    </svg>
  </div>`;
}

function icelandScene(idx) {
  const scenes = [
    // Reykjavík: the Hallgrímskirkja, colourful houses and the rainbow street.
    `<rect width="320" height="76" fill="#accde0"/>
     <path d="M0 49L45 33l45 14 43-16 46 18 42-19 52 19 47-12v39H0z" fill="#90a5ac"/>
     <path d="M0 50h320v26H0z" fill="#637982"/>
     <path d="M145 50V26h7V19h7V9h5V3h4v6h5v10h7v7h7v24z" fill="#edf0e9" stroke="#66777a" stroke-width="1.5"/>
     <path d="M158 50V30h16v20m-10-29h5" fill="#92a8ae" stroke="#66777a" stroke-width="1.5"/>
     <path d="M20 50V34h22v16m5 0V29h21v21m6 0V37h23v13m124 0V32h21v18m6 0V36h24v14m5 0V30h23v20" fill="#d36555" stroke="#536873" stroke-width="1.5"/>
     <path d="M47 29l10-7 11 7M74 37l11-6 12 6M221 32l10-7 11 7M277 30l11-7 12 7" fill="#354a5b"/>
     <path d="M25 38h4v5h-4zm10 0h4v5h-4zm17-5h4v5h-4zm9 0h4v5h-4zm18 8h4v5h-4zm148-5h4v5h-4zm26 4h4v5h-4zm29-6h4v5h-4z" fill="#fbe8b6"/>
     <path d="M100 76l32-26h56l32 26z" fill="#d66058"/><path d="M111 76l26-26h8l-21 26z" fill="#e1ae55"/><path d="M124 76l21-26h9l-16 26z" fill="#e5d47a"/><path d="M138 76l16-26h9l-10 26z" fill="#80ae87"/><path d="M153 76l10-26h9l-4 26z" fill="#73a8bd"/><path d="M168 76l4-26h8l5 26z" fill="#927dae"/>`,
    // Golden Circle: a geyser above a steaming hot pool.
    `<rect width="320" height="76" fill="#a8c9dd"/>
     <path d="M0 49l42-19 28 9 36-25 43 35 43-21 41 21 41-24 46 24v27H0z" fill="#849da6"/>
     <path d="M0 50h320v26H0z" fill="#758b70"/>
     <path d="M0 62q45-15 93-5t93 0q68-13 134 3v16H0z" fill="#8b9175"/>
     <ellipse cx="157" cy="61" rx="77" ry="12" fill="#d9e3ce"/><ellipse cx="157" cy="61" rx="65" ry="8" fill="#63b8c5"/>
     <g class="scene-motion"><path d="M145 59q-8-15 1-27l7 7-2-26 8 14 6-20 1 32 9-12q8 17-2 32z" fill="#e8faf8" stroke="#8ac4d2" stroke-width="1.5"/>
       <path d="M154 54q-3-15 2-23m11 23q5-13 3-20" fill="none" stroke="#a8dbe2" stroke-width="2"/>
       <circle cx="142" cy="27" r="2" fill="#eaf9f8"/><circle cx="178" cy="20" r="2" fill="#eaf9f8"/></g>
     <path d="M40 56q-5-7 1-12m9 12q-5-7 1-12m203 11q-5-7 1-12m10 12q-5-7 1-12" fill="none" stroke="#eaf6ef" stroke-width="2" stroke-linecap="round"/>`,
    // The south coast: waterfall, rainbow and an Icelandic horse.
    `<rect width="320" height="76" fill="#b4d5e0"/>
     <path d="M0 50V26l49-13 42 13 41-11 38 22 49-11 51 24z" fill="#70927f"/>
     <path d="M0 50h320v26H0z" fill="#76a46e"/>
     <path d="M42 25l24-4q-3 15 3 35H35q8-17 7-31z" fill="#e3f6f7"/>
     <path d="M48 25q-2 17-6 29m13-30q0 17 2 29m5-28q0 13 4 29" stroke="#a9d8e0" stroke-width="2" fill="none"/>
     <ellipse cx="52" cy="58" rx="31" ry="5" fill="#8cc8d3"/>
     <g class="scene-motion" fill="none" stroke-width="2"><path d="M83 56a22 22 0 0 1 44 0" stroke="#dc6865"/><path d="M86 56a19 19 0 0 1 38 0" stroke="#e6c46c"/><path d="M89 56a16 16 0 0 1 32 0" stroke="#83b49b"/></g>
     <g fill="#8b573b" stroke="#5d4338" stroke-width="1.5" stroke-linejoin="round"><path d="M202 53q-5-11 6-13h26l7 6-3 9-4 12h-5l1-12h-18l-3 12h-5l1-13z"/><path d="M234 45l3-14 8-4 8 5-2 7-10 2-1 8z"/></g>
     <path d="M237 31l-4 12m6-15l-4 12m9-14l-5 12m-35 5l-8-4 5 10" stroke="#4b3935" stroke-width="3" stroke-linecap="round"/><circle cx="247" cy="33" r="1" fill="#273137"/>`,
    // A volcano seen safely in the distance.
    `<rect width="320" height="76" fill="#b9756d"/>
     <path d="M0 49l30-8 39 8 53-30h56l51 30 48-10 43 10v27H0z" fill="#51454a"/>
     <path d="M113 26l17-14 12 6 10-13 9 13 13-6 15 17-20-5-20 5-17-5z" fill="#67565a"/>
     <g class="scene-motion"><path d="M144 25l7-15 6 12 6-18 6 21z" fill="#ffd47d"/><path d="M149 25l8-10 4 10 5-13 4 13z" fill="#ef7544"/><circle cx="143" cy="11" r="2" fill="#f9aa58"/><circle cx="175" cy="9" r="2" fill="#f9aa58"/></g>
     <path d="M0 52q40-5 78 2l41-4 31-23 16 1 34 23q51-9 120 2v23H0z" fill="#303036"/>
     <path d="M158 29l-5 10 8 5-9 5 9 4-6 7 11 4-3 12" fill="none" stroke="#ec7740" stroke-width="3"/>
     <path d="M0 70l32-3 18 3m175 1l17-4 30 4m15-13l18-3" fill="none" stroke="#f59b4c" stroke-width="2"/>`,
    // Glacier lagoon: icebergs and floes on blue water.
    `<rect width="320" height="76" fill="#b8d5e1"/>
     <path d="M0 49l39-20 34 9 44-23 39 17 47-19 39 23 38-15 40 28v27H0z" fill="#92a9b5"/>
     <path d="M51 40l66-25 39 17 47-19 38 24-37-4-20 7-24-3-25 8-28-7-25 8z" fill="#e9f2f0"/>
     <path d="M0 49h320v27H0z" fill="#49839a"/>
     <path d="M29 61l7-13 14 2 7-8 15 19z" fill="#e3f5f5" stroke="#acd3df" stroke-width="1.5"/>
     <path d="M123 62l13-21 16 3 10-14 19 32z" fill="#dcf3f5" stroke="#a8cfdd" stroke-width="1.5"/>
     <path d="M145 61l17-31 19 32z" fill="#9acddd"/>
     <path d="M227 60l9-10 12 3 8-11 18 18z" fill="#e7f6f4" stroke="#acd3df" stroke-width="1.5"/>
     <g class="scene-motion" fill="none" stroke="#c7e9ed" stroke-width="1.5" stroke-linecap="round"><path d="M14 65h61m35 3h83m20-4h75"/><path d="M81 72h42m74 1h45"/></g>`,
    // Vík: a puffin on the black beach and basalt stacks at sea.
    `<rect width="320" height="76" fill="#abc7d4"/>
     <path d="M0 49h320v27H0z" fill="#47778e"/>
     <path d="M37 50l8-29 10-4 8 33zm27 0l6-20 8-3 7 23z" fill="#343c43"/>
     <path d="M201 49l5-25 9-5 4 30m1 0l6-34 9-4 5 38m1 0l4-27 9-4 6 31m1 0l5-20 9-3 5 23" fill="#3c444b" stroke="#596269" stroke-width="1.5"/>
     <path d="M0 69q44-9 87-5 34 3 73-3 57-7 160 2v13H0z" fill="#303238"/>
     <path d="M0 65q31-4 58-2m22 2q20 2 42-2m158 0q20 0 40 4" fill="none" stroke="#d8e9e9" stroke-width="2"/>
     <g transform="translate(156 42)"><ellipse cx="0" cy="13" rx="10" ry="13" fill="#27333d"/><ellipse cx="2" cy="16" rx="6" ry="9" fill="#f0f3ed"/>
       <circle cx="0" cy="3" r="7" fill="#29343c"/><path d="M4 1l9 4-9 4z" fill="#ef843c" stroke="#a85832" stroke-width="1"/><circle cx="2" cy="2" r="1.2" fill="#f7f6ea"/>
       <path d="M-5 25l-5 2m12-2l5 2" stroke="#e98239" stroke-width="2" stroke-linecap="round"/></g>`
  ];
  const colours = [
    ["#accde0", "#637982"], ["#a8c9dd", "#758b70"], ["#b4d5e0", "#76a46e"],
    ["#b9756d", "#303036"], ["#b8d5e1", "#49839a"], ["#abc7d4", "#47778e"]
  ][idx - 2];
  return introScene(scenes[idx - 2], colours);
}

function introScene(art, colours) {
  return `<div class="scene-illustration illustrated-intro${typeof gfxEffectsLevel === "function" && !gfxEffectsLevel() ? " still" : ""}" style="--scene-sky:${colours[0]};--scene-ground:${colours[1]}" aria-hidden="true">
    <svg viewBox="0 0 320 76" preserveAspectRatio="xMidYMid meet">${art}</svg>
  </div>`;
}

function ardennesScene(idx) {
  const forest = `<path d="M0 50l18-26 13 17 20-30 20 31 16-21 22 29 18-24 18 24 20-28 20 28 16-23 18 23 19-30 20 30 18-23 21 23 13-21 10 21z" fill="#41645e"/>
    <path d="M0 49h320v27H0z" fill="#dde9e4"/><path d="M0 58q45-6 91-1t83 0q68-6 146 1v18H0z" fill="#f3f5ed"/>`;
  const indoor = `<path d="M0 0h320v49H0z" fill="#b79069"/><path d="M0 12h320M0 24h320M0 36h320" stroke="#a27b5b" stroke-width="1"/><path d="M0 49h320v27H0z" fill="#7e5d4c"/>`;
  const scenes = [
    // The cabin and Paul's silver Saab with its roof box.
    `<rect width="320" height="76" fill="#a9c5d0"/>${forest}
     <path d="M100 58V31l34-19 35 19v27z" fill="#ad7350" stroke="#5d4a3e" stroke-width="2"/><path d="M95 32l39-23 40 23-5 3-35-19-34 19z" fill="#f4f3e8" stroke="#64736c" stroke-width="2"/>
     <path d="M108 38h12v12h-12zm41 0h12v12h-12z" fill="#f8d889" stroke="#704b35" stroke-width="2"/><path d="M129 58V39h11v19" fill="#6b4937"/>
     <g transform="translate(200 45)"><path d="M1 14l4-7h29l8 7v7H1z" fill="#aebbc1" stroke="#51616a" stroke-width="2"/><path d="M11 7l4-5h13l6 5z" fill="#c8e1e4" stroke="#51616a"/><path d="M15 0h15" stroke="#3b4953" stroke-width="3"/><circle cx="10" cy="21" r="4" fill="#303f49"/><circle cx="34" cy="21" r="4" fill="#303f49"/></g>`,
    // Rail bike in the winter forest.
    `<rect width="320" height="76" fill="#abc7d1"/>${forest}
     <path d="M0 68h320M0 73h320" stroke="#58666a" stroke-width="2"/><path d="M10 65v10m30-10v10m30-10v10m30-10v10m30-10v10m30-10v10m30-10v10m30-10v10m30-10v10m30-10v10m30-10v10" stroke="#8b644e" stroke-width="3"/>
     <g transform="translate(128 31)" stroke="#4b4d4a" stroke-width="2" fill="none"><circle cx="8" cy="32" r="6"/><circle cx="53" cy="32" r="6"/><path d="M8 32h45M13 30l7-15h20l8 15M28 15v-6m-5 0h10"/><path d="M20 15l8 13 12-13"/></g>
     <circle cx="157" cy="32" r="5" fill="#eac4a2"/><path d="M152 38l8 1 4 11h-15z" fill="#c65b4a"/>`,
    // Luxembourg market: a church and warmly lit stalls, without celebration.
    `<rect width="320" height="76" fill="#aab9c5"/><path d="M0 49h320v27H0z" fill="#d9e2df"/>
     <path d="M122 52V22h9V11l8-8 8 8v11h9v30z" fill="#d1c5b6" stroke="#6b6b70" stroke-width="2"/><path d="M135 52V36h8v16m-7-32h6v7h-6z" fill="#798e9a"/>
     <path d="M45 56V37h41v19m113 0V37h41v19" fill="#986e55" stroke="#64564c" stroke-width="2"/><path d="M39 37l27-14 27 14m100 0l27-14 27 14" fill="#eee9dc" stroke="#7d6656" stroke-width="2"/><path d="M51 42h29v8H51zm154 0h29v8h-29z" fill="#eac986"/>
     <path d="M0 66q82-4 160 0t160 0" fill="none" stroke="#b7c8c8" stroke-width="2"/>`,
    // Birthday cake and bricks inside the cabin.
    `<rect width="320" height="76" fill="#b79069"/>${indoor}
     <path d="M35 10q30 10 60 0t60 0q30 10 60 0t60 0" fill="none" stroke="#e9dac7" stroke-width="1.5"/><path d="M51 13l5 8 5-7m34-1l5 8 5-7m50-1l5 8 5-7m50-1l5 8 5-7m50-1l5 8 5-7" fill="#d65750"/>
     <path d="M82 61h156v7H82z" fill="#5b4239"/><path d="M119 60V49h43v11zm5-11V40h33v9z" fill="#f4d0b1" stroke="#835d4b" stroke-width="1.5"/><path d="M126 40h29" stroke="#f4eee0" stroke-width="3"/><path d="M132 39v-7m9 7v-7m9 7v-7" stroke="#e65d50" stroke-width="2"/><path d="M132 30l1-3m8 3l1-3m8 3l1-3" stroke="#f5d166" stroke-width="2"/>
     <path d="M186 61V50h19v11m3 0V54h17v7" fill="#cf5149" stroke="#7d4438" stroke-width="1.5"/><path d="M189 49v-2h4v2m6 0v-2h4v2m8 6v-2h4v2m5 0v-2h4v2" stroke="#7d4438" stroke-width="2"/>`,
    // Christmas tree and red Saab 900 with a tree on its roof.
    `<rect width="320" height="76" fill="#a5c4d2"/>${forest}
     <path d="M141 63V53h7v10" fill="#73503e"/><path d="M118 55l13-16-5 1 11-14-4 1 11-18 11 18-4-1 11 14-5-1 13 16z" fill="#285d4f" stroke="#244d46" stroke-width="1.5"/>
     <g class="scene-motion" fill="#e9c66c"><circle cx="136" cy="31" r="2"/><circle cx="152" cy="39" r="2"/><circle cx="134" cy="48" r="2"/><circle cx="155" cy="51" r="2"/></g><path d="M144 5l2 3 4 1-3 2 1 4-4-2-3 2 1-4-3-2 4-1z" fill="#edce73"/>
     <g transform="translate(209 45)"><path d="M1 14l5-7h28l9 7v7H1z" fill="#bf4840" stroke="#693d3b" stroke-width="2"/><path d="M12 7l4-5h12l6 5z" fill="#d4e5e3" stroke="#693d3b"/><path d="M13 0l8-6 10 6z" fill="#386e51"/><circle cx="10" cy="21" r="4" fill="#303f49"/><circle cx="34" cy="21" r="4" fill="#303f49"/></g>`,
    // Deer in the wildlife park.
    `<rect width="320" height="76" fill="#aac6d1"/>${forest}
     <g transform="translate(132 27)" fill="#a77c59" stroke="#725848" stroke-width="1.5" stroke-linejoin="round"><path d="M0 22q0-9 10-9h23q8 1 7 9l-3 16h-4l-1-12H12L9 38H5l1-13z"/><path d="M33 17l3-12 8-3 5 5-2 6-7 2-1 7z"/></g>
     <path d="M169 32l-4-9-3-2m4 5l-4 1m13 4l4-9 4-2m-5 6l4 1" fill="none" stroke="#725848" stroke-width="2" stroke-linecap="round"/><circle cx="178" cy="35" r="1" fill="#303a38"/>
     <path d="M80 61l7-10 7 10m118 0l7-10 7 10" fill="#71916e"/>`,
    // Raclette and cards for the last evening.
    `<rect width="320" height="76" fill="#b79069"/>${indoor}
     <path d="M56 59h208v8H56z" fill="#5f463a"/><path d="M92 57v-9h75v9z" fill="#3c4447"/><path d="M103 48q8-11 19 0m7 0q8-11 19 0" fill="#e9c77f"/><path d="M98 59v5m63-5v5" stroke="#3c4447" stroke-width="3"/>
     <path d="M200 37l17 3-4 20-17-3z" fill="#e6d9bb" stroke="#65483f" stroke-width="1.5"/><path d="M219 39l17-2 2 20-17 2z" fill="#c95448" stroke="#65483f" stroke-width="1.5"/><ellipse cx="227" cy="48" rx="4" ry="3" fill="#f0d892" transform="rotate(-20 227 48)"/>
     <path d="M175 47q-5-6 0-11m9 11q-5-6 0-11" fill="none" stroke="#f1e2c6" stroke-width="2" stroke-linecap="round"/>`,
    // Two estate cars on the journey home.
    `<rect width="320" height="76" fill="#a9c5d0"/>${forest}
     <path d="M0 65h320v11H0z" fill="#8c9a98"/><path d="M0 70h320" stroke="#e5e7db" stroke-width="1.5" stroke-dasharray="14 12"/>
     <g transform="translate(71 43)"><path d="M0 14l6-8h32l10 8v7H0z" fill="#aebbc1" stroke="#51616a" stroke-width="2"/><path d="M13 6l4-5h14l6 5z" fill="#c8e1e4" stroke="#51616a"/><path d="M16-1h17" stroke="#3b4953" stroke-width="3"/><circle cx="10" cy="21" r="4" fill="#303f49"/><circle cx="39" cy="21" r="4" fill="#303f49"/></g>
     <g transform="translate(182 43)"><path d="M0 14l6-8h32l10 8v7H0z" fill="#445767" stroke="#303e4b" stroke-width="2"/><path d="M13 6l4-5h14l6 5z" fill="#c8e1e4" stroke="#303e4b"/><circle cx="10" cy="21" r="4" fill="#303f49"/><circle cx="39" cy="21" r="4" fill="#303f49"/></g>`
  ];
  const colours = idx === 3 || idx === 6 ? ["#b79069", "#7e5d4c"]
    : idx === 2 ? ["#aab9c5", "#d9e2df"] : ["#a9c5d0", "#dde9e4"];
  return introScene(scenes[idx], colours);
}

function laplandScene(idx) {
  const snow = `<rect width="320" height="76" fill="#9ebed2"/><path d="M0 49q35-9 68-2 42-11 84 1 36-9 80 0 42-8 88 1v27H0z" fill="#dcecf0"/><path d="M0 61q45-7 91 0t92-1q63-6 137 2v14H0z" fill="#f3f8f5"/>`;
  const workshop = `<rect width="320" height="76" fill="#f0ddca"/><path d="M0 0h19v49H0zm43 0h19v49H43zm43 0h19v49H86zm43 0h19v49h-19zm43 0h19v49h-19zm43 0h19v49h-19zm43 0h19v49h-19zm43 0h19v49h-19z" fill="#cc675b" opacity=".8"/><path d="M0 49h320v27H0z" fill="#9b745d"/>`;
  const cabin = `<path d="M54 57V34l25-16 25 16v23z" fill="#bd5c50" stroke="#674b4b" stroke-width="1.5"/><path d="M50 34l29-19 29 19-4 3-25-16-25 16z" fill="#f2f6f1" stroke="#788c91"/><path d="M62 39h10v10H62zm23 0h10v10H85z" fill="#f5d894"/><path d="M75 57V43h8v14" fill="#785347"/>`;
  const scenes = [
    // A little plane has landed on the ice.
    `${snow}<path d="M37 67h246" stroke="#9fc6d7" stroke-width="2"/><g transform="translate(97 25)" stroke="#455f72" stroke-width="1.5" stroke-linejoin="round"><path d="M8 22l13-8h43l17 8-7 7H20z" fill="#f1f3eb"/><path d="M30 14l-7-10h8l14 10m8 15l-6 8h7l11-8" fill="#d55c4f"/><path d="M20 14l-7-8H6l4 15" fill="#d55c4f"/><path d="M48 17h15l8 5H48z" fill="#9ecbd9"/><circle cx="23" cy="31" r="3" fill="#3c4e5e"/><circle cx="67" cy="31" r="3" fill="#3c4e5e"/></g>`,
    // Reindeer stables and a calf in the snow.
    `${snow}${cabin}<path d="M40 57h96m-88-9v12m80-12v12" fill="none" stroke="#896a57" stroke-width="2"/>
     <g transform="translate(174 28)" fill="#a88364" stroke="#6b554b" stroke-width="1.5"><path d="M0 23q0-9 10-9h24q8 1 7 9l-3 15h-4l-1-12H12L9 38H5l1-12z"/><path d="M33 18l3-12 8-3 5 5-2 6-7 2-1 7z"/></g><path d="M211 34l-4-8-4-2m4 5l-4 1m13 4l4-9 4-2m-5 6l4 1" fill="none" stroke="#6b554b" stroke-width="2"/><circle cx="219" cy="37" r="1" fill="#303a38"/>`,
    // Teddy bears and presents on the toy workshop conveyor.
    `${workshop}<path d="M39 59h242v8H39z" fill="#4a5961"/><path d="M47 64h226" stroke="#b3c5c6" stroke-width="2" stroke-dasharray="8 8"/>
     <g transform="translate(94 24)" fill="#ac7858" stroke="#714b3e" stroke-width="1.5"><circle cx="-6" cy="4" r="4"/><circle cx="6" cy="4" r="4"/><circle cy="8" r="8"/><ellipse cy="23" rx="10" ry="12"/><circle cx="-10" cy="23" r="4"/><circle cx="10" cy="23" r="4"/></g><path d="M151 58V38h24v20m-12-20v20m-12-12h24" fill="#76a99b" stroke="#477c72" stroke-width="2"/><path d="M207 58V42h22v16m-11-16v16m-11-10h22" fill="#e1ae65" stroke="#a67849" stroke-width="2"/>`,
    // An igloo built from blocks of snow.
    `${snow}<path d="M101 61q0-33 32-37 34 4 34 37z" fill="#f5fbf8" stroke="#9abac9" stroke-width="2"/><path d="M102 49h64m-59-11h54m-43-10h30m-20 1v9m20-9v9m-29 0v11m20-11v11m19-11v11m-49 0v12m20-12v12m20-12v12" fill="none" stroke="#b2cdd5" stroke-width="1"/><path d="M145 61V51q0-9 9-9t9 9v10" fill="#789ba9" stroke="#abc6d0"/>
     <path d="M209 60V49h13v11m2 0V47h13v13" fill="#c6e7ed" stroke="#92bbc7" stroke-width="1.5"/>`,
    // Letters and parcels in Santa's post office.
    `${workshop}<path d="M46 59h227v8H46z" fill="#795743"/><path d="M79 55V36h28v19z" fill="#f8efd9" stroke="#8f7565" stroke-width="1.5"/><path d="M79 37l14 10 14-10" fill="none" stroke="#bc9b83"/><path d="M130 57V33h38v24m-19-24v24m-19-13h38" fill="#c6604d" stroke="#804c42" stroke-width="2"/>
     <path d="M200 58V41h30v17z" fill="#e2bb84" stroke="#93745a" stroke-width="1.5"/><path d="M207 46h16m-16 4h11" stroke="#a7886c" stroke-width="1.5"/>`,
    // Lanterns under the northern lights.
    `<rect width="320" height="76" fill="#253b58"/><g class="scene-motion" fill="none" stroke-linecap="round"><path d="M13 18q60-19 110 0t106-3q40-15 80 2" stroke="#6bc8a7" stroke-width="7" opacity=".7"/><path d="M9 25q60-17 114 1t104-4q45-12 84 3" stroke="#91ded0" stroke-width="3" opacity=".7"/></g><path d="M0 50q67-7 130 0t100-2q52-5 90 2v26H0z" fill="#dbeaf0"/>
     <path d="M70 61V41m90 20V37m90 24V42" stroke="#69574d" stroke-width="2"/><path d="M64 41h12v10H64zm90-4h12v10h-12zm90 5h12v10h-12z" fill="#f3c96e" stroke="#765c48" stroke-width="1.5"/><path d="M65 39h10m80-4h10m80 5h10" stroke="#765c48" stroke-width="2"/>`,
    // Christmas Eve: a present-laden sleigh outside Santa's village.
    `${snow}${cabin}<g transform="translate(169 34)"><path d="M0 19h58l-7 10H12z" fill="#c25448" stroke="#7d4542" stroke-width="2"/><path d="M5 31h52q6 0 8-5M12 30l-3-7m39 7l4-7" fill="none" stroke="#876b54" stroke-width="2"/><path d="M12 18V4h15v14m-7-14v14m-8-7h15" fill="#7fae9a" stroke="#578273" stroke-width="1.5"/><path d="M31 18V8h16v10m-8-10v10m-8-5h16" fill="#e7bc6c" stroke="#a8784f" stroke-width="1.5"/></g>`,
    // Leaving with the aeroplane above the village.
    `${snow}${cabin}<g transform="translate(172 12)" stroke="#455f72" stroke-width="1.5" stroke-linejoin="round"><path d="M8 19l13-7h43l17 7-7 7H20z" fill="#f1f3eb"/><path d="M30 12L23 2h8l14 10m8 14l-6 8h7l11-8" fill="#d55c4f"/><path d="M20 12l-7-8H6l4 14" fill="#d55c4f"/><path d="M48 15h15l8 5H48z" fill="#9ecbd9"/></g><path d="M132 45h28m-37 5h22" stroke="#f8f9f4" stroke-width="2" stroke-linecap="round"/>`
  ];
  const colours = idx === 2 || idx === 4 ? ["#f0ddca", "#9b745d"]
    : idx === 5 ? ["#253b58", "#dbeaf0"] : ["#9ebed2", "#dcecf0"];
  return introScene(scenes[idx], colours);
}

function tirolScene(idx) {
  const mountains = `<rect width="320" height="76" fill="#abcbdc"/><path d="M0 49l37-26 20 12 35-30 38 37 25-18 25 24 39-35 42 36 24-19 35 19v27H0z" fill="#8da8b4"/><path d="M60 33L92 5l27 27-16-6-11 5-11-6zm129 3l30-23 27 23-15-6-12 5-10-6z" fill="#eef5f1"/><path d="M0 49h320v27H0z" fill="#e2eff1"/><path d="M0 63q55-8 106-2 64-7 116 0 52-6 98 0v15H0z" fill="#f7faf6"/>`;
  const chalet = `<path d="M62 59V35l29-16 29 16v24z" fill="#a77254" stroke="#674f40" stroke-width="1.5"/><path d="M57 35l34-20 34 20-5 3-29-17-29 17z" fill="#f2f7f3" stroke="#798a88"/><path d="M67 39h11v9H67zm37 0h11v9h-11z" fill="#f4d38b"/><path d="M84 59V43h13v16" fill="#6d4d3e"/><path d="M64 51h54" stroke="#694d3d" stroke-width="2"/>`;
  const wood = `<rect width="320" height="76" fill="#b99472"/><path d="M0 12h320M0 24h320M0 36h320" stroke="#a57f60" stroke-width="1"/><path d="M0 49h320v27H0z" fill="#805d4a"/>`;
  const scenes = [
    // Chalet and a mountain goat near the fence.
    `${mountains}${chalet}<path d="M43 59h102m-95-8v10m88-10v10" fill="none" stroke="#85634e" stroke-width="2"/><g transform="translate(189 37)" fill="#e6e2d4" stroke="#777368" stroke-width="1.5"><path d="M0 15q1-8 9-8h20q6 0 6 8l-3 13h-4V18H11L8 28H4l1-12z"/><path d="M29 12l4-9 7 1 4 5-4 5-7 1z"/></g><path d="M225 42l-2-7m8 7l4-6" fill="none" stroke="#6b655c" stroke-width="2"/>`,
    // Ski school: skis on the snow and a skier on the slope.
    `${mountains}<path d="M0 68q90-19 170-9t150-9v26H0z" fill="#f9fbf7"/><g transform="translate(132 27)"><circle cx="7" cy="5" r="5" fill="#e7bb9c"/><path d="M3 11l9-1 6 13-9 5-8-10z" fill="#cf5f4e"/><path d="M11 26l-8 9m11-8l9 8M1 18l-8 8m19-8l12 5" fill="none" stroke="#4f6472" stroke-width="2"/><path d="M-5 37l30-2m-26 5l30-2" stroke="#b25148" stroke-width="2" stroke-linecap="round"/><path d="M24 23l7 15" stroke="#697984" stroke-width="1.5"/></g>`,
    // The cable car climbs between two grounded mountain stations.
    `${mountains}<path d="M221 49l32-21 20-7 32 28z" fill="#809ba7"/><path d="M19 61L280 18" fill="none" stroke="#4d646b" stroke-width="2"/><path d="M44 58V44m-6 2h12m202-17V13m-7 3h14" fill="none" stroke="#536972" stroke-width="2"/>
     <path d="M18 65V56h32v9m-35-9l19-9 19 9M255 34V22h33v12m-36-12l19-9 20 9" fill="#b97b59" stroke="#6a594d" stroke-width="1.5"/>
     <path d="M103 47v5m-8 0h16v13H95z" fill="#c85a4f" stroke="#604c4c" stroke-width="1.5"/><path d="M98 54h10v5H98z" fill="#b5dce1"/><path d="M203 30v5m-8 0h16v13h-16z" fill="#c85a4f" stroke="#604c4c" stroke-width="1.5"/><path d="M198 37h10v5h-10z" fill="#b5dce1"/>`,
    // Innsbruck's golden roof and Christmas market.
    `${mountains}<path d="M0 58h320v18H0z" fill="#dbe4e0"/><path d="M125 58V27h44v31z" fill="#e6c6a9" stroke="#756a65" stroke-width="1.5"/><path d="M120 28l27-14 27 14z" fill="#e8b94f" stroke="#96763f" stroke-width="1.5"/><path d="M130 34h10v11h-10zm15 0h10v11h-10zm15 0h5v11h-5z" fill="#7898a2"/>
     <path d="M42 60V44h42v16m111 0V44h42v16" fill="#9d7055" stroke="#6d5a4c" stroke-width="1.5"/><path d="M38 44l25-13 25 13m103 0l25-13 25 13" fill="#f4f3e8" stroke="#7b6c61" stroke-width="1.5"/><path d="M48 48h30v7H48zm153 0h30v7h-30z" fill="#f2d18a"/>`,
    // A red sledge descending the toboggan run.
    `${mountains}<path d="M0 52q108 4 190 13l130 4v7H0z" fill="#f9fbf8"/><g transform="translate(133 30) rotate(8)"><circle cx="8" cy="5" r="5" fill="#e7bb9c"/><path d="M3 10l10 1 4 12H3z" fill="#5986a2"/><path d="M13 21l11 6M4 20l-7 6" fill="none" stroke="#4a5861" stroke-width="2"/><path d="M-8 27h39l-4 6H0z" fill="#c75a4c" stroke="#7e4c40" stroke-width="1.5"/><path d="M-10 35h43q4 0 5-4m-37 3l-2-4m25 4l3-4" fill="none" stroke="#795b48" stroke-width="2"/></g>`,
    // Kaiserschmarrn and eggs in the mountain hut.
    `${wood}<path d="M48 58h224v8H48z" fill="#60483b"/><ellipse cx="145" cy="54" rx="39" ry="7" fill="#394349"/><path d="M180 54h20" stroke="#394349" stroke-width="4" stroke-linecap="round"/><path d="M119 52l7-7 7 4 6-7 7 6 7-5 8 8" fill="#deb278" stroke="#af8255" stroke-width="1.5"/><g fill="#f2e7d5" stroke="#ab907b"><ellipse cx="226" cy="52" rx="5" ry="7"/><ellipse cx="239" cy="52" rx="5" ry="7"/><ellipse cx="252" cy="52" rx="5" ry="7"/></g><path d="M112 39q-5-7 0-12m16 12q-5-7 0-12" fill="none" stroke="#f3e5d5" stroke-width="2" stroke-linecap="round"/>`,
    // Fondue pot and bread around the table.
    `${wood}<path d="M47 58h226v8H47z" fill="#60483b"/><path d="M129 43h49l-5 14h-39z" fill="#bd5849" stroke="#774940" stroke-width="2"/><ellipse cx="153" cy="43" rx="24" ry="5" fill="#f2d691" stroke="#774940" stroke-width="1.5"/><path d="M138 40l-10-18m34 18l10-18" stroke="#61646a" stroke-width="2"/><path d="M117 25h13v6h-13zm54 0h13v6h-13z" fill="#d9ae75" stroke="#a47c56"/><path d="M90 58q-4-10 6-12h13q9 2 5 12zm105 0q-4-10 6-12h13q9 2 5 12z" fill="#d8ae79" stroke="#9e7856" stroke-width="1.5"/>`,
    // The chalet and the cars leaving the mountains.
    `${mountains}${chalet}<path d="M0 65h320v11H0z" fill="#8a999b"/><path d="M0 70h320" stroke="#e8efea" stroke-width="1.5" stroke-dasharray="14 12"/>
     <g transform="translate(172 42)"><path d="M0 14l6-8h32l10 8v7H0z" fill="#aebbc1" stroke="#51616a" stroke-width="2"/><path d="M13 6l4-5h14l6 5z" fill="#c8e1e4" stroke="#51616a"/><path d="M16-1h17" stroke="#3b4953" stroke-width="3"/><circle cx="10" cy="21" r="4" fill="#303f49"/><circle cx="39" cy="21" r="4" fill="#303f49"/></g>`
  ];
  return introScene(scenes[idx], idx === 5 || idx === 6 ? ["#b99472", "#805d4a"] : ["#abcbdc", "#e2eff1"]);
}

function norwayScene(idx) {
  const fjord = `<rect width="320" height="76" fill="#a8c9d8"/><path d="M0 49l36-29 24 16 32-27 40 40 35-27 38 27 36-32 40 32 19-16 20 16v27H0z" fill="#7995a0"/><path d="M0 49h320v27H0z" fill="#4a869c"/><path d="M0 61q45-9 90-3t88-2q65-7 142 4v16H0z" fill="#e9f4f3"/>`;
  const cabin = `<path d="M45 59V35l25-16 25 16v24z" fill="#b85c50" stroke="#674b4b" stroke-width="1.5"/><path d="M41 35l29-19 29 19-4 3-25-16-25 16z" fill="#f3f6f1" stroke="#788c91"/><path d="M52 39h10v10H52zm23 0h10v10H75z" fill="#f5d894"/><path d="M66 59V43h8v16" fill="#785347"/>`;
  const aurora = `<g class="scene-motion" fill="none" stroke-linecap="round"><path d="M10 19q53-18 105 0t105-3q45-14 90 2" stroke="#6bc8a7" stroke-width="7" opacity=".7"/><path d="M10 26q54-16 105 1t105-4q45-12 90 3" stroke="#91ded0" stroke-width="3" opacity=".7"/></g>`;
  const night = `<rect width="320" height="76" fill="#253b58"/><path d="M0 51l35-22 35 22 38-25 35 25 45-27 39 27 39-21 54 21v25H0z" fill="#3c5965"/><path d="M0 51h320v25H0z" fill="#dbeaf0"/>`;
  const scenes = [
    `${fjord}${cabin}<path d="M153 56h57l-8 9h-41z" fill="#77594b" stroke="#4d5960" stroke-width="1.5"/><path d="M168 56l10-17m6 17l-10-17" stroke="#765c48" stroke-width="2"/><path d="M115 53h29m75 0h35" stroke="#c7e4ea" stroke-width="2" stroke-linecap="round"/>`,
    `${fjord}${cabin}<g transform="translate(158 35)"><path d="M12 22h39M7 29h52q5 0 7-5M17 28l-3-7m34 7l4-7M48 22V2h-9" fill="none" stroke="#725746" stroke-width="2"/><path d="M13 18h39v4H13z" fill="#b75b4b"/><circle cx="40" cy="3" r="4" fill="#eac4a2"/><path d="M35 9h10v11H35z" fill="#6589a0"/></g>`,
    `${fjord}<g transform="translate(64 42)" fill="#b7c5c7" stroke="#57676b" stroke-width="1.5"><path d="M0 10q2-6 10-6h13l6 5-3 6H5z"/><path d="M23 7l4-7 6 2 2 7-7 3z"/><path d="M6 15l-2 7m12-7l2 7m7-7l2 7" fill="none"/></g><g transform="translate(118 42)" fill="#cbd2cd" stroke="#57676b" stroke-width="1.5"><path d="M0 10q2-6 10-6h13l6 5-3 6H5z"/><path d="M23 7l4-7 6 2 2 7-7 3z"/><path d="M6 15l-2 7m12-7l2 7m7-7l2 7" fill="none"/></g><path d="M97 52h24m31 0l26 7" stroke="#7e685b" stroke-width="1.5"/><path d="M176 58h43m-39 6h45m-39-6l-3 6m31-6l4 6" fill="none" stroke="#785c4b" stroke-width="2"/><circle cx="200" cy="35" r="5" fill="#e7bb9c"/><path d="M195 41h10v16h-10z" fill="#b8574b"/>`,
    `${fjord}<path d="M112 60V33l18-9 18 9v27zm8-27V22l10-12 10 12v11m-14-20V7h8v6" fill="#755640" stroke="#4d4036" stroke-width="2"/><path d="M107 33l23-14 23 14m-32-11l9-13 9 13" fill="none" stroke="#eeeae0" stroke-width="3"/><path d="M126 60V45h8v15m-4-55V1m-4 3h8" stroke="#4d4036" stroke-width="2" fill="#533f36"/><circle cx="78" cy="38" r="3" fill="#f3d982"/><circle cx="180" cy="38" r="3" fill="#f3d982"/>`,
    `${fjord}${cabin}<path d="M149 59h72l-10 10h-52z" fill="#835b48" stroke="#4f5c60" stroke-width="1.5"/><path d="M173 59l7-21m14 21l-9-21" stroke="#765c48" stroke-width="2"/><path d="M217 47q6-5 12 0-6 5-12 0zm-3 0l-4-4v8z" fill="#aecbd0" stroke="#658894"/>`,
    `${night}<path d="M14 54l14-25 14 25zm42 0l15-33 15 33zm176 0l15-31 15 31zm44 0l15-24 15 24z" fill="#385e55"/><path d="M150 59V37" stroke="#6b5546" stroke-width="3"/><path d="M145 39q-3-9 5-15 8 6 5 15z" fill="#efad54"/><path d="M148 38q-1-5 3-8 4 5 1 8z" fill="#f9db8d"/>`,
    `${night}${aurora}<path d="M120 59h47v5h-47z" fill="#765747"/><path d="M130 58V48h19v10q-2 4-9 4t-10-4zm19-8h6q4 0 3 4t-8 2" fill="#f3e5d0" stroke="#6c6561" stroke-width="1.5"/><path d="M134 45q-4-6 0-10m8 10q-4-6 0-10" fill="none" stroke="#f3f7f3" stroke-width="2"/>`,
    `${fjord}${cabin}<path d="M138 57h96l-11 13h-74z" fill="#4e6571" stroke="#384c59" stroke-width="1.5"/><path d="M155 56V44h45l10 12z" fill="#eef2ed" stroke="#526a73" stroke-width="1.5"/><path d="M164 47h8v5h-8zm12 0h8v5h-8zm12 0h8v5h-8z" fill="#80b3c1"/><path d="M138 67h-17m123 0h16" stroke="#c8e5e9" stroke-width="2" stroke-linecap="round"/>`
  ];
  return introScene(scenes[idx], idx === 5 || idx === 6 ? ["#253b58", "#dbeaf0"] : ["#a8c9d8", "#4a869c"]);
}

function netherlandsScene(idx) {
  const polder = `<rect width="320" height="76" fill="#b9d5e0"/><path d="M0 49q61-7 125 0t119-2q43-4 76 1v28H0z" fill="#dbeae7"/><path d="M0 59q80-5 160 1t160-3v19H0z" fill="#eff5ed"/>`;
  const mill = `<path d="M-12 57l4-29h16l4 29z" fill="#765e51" stroke="#554943" stroke-width="1.5"/><path d="M-10 29L0 21l10 8z" fill="#4d5050"/><path d="M0 29L-3 5H3zm0 0l24-3v6zm0 0l-3 24H3zm0 0l-24-3v6z" fill="#f3eee1" stroke="#6b6861" stroke-width="1"/><circle cx="0" cy="29" r="2" fill="#674f41"/><path d="M-3 57V46h6v11" fill="#4e4943"/>`;
  const houses = `<path d="M32 58V28l12-10 12 10v30zm30 0V22l12-8 12 8v36zm30 0V28l12-12 12 12v30z" fill="#9a6659" stroke="#66514b" stroke-width="1.5"/><path d="M37 33h6v7h-6zm10 0h6v7h-6zm20-6h6v7h-6zm10 0h6v7h-6zm20 6h6v7h-6zm10 0h6v7h-6z" fill="#f6da9b"/><path d="M29 28l15-12 15 12m0-6l15-10 15 10m0 6l15-14 15 14" stroke="#f1f3eb" stroke-width="2" fill="none"/>`;
  const bike = `<circle cx="0" cy="11" r="9" fill="none" stroke="#52636b" stroke-width="2"/><circle cx="32" cy="11" r="9" fill="none" stroke="#52636b" stroke-width="2"/><path d="M0 11L10-3l11 14H0l16-14 16 14-7-19h-5m-13 5h8" fill="none" stroke="#f5f4e9" stroke-width="2"/>`;
  const scenes = [
    `${polder}<g transform="translate(68 0)">${mill}</g><path d="M140 57V36l22-13 22 13v21z" fill="#799583" stroke="#5b6d64"/><path d="M136 36l26-16 26 16" stroke="#f5f7f0" stroke-width="4" fill="none"/><path d="M147 40h8v9h-8zm21 0h8v9h-8z" fill="#f5d894"/><path d="M211 58q0-9 12-9t12 9" fill="#f2f1e8" stroke="#858c84"/><circle cx="236" cy="52" r="4" fill="#e1dfd5"/>`,
    `${polder}<path d="M0 62q80-13 160-3t160-4v21H0z" fill="#a5bec0"/><g transform="translate(50 3) scale(.8)">${mill}</g><g transform="translate(145 0)">${mill}</g><g transform="translate(245 5) scale(.7)">${mill}</g><path d="M0 69q80-6 160-1t160-2" stroke="#ecf4f3" stroke-width="2" fill="none"/>`,
    `<rect width="320" height="76" fill="#b9d5e0"/>${houses}<path d="M0 58h320v18H0z" fill="#759eaa"/><path d="M135 57h103l-12 12h-79z" fill="#73584d"/><path d="M149 55l9-13h56l11 13z" fill="#d8e6e5" stroke="#626e70"/><path d="M163 43v11m16-11v11m16-11v11m16-11v11" stroke="#718f95" stroke-width="1.5"/><path d="M238 64h25" stroke="#e2eff0" stroke-width="2"/>`,
    `<rect width="320" height="76" fill="#374b63"/>${houses}<path d="M0 58h320v18H0z" fill="#677a82"/><g fill="#f7e3ab"><path d="M146 58V40h7v18zm28 0V34h7v24zm28 0V42h7v16zm28 0V37h7v21z"/></g><g fill="#ffca70"><path d="M147 38q-3-4 2-8 5 4 2 8z"/><path d="M175 32q-3-4 2-8 5 4 2 8z"/><path d="M203 40q-3-4 2-8 5 4 2 8z"/><path d="M231 35q-3-4 2-8 5 4 2 8z"/></g>`,
    `${polder}<path d="M0 56h320v20H0z" fill="#a7cdd5"/><path d="M36 55V34l20-12 20 12v21z" fill="#8a6b5b"/><path d="M32 34l24-15 24 15" fill="none" stroke="#f4f7f3" stroke-width="4"/><circle cx="167" cy="27" r="5" fill="#e4b89c"/><path d="M164 33l-7 12 14 2 8-7" fill="none" stroke="#ae6154" stroke-width="6" stroke-linecap="round"/><path d="M158 44l-9 13h-12m34-10l11 10h12" fill="none" stroke="#4d6470" stroke-width="3"/><path d="M136 60h21m22 0h20" stroke="#536f79" stroke-width="2"/>`,
    `${polder}<path d="M28 56l14-35 14 35zm41 0l15-40 15 40zm173 0l15-38 15 38zm35 0l14-33 14 33z" fill="#688879"/><g transform="translate(143 47)">${bike}</g><path d="M134 67h56" stroke="#7b9991" stroke-width="1.5"/>`,
    `<rect width="320" height="76" fill="#b4d2df"/><path d="M0 47h320v29H0z" fill="#7ea9ba"/><path d="M0 63q75-16 152-4t168-2v19H0z" fill="#dce8df"/><path d="M66 56l5-30h16l5 30z" fill="#e8ece8" stroke="#657577"/><path d="M70 25h18l-3-6H73z" fill="#ba6659"/><path d="M74 32h10v7H74z" fill="#e8c879"/><path d="M194 48h59l-7 9h-44z" fill="#586b75"/><path d="M209 47V37h24l8 10z" fill="#eff3ed"/><path d="M266 23q5-5 10 0 5-5 10 0" fill="none" stroke="#5b7180" stroke-width="1.5"/>`,
    `${polder}<g transform="translate(65 0)">${mill}</g><path d="M0 65h320v11H0z" fill="#87999b"/><path d="M0 70h320" stroke="#e9f1ed" stroke-width="1.5" stroke-dasharray="14 12"/><g transform="translate(173 44)"><path d="M0 13l7-8h32l10 8v7H0z" fill="#acbac0" stroke="#59676c" stroke-width="2"/><path d="M13 5l4-5h14l6 5z" fill="#c8e1e4" stroke="#59676c"/><circle cx="10" cy="20" r="4" fill="#34444a"/><circle cx="39" cy="20" r="4" fill="#34444a"/></g>`
  ];
  return introScene(scenes[idx], idx === 3 ? ["#374b63", "#677a82"] : ["#b9d5e0", "#eff5ed"]);
}

function dalmatiaScene(idx) {
  const sea = `<rect width="320" height="76" fill="#b9e2e8"/><circle cx="270" cy="14" r="9" fill="#ffe8aa"/><path d="M0 39q40-16 78-2t75-3q44-12 79 4t88-2v40H0z" fill="#96b9a2"/><path d="M0 47h320v29H0z" fill="#55b5bc"/><path d="M0 62q58-6 114 0t110-1q55-5 96 1v15H0z" fill="#e1d7b8"/>`;
  const trees = `<path d="M0 57V34m-9 4q0-13 9-13t9 13q-2 7-9 7t-9-7z" fill="#6f9a79" stroke="#718064" stroke-width="2"/>`;
  const falls = `<rect width="320" height="76" fill="#b9dce0"/><path d="M0 26q40-12 80-3t80-1q45-11 80 2t80-3v55H0z" fill="#689b80"/><path d="M55 32h210v11H55z" fill="#9bbba8"/><path d="M73 33v23m32-23v24m48-24v24m38-24v24m36-24v24" stroke="#ebf6e8" stroke-width="6"/><path d="M0 58q80-6 160 1t160-1v18H0z" fill="#60bbb1"/>`;
  const oldtown = `<path d="M22 56V33h26v23zm27 0V27h31v29zm32 0V32h31v24zm32 0V23h22v33z" fill="#efdfbc" stroke="#a49a85" stroke-width="1"/><path d="M19 33l16-10 16 10m-5-6l18-11 18 11m-4 5l18-10 18 10m-4-9l14-10 14 10" fill="#bd725d" stroke="#9c6253" stroke-width="1.5"/><path d="M30 37h6v7h-6zm28-6h6v7h-6zm12 0h6v7h-6zm20 5h6v7h-6zm32-9h6v7h-6z" fill="#718f99"/>`;
  const scenes = [
    `${sea}<g transform="translate(48 0)">${trees}</g><path d="M96 60V40h44v20z" fill="#f3ead6" stroke="#a7a28d"/><path d="M92 40l26-13 26 13" fill="#c98668" stroke="#aa755d" stroke-width="2"/><path d="M104 44h10v8h-10zm19 0h10v8h-10z" fill="#8bbec2"/><path d="M188 61q0-8 12-8t12 8" fill="#8b9b66" stroke="#657952"/><circle cx="213" cy="57" r="3" fill="#8b9b66"/>`,
    `${falls}<path d="M20 60h100l24-11h112" fill="none" stroke="#876e56" stroke-width="4"/><path d="M28 61v9m27-9v9m39-9v9m63-20v9m39-9v9m39-9v9" stroke="#876e56" stroke-width="2"/>`,
    `${sea}${oldtown}<path d="M8 57V45h154v12zm-3-12h11v-6h11v6h12v-6h11v6h12v-6h11v6h12v-6h11v6h12v-6h11v6h12v-6h11v6h12v-6h11v6h11v12H5z" fill="#d9c9a7" stroke="#ad9d80"/>`,
    `${sea}<path d="M130 57q30-4 61 0-5 4-30 4t-31-4z" fill="#f3e7d2" stroke="#8e8d7e"/><circle cx="160" cy="31" r="5" fill="#e5b594"/><path d="M156 37h9v12h-9z" fill="#d96351"/><path d="M157 49l-4 8m10-8l5 8m-12-17l-9 6m17-6l8 3" fill="none" stroke="#8a6c58" stroke-width="2"/><path d="M174 35l-10 25" stroke="#6b7068" stroke-width="2"/>`,
    `${falls}<path d="M0 65q75-7 150 0t170-2v13H0z" fill="#77c8bc"/><path d="M28 57h250" stroke="#936f51" stroke-width="4"/><path d="M36 58v10m36-10v10m36-10v10m36-10v10m36-10v10m36-10v10m36-10v10" stroke="#936f51" stroke-width="2"/><g transform="translate(38 0)">${trees}</g><g transform="translate(285 0)">${trees}</g>`,
    `${sea}${oldtown}<path d="M119 56h91v5h-91zm10 5h91v5h-91zm10 5h91v5h-91z" fill="#e9dfc8" stroke="#b6ae98"/><path d="M218 47q6-7 12 0t12 0m-16-9q5-6 10 0t10 0" fill="none" stroke="#f1f8ed" stroke-width="2"/><path d="M249 30v-9l8-2v8m-8 3q-5 4-7 0t7-3m8 0q-5 4-7 0t7-3" fill="#697e89" stroke="#697e89" stroke-width="1.5"/>`,
    `${sea}${oldtown}<path d="M148 64l20-13 16 13zm42 4l22-17 20 17z" fill="#bcae92" stroke="#998f7d"/><path d="M247 68l2-14m-8 6h16m-14-6l12 12m0-12l-12 12" stroke="#47565b" stroke-width="2"/><circle cx="249" cy="60" r="5" fill="#47565b"/>`,
    `${sea}<g transform="translate(59 0)">${trees}</g><path d="M0 67h320v9H0z" fill="#a59f8b"/><g transform="translate(168 43)"><path d="M0 13l7-8h32l10 8v7H0z" fill="#b8c5c6" stroke="#59676c" stroke-width="2"/><path d="M13 5l4-5h14l6 5z" fill="#d4e5e3" stroke="#59676c"/><circle cx="10" cy="20" r="4" fill="#34444a"/><circle cx="39" cy="20" r="4" fill="#34444a"/></g>`
  ];
  return introScene(scenes[idx], ["#b9e2e8", "#55b5bc"]);
}

function smalandScene(idx) {
  const lake = `<rect width="320" height="76" fill="#b9dbe3"/><circle cx="266" cy="14" r="9" fill="#ffe5a0"/><path d="M0 43l12-17 8 10 11-22 12 22 10-13 12 20 12-24 13 24 11-13 12 13 12-24 13 24 12-19 12 19 13-21 13 21 12-13 12 13 13-24 13 24 10-16 12 16 11-19 12 19v33H0z" fill="#648d78"/><path d="M0 47h320v29H0z" fill="#86bbc4"/><path d="M0 61q63-7 121-2t103-1q51-5 96 2v16H0z" fill="#a6c58e"/>`;
  const cottage = `<path d="M-25 60V35L0 20l25 15v25z" fill="#ba594c" stroke="#794d43" stroke-width="1.5"/><path d="M-29 36L0 17l29 19" fill="none" stroke="#f4eee0" stroke-width="3"/><path d="M-20 39h10v10h-10zm30 0h10v10H10z" fill="#ead493" stroke="#f3efe3" stroke-width="2"/><path d="M-4 60V42h8v18" fill="#785548"/>`;
  const moose = `<g fill="#816651" stroke="#584e45" stroke-width="1.5"><path d="M0 45q0-9 13-9h24q9 0 11 8v9H4z"/><path d="M37 39l7-9 8 2 3 11-10 5z"/><path d="M7 52l-2 12m12-12l1 12m22-12l-1 12m7-12l3 12" fill="none"/><path d="M48 30l-5-7-5-1m5 1l1-5m6 11l5-8 5-1m-5 1l-1-5" fill="none"/></g>`;
  const scenes = [
    `${lake}<g transform="translate(95 0)">${cottage}</g><path d="M155 49h53l-7 8h-38z" fill="#a96c4b" stroke="#785c4d"/><path d="M161 48h39" stroke="#e9ddc9" stroke-width="2"/><path d="M213 54h23" stroke="#d4ecea" stroke-width="2"/>`,
    `${lake}<g transform="translate(69 0)">${cottage}</g><path d="M126 59h115v5H126z" fill="#795d49"/><path d="M142 58V46h18v12q-2 4-9 4t-9-4zm18-9h5q4 0 3 4t-7 2" fill="#efe9dc" stroke="#8c7865" stroke-width="1.5"/><ellipse cx="198" cy="57" rx="22" ry="5" fill="#e6d9c2"/><path d="M188 55q0-9 10-9t10 9q-10 5-20 0z" fill="#ce9d66" stroke="#a97a4e"/><path d="M194 53q3-4 7 0t-3 3" fill="none" stroke="#926b4f"/>`,
    `${lake}<g transform="translate(126 0)">${moose}</g><path d="M48 59V25m-13 12l13-24 13 24zM254 59V25m-13 12l13-24 13 24z" fill="#4d806a" stroke="#577866" stroke-width="2"/>`,
    `<rect width="320" height="76" fill="#b18b6e"/><path d="M0 51h320v25H0z" fill="#765748"/><path d="M61 58V31q0-13 17-13t17 13v27z" fill="#675147" stroke="#504640" stroke-width="2"/><path d="M70 53V36q0-8 8-8t8 8v17z" fill="#e99c4e"/><path d="M75 53q-5-8 4-18 7 10 3 18z" fill="#f6cf73"/><path d="M126 47l43-8m0 0q8-11 19-4t3 15q-12 8-22-11" fill="none" stroke="#dcecf0" stroke-width="3"/><path d="M224 16v13m15-13v21m15-21v16" stroke="#e8e4da" stroke-width="1.5"/><path d="M219 29h10v13h-10zm15 8h10v13h-10zm15-5h10v13h-10z" fill="#a6d9dd" stroke="#eaf4ed"/>`,
    `${lake}<path d="M160 61V21m-33 10h66" stroke="#608b58" stroke-width="5"/><circle cx="127" cy="45" r="13" fill="none" stroke="#70995d" stroke-width="4"/><circle cx="193" cy="45" r="13" fill="none" stroke="#70995d" stroke-width="4"/><g fill="#f5e1a3"><circle cx="141" cy="30" r="2"/><circle cx="153" cy="30" r="2"/><circle cx="166" cy="30" r="2"/><circle cx="179" cy="30" r="2"/></g><g fill="#d88298"><circle cx="127" cy="33" r="2"/><circle cx="193" cy="33" r="2"/><circle cx="126" cy="57" r="2"/><circle cx="194" cy="57" r="2"/></g>`,
    `${lake}<path d="M75 49h170l-18 15H93z" fill="#b86d51" stroke="#755743" stroke-width="2"/><path d="M101 51q60 7 119 0" fill="none" stroke="#e6ba89" stroke-width="2"/><circle cx="160" cy="34" r="5" fill="#e8bb98"/><path d="M154 40h12l4 12h-20z" fill="#e8a34c"/><path d="M167 43l24 17" stroke="#775b46" stroke-width="2"/><path d="M187 58l7 6" stroke="#b17b50" stroke-width="4"/>`,
    `<rect width="320" height="76" fill="#c6d9d5"/><path d="M0 53h320v23H0z" fill="#9caaa0"/><path d="M28 52V19h264v33z" fill="#b65d50"/><path d="M25 19h270" stroke="#efece0" stroke-width="4"/><path d="M44 24h48v28H44zm184 0h48v28h-48z" fill="#d1d9cf" stroke="#f1eee0" stroke-width="3"/><g transform="translate(117 38)"><path d="M0 13l6-8h35l9 8v7H0z" fill="#a7bac0" stroke="#59676c" stroke-width="2"/><path d="M14 5l4-5h14l6 5z" fill="#d9e8e5" stroke="#59676c"/><circle cx="10" cy="20" r="4" fill="#34444a"/><circle cx="40" cy="20" r="4" fill="#34444a"/></g>`,
    `${lake}<g transform="translate(77 0)">${cottage}</g><path d="M177 60V46l6-8 8 3 5-5 8 4-4 8v12h-7l-2-8-4 8z" fill="#c95f50" stroke="#9e5045" stroke-width="1.5"/><path d="M183 46h13m-11 4h8" stroke="#f2d794" stroke-width="1.5"/><path d="M215 66h42" stroke="#e0e9ca" stroke-width="2"/>`
  ];
  return introScene(scenes[idx], idx === 3 ? ["#b18b6e", "#765748"] : ["#b9dbe3", "#a6c58e"]);
}

function scotlandScene(idx) {
  const glen = `<rect width="320" height="76" fill="#bdd5dc"/><path d="M0 49l42-31 31 25 36-32 44 38 36-27 31 22 32-32 68 37v27H0z" fill="#8ca7a1"/><path d="M0 52q60-21 118-2t107-2q52-16 95 1v27H0z" fill="#71977d"/><path d="M0 62q65-12 131-2t105-2q44-4 84 1v17H0z" fill="#a5bb8d"/>`;
  const loch = `<path d="M0 52q75-5 150 0t170-2v18H0z" fill="#759da9"/><path d="M38 59h47m157 3h39" stroke="#c1dcda" stroke-width="1.5" stroke-linecap="round"/>`;
  const castle = `<path d="M-25 58V31h10v-8h8v8H7v-8h8v8h10v27z" fill="#c1bba8" stroke="#807d6f" stroke-width="1.5"/><path d="M-4 58V45q4-6 8 0v13m-19-20h5v6h-5zm25 0h5v6h-5z" fill="#687d80"/>`;
  const cottage = `<path d="M-24 60V38L0 25l24 13v22z" fill="#ded6c2" stroke="#887f70" stroke-width="1.5"/><path d="M-28 38L0 21l28 17" fill="#6a6d69" stroke="#666960" stroke-width="2"/><path d="M-16 42h8v8h-8zm24 0h8v8H8z" fill="#eacb8c"/><path d="M-4 60V44h8v16" fill="#766458"/>`;
  const scenes = [
    `${glen}<g transform="translate(103 0)">${cottage}</g><path d="M171 59q4-8 12-8t12 8" fill="#9d7055" stroke="#715c4c"/><path d="M177 52l-4-7m16 7l4-7" stroke="#ece0c8" stroke-width="2"/><path d="M211 64h31" stroke="#d7ddc4" stroke-width="2"/>`,
    `${glen}${loch}<g transform="translate(68 0) scale(.8)">${castle}</g><path d="M155 53q5-7 11 0 6-7 12 0 6-7 12 0" fill="none" stroke="#536f75" stroke-width="2"/><path d="M196 56h18m-72 0h-15" stroke="#d0e4df" stroke-width="1.5"/>`,
    `${glen}<g transform="translate(157 0) scale(1.35)">${castle}</g><path d="M48 61q47-11 84 0m57 0q42-13 87 1" fill="none" stroke="#d5ddc2" stroke-width="2"/><path d="M157 22V10h13l-4 5 4 5h-13" fill="#7595ae" stroke="#637d90"/><path d="M159 12l8 6m0-6l-8 6" stroke="#f1f0e2" stroke-width="1.5"/>`,
    `<rect width="320" height="76" fill="#bd9e82"/><path d="M0 49h320v27H0z" fill="#7c6656"/><path d="M45 9h230M45 18h230M45 27h230" stroke="#aa8a72" stroke-width="1"/><circle cx="116" cy="27" r="5" fill="#e4b996"/><path d="M111 33h10l4 15h-18z" fill="#a75e53"/><path d="M108 48h16v8h-16z" fill="#667d71"/><path d="M108 56l-4 8m20-8l5 8m-19-27l-10 8m22-8l10 8" stroke="#685b50" stroke-width="2"/><path d="M163 35q8-11 16 0l-2 12h-12z" fill="#9c674b" stroke="#6b5545" stroke-width="2"/><path d="M167 35V20m7 15V17m4 18V22m-13 22l-5 14m17-14l5 14" stroke="#624e44" stroke-width="2"/><path d="M224 22l-15 33m15-33l3 2-15 33-3-2z" fill="#b87953" stroke="#755441"/><path d="M201 36l25 9" stroke="#ead5b6" stroke-width="1.5"/>`,
    `${glen}${loch}<path d="M117 53h97l-11 12h-75z" fill="#596c75" stroke="#43565d" stroke-width="1.5"/><path d="M136 52V40h45l15 12z" fill="#efe9d9" stroke="#748488"/><path d="M145 43h10v6h-10zm14 0h10v6h-10zm14 0h10v6h-10z" fill="#84b2bd"/><path d="M217 60h25" stroke="#d6e5e0" stroke-width="2"/>`,
    `<rect width="320" height="76" fill="#c2d4d7"/><path d="M0 54l65-15 24-16 29 18 42-11 52 15 108 7v24H0z" fill="#85998a"/><g transform="translate(85 -3) scale(.9)">${castle}</g><path d="M148 60V33h23v27zm24 0V26h27v34zm29 0V37h21v23zm23 0V29h28v31z" fill="#b5ac99" stroke="#807c70"/><path d="M145 33l14-10 15 10m-5-7l16-10 17 10m-4 11l14-9 13 9m-4-8l17-11 17 11" fill="#77736a" stroke="#77736a"/><path d="M155 38h6v7h-6zm27-7h6v7h-6zm51 4h6v7h-6z" fill="#ead39f"/>`,
    `<rect width="320" height="76" fill="#c0d8dd"/><path d="M0 56h320v20H0z" fill="#b8b8a7"/><path d="M25 55V22h52v33zm220 0V20h50v35z" fill="#c2b9a5" stroke="#90897a"/><path d="M32 29h10v10H32zm18 0h10v10H50zm202-1h10v10h-10zm18 0h10v10h-10z" fill="#89aeb2"/><circle cx="125" cy="27" r="5" fill="#e2b797"/><path d="M120 33h10l3 19h-16z" fill="#9a6659"/><path d="M119 51l-4 12m16-12l4 12" stroke="#5d625f" stroke-width="2"/><path d="M151 28q8-7 13 0t-3 15q-8 5-12-2t2-13z" fill="#b67954" stroke="#795845" stroke-width="2"/><path d="M160 33l18-15m-27 5l19 28" stroke="#e5d1b3" stroke-width="2"/><path d="M205 25v17m0 0q-6-2-7 3t7 2q2-1 2-5V28l9-2v12m0 0q-6-2-7 3t7 2q2-1 2-5V21z" fill="#617783"/>`,
    `${glen}${loch}<g transform="translate(70 0)">${cottage}</g><path d="M167 58q0-9 12-9t12 9" fill="#a47252" stroke="#765c49"/><path d="M171 51l-5-8m19 8l5-8" stroke="#e5d5ba" stroke-width="2"/><path d="M225 58h43l-7 6h-29z" fill="#866650"/><path d="M239 58l7-12m8 12l-7-12" stroke="#816c57" stroke-width="1.5"/>`
  ];
  return introScene(scenes[idx], idx === 3 ? ["#bd9e82", "#7c6656"] : ["#bdd5dc", "#a5bb8d"]);
}

function ardecheScene(idx) {
  const valley = `<rect width="320" height="76" fill="#c6e3e7"/><circle cx="269" cy="14" r="9" fill="#ffe4a0"/><path d="M0 49l37-21 25 13 40-28 37 31 43-25 34 25 32-19 72 24v27H0z" fill="#b9c9ad"/><path d="M0 54q69-16 132-3t106-3q46-9 82 3v25H0z" fill="#8daf87"/><path d="M0 63q80-9 160-2t160-4v19H0z" fill="#c9cc9d"/>`;
  const village = `<path d="M-25 55V35h22v20zm24 0V30h23v25zm25 0V37h20v18z" fill="#e1ceb0" stroke="#a5947b"/><path d="M-28 35l14-10 14 10m-3-5l14-10 14 10m-3 7l12-9 13 9" fill="#bb8062" stroke="#9e735b"/><path d="M-19 39h5v6h-5zm25-5h5v6H6zm24 7h5v6h-5z" fill="#77928e"/>`;
  const scenes = [
    `${valley}<path d="M67 60V40h45v20z" fill="#eee7d4" stroke="#a49d89"/><path d="M62 40l28-14 27 14" fill="#c98b6f" stroke="#aa745e" stroke-width="2"/><path d="M74 44h10v9H74zm21 0h10v9H95z" fill="#83b3b4"/><g transform="translate(197 0)">${village}</g><path d="M137 61q0-12 11-22 11 10 11 22z" fill="#dfb775" stroke="#927f65"/>`,
    `${valley}<path d="M0 53h320v23H0z" fill="#75b9ad"/><path d="M76 56q-3-33 42-36h64q45 3 42 36h-27q-2-22-47-22t-47 22z" fill="#dbc9ab" stroke="#ac9c83" stroke-width="2"/><path d="M119 60h63l-9 6h-45z" fill="#c87851" stroke="#805d4a"/><circle cx="151" cy="46" r="4" fill="#e5b994"/><path d="M147 51h8v8h-8z" fill="#e9a14d"/><path d="M155 51l15 13" stroke="#735d4d" stroke-width="2"/>`,
    `${valley}<g transform="translate(217 0)">${village}</g><path d="M60 62V40h55v22zm77 0V40h55v22z" fill="#ba9675" stroke="#806a58"/><path d="M55 40l6-11h54l6 11zm77 0l6-11h54l6 11z" fill="#e6c8a9" stroke="#967963"/><path d="M58 34h60m17 0h60" stroke="#b8695d" stroke-width="4"/><path d="M67 54h40m37 0h40" stroke="#795c4c" stroke-width="3"/><g fill="#e7bf73"><ellipse cx="76" cy="50" rx="8" ry="3"/><ellipse cx="94" cy="50" rx="8" ry="3"/><rect x="150" y="46" width="12" height="7" rx="2"/><rect x="169" y="46" width="12" height="7" rx="2"/></g>`,
    `<rect width="320" height="76" fill="#76695d"/><path d="M0 0h320l-12 17-22-4-16 12-22-8-20 8-24-11-26 8-19-9-24 10-28-9-21 11-24-9-22 8L0 14z" fill="#5c554e"/><path d="M0 61q60-8 120-1t110-1q47-5 90 2v15H0z" fill="#554e49"/><path d="M83 47q4-8 15-8h14l7 7-5 6H89zM92 52l-3 8m16-8l2 8m8-13l9-10" fill="none" stroke="#ad6952" stroke-width="2.5"/><path d="M160 45q7-9 16-6l9 5 8-5 8 4-2 8h-35z" fill="none" stroke="#443f3c" stroke-width="2.5"/><path d="M232 61V45" stroke="#615047" stroke-width="3"/><path d="M227 46q-2-8 5-13 7 5 5 13z" fill="#f3b35e"/>`,
    `${valley}<path d="M0 57q60-5 120 0t110-2q50-4 90 0v21H0z" fill="#a5a58e"/><path d="M0 64q72-6 145 0t175-2" stroke="#88799a" stroke-width="5" stroke-dasharray="4 4"/><path d="M0 71q72-6 145 0t175-2" stroke="#9785a9" stroke-width="5" stroke-dasharray="4 4"/><g fill="#e6bb53" stroke="#8c7c53" stroke-width="1"><circle cx="71" cy="48" r="5"/><circle cx="105" cy="45" r="5"/><circle cx="222" cy="47" r="5"/><circle cx="247" cy="43" r="5"/></g><path d="M71 53v9m34-12v10m117-8v10m25-14v11" stroke="#668255" stroke-width="2"/>`,
    `${valley}<path d="M0 58q80-5 160 0t160-2v20H0z" fill="#87a875"/><path d="M28 52h264M28 63h264" stroke="#8a6c4e" stroke-width="2"/><path d="M43 49v18m44-18v18m44-18v18m44-18v18m44-18v18m44-18v18" stroke="#795f49" stroke-width="2"/><path d="M29 52q14-10 28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0" fill="none" stroke="#5d885c" stroke-width="5"/><g fill="#79628b"><circle cx="65" cy="56" r="3"/><circle cx="108" cy="57" r="3"/><circle cx="152" cy="56" r="3"/><circle cx="197" cy="57" r="3"/><circle cx="242" cy="56" r="3"/></g>`,
    `${valley}<path d="M0 57h320v19H0z" fill="#80bdb1"/><path d="M0 54l70-20 35 20z" fill="#cfbea2"/><g transform="translate(55 -3)">${village}</g><path d="M182 59q-1-8 9-8h21q10 0 11 8v5h-41z" fill="#a3bbc0" stroke="#657578" stroke-width="1.5"/><path d="M191 51q2-9 11-9t11 9" fill="#d9e8e4" stroke="#657578"/><circle cx="190" cy="64" r="4" fill="#45545a"/><circle cx="215" cy="64" r="4" fill="#45545a"/>`,
    `${valley}<g transform="translate(70 0)">${village}</g><path d="M0 65h320v11H0z" fill="#aaa898"/><path d="M0 70h320" stroke="#e9e9d8" stroke-width="1.5" stroke-dasharray="14 12"/><g transform="translate(177 43)"><path d="M0 13l7-8h32l10 8v7H0z" fill="#b6c3c4" stroke="#59676c" stroke-width="2"/><path d="M13 5l4-5h14l6 5z" fill="#d4e5e3" stroke="#59676c"/><circle cx="10" cy="20" r="4" fill="#34444a"/><circle cx="39" cy="20" r="4" fill="#34444a"/></g>`
  ];
  return introScene(scenes[idx], idx === 3 ? ["#76695d", "#554e49"] : ["#c6e3e7", "#c9cc9d"]);
}

function venetoScene(idx) {
  const lagoon = `<rect width="320" height="76" fill="#c6e4e6"/><circle cx="270" cy="14" r="9" fill="#ffe5aa"/><path d="M0 42q42-8 84-3t80-1q60-8 156 4v34H0z" fill="#9ebba7"/><path d="M0 47h320v29H0z" fill="#75bbc0"/><path d="M0 66q75-7 150-3t170-2v15H0z" fill="#d9d4b0"/>`;
  const flamingo = `<path d="M0 58l2-13m0 13l5 3" fill="none" stroke="#b87775" stroke-width="1.5"/><path d="M-9 40q7-8 18 0-3 8-11 8t-7-8zm16 2q7-2 6-12-1-8 5-9 5 0 5 4l-5 2" fill="none" stroke="#dc9990" stroke-width="3" stroke-linecap="round"/><path d="M22 25l5 2-5 1z" fill="#596b6a"/>`;
  const vaporetto = `<path d="M-42 57h84l-9 9h-66z" fill="#60777a" stroke="#50676a"/><path d="M-31 56V43h57l10 13z" fill="#f1eee0" stroke="#738e8f"/><path d="M-25 46h9v7h-9zm13 0h9v7h-9zm13 0h9v7H1zm13 0h9v7h-9z" fill="#8eb8bf"/>`;
  const scenes = [
    `${lagoon}<path d="M52 62V40h45v22z" fill="#eee7d2" stroke="#a49e88"/><path d="M47 40l27-14 28 14" fill="#c88267" stroke="#a56e59" stroke-width="2"/><path d="M60 44h10v9H60zm19 0h10v9H79z" fill="#8cbac0"/><g transform="translate(196 0)">${flamingo}</g><g transform="translate(234 3) scale(.8)">${flamingo}</g>`,
    `${lagoon}<path d="M18 57V31h24v26zm27 0V25h21v32zm25 0V34h32v23zm36 0V28h29v29z" fill="#dfcfaf" stroke="#a2947e"/><path d="M42 25l14-10 14 10m35 3q15-20 30 0" fill="#bd826a" stroke="#9c7766"/><path d="M112 28v-9h16v9m-8-9V9" fill="#d8c6a9" stroke="#93897b"/><g transform="translate(221 0)">${vaporetto}</g>`,
    `${lagoon}<path d="M27 58V31h29v27z" fill="#d87969" stroke="#a6665f"/><path d="M58 58V24h30v34z" fill="#e2bb70" stroke="#ae9668"/><path d="M90 58V35h28v23z" fill="#91b8bd" stroke="#729b9d"/><path d="M24 31l17-11 18 11m-4-7l18-11 18 11m-4 11l17-11 17 11" fill="#aa7761" stroke="#997466"/><path d="M34 36h7v8h-7zm33-6h7v8h-7zm31 10h7v8h-7z" fill="#f4e3ba"/><g transform="translate(222 0)">${vaporetto}</g>`,
    `${lagoon}<g transform="translate(98 0)">${flamingo}</g><g transform="translate(157 -3)">${flamingo}</g><g transform="translate(218 1)">${flamingo}</g><path d="M69 62h29m42 3h34m39-2h32" stroke="#c6e4df" stroke-width="1.5"/>`,
    `${lagoon}<path d="M78 59V39q0-20 82-20t82 20v20z" fill="#d7bb9c" stroke="#a48e79" stroke-width="2"/><path d="M79 39q80-15 162 0M79 50q80-12 162 0" fill="none" stroke="#bda187" stroke-width="2"/><g fill="#816f66"><path d="M91 46v-6q4-5 8 0v6zm16-2v-6q4-5 8 0v6zm16-2v-6q4-5 8 0v6zm16-1v-6q4-5 8 0v6zm18 0v-6q4-5 8 0v6zm18 1v-6q4-5 8 0v6zm16 2v-6q4-5 8 0v6zm16 2v-6q4-5 8 0v6z"/></g>`,
    `<rect width="320" height="76" fill="#dfc5c6"/><path d="M0 56l38-38 23 25 36-39 34 44 31-31 24 30 38-42 34 37 24-20 38 34v20H0z" fill="#b9a2a3"/><path d="M0 56q70-12 140-3t180-1v24H0z" fill="#789981"/><path d="M138 60V41l23-14 23 14v19z" fill="#a26e55" stroke="#72574b"/><path d="M134 41l27-17 27 17" fill="none" stroke="#eee8d7" stroke-width="3"/><path d="M146 45h9v8h-9zm20 0h9v8h-9z" fill="#efd28c"/><path d="M58 56l10-25 10 25zm193 0l11-28 11 28z" fill="#537b66"/>`,
    `${lagoon}<path d="M50 62V39h30v23zm48 0V39h30v23zm48 0V39h30v23z" fill="#f0e9d8" stroke="#9caa9f"/><path d="M50 39h30m18 0h30m18 0h30" stroke="#779fb0" stroke-width="6" stroke-dasharray="6 4"/><path d="M65 44v18m48-18v18m48-18v18" stroke="#82a8b2" stroke-width="4"/><path d="M225 64V41m-23 0q23-19 46 0z" fill="#e7bfa0" stroke="#a98778" stroke-width="2"/><path d="M204 41h42" stroke="#f4e9d4" stroke-width="2"/>`,
    `${lagoon}<g transform="translate(87 0)">${flamingo}</g><path d="M0 67h320v9H0z" fill="#a6a99b"/><path d="M0 71h320" stroke="#e9eadf" stroke-width="1.5" stroke-dasharray="14 12"/><g transform="translate(175 44)"><path d="M0 13l7-8h32l10 8v7H0z" fill="#b9c5c6" stroke="#59676c" stroke-width="2"/><path d="M13 5l4-5h14l6 5z" fill="#d4e5e3" stroke="#59676c"/><circle cx="10" cy="20" r="4" fill="#34444a"/><circle cx="39" cy="20" r="4" fill="#34444a"/></g>`
  ];
  return introScene(scenes[idx], idx === 5 ? ["#dfc5c6", "#789981"] : ["#c6e4e6", "#75bbc0"]);
}

function cataloniaScene(idx) {
  const coast = `<rect width="320" height="76" fill="#b9e1e6"/><circle cx="270" cy="14" r="9" fill="#ffe5a7"/><path d="M0 50l35-17 30 10 29-19 38 26 35-12 27 12 38-20 38 19 50-16v43H0z" fill="#95b49a"/><path d="M0 49h320v27H0z" fill="#6fb8c5"/><path d="M0 64q57-8 116-3t107-2q52-5 97 2v15H0z" fill="#ddd3ae"/>`;
  const pine = `<path d="M0 61V36" stroke="#78694c" stroke-width="3"/><path d="M-20 37q2-12 20-12t20 12z" fill="#688f6d"/>`;
  const scenes = [
    `${coast}<g transform="translate(62 0)">${pine}</g><path d="M110 61V40h44v21z" fill="#f1e8d5" stroke="#a49e88"/><path d="M105 40l27-14 27 14" fill="#c9866a" stroke="#ac755c" stroke-width="2"/><path d="M117 44h10v9h-10zm20 0h10v9h-10z" fill="#8bbec2"/><path d="M198 58h42l-7 6h-28z" fill="#f0e5d1" stroke="#928c7b"/><path d="M219 56V33l15 19h-15z" fill="#faf6e9" stroke="#c4c6b7"/>`,
    `${coast}<path d="M60 62V34l8-6 7 6v28zm25 0V26l7-7 7 7v36zm24 0V31l8-7 8 7v31zm25 0V35l7-6 7 6v27z" fill="#c6ad94" stroke="#8c7c70" stroke-width="1.5"/><path d="M68 28V12m24 7V5m25 19V9m24 20V14" stroke="#988675" stroke-width="4"/><circle cx="68" cy="11" r="3" fill="#b18b67"/><circle cx="92" cy="4" r="3" fill="#b18b67"/><circle cx="117" cy="8" r="3" fill="#b18b67"/><circle cx="141" cy="13" r="3" fill="#b18b67"/><path d="M170 11v51m0-47h67m-20 0v13" fill="none" stroke="#8d8a76" stroke-width="2"/>`,
    `${coast}<path d="M22 60V41l18-14 18 14v19zm27 0V38l17-14 17 14v22z" fill="#e2c6a9" stroke="#a28d7a"/><path d="M19 41l21-18 21 18m-15-3l20-18 20 18" fill="#d28b78" stroke="#a67968"/><path d="M109 54q17-13 34 0t34 0t34 0t34 0" fill="none" stroke="#e9dcc0" stroke-width="8"/><path d="M109 54q17-13 34 0t34 0t34 0t34 0" fill="none" stroke="#77b4bd" stroke-width="3" stroke-dasharray="4 4"/><path d="M150 59v8m34-8v8m34-8v8" stroke="#b09b82" stroke-width="3"/>`,
    `<rect width="320" height="76" fill="#bedbdc"/><path d="M0 57q14-32 28-32t24 22q10-38 24-37t22 37q12-43 26-40t20 40q13-34 25-32t21 35q15-30 27-27t25 34q13-27 28-24t50 24v19H0z" fill="#ad9d98"/><path d="M0 59q80-9 160-2t160-4v23H0z" fill="#849d7f"/><path d="M119 60V39h57v21z" fill="#d9c8b1" stroke="#978a7b"/><path d="M114 39l34-14 33 14" fill="#a97465" stroke="#8b6d61"/><path d="M143 60V46h8v14m-21-17h6v7h-6zm28 0h6v7h-6z" fill="#6e807c"/>`,
    `${coast}<path d="M112 58h90l-9 9h-73z" fill="#f3eee1" stroke="#829999" stroke-width="2"/><path d="M135 57V43h20v14m16 0V43h20v14" fill="#86b7c7" stroke="#6b9299" stroke-width="2"/><path d="M187 43l9-13 9 2-9 17" fill="none" stroke="#efc75e" stroke-width="4"/><circle cx="143" cy="38" r="4" fill="#e1b696"/><path d="M140 42h7v10h-7z" fill="#d27a67"/><path d="M203 63h22" stroke="#e4f0e9" stroke-width="2"/>`,
    `<rect width="320" height="76" fill="#b78e9b"/><circle cx="269" cy="35" r="12" fill="#e9b176"/><path d="M0 53h320v23H0z" fill="#806b70"/><path d="M39 54V24h30v30zm35 0V31h24v23zm150 0V25h33v29z" fill="#927c7d"/><path d="M120 59q2-10 10-10h18q9 0 11 10z" fill="#a65c4d"/><circle cx="135" cy="30" r="5" fill="#e4b997"/><path d="M130 35h10l4 14h-18z" fill="#bb5e50"/><path d="M128 39l-9-9m23 9l8-9" fill="none" stroke="#e4b997" stroke-width="2"/><path d="M192 30q8-7 13 0t-3 15q-8 5-12-2t2-13z" fill="#be8055" stroke="#72574b" stroke-width="2"/><path d="M203 34l18-15" stroke="#ead7bd" stroke-width="2"/>`,
    `${coast}<g transform="translate(53 0)">${pine}</g><path d="M116 58h92l-13 9h-67z" fill="#9a6d55" stroke="#715e50" stroke-width="1.5"/><path d="M157 57V21m0 1l31 31h-31zm-4 5l-21 26h21z" fill="#f7f3e7" stroke="#b6beb5"/><path d="M212 63h24" stroke="#e1efec" stroke-width="2"/>`,
    `${coast}<g transform="translate(68 0)">${pine}</g><path d="M0 67h320v9H0z" fill="#aaa99a"/><path d="M0 71h320" stroke="#e9eadf" stroke-width="1.5" stroke-dasharray="14 12"/><g transform="translate(175 44)"><path d="M0 13l7-8h32l10 8v7H0z" fill="#b9c5c6" stroke="#59676c" stroke-width="2"/><path d="M13 5l4-5h14l6 5z" fill="#d4e5e3" stroke="#59676c"/><circle cx="10" cy="20" r="4" fill="#34444a"/><circle cx="39" cy="20" r="4" fill="#34444a"/></g>`
  ];
  return introScene(scenes[idx], idx === 5 ? ["#b78e9b", "#806b70"] : ["#b9e1e6", "#6fb8c5"]);
}

function greeceScene(idx) {
  const sea = `<rect width="320" height="76" fill="#b9dfe8"/><circle cx="270" cy="14" r="9" fill="#ffe5aa"/><path d="M0 48q48-17 97-5t90-5q62-12 133 7v31H0z" fill="#9ab6a5"/><path d="M0 48h320v28H0z" fill="#639faf"/><path d="M0 64q74-6 148-2t172-3v17H0z" fill="#e1d5b9"/>`;
  const house = `<path d="M-22 60V37h44v23z" fill="#f3f0e2" stroke="#b8bbae"/><path d="M-24 37h48l-4-5h-40z" fill="#e6e3d6"/><path d="M-15 42h8v8h-8zm21 0h8v8H6z" fill="#6194ae"/><path d="M-3 60V44h7v16" fill="#55839f"/>`;
  const temple = `<path d="M-48 59h96v4h-96zm5-5h86v5h-86zm0-27l43-15 43 15z" fill="#e8dcc5" stroke="#a99b85" stroke-width="1.5"/><path d="M-39 29h78M-34 30v23m14-23v23m14-23v23m14-23v23m14-23v23m14-23v23" stroke="#eee5d3" stroke-width="6"/><path d="M-39 27h78" stroke="#a99b85" stroke-width="1.5"/>`;
  const scenes = [
    `${sea}<g transform="translate(78 0)">${house}</g><g transform="translate(143 -7) scale(.8)">${house}</g><path d="M179 54V35h28v19z" fill="#f2f0e3" stroke="#aab7b4"/><path d="M178 35q15-20 30 0z" fill="#6899b4" stroke="#6b8fa2"/><path d="M193 25v-6m-3 3h6" stroke="#7894a0" stroke-width="1.5"/><path d="M236 60q4-6 10-6t10 6" fill="#d2a27c" stroke="#9e806a"/>`,
    `${sea}<path d="M48 61l34-22 25-6 25-10 29 6 22 12 38 20z" fill="#c6bea8"/><g transform="translate(141 -3) scale(.9)">${temple}</g><path d="M225 55V40h22v15zm25 0V34h20v21z" fill="#e7dfce" stroke="#aca99b"/>`,
    `${sea}<g transform="translate(97 4) scale(.75)">${temple}</g><circle cx="213" cy="31" r="5" fill="#dfb593"/><path d="M209 36l-7 11 14 2 7-8" fill="none" stroke="#c8725e" stroke-width="5" stroke-linecap="round"/><path d="M203 47l-11 13m24-11l12 11" fill="none" stroke="#92745e" stroke-width="2"/><path d="M222 22q11-11 22 0m-21 1l4 4m15-4l-4 4" fill="none" stroke="#7d9d65" stroke-width="3"/>`,
    `<rect width="320" height="76" fill="#c2dbe0"/><path d="M0 57l45-37 33 30 37-41 38 43 42-32 31 30 33-38 61 45v19H0z" fill="#a5aca1"/><path d="M0 60h320v16H0z" fill="#c3c4a4"/><path d="M104 60h94v4h-94zm5-6h84v6h-84zm-4-26l46-13 46 13z" fill="#e7dcc6" stroke="#a99e8c"/><path d="M115 30v24m14-24v24m14-24v24m14-24v24m14-24v24m14-24v24" stroke="#f3e9d8" stroke-width="5"/><path d="M232 59V42" stroke="#705848" stroke-width="3"/><path d="M227 43q-2-8 5-13 7 5 5 13z" fill="#edb65f"/>`,
    `<rect width="320" height="76" fill="#bcd9dc"/><path d="M0 76V51q4-16 20-16t21 16v25zm49 0V35q4-22 21-22t22 22v41zm64 0V46q3-24 19-24t21 24v30zm72 0V33q5-22 23-22t22 22v43zm67 0V50q3-17 19-17t22 17v26z" fill="#9e9c8d"/><path d="M53 36V24h34v12zm135-3V21h37v12z" fill="#e4d8c6" stroke="#9e9283"/><path d="M50 24l20-8 20 8m95-3l22-8 22 8" fill="#a87866" stroke="#8e7062"/><path d="M161 21v26m-8 0h16l-3 10h-10z" fill="#b28b64" stroke="#735e50" stroke-width="1.5"/>`,
    `${sea}<path d="M0 57q60-19 121-9t99-8q47-12 100-4v40H0z" fill="#776e6a"/><g transform="translate(78 -5)">${house}</g><g transform="translate(147 -12) scale(.8)">${house}</g><path d="M183 48V29h28v19z" fill="#f3f0e2"/><path d="M182 29q15-20 30 0z" fill="#6593ae"/><path d="M230 61q0-7 9-7t9 7" fill="#8a8277" stroke="#655e58"/>`,
    `${sea}<path d="M47 61V46h40v15h-7l-4-9-5 9h-8l-3-9-5 9zm35-15l8-12 10 3-3 12z" fill="#b88c61" stroke="#806a52" stroke-width="2"/><path d="M90 35l-1-8 7 7" fill="#b88c61" stroke="#806a52" stroke-width="2"/><path d="M167 57h70l-10 8h-50z" fill="#9b745c" stroke="#765c4d"/><path d="M201 56V28m0 1l25 24h-25z" fill="#f4eee0" stroke="#b9b6a7"/>`,
    `${sea}<path d="M0 76V29l40 9 32 38zm320 0V25l-43 14-29 37z" fill="#b9aa94"/><path d="M106 61V41h79v20z" fill="#e9ddc9" stroke="#a99d8b"/><path d="M101 41l45-15 44 15" fill="#bc8067" stroke="#9f725f"/><path d="M124 44v17m20-17v17m20-17v17" stroke="#b96755" stroke-width="5"/><path d="M214 59q5-7 13-7t12 7" fill="#9a866d" stroke="#786958"/><path d="M218 53l-4-6m18 6l4-6" stroke="#786958" stroke-width="2"/>`
  ];
  return introScene(scenes[idx], ["#b9dfe8", "#639faf"]);
}

function tuscanyScene(idx) {
  const hills = `<rect width="320" height="76" fill="#c6e2df"/><circle cx="270" cy="14" r="9" fill="#ffe5aa"/><path d="M0 49q46-20 92-8t77-3q43-18 83-1t68 8v31H0z" fill="#9fba92"/><path d="M0 57q65-18 130-4t111-5q41-8 79 4v24H0z" fill="#b5c693"/><path d="M0 67q75-10 150-3t170-4v16H0z" fill="#d2c99e"/>`;
  const cypress = `<path d="M0 61V29" stroke="#667957" stroke-width="2"/><path d="M-5 53q-5-23 5-39 10 16 5 39z" fill="#66865f"/>`;
  const farmhouse = `<path d="M-29 60V35h58v25z" fill="#e1ceb0" stroke="#a7977e"/><path d="M-33 35L0 19l33 16" fill="#bf8064" stroke="#9e715b" stroke-width="2"/><path d="M-21 39h9v9h-9zm32 0h9v9h-9z" fill="#879c8f"/><path d="M-4 60V44h8v16" fill="#876d5b"/>`;
  const scenes = [
    `${hills}<g transform="translate(107 0)">${farmhouse}</g><g transform="translate(58 0)">${cypress}</g><g transform="translate(165 0)">${cypress}</g><path d="M203 60q2-9 13-9t12 9" fill="#9d7e5d" stroke="#7f6d54"/><circle cx="230" cy="55" r="4" fill="#9d7e5d"/><path d="M231 52l3-5" stroke="#7f6d54" stroke-width="2"/>`,
    `${hills}<g transform="translate(149 61) rotate(7) scale(.8 1)"><path d="M-18 0v-43h36V0z" fill="#eee7d7" stroke="#a9a69a" stroke-width="1.5"/><path d="M-22-43h44v-4h-44zm3-5v-6h38v6" fill="#e5dece" stroke="#a9a69a"/><path d="M-16-34h32m-32 9h32m-32 9h32m-32 9h32" stroke="#b7b1a3" stroke-width="2"/><path d="M-11-40v36m11-36v36m11-36v36" stroke="#c7c1b4" stroke-width="2"/></g><circle cx="215" cy="38" r="4" fill="#e5b996"/><path d="M211 43h8v13h-8zm1 13l-4 8m9-8l4 8" fill="#b96c5a" stroke="#806a5b"/><path d="M211 44l-14-6" stroke="#e5b996" stroke-width="2"/>`,
    `${hills}<path d="M45 61V34h64v27zm72 0V28h24v33zm29 0V37h32v24zm36 0V32h39v29z" fill="#e4d5bb" stroke="#ad9e89"/><path d="M55 34q22-30 44 0z" fill="#bd7961" stroke="#a06d5b"/><path d="M64 34V22q13-20 26 0v12" fill="#c77d62" stroke="#a06d5b"/><path d="M74 14v-5h6v5m-4-5V4" stroke="#a06d5b" fill="none"/><path d="M119 28l10-17 10 17m43 4l20-12 20 12" fill="#b77c65" stroke="#9d735f"/><path d="M126 35h7v8h-7zm62 3h7v8h-7zm16 0h7v8h-7z" fill="#859f9b"/>`,
    `${hills}<path d="M0 57h320v19H0z" fill="#b7a792"/><path d="M0 60h320M0 69h320" stroke="#d3c3a9" stroke-width="2"/><path d="M211 57V25h25v32z" fill="#c0a184" stroke="#987d68"/><path d="M209 25h29" stroke="#e3d2bc" stroke-width="3"/><path d="M216 25V17m14 8V17" stroke="#735d49" stroke-width="2"/><path d="M206 17q8-11 16 0 8-11 16 0" fill="#78946d"/><g transform="translate(92 45)" fill="none" stroke="#526468" stroke-width="2"><circle cx="0" cy="13" r="9"/><circle cx="36" cy="13" r="9"/><path d="M0 13L11-1l12 14H0L17-1l19 14-7-19h-5m-16 5h9"/></g><circle cx="110" cy="31" r="4" fill="#e6b99b"/><path d="M107 35l-5 10 13 3 6-7" fill="none" stroke="#bc715b" stroke-width="5"/>`,
    `${hills}<path d="M48 61V30h27v31zm30 0V21h22v40zm25 0V34h35v27zm40 0V30h30v31z" fill="#c69778" stroke="#9e7c68"/><path d="M77 21l12-10 12 10m40 9l17-10 18 10" fill="#aa715c"/><path d="M89 11V5" stroke="#80695b" stroke-width="2"/><path d="M200 25v38m-2-36h34l-6 7 6 7h-34" fill="#e2c76d" stroke="#816c56" stroke-width="2"/><path d="M212 28v12m-5-6h10" stroke="#a95c52" stroke-width="3"/><path d="M42 64h235" stroke="#e5ddc8" stroke-width="3"/>`,
    `${hills}<g transform="translate(59 0)">${cypress}</g><g transform="translate(244 0)">${cypress}</g><path d="M0 66q80-12 160 0t160-4v14H0z" fill="#e3dac3"/><g transform="translate(135 39)"><circle cx="4" cy="22" r="7" fill="#45565b"/><circle cx="40" cy="22" r="7" fill="#45565b"/><path d="M4 20h15l5-12h13l6 12H30l-5-5-6 5z" fill="#8bbcaf" stroke="#5d827b" stroke-width="2"/><path d="M23 8l-3-7h-8m19 7l4-7h5" fill="none" stroke="#566b67" stroke-width="2"/><circle cx="24" cy="-4" r="5" fill="#dfb798"/><path d="M21 1h7l4 10H20z" fill="#bd705a"/></g>`,
    `${hills}<path d="M0 49q54-6 108 0t103-2q52-5 109 1v28H0z" fill="#eee8d7"/><path d="M18 53q53-9 104 0t100-1q42-5 80 0v7q-70 5-142 1T18 61zM43 65q64-6 127 0t108-1v6H43z" fill="#91c8c9"/><path d="M74 48q-4-6 0-11m50 11q-4-6 0-11m97 11q-4-6 0-11" fill="none" stroke="#f6f7ed" stroke-width="2"/>`,
    `<rect width="320" height="76" fill="#c3e2e4"/><circle cx="268" cy="15" r="9" fill="#ffe5aa"/><path d="M0 43h320v33H0z" fill="#77b5c0"/><path d="M0 60q70-7 140 0t180-3v19H0z" fill="#e1d4b5"/><path d="M81 63V42m-21 0q21-17 42 0z" fill="#eabf9e" stroke="#a98b78" stroke-width="2"/><path d="M145 62V38q0-12 17-12t17 12v24z" fill="#d2b798" stroke="#9e8d77" stroke-width="2"/><path d="M152 60V46q0-8 10-8t10 8v14z" fill="#65554a"/><path d="M155 55q6-7 13 0" fill="none" stroke="#edb65f" stroke-width="3"/><path d="M209 60h54" stroke="#876e57" stroke-width="3"/><path d="M218 58l16-10 15 10z" fill="#e7bc70" stroke="#ae8f64"/><g fill="#b76555"><circle cx="231" cy="54" r="2"/><circle cx="238" cy="55" r="2"/></g>`
  ];
  return introScene(scenes[idx], ["#c6e2df", "#b5c693"]);
}

function brittanyScene(idx) {
  const coast = `<rect width="320" height="76" fill="#b9cdd4"/><path d="M0 43q42-13 81-3t80-1q60-10 159 3v34H0z" fill="#8da79b"/><path d="M0 46h320v30H0z" fill="#799faa"/><path d="M0 62q70-7 140-2t180-2v18H0z" fill="#c6c6ae"/>`;
  const house = `<path d="M-25 60V37L0 22l25 15v23z" fill="#d2cbbb" stroke="#958f84" stroke-width="1.5"/><path d="M-29 37L0 19l29 18" fill="#69767a" stroke="#647074" stroke-width="2"/><path d="M-18 41h9v9h-9zm27 0h9v9H9z" fill="#7197a0"/><path d="M-4 60V44h8v16" fill="#68818a"/>`;
  const scenes = [
    `${coast}<g transform="translate(91 0)">${house}</g><path d="M151 58h46l-7 7h-32z" fill="#8f6c59" stroke="#706357"/><path d="M174 57V38m0 1l14 14h-14z" fill="#e8e4d7" stroke="#a8aca2"/><path d="M223 62q2-6 10-6t10 6" fill="#9ba8a3" stroke="#758982"/><circle cx="244" cy="58" r="3" fill="#a8b3ab"/>`,
    `${coast}<path d="M0 58h320v18H0z" fill="#d1c6ac"/><path d="M112 58l12-15 13-7 7-14 16-6 16 6 7 14 13 7 12 15z" fill="#aaa99a" stroke="#858a80"/><path d="M142 35V23h36v12zm8-12V12h20v11zm7-11V5h6v7" fill="#d4d0bf" stroke="#918f83"/><path d="M160 5V1" stroke="#766f68" stroke-width="1.5"/><path d="M27 57h54m-49 0v9m15-9v9m15-9v9m14-9v9M235 57h54m-49 0v9m15-9v9m15-9v9m14-9v9" stroke="#8c7862" stroke-width="2"/>`,
    `${coast}<g transform="translate(70 0)">${house}</g><g transform="translate(237 -4) scale(.8)">${house}</g><path d="M120 59h84v5h-84z" fill="#826b58"/><ellipse cx="160" cy="56" rx="29" ry="5" fill="#5f5c55"/><path d="M139 55q0-7 21-7t21 7q-20 5-42 0z" fill="#e8c984" stroke="#c29f6d"/><path d="M155 51q8-2 13 2" fill="none" stroke="#b48b5e" stroke-width="1.5"/><path d="M189 55h20" stroke="#5f5c55" stroke-width="3"/>`,
    `${coast}<path d="M0 52q80-11 160-2t160-2v28H0z" fill="#9daf91"/><path d="M35 64l2-19 6-4 5 5 2 18zm30-1l1-29 8-4 7 6 1 27zm42 0l2-23 6-5 6 5 2 23zm45 1l3-32 8-5 7 7 1 30zm48-1l1-21 7-5 6 7 1 19zm42 0l2-28 7-5 6 7 2 26z" fill="#a4a599" stroke="#777f75" stroke-width="1.5"/><path d="M0 70q80-5 160 0t160-2" stroke="#c1c4aa" stroke-width="2"/>`,
    `${coast}<path d="M29 64q-4-15 10-20 12-4 18 10 8-6 18 3l2 7zm68 0q-4-12 8-18 11-5 20 7 10-4 18 11zm94 0q-4-16 12-20 13-4 20 9 10-5 19 11z" fill="#cfb2a9" stroke="#a9918c" stroke-width="2"/><path d="M261 56l4-26h13l4 26z" fill="#eee8d8" stroke="#929894"/><path d="M263 29h16l-3-7h-10z" fill="#b77c70"/>`,
    `<rect width="320" height="76" fill="#8d9fa8"/><path d="M0 49q40-13 80 0t80-2q40-12 80 0t80 0v29H0z" fill="#5d7e8b"/><path d="M0 63q75-11 150-3t170-4v20H0z" fill="#858e84"/><path d="M143 60l5-37h25l5 37z" fill="#e4e3d8" stroke="#7d8786" stroke-width="2"/><path d="M146 23h29l-5-9h-19z" fill="#a1675f"/><path d="M154 16V9h12v7" fill="#efcf91" stroke="#808b89"/><path d="M22 51q9-8 18 0t18 0m179 4q10-8 20 0t20 0" fill="none" stroke="#d3e2e0" stroke-width="3"/><path d="M40 15l-6 10m45-14l-6 10m149-7l-6 10m44-8l-6 10" stroke="#c7d7da" stroke-width="1.5"/>`,
    `${coast}<path d="M0 58h320v18H0z" fill="#c7bfa9"/><path d="M18 57V35h21v22zm23 0V28h23v29zm25 0V34h20v23zm22 0V25h20v32zm22 0V36h21v21z" fill="#c5c3b4" stroke="#8f938b"/><path d="M39 28l13-10 14 10m20-3l12-10 13 10" fill="#788184" stroke="#788184"/><path d="M14 56h127v6H14z" fill="#a5a99f" stroke="#858b85"/><path d="M197 56V42h65v14z" fill="#b5b4a6" stroke="#898e85"/><path d="M195 42h69l-5-5h-59z" fill="#8b9290"/><path d="M141 63h52" stroke="#8a7967" stroke-width="2" stroke-dasharray="7 4"/>`,
    `<rect width="320" height="76" fill="#bbcdd0"/><path d="M0 50q80-15 160-3t160-3v32H0z" fill="#91aa8d"/><path d="M0 61q80-8 160 0t160-3v18H0z" fill="#b7be99"/><path d="M54 61V36m-15 0q-5-13 15-17 20 4 15 17-15 9-30 0z" fill="#8ba276" stroke="#786c56" stroke-width="2"/><g fill="#c66b59"><circle cx="47" cy="31" r="3"/><circle cx="61" cy="28" r="3"/><circle cx="55" cy="39" r="3"/></g><path d="M110 60V37h89v23z" fill="#c4b8a4" stroke="#938c7d"/><path d="M105 37l50-18 49 18" fill="#768183" stroke="#657175" stroke-width="2"/><path d="M120 42h11v9h-11zm58 0h11v9h-11z" fill="#e3cd97"/><circle cx="225" cy="43" r="4" fill="#e0b696"/><circle cx="250" cy="43" r="4" fill="#e0b696"/><path d="M221 48h8l2 10h-12zm25 0h8l2 10h-12z" fill="#b97261"/><path d="M229 51l17 0m-24 7l-4 7m10-7l4 7m15-7l-4 7m10-7l4 7" stroke="#78695b" stroke-width="2"/>`
  ];
  return introScene(scenes[idx], idx === 5 ? ["#8d9fa8", "#5d7e8b"] : ["#b9cdd4", "#799faa"]);
}

function denmarkScene(idx) {
  const dunes = `<rect width="320" height="76" fill="#bcd8e6"/><circle cx="268" cy="14" r="9" fill="#ffe9b0"/><path d="M0 44h320v32H0z" fill="#6a9cbc"/><path d="M0 54q50-14 110-4t110-4q50-6 100 2v28H0z" fill="#e4d4a8"/><path d="M0 66q80-8 160-2t160-3v15H0z" fill="#efe2bc"/>`;
  const flag = `<path d="M0 0v-30" stroke="#f4f4f0" stroke-width="2"/><path d="M1-30h16v10H1z" fill="#c8102e"/><path d="M6-30v10M1-25h16" stroke="#fff" stroke-width="2"/>`;
  const brick = (x, y, w, c) => c === "none" ? "" : `<rect x="${x}" y="${y}" width="${w}" height="6" fill="${c}" stroke="#5a2a20" stroke-width=".8"/>` + Array.from({ length: Math.round(w / 6) }, (_, i) => `<rect x="${x + 1.5 + i * 6}" y="${y - 2}" width="3" height="2" fill="${c}"/>`).join("");
  const scenes = [
    // the black summer house in the dunes, with its flag and the lighthouse
    `${dunes}<path d="M96 60V40h56v20z" fill="#26282c"/><path d="M92 40l32-14 32 14z" fill="#3c3e44"/><path d="M102 44h12v9h-12zm32 0h12v9h-12z" fill="#f4f4f0"/><path d="M120 60V48h8v12z" fill="#c8302a"/><g transform="translate(170 60)">${flag}</g><path d="M246 58l3-30h8l3 30z" fill="#f2efe8" stroke="#a8a49a"/><path d="M248 40h10v6h-10z" fill="#c8302a"/><path d="M249 22h8v6h-8z" fill="#e8c84a"/><path d="M210 60q4-6 9-6t8 6" fill="#e6c870" stroke="#c4a858"/>`,
    // the brick park: a giraffe and a tower of bricks
    `<rect width="320" height="76" fill="#c2e0ee"/><path d="M0 58h320v18H0z" fill="#6aa850"/>${[0, 1, 2, 3, 4].map(k => brick(70, 52 - k * 6, 12, ["#d8232a", "#1e5aa8", "#f5c518", "#2a9a4a", "#f57d20"][k])).join("")}${brick(140, 40, 30, "#f5c518")}${brick(140, 46, 30, "#f5c518")}${[0, 1, 2, 3].map(k => brick(162 + k * 3, 34 - k * 6, 8, "#f5c518")).join("")}${brick(170, 10, 12, "#f5c518")}<path d="M142 52v6m6-6v6m14-6v6m6-6v6" stroke="#f5c518" stroke-width="4"/><circle cx="178" cy="12" r="1" fill="#222"/>${[0, 1, 2, 3, 4, 5].map(k => brick(220, 52 - k * 6, 30, k % 2 ? "#8a8f96" : "#9a9ea4")).join("")}<path d="M218 16l17-10 17 10z" fill="#d8232a"/>`,
    // Nyhavn's coloured houses, and the Little Mermaid on her rock
    `<rect width="320" height="76" fill="#c4dcea"/>${["#f2c44a", "#c8483a", "#4a7ab8", "#e8883a", "#d8a850"].map((c, k) => `<path d="M${30 + k * 30} 56V${24 + (k % 3) * 5}l14-8 14 8V56z" fill="${c}" stroke="#7a6a5a" stroke-width=".8"/><path d="M${35 + k * 30} ${32 + (k % 3) * 5}h5v6h-5zm10 0h5v6h-5z" fill="#f4f2ec"/>`).join("")}<path d="M0 56h320v20H0z" fill="#4a7a98"/><path d="M70 56V12m40 44V18" stroke="#3a2a20" stroke-width="2"/><ellipse cx="250" cy="58" rx="24" ry="8" fill="#7a7a78"/><path d="M240 52q4-8 14-7l2 5q-8 3-16 2z" fill="#4e8a72"/><path d="M251 46q-1-9 3-13h4q0 7-2 13z" fill="#4e8a72"/><circle cx="257" cy="30" r="3.5" fill="#4e8a72"/>`,
    // a rainy day of hygge: a window with rain, candles and a brick castle on the table
    `<rect width="320" height="76" fill="#ece8de"/><path d="M0 50h320v26H0z" fill="#d8bc94"/><path d="M40 6h70v44H40z" fill="#f4f4f0"/><path d="M44 10h62v36H44z" fill="#9aa6b0"/><path d="M74 10v36M44 28h62" stroke="#f4f4f0" stroke-width="3"/><path d="M50 14l-2 6m14-4l-2 6m14-8l-2 6m12-2l-2 6m-28 8l-2 6m16-4l-2 6m14-6l-2 6" stroke="#e8f0f4" stroke-width="1"/><path d="M150 56h110v4H150z" fill="#8a6a4a"/>${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => brick(176 + c * 12, 50 - r * 6, 12, r === 2 && c % 2 ? "none" : "#8a8f96")).join("")).join("")}${[130, 280].map(x => `<path d="M${x} 56V40h6v16z" fill="#f4f2ec"/><ellipse cx="${x + 3}" cy="36" rx="2.5" ry="4" fill="#ffcf5a"/>`).join("")}`,
    // the long bridge over the sea, with a pylon and a cyclist
    `<rect width="320" height="76" fill="#c2def0"/><path d="M0 46h320v30H0z" fill="#4a8ab8"/><path d="M0 44h320v5H0z" fill="#7a8288"/><path d="M40 49v27m80-27v27m80-27v27m80-27v27" stroke="#a8acb0" stroke-width="6"/><path d="M160 44V8" stroke="#9aa0a6" stroke-width="6"/><path d="M160 10L92 44m68-34l-45 34m45-34l-22 34m22-34l68 34m-68-34l45 34m-45-34l22 34" stroke="#7a8288" stroke-width="1"/><g transform="translate(232 30)" fill="none" stroke="#3a4a54" stroke-width="2"><circle cx="0" cy="8" r="5"/><circle cx="18" cy="8" r="5"/><path d="M0 8l7-8h8l3 8M6 0l-1-3h-3"/></g><circle cx="242" cy="20" r="3" fill="#e0b696"/><path d="M240 23l-4 7h8z" fill="#c8302a"/>`,
    // the white cliffs of Møns Klint with the beech forest on top and the turquoise sea
    `<rect width="320" height="76" fill="#c4e2ee"/><path d="M0 52h320v24H0z" fill="#4ab0b8"/><path d="M60 56l10-36 30-4 40 6 30-8 50 6 20 36z" fill="#eeeae0" stroke="#c8c2b4"/><path d="M80 30h80m-70 10h90m-80 8h100" stroke="#3a3a3e" stroke-width="1.4" stroke-dasharray="3 5"/><path d="M66 22q20-14 40-6 20-10 40-2 20-10 44-2 18-6 34 4l-4 6H70z" fill="#4a8a3e"/><path d="M0 64q80-6 160-2t160-2v16H0z" fill="#cfc6b4"/>`,
    // a Viking ship with a striped sail on the fjord
    `<rect width="320" height="76" fill="#c8dcea"/><path d="M0 42q60-12 120-4t110-4q50-4 90 2v40H0z" fill="#7a9a6a"/><path d="M0 50h320v26H0z" fill="#5a8aa8"/><path d="M100 56q60 16 120 0l10-14-6 2-4 8H96l-6-10-4 2z" fill="#5a3a22"/><path d="M226 44q8-8 4-18l8 2-4 4q4 8-4 14z" fill="#5a3a22"/><path d="M159 54V14" stroke="#4a3020" stroke-width="3"/><path d="M132 18h54v28h-54z" fill="#f0e8d8"/><path d="M132 18h9v28h-9zm18 0h9v28h-9zm18 0h9v28h-9z" fill="#b8302a"/>${["#d8232a", "#f5c518", "#1e5aa8", "#f0e8d8", "#2a9a4a"].map((c, k) => `<circle cx="${122 + k * 19}" cy="56" r="5" fill="${c}" stroke="#3a2a1a"/>`).join("")}`,
    // Skagen: the point where two seas meet, the grey lighthouse, and the car going home
    `<rect width="320" height="76" fill="#cfe2ee"/><path d="M0 40h160v36H0z" fill="#3a76a4"/><path d="M160 40h160v36H160z" fill="#5a96c0"/><path d="M120 76l40-36 40 36z" fill="#e6d6aa"/><path d="M160 40l-4 8 6 6-6 8 5 8" stroke="#fff" stroke-width="3" fill="none"/><path d="M60 56l3-34h10l3 34z" fill="#8a8a8a"/><path d="M62 22h14v-4H62z" fill="#3a3a3a"/><path d="M64 18h10v-6H64z" fill="#e8c84a"/><g transform="translate(232 46)"><path d="M0 14h46v-8l-8-2-6-8H14L8 4H0z" fill="#b8bcc2" stroke="#6a6e74"/><circle cx="10" cy="15" r="5" fill="#2a2e34"/><circle cx="36" cy="15" r="5" fill="#2a2e34"/><path d="M15-2h17l4 6H12z" fill="#9ac4dc"/></g>`
  ];
  return introScene(scenes[idx], idx === 3 ? ["#ece8de", "#d8bc94"] : ["#bcd8e6", "#6a9cbc"]);
}

function showIntro() {
  const d = L.d;
  setScreen("intro");
  const illustration = REGION.id === "iceland" && L.idx === 0 ? cruiseScene("arrival")
    : d.theme === "dek" && d.scene === "ocean" ? cruiseScene("sea")
      : REGION.id === "iceland" && L.idx >= 2 && L.idx <= 7 ? icelandScene(L.idx)
        : REGION.id === "ardennes" && L.idx >= 0 && L.idx <= 7 ? ardennesScene(L.idx)
          : REGION.id === "pole" && L.idx >= 0 && L.idx <= 7 ? laplandScene(L.idx)
            : REGION.id === "tirol" && L.idx >= 0 && L.idx <= 7 ? tirolScene(L.idx)
              : REGION.id === "norway" && L.idx >= 0 && L.idx <= 7 ? norwayScene(L.idx)
                : REGION.id === "netherlands" && L.idx >= 0 && L.idx <= 7 ? netherlandsScene(L.idx)
                  : REGION.id === "dalmatia" && L.idx >= 0 && L.idx <= 7 ? dalmatiaScene(L.idx)
                    : REGION.id === "smaland" && L.idx >= 0 && L.idx <= 7 ? smalandScene(L.idx)
                      : REGION.id === "scotland" && L.idx >= 0 && L.idx <= 7 ? scotlandScene(L.idx)
                        : REGION.id === "ardeche" && L.idx >= 0 && L.idx <= 7 ? ardecheScene(L.idx)
                          : REGION.id === "veneto" && L.idx >= 0 && L.idx <= 7 ? venetoScene(L.idx)
                            : REGION.id === "catalonia" && L.idx >= 0 && L.idx <= 7 ? cataloniaScene(L.idx)
                              : REGION.id === "greece" && L.idx >= 0 && L.idx <= 7 ? greeceScene(L.idx)
                                : REGION.id === "tuscany" && L.idx >= 0 && L.idx <= 7 ? tuscanyScene(L.idx)
                                  : REGION.id === "brittany" && L.idx >= 0 && L.idx <= 7 ? brittanyScene(L.idx)
                                    : REGION.id === "denmark" && L.idx >= 0 && L.idx <= 7 ? denmarkScene(L.idx) : "";
  const head = `<div class="eyebrow">🧭 ${T("Scouting", "Op verkenning")}: ${REGION.name} · ${d.day} · ${L.idx + 1}/${LEVELS.length}</div><h2 style="font-size:30px;margin-top:6px">${d.name}</h2>${illustration}<p>${d.sub}</p>`;
  const task = d.task;
  const mission = !d.gate ? "" : task
    ? `<li>${task.hud} ${task.kind === "levers" ? T(`Use all three <b>${task.name}</b>.`, `Bedien alle drie <b>${task.name}</b>.`)
      : task.kind === "lights" ? T(`Light all three <b>${task.name}</b>.`, `Steek alle drie <b>${task.name}</b> aan.`)
        : task.kind === "timer" ? T("Ring the bell and reach the gate in time.", "Luid de bel en bereik op tijd het hek.")
          : T(`Find the <b>${task.name}</b> and bring it to its owner at the gate.`, `Zoek de <b>${task.name}</b> en breng die naar de eigenaar bij het hek.`)}</li>`
    : `<li>${d.questHud} ${T(`Task: someone needs a <b>${d.questName}</b>. Talk to the people with a <b>!</b> above their head.`, `Opdracht: iemand zoekt een <b>${d.questName}</b>. Praat met de mensen met een <b>!</b> boven hun hoofd.`)}</li>`;
  card(head + `<ul class="missions">
      <li>${d.keyHud} ${T(`Find <b>3 ${d.keyName}</b>. Without them you can't get to the exit.`, `Vind <b>3 ${d.keyName}</b>. Zonder kom je niet bij de uitgang.`)}</li>
      ${mission}
      <li>🔒 ${T("Crack the <b>code lock</b>. Read the signs along the way carefully.", "Kraak het <b>codeslot</b>. Lees de bordjes onderweg goed.")}</li>
      <li>${d.coinHud || d.coin} ${T(`Bonus: collect ${d.coinName}. 🍫 Chocolate gives you a heart back.`, `Bonus: verzamel ${d.coinName}. 🍫 Chocolade geeft een hartje terug.`)}</li>
    </ul>`, [[T("Play", "Spelen"), () => { setScreen("play"); updateHud(); }], [T("Back to menu", "Terug naar menu"), toTitle, true]]);
}

function completeLevel() {
  const idx = L.idx, secs = Math.round(L.time / 60), d = L.d, last = idx === LEVELS.length - 1;
  const pr = prog();
  pr.unlocked = Math.max(pr.unlocked || 1, Math.min(LEVELS.length, idx + 2));
  pr.best[idx] = Math.max(pr.best[idx] || 0, L.coins); persist();
  setScreen("card");
  const next = last ? [] : [[`${T("Next day", "Volgende dag")}: ${DAY_NAMES[idx + 1]}`, () => startLevel(idx + 1)]];
  SFX.win(); confetti(d.quiet ? 0 : 160);
  const stars = P.hearts >= 3 ? "★★★" : P.hearts >= 2 ? "★★" : "★";
  const stats = `<div class="stats"><div><b>${L.coins}/${L.coinTotal}</b><span>${d.coinName}</span></div><div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}</b><span>${T("time", "tijd")}</span></div><div><b>${stars}</b><span>${T("hearts left", "hartjes over")}</span></div></div>`;
  if (!last) {
    const msg = d.doneMsg || T("The baubles are hanging, the fire is burning and the biscuits are gone. Merry Christmas!", "De kerstballen hangen, het vuur brandt en de koekjes zijn op. Fijne kerst!");
    card(`<div class="eyebrow">${d.day} · ${T("done", "gehaald")}</div><h2 style="font-size:30px;margin-top:6px">${d.quiet ? d.name : T("You made it! 🎉", "Overleefd! 🎉")}</h2><p>${msg}</p>${stats}${d.quiet ? "" : `<p style="color:var(--muted)">${JOKES[Math.floor(Math.random() * JOKES.length)]}</p>`}`,
      [...next, ["Menu", toTitle, true]]);
  } else {
    const scouted = REGIONS.filter(r => regionDone(r.id) >= r.levels.length).length;
    const cruise = REGION.id === "iceland" ? cruiseScene("departure") : "";
    card(`<div class="eyebrow">${T(`Trip scouted · all ${LEVELS.length} days`, `Reis verkend · alle ${LEVELS.length} dagen`)}</div><h2 style="font-size:34px;margin-top:6px">${REGION.finale[0]}</h2>${cruise}
      <p>${REGION.finale[1]}</p>
      <p class="verdict"><b>${T("Scout's verdict", "Oordeel van de verkenner")}:</b> ${REGION.verdict}</p>
      <p>${scouted >= REGIONS.length
        ? T("Every trip scouted! The Hills and the Woods have a lot to choose from now. Maybe just go everywhere?", "Alle reizen verkend! De Hills en de Woods hebben nu genoeg te kiezen. Misschien gewoon overal heen?")
        : T(`${scouted} of ${REGIONS.length} trips scouted. The Hills and the Woods still can't decide: where shall we look next?`, `${scouted} van de ${REGIONS.length} reizen verkend. De Hills en de Woods kunnen nog steeds niet kiezen: waar kijken we nu?`)}</p>${stats}`,
      [[T("Scout another trip", "Nog een reis verkennen"), openMap], [T("Start again", "Opnieuw beginnen"), () => startLevel(0), true], ["Menu", toTitle, true]]);
  }
}

function toTitle() { hideDialog(); dialog = null; setScreen("title"); buildTitle(); menuAutoFocus(); }
if (!legacyMenu) {
  $("settingsOpen").onclick = () => setScreen("settings");
  $("helpOpen").onclick = () => setScreen("help");
  $("settingsBack").onclick = toTitle;
  $("helpBack").onclick = toTitle;
}

/* ---------- Code lock ---------- */
// One lock for every kind: digits, notes (a melody), colours, arrows or letters. The answer is a string of key values.
function openPad() {
  const c = L.d.code, kind = c.kind || "symbols", keys = c.keys || lockKeys(c), n = [...c.answer].length;
  padState = { val: [], kind, keys, n };
  $("padTitle").textContent = c.title; $("padRiddle").textContent = c.riddle;
  $("padFb").textContent = L.codeTries >= 3 ? hintFor() : "";
  const dg = $("digits"); dg.innerHTML = ""; dg.className = "digits" + (kind === "clock" ? " clock" : "") + (n > 4 ? " long" : "");
  for (let i = 0; i < n; i++) dg.appendChild(document.createElement("span"));
  const kb = $("keys"); kb.innerHTML = ""; kb.className = "keys k-" + kind;
  const add = (k, label, cls, col) => {
    const b = document.createElement("button"); b.type = "button"; b.innerHTML = label; if (cls) b.className = cls;
    if (col) b.style.setProperty("--key", col);
    if (k.length === 1 && kind !== "symbols" && kind !== "count" && kind !== "clock") b.setAttribute("aria-label", keyName(k));
    b.onclick = () => padPress(k); kb.appendChild(b);
  };
  if (kind === "symbols" || kind === "count" || kind === "clock") ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "OK"].forEach(k => add(k, k, k === "OK" ? "ok" : ""));
  else { keys.forEach(k => add(k.v, keyLabel(k), "tok", k.col)); add("⌫", "⌫"); add("OK", "OK", "ok"); }
  drawDigits(); setScreen("pad");
}
function keyOf(v) { return padState.keys.find(k => k.v === v) || { v, name: v }; }
function keyName(v) { return keyOf(v).name; }
/** What a key or a filled-in slot shows: a coloured dot, a coloured bell with its note, an arrow or a letter. */
function keyLabel(k) {
  if (padState.kind === "colours") return `<i class="dot" style="background:${k.col}"></i>`;
  if (padState.kind === "melody") return `<i class="dot" style="background:${k.col}"></i><small>${k.name}</small>`;
  return k.v;
}
function hintFor() {
  const a = [...L.d.code.answer].slice(0, L.codeTries >= 5 ? 3 : 2), digits = !padState || ["symbols", "count", "clock"].includes(padState.kind);
  const s = digits ? a.join("") : a.map(keyName).join(", ");
  return T(`Tip: the code starts with ${s}...`, `Tip: de code begint met ${s}...`);
}
function drawDigits(bad) {
  const sp = $("digits").children;
  for (let i = 0; i < sp.length; i++) { const v = padState.val[i]; sp[i].innerHTML = v == null ? "" : padState.kind === "symbols" || padState.kind === "count" || padState.kind === "clock" ? v : keyLabel(keyOf(v)); }
  $("digits").classList.toggle("bad", !!bad);
}
function padPress(k) {
  if (k === "⌫") padState.val.pop();
  else if (k === "OK") return padCheck();
  else if (padState.val.length < padState.n) {
    padState.val.push(k);
    const key = keyOf(k);
    if (key.f) tone(key.f, .3, "sine", .07); else tone(500 + ("0123456789".indexOf(k) + 1) * 40, .05, "square", .03);
  }
  drawDigits();
  if (padState.val.length === padState.n) setTimeout(padCheck, 150);
}
function padCheck() {
  if (padState.val.length < padState.n) { $("padFb").textContent = T(`The code has ${padState.n} parts.`, `De code heeft ${padState.n} delen.`); return; }
  if (padState.val.join("") === L.d.code.answer) {
    L.codeOpen = true; SFX.open(); $("padFb").textContent = T("Click! Open!", "Klik! Open!");
    setTimeout(() => { setScreen("play"); pop(L.d.code.x * TS + 16, 8 * TS, T("Code cracked!", "Code gekraakt!"), "#8dffb5"); updateHud(); }, 600);
  } else {
    L.codeTries++; SFX.bad(); drawDigits(true);
    const wrong = T(["Bleep. Wrong. The lock is laughing at you.", "No. Try again, and read the signs.", "Still wrong. Ask someone who's paying attention."],
      ["Bliep. Fout. Het slot lacht je uit.", "Nee. Probeer het nog eens, en lees de bordjes.", "Nog steeds fout. Vraag het aan iemand die oplet."]);
    $("padFb").textContent = L.codeTries >= 3 ? hintFor() : wrong[(L.codeTries - 1) % 3];
    setTimeout(() => { padState.val = []; drawDigits(); }, 500);
  }
}
function padKey(e) {
  const typed = e.key.length === 1 ? e.key.toUpperCase() : "";
  if (["symbols", "count", "clock"].includes(padState.kind) ? e.key >= "0" && e.key <= "9" : padState.keys.some(k => k.v === typed)) padPress(typed);
  else if (e.key === "Backspace") padPress("⌫");
  else if (e.key === "Enter") padPress("OK");
  else if (e.key === "Escape") setScreen("play");
}
$("padClose").onclick = () => setScreen("play");

/* ---------- Confetti (on the canvas) ---------- */
let confettiBits = [];
function confetti(n) { for (let i = 0; i < n; i++) confettiBits.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * 300, vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 3, r: Math.random() * 6, c: ["#ffd25e", "#ff9b45", "#59c28a", "#5aa8ff", "#ff7aa8"][i % 5] }); }
function drawConfetti() {
  if (!confettiBits.length) return;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const p of confettiBits) { p.x += p.vx; p.y += p.vy; p.r += .1; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-4, -6, 8, 12); g.restore(); }
  confettiBits = confettiBits.filter(p => p.y < innerHeight + 20);
}

/* ---------- Title screen ---------- */
function portrait(c, i) {
  const cvs = document.createElement("canvas"); cvs.width = 108; cvs.height = 128;
  const ctx = cvs.getContext("2d"); const keep = g;
  g = ctx; g.scale(2, 2); drawPerson(c, 27, 61, 1.12, 1, 0, false, null); g = keep;
  return cvs;
}
function buildTitle() {
  // No dates and no countdown: the title shows how far you are in the week.
  const pr = prog();
  const done = LEVELS.filter((_, i) => pr.best[i] != null).length;
  const next = Math.min(LEVELS.length - 1, LEVELS.findIndex((_, i) => pr.best[i] == null && i + 1 <= pr.unlocked));
  $("eyebrow").textContent = `${T("The Hills × the Woods", "De Hills × de Woods")} · ${REGION.name}`;
  $("regionName").textContent = REGION.name;
  if (done === 0) {
    $("cdNum").textContent = LEVELS.length;
    $("cdWord").textContent = REGION.autumn ? T("autumn days to scout", "herfstdagen om te verkennen") : REGION.spring ? T("spring days to scout", "lentedagen om te verkennen") : REGION.summer ? T("summer days to scout", "zomerdagen om te verkennen") : T("winter days to scout", "winterdagen om te verkennen");
    $("cdSub").textContent = REGION.blurb;
  } else if (done < LEVELS.length) {
    $("cdNum").textContent = `${done}/${LEVELS.length}`;
    $("cdWord").textContent = T("days scouted", "dagen verkend");
    $("cdSub").textContent = next >= 0 ? `${T("Next", "Volgende")}: ${LEVELS[next].name}` : "";
  } else {
    $("cdNum").textContent = "🏆"; $("cdWord").textContent = T("Trip scouted!", "Reis verkend!"); $("cdSub").textContent = T("Where to next? Open the map 🗺️", "Waar nu heen? Open de kaart 🗺️");
  }
  $("special").hidden = true;
  const wkEl = $("week"); wkEl.innerHTML = "";
  WEEK.forEach((w, i) => {
    const li = document.createElement("li");
    li.className = (i === next && done < LEVELS.length ? "today " : pr.best[i] != null ? "past " : "") + (LEVELS[i].quiet ? "quiet" : "");
    li.innerHTML = `<div class="wd">${w.wd}</div><div class="dd">${i + 1}</div><div class="ic">${w.ic}</div><div class="lb"></div>`;
    li.querySelector(".lb").textContent = w.lb;
    wkEl.appendChild(li);
  });
  const chEl = $("chars"); chEl.innerHTML = "";
  CHARS.forEach((c, i) => {
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-pressed", String(i === save.char));
    b.appendChild(portrait(c, i));
    b.insertAdjacentHTML("beforeend", `<span class="nm"></span><span class="fm"></span>`);
    b.querySelector(".nm").textContent = c.name; b.querySelector(".fm").textContent = c.fam;
    b.onclick = () => { save.char = i; persist(); buildTitle(); tone(660, .06, "triangle", .05); };
    chEl.appendChild(b);
  });
  // Your own hero: the tenth tile. Not made yet: "+ Create". Made: choose it, and press it again to change it.
  const own = document.createElement("button"); own.type = "button"; own.id = "ownHero"; own.className = "own";
  if (save.hero) {
    const me = makeHero(save.hero), on = save.char === "me";
    own.setAttribute("aria-pressed", String(on));
    own.appendChild(portrait(me));
    own.insertAdjacentHTML("beforeend", `<span class="nm"></span><span class="fm"></span>`);
    own.querySelector(".nm").textContent = me.name; own.querySelector(".fm").textContent = on ? T("✏️ change", "✏️ aanpassen") : me.fam;
    own.onclick = () => { if (save.char === "me") return openHero(); save.char = "me"; persist(); buildTitle(); tone(660, .06, "triangle", .05); };
  } else {
    own.setAttribute("aria-pressed", "false");
    own.innerHTML = `<span class="plus">+</span><span class="nm"></span><span class="fm"></span>`;
    own.querySelector(".nm").textContent = T("Your hero", "Jouw held"); own.querySelector(".fm").textContent = T("create", "maken");
    own.onclick = openHero;
  }
  chEl.appendChild(own);
  const lvEl = $("levels"); lvEl.innerHTML = "";
  LEVELS.forEach((d, i) => {
    const b = document.createElement("button"); b.type = "button"; b.disabled = i + 1 > pr.unlocked;
    const isNext = i === next && done < LEVELS.length;
    if (isNext) b.classList.add("today");
    b.innerHTML = `<div class="n">${d.day}${b.disabled ? " · 🔒" : pr.best[i] != null ? " · ✓" : ""}</div><div class="t"></div><div class="s"></div>`;
    b.querySelector(".t").textContent = d.name; b.querySelector(".s").textContent = d.sub;
    b.onclick = () => startLevel(i);
    lvEl.appendChild(b);
  });
}
/* ---------- The map of Europe: choose a region ---------- */
// Coastlines in longitude/latitude, simplified by hand. Projected flat: x = (lon + 25) * cos(52°), y = 72 - lat.
const MAP_W = 431, MAP_H = 380;
const mapXY = (lon, lat) => [((lon + 25) * .616 * 10), ((72 - lat) * 10)];
const COASTS = [
  // mainland Europe, clockwise from Gibraltar
  [[-5.6, 36], [-2, 36.7], [.2, 38.7], [-.3, 39.5], [.9, 40.8], [3.2, 42], [3.1, 43], [4.8, 43.4], [6.5, 43.1], [7.5, 43.8], [8.8, 44.4], [10.2, 43.9],
  [10.5, 42.9], [12.2, 41.7], [14.2, 40.8], [15.6, 40], [15.7, 38.2], [16.6, 38.4], [17.1, 39], [16.5, 39.7], [17, 40.5], [18.5, 40.1], [18, 40.6],
  [16.1, 41.4], [15, 42], [13.6, 43.5], [12.3, 44.5], [12.4, 45.4], [13.7, 45.6], [13.6, 45.1], [14.4, 45.3], [15.2, 44.3], [16.4, 43.5], [18.1, 42.6],
  [19.4, 41.9], [19.4, 40.4], [20, 39.7], [21.1, 38.3], [21.6, 36.9], [22.9, 36.4], [23.2, 38], [22.9, 39.4], [24, 40.7], [26, 40.9], [26.2, 41.7],
  [28, 41.6], [29, 41.2], [28, 42], [27.9, 43.2], [28.6, 44.3], [29.6, 45.2], [30.7, 46.5], [31.5, 46.6], [33.5, 46], [33.6, 44.5], [36.5, 45.3],
  [35, 46.2], [38, 47.1], [39.3, 47.2], [40, 46.5], [45, 45.5], [45, 66.6], [43, 66.3], [40.2, 64.6], [37.5, 64], [35, 64.4], [34.7, 65.8], [36, 66.2],
  [41, 66.9], [41.3, 67.5], [40, 68.2], [38, 68.8], [33, 69.3], [31, 69.8], [28.5, 70.9], [25.8, 71.1], [23.5, 70.6], [20, 70.1], [17.5, 69.5],
  [15.5, 68.4], [14.5, 67.5], [12.5, 66], [11.5, 64.6], [10, 63.6], [8, 63], [6, 62.4], [5, 61.5], [5, 60], [5.5, 59], [6.5, 58.1], [8, 58.1],
  [9.5, 59], [10.7, 59.9], [11.2, 59.1], [11.6, 58.3], [12.3, 57], [12.8, 56.2], [13.2, 55.4], [14.2, 55.4], [14.5, 56.1], [16, 56.2], [16.5, 57],
  [16.7, 58], [18, 59], [18.8, 59.8], [17.3, 60.6], [17.4, 61.7], [18.5, 62.8], [20.3, 63.8], [21.6, 64.8], [22.5, 65.7], [24.5, 65.8], [25.4, 65],
  [24.5, 64.3], [22.5, 63.4], [21.4, 62.5], [21.5, 61], [21.4, 60.6], [22.9, 59.9], [25, 60.3], [27, 60.5], [28.7, 60.6], [30, 60], [28, 59.5],
  [26, 59.5], [24, 59.4], [23.5, 59], [23.4, 58.2], [24.4, 58.3], [24.2, 57.2], [23, 57], [21.6, 57.5], [21, 56.5], [21.2, 55.6], [20.5, 54.9],
  [19.5, 54.4], [18.6, 54.4], [17, 54.7], [14.4, 53.9], [12.5, 54.4], [11, 54], [10, 54.8], [10.5, 56.5], [10.6, 57.7], [9.5, 57.1], [8.6, 57.1],
  [8.1, 56.5], [8.2, 55.5], [8.6, 54.9], [8.9, 53.9], [7, 53.5], [5.5, 53.4], [4.7, 52.9], [4.2, 52], [3.4, 51.4], [2.5, 51.1], [1.6, 50.9],
  [1.6, 50.2], [.2, 49.7], [-1.3, 49.6], [-1.9, 49.7], [-1.5, 48.7], [-3, 48.8], [-4.7, 48.4], [-4.3, 47.8], [-2.5, 47.3], [-1.2, 46.1], [-1.2, 44.5],
  [-1.8, 43.4], [-3.8, 43.5], [-6, 43.6], [-8, 43.7], [-9.3, 43], [-8.9, 42], [-8.7, 41], [-9.5, 38.8], [-8.8, 37.9], [-9, 37], [-7.4, 37.2], [-6.3, 36.6]],
  // Great Britain, Ireland, Iceland, Sicily, Sardinia, Corsica, Zealand
  [[-5.7, 50.1], [-3.5, 50.3], [-1, 50.8], [1.4, 51.2], [1.7, 52.6], [.3, 53.1], [-.1, 54], [-1.5, 55], [-2, 55.9], [-3, 56.2], [-1.8, 57.5], [-3.4, 58.6],
    [-5, 58.6], [-6.2, 57.5], [-5.6, 56.3], [-4.9, 54.8], [-3.4, 54.9], [-3, 53.4], [-4.6, 53.3], [-4.2, 52.3], [-5.3, 51.8], [-4, 51.6], [-3, 51.4], [-4.2, 51.2]],
  [[-6, 52.2], [-6.2, 53.4], [-6, 54.6], [-7.3, 55.3], [-8.5, 54.4], [-10, 53.5], [-9.6, 52.2], [-10.4, 51.6], [-8, 51.6]],
  [[-22.5, 63.9], [-21, 63.8], [-18.5, 63.4], [-15, 64.2], [-13.6, 65.1], [-14.6, 66.3], [-16.4, 66.5], [-19, 66.1], [-22.4, 66.4], [-24, 65.5], [-22, 64.7], [-23.8, 64.8]],
  [[12.4, 38], [15.6, 38.3], [15.1, 36.7]], [[8.4, 41], [9.8, 41], [9.6, 39.1], [8.4, 39]], [[8.6, 42.9], [9.4, 43], [9.5, 41.4], [8.7, 41.6]],
  [[11.1, 55.9], [12.6, 56], [12.4, 55.2], [11.2, 55.2]]
];
function buildMapSvg() {
  const pts = sh => sh.map(([lo, la]) => mapXY(lo, la).map(v => v.toFixed(1)).join(",")).join(" ");
  const land = COASTS.map(sh => `<polygon points="${pts(sh)}"/>`).join("");
  const soon = SOON.map(p => { const [x, y] = mapXY(p.lon, p.lat); return `<circle class="soon-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4"><title>${p.name}</title></circle>`; }).join("");
  return `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" role="img" aria-label="${T("Map of Europe", "Kaart van Europa")}"><rect class="sea" width="${MAP_W}" height="${MAP_H}" rx="14"/><g class="land">${land}</g>${soon}</svg>`;
}
function buildMap() {
  const box = $("mapBox");
  box.innerHTML = buildMapSvg();
  REGIONS.forEach(r => {
    const [x, y] = mapXY(r.lon, r.lat), done = regionDone(r.id), total = r.levels.length;
    const b = document.createElement("button"); b.type = "button"; b.className = "pin" + (r.id === REGION.id ? " here" : "") + (r.labelLeft ? " left" : "");
    b.style.left = (x / MAP_W * 100).toFixed(2) + "%"; b.style.top = (y / MAP_H * 100).toFixed(2) + "%";
    b.dataset.x = x; b.dataset.y = y; // the real place, in map units (the compact map may move the pin a little)
    // labelDy: nudge a label up (−) or down (+), as a share of its height, where places are close together (Tirol, Veneto, Dalmatia)
    if (r.labelDy) b.style.transform = `translate(${r.labelLeft ? "calc(-100% + 14px)" : "-14px"}, ${(-50 + r.labelDy * 100).toFixed(0)}%)`;
    b.dataset.region = r.id;
    b.innerHTML = `<span class="dot">${r.icon}</span><span class="lbl"><b></b><small></small></span>`;
    b.querySelector("b").textContent = (r.offMap ? "↑ " : "") + r.name;
    b.querySelector("small").textContent = done >= total ? T("✓ all done", "✓ alles gehaald") : done ? `${done}/${total}` : T(`${total} days`, `${total} dagen`);
    b.setAttribute("aria-label", `${r.name}: ${r.blurb}`);
    // On a compact map (icons only) a tap first shows which trip it is, a second tap chooses it; a mouse or the keyboard
    // already showed it on hover or focus, so there the first click chooses
    b.onpointerdown = e => { mapPointer = e.pointerType; mapPointerT = performance.now(); };
    b.onclick = () => {
      if (box.classList.contains("compact") && box.dataset.peek !== r.id) { mapPeek(r); return; }
      setRegion(r.id, true); tone(660, .06, "triangle", .05); toTitle();
    };
    // (a tap also gives focus and a mouseenter: those must not count as the first tap)
    const touched = () => mapPointer === "touch" && performance.now() - mapPointerT < 800;
    b.onfocus = b.onmouseenter = () => { if (!touched()) mapPeek(r); };
    box.appendChild(b);
  });
  mapPeek(REGION);
  // (once every trip is built, there is nothing "coming later")
  $("mapSoon").textContent = SOON.length ? T(`Coming later: ${SOON.map(p => p.name).join(", ")}.`, `Later erbij: ${SOON.map(p => p.name).join(", ")}.`) : "";
  $("mapSoon").hidden = !SOON.length;
  if (state === "map") fitMapLabels();
}
let mapPointer = "", mapPointerT = 0;
/** Show a region in the text beside the map, and mark its pin (on a compact map, the next tap on it chooses it). */
function mapPeek(r) {
  const box = $("mapBox"); box.dataset.peek = r.id; mapInfo(r);
  box.querySelectorAll(".pin").forEach(p => p.classList.toggle("peek", p.dataset.region === r.id));
}
/** The compact map: when the names of the trips would overlap (a phone, a small TV window), show only the round pins
    with their icons; the name and the blurb of the pin with focus are in the text beside the map. Measured, not
    guessed from the screen size, so a big screen keeps its names. */
function fitMapLabels() {
  const box = $("mapBox"); if (!box || $("mapWrap").hidden) return;
  const pins = [...box.querySelectorAll(".pin")], svg = box.querySelector("svg");
  box.classList.remove("compact");
  pins.forEach(p => { p.style.left = (p.dataset.x / MAP_W * 100).toFixed(2) + "%"; p.style.top = (p.dataset.y / MAP_H * 100).toFixed(2) + "%"; });
  const old = svg && svg.querySelector(".leaders"); if (old) old.remove();
  const overlap = rs => rs.some((a, i) => rs.some((b, j) => j > i && a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1));
  if (!overlap(pins.map(p => p.getBoundingClientRect()))) return;
  box.classList.add("compact");
  // Places close together (Tirol, the Veneto, Tuscany) would still cover each other's icons: push the pins apart a
  // little, and draw a thin line from each moved pin to a small dot at its real place.
  const W = box.clientWidth, H = box.clientHeight, k = W / MAP_W, d = Math.max(22, ...pins.map(p => p.getBoundingClientRect().width)) + 3; // round pins: centres a pin width apart
  const pos = pins.map(p => ({ x: +p.dataset.x * k, y: +p.dataset.y * k }));
  for (let it = 0; it < 300; it++) {
    let moved = false;
    for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) {
      const a = pos[i], b = pos[j], dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || .01;
      if (dist >= d) continue;
      const push = (d - dist) / 2 + .2, ux = dx / dist, uy = dy / dist;
      a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push; moved = true;
    }
    pos.forEach(q => { q.x = Math.min(W - d / 2, Math.max(d / 2, q.x)); q.y = Math.min(H - d / 2, Math.max(d / 2, q.y)); });
    if (!moved) break;
  }
  let lines = "";
  pins.forEach((p, i) => {
    p.style.left = (pos[i].x / W * 100).toFixed(2) + "%"; p.style.top = (pos[i].y / H * 100).toFixed(2) + "%";
    const tx = +p.dataset.x, ty = +p.dataset.y, px = pos[i].x / k, py = pos[i].y / k;
    if (Math.hypot(px - tx, py - ty) > 2) lines += `<line x1="${tx.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}"/><circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="2.2"/>`;
  });
  if (svg && lines) svg.insertAdjacentHTML("beforeend", `<g class="leaders">${lines}</g>`);
}
addEventListener("resize", () => { if (state === "map") fitMapLabels(); });
/** The text next to the map: the region that has focus (or the one you are in). */
function mapInfo(r) { $("mapInfo").innerHTML = `<b>${r.icon} ${r.name}</b><br>${r.blurb}`; }
function openMap() { hideDialog(); dialog = null; buildMap(); setScreen("map"); }
$("regionBtn").onclick = openMap;
$("mapClose").onclick = toTitle;

let jokeOrder = [];
function nextJoke() {
  if (!jokeOrder.length) jokeOrder = JOKES.map((_, i) => i).sort(() => Math.random() - .5);
  $("ticker").textContent = JOKES[jokeOrder.pop()];
}
$("ticker").onclick = nextJoke;
setInterval(() => { if (state === "title") nextJoke(); }, 9000);

$("hMenu").onclick = toTitle;
$("hSound").onclick = () => {
  muted = !muted;
  $("hSound").textContent = muted ? "🔇" : "🔊";
  $("hSound").setAttribute("aria-pressed", String(!muted));
  if (typeof updateMasterVolume === "function") updateMasterVolume();
  if (muted && typeof stopSpeaking === "function") stopSpeaking();
  if (typeof ambFollow === "function") ambFollow(state);
  if (typeof musicFollow === "function") musicFollow(state);
};
