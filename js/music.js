"use strict";
// Original little tunes for the trips. Notes are degrees of a pentatonic scale; -1 is a rest.
// The shared audio context plays only a short look-ahead, so changing screens or muting stops promptly.
const MUSIC_KEY = "cabin-week-music";
const MUSIC_SCALE = [0, 2, 4, 7, 9, 12];
const MUSIC_THEMES = {
  ardennes:    { root: 60, beat: .34, wave: "triangle", notes: [0,2,3,2, 1,0,-1,2, 3,4,3,1, 2,-1,0,-1, 2,3,5,4, 3,2,-1,1, 0,1,2,3, 2,0,-1,-1] },
  pole:        { root: 65, beat: .38, wave: "sine",     notes: [3,-1,5,4, 3,1,2,-1, 4,3,1,3, 2,-1,0,-1, 1,3,4,-1, 5,4,3,1, 2,3,1,0, 1,-1,0,-1] },
  tirol:       { root: 62, beat: .30, wave: "triangle", notes: [0,3,2,3, 5,3,2,-1, 1,3,4,3, 1,2,0,-1, 3,5,4,3, 2,3,1,-1, 0,2,3,1, 2,-1,0,-1] },
  norway:      { root: 57, beat: .40, wave: "sine",     notes: [0,-1,2,3, 4,-1,3,2, 1,-1,3,1, 0,-1,-1,2, 3,4,5,-1, 4,2,3,-1, 1,2,3,1, 0,-1,-1,-1] },
  netherlands: { root: 62, beat: .32, wave: "triangle", notes: [2,0,2,3, 2,1,0,-1, 1,3,1,3, 4,3,2,-1, 5,4,3,2, 3,1,2,-1, 0,1,2,1, 0,-1,0,-1] },
  dalmatia:    { root: 64, beat: .32, wave: "triangle", notes: [0,2,4,3, 2,-1,3,4, 5,4,2,1, 2,-1,-1,3, 4,5,3,4, 2,1,0,-1, 1,2,3,2, 0,-1,0,-1] },
  smaland:     { root: 60, beat: .36, wave: "sine",     notes: [2,3,2,0, 1,-1,2,-1, 3,5,4,3, 2,-1,1,-1, 0,2,3,4, 3,2,0,-1, 1,3,2,1, 0,-1,-1,-1] },
  scotland:    { root: 62, beat: .29, wave: "triangle", notes: [0,0,3,4, 3,2,0,-1, 2,3,5,3, 4,3,2,-1, 5,5,4,3, 2,0,2,-1, 3,2,1,2, 0,-1,0,-1] },
  ardeche:     { root: 65, beat: .34, wave: "triangle", notes: [0,1,3,2, 0,-1,2,3, 4,3,2,0, 1,-1,-1,1, 3,4,5,4, 3,1,2,-1, 3,2,1,2, 0,-1,-1,-1] },
  veneto:      { root: 60, beat: .37, wave: "sine",     notes: [3,2,0,-1, 1,2,3,-1, 5,3,4,2, 3,-1,-1,2, 1,3,2,0, 1,2,-1,3, 4,3,2,1, 0,-1,-1,-1] },
  catalonia:   { root: 64, beat: .30, wave: "triangle", notes: [0,2,0,3, 2,4,3,-1, 1,1,3,4, 5,3,2,-1, 3,2,4,3, 2,0,1,-1, 2,3,1,2, 0,-1,0,-1] },
  iceland:     { root: 57, beat: .43, wave: "sine",     notes: [0,-1,3,-1, 2,1,-1,-1, 3,-1,4,5, 3,-1,2,-1, 1,-1,2,3, 5,-1,4,-1, 3,2,-1,1, 0,-1,-1,-1] },
  greece:      { root: 62, beat: .31, wave: "triangle", notes: [3,2,1,0, 1,2,3,-1, 4,3,2,3, 1,-1,0,-1, 2,4,5,4, 3,2,1,-1, 3,2,1,2, 0,-1,0,-1] },
  tuscany:     { root: 65, beat: .35, wave: "triangle", notes: [0,2,3,-1, 4,3,2,0, 1,3,2,1, 2,-1,-1,3, 5,4,3,2, 3,-1,1,2, 3,1,2,1, 0,-1,-1,-1] },
  brittany:    { root: 60, beat: .33, wave: "triangle", notes: [2,3,5,3, 2,0,1,-1, 3,4,3,2, 1,0,-1,2, 3,5,4,3, 1,2,3,-1, 2,1,0,1, 0,-1,-1,-1] },
  denmark:     { root: 62, beat: .31, wave: "triangle", notes: [0,2,4,2, 3,-1,1,-1, 2,3,4,5, 4,-1,2,-1, 3,1,2,0, 1,3,-1,2, 4,3,2,1, 0,-1,0,-1] }
};
let musicOn = (() => { try { return localStorage.getItem(MUSIC_KEY) === "1"; } catch (e) { return false; } })();
let MUSIC = null;

function musicNote(a, master, midi, when, duration, wave, volume) {
  const o = a.createOscillator(), gain = a.createGain();
  o.type = wave; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
  gain.gain.setValueAtTime(.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + .02);
  gain.gain.exponentialRampToValueAtTime(.0001, when + duration);
  o.connect(gain).connect(master); o.start(when); o.stop(when + duration + .02);
}
function musicTick() {
  if (!MUSIC || document.hidden) return;
  const a = actx, m = MUSIC, theme = m.theme;
  if (m.next < a.currentTime - .2) m.next = a.currentTime + .03;
  while (m.next < a.currentTime + .2) {
    const n = m.step % theme.notes.length, note = theme.notes[n], t = m.next;
    if (note >= 0) musicNote(a, m.master, theme.root + MUSIC_SCALE[note], t, theme.beat * .85, theme.wave, .06);
    if (n % 8 === 0) {
      const bass = [0, -5, -3, 0][Math.floor(n / 8) % 4];
      musicNote(a, m.master, theme.root - 12 + bass, t, theme.beat * 2.5, "sine", .035);
    }
    m.step++; m.next += theme.beat;
  }
}
function musicStop() {
  if (!MUSIC) return;
  const m = MUSIC, a = actx;
  MUSIC = null; clearInterval(m.timer);
  m.master.gain.cancelScheduledValues(a.currentTime);
  m.master.gain.setTargetAtTime(.0001, a.currentTime, .05);
  setTimeout(() => m.master.disconnect(), 350);
}
function musicFollow(s) {
  const id = typeof REGION !== "undefined" && REGION && REGION.id;
  const theme = MUSIC_THEMES[id];
  if (!musicOn || muted || document.hidden || !L || L.d.quiet ||
      !["intro", "play", "pad", "card"].includes(s) || !theme) { musicStop(); return; }
  if (MUSIC && MUSIC.id === id && MUSIC.level === L) return;
  musicStop();
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
    const master = actx.createGain();
    master.gain.value = .35 * (typeof soundVolume === "function" ? soundVolume("music") : 1); master.connect(typeof masterAudioOutput === "function" ? masterAudioOutput(actx) : actx.destination);
    MUSIC = { id, level: L, theme, master, step: 0, next: actx.currentTime + .03, timer: null };
    musicTick();
    MUSIC.timer = setInterval(musicTick, 100);
  } catch (e) {
    musicStop();
    console.error("Could not start background music:", e);
  }
}
addEventListener("visibilitychange", () => { if (typeof state !== "undefined") musicFollow(state); });

const musicButton = $("musicBtn");
function showMusic() {
  if (!musicButton) return;
  musicButton.textContent = musicOn ? T("🎵 Music on", "🎵 Muziek aan") : T("🎵 Music off", "🎵 Muziek uit");
  musicButton.setAttribute("aria-pressed", String(musicOn));
  musicButton.title = T("Original background music for each trip.", "Eigen achtergrondmuziek voor elke reis.");
}
if (musicButton) {
  musicButton.onclick = () => {
    musicOn = !musicOn;
    try { localStorage.setItem(MUSIC_KEY, musicOn ? "1" : "0"); } catch (e) {}
    showMusic();
    if (typeof state !== "undefined") musicFollow(state);
  };
  showMusic();
}
