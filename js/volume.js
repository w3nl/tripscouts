"use strict";
// Independent device settings; 100% preserves the original volume of each sound.
const SOUND_VOLUMES = {};
function soundVolume(kind) { return SOUND_VOLUMES[kind] / 100; }
for (const kind of ["effects", "voice", "ambience", "music"]) {
  const key = "cabin-week-" + kind + "-volume", input = $(kind + "Volume");
  let value = 100;
  try {
    const stored = localStorage.getItem(key);
    if (stored !== null && stored.trim() !== "" && Number.isFinite(Number(stored))) value = Math.max(0, Math.min(100, Number(stored)));
  } catch (e) {}
  SOUND_VOLUMES[kind] = value;
  if (!input) continue;
  input.value = value;
  SOUND_VOLUMES[kind] = Number(input.value);
  const output = input.parentElement.querySelector("output");
  const updateVolume = () => {
    SOUND_VOLUMES[kind] = Number(input.value);
    output.textContent = input.value + "%";
    try { localStorage.setItem(key, input.value); } catch (e) {}
    if (kind === "effects" && typeof updateEffectsVolume === "function") updateEffectsVolume();
    if (actx && kind === "ambience" && typeof AMB !== "undefined" && AMB)
      AMB.master.gain.setTargetAtTime(.7 * soundVolume(kind), actx.currentTime, .05);
    if (actx && kind === "music" && typeof MUSIC !== "undefined" && MUSIC)
      MUSIC.master.gain.setTargetAtTime(.35 * soundVolume(kind), actx.currentTime, .05);
  };
  output.textContent = input.value + "%";
  input.addEventListener("input", updateVolume);
}
const effectsButton = $("effectsBtn");
if (effectsButton && typeof effectsOn !== "undefined") {
  const showEffects = () => {
    effectsButton.textContent = effectsOn ? T("🔊 Effects on", "🔊 Effecten aan") : T("🔇 Effects off", "🔇 Effecten uit");
    effectsButton.setAttribute("aria-pressed", String(effectsOn));
  };
  effectsButton.onclick = () => {
    effectsOn = !effectsOn;
    try { localStorage.setItem(EFFECTS_KEY, effectsOn ? "1" : "0"); } catch (e) {}
    updateEffectsVolume();
    showEffects();
  };
  showEffects();
}
const voiceVolumeRow = $("voiceVolumeRow");
if (voiceVolumeRow) voiceVolumeRow.hidden = typeof canSpeak === "undefined" || !canSpeak;
