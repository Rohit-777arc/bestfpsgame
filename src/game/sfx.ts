// Browser-synthesized game audio: footsteps, guns, hits and two music tracks.
// Everything is generated with Web Audio, so nothing has to download.
import type { WeaponModelKind } from "./sim/weapons";

export type Surface = "sand" | "grass" | "snow" | "stone" | "metal";
export type MusicMood = "off" | "calm" | "combat";

const VOL_KEY = "mso-volume-v1";
let ctx: AudioContext | null = null;
let master: GainNode;
let sfxBus: GainNode;
let musicBus: GainNode;
let calmBus: GainNode;
let combatBus: GainNode;
let noiseBuf: AudioBuffer;
let volumes = { sfx: 0.8, music: 0.5 };

function loadVolumes() {
  try {
    const v = JSON.parse(localStorage.getItem(VOL_KEY) ?? "null");
    if (v && typeof v.sfx === "number" && typeof v.music === "number") volumes = { sfx: clamp(v.sfx), music: clamp(v.music) };
  } catch { /* ignore */ }
}
const clamp = (n: number) => Math.min(1, Math.max(0, n));

function ac(): AudioContext | null {
  if (typeof window === "undefined" || !window.AudioContext) return null;
  if (!ctx) {
    loadVolumes();
    ctx = new AudioContext();
    master = ctx.createGain();
    master.connect(ctx.destination);
    sfxBus = ctx.createGain();
    sfxBus.gain.value = volumes.sfx;
    sfxBus.connect(master);
    musicBus = ctx.createGain();
    musicBus.gain.value = volumes.music * 0.6;
    musicBus.connect(master);
    calmBus = ctx.createGain();
    calmBus.gain.value = 0;
    calmBus.connect(musicBus);
    combatBus = ctx.createGain();
    combatBus.gain.value = 0;
    combatBus.connect(musicBus);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function getVolumes() {
  if (typeof localStorage !== "undefined" && !ctx) loadVolumes();
  return { ...volumes };
}
export function setVolumes(v: Partial<typeof volumes>) {
  volumes = { sfx: clamp(v.sfx ?? volumes.sfx), music: clamp(v.music ?? volumes.music) };
  try { localStorage.setItem(VOL_KEY, JSON.stringify(volumes)); } catch { /* ignore */ }
  if (ctx) {
    sfxBus.gain.setTargetAtTime(volumes.sfx, ctx.currentTime, 0.05);
    musicBus.gain.setTargetAtTime(volumes.music * 0.6, ctx.currentTime, 0.05);
  }
}

function noise(out: AudioNode, t: number, dur: number, vol: number, filter: BiquadFilterType, freq: number, q = 1) {
  const c = ctx!;
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  src.playbackRate.value = 0.8 + Math.random() * 0.4;
  const f = c.createBiquadFilter();
  f.type = filter;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t, Math.random() * 0.5, dur + 0.05);
}

function tone(out: AudioNode, t: number, dur: number, vol: number, from: number, to: number, type: OscillatorType = "sine") {
  const c = ctx!;
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}

const STEP: Record<Surface, { filter: BiquadFilterType; freq: number; q: number; dur: number; vol: number }> = {
  sand: { filter: "lowpass", freq: 900, q: 0.7, dur: 0.12, vol: 0.35 },
  grass: { filter: "bandpass", freq: 2600, q: 0.8, dur: 0.16, vol: 0.22 },
  snow: { filter: "lowpass", freq: 1700, q: 1.2, dur: 0.2, vol: 0.4 },
  stone: { filter: "highpass", freq: 1200, q: 0.9, dur: 0.06, vol: 0.32 },
  metal: { filter: "bandpass", freq: 3200, q: 6, dur: 0.12, vol: 0.28 },
};

export function footstep(surface: Surface, sprint = false) {
  const c = ac();
  if (!c) return;
  const s = STEP[surface];
  const t = c.currentTime;
  noise(sfxBus, t, s.dur, s.vol * (sprint ? 1.25 : 1), s.filter, s.freq * (0.9 + Math.random() * 0.2), s.q);
  tone(sfxBus, t, 0.07, surface === "metal" ? 0.08 : 0.12, 140, 60);
  if (surface === "snow") noise(sfxBus, t + 0.04, 0.12, 0.18, "bandpass", 4200, 2);
}

export function landThud(surface: Surface) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  tone(sfxBus, t, 0.22, 0.45, 120, 40);
  noise(sfxBus, t, 0.18, STEP[surface].vol, STEP[surface].filter, STEP[surface].freq * 0.7, STEP[surface].q);
}

const GUN: Record<WeaponModelKind, { punch: number; body: number; crack: number; tail: number; vol: number }> = {
  pistol: { punch: 180, body: 1800, crack: 0.08, tail: 0.18, vol: 0.5 },
  revolver: { punch: 120, body: 1400, crack: 0.1, tail: 0.3, vol: 0.65 },
  smg: { punch: 200, body: 2400, crack: 0.05, tail: 0.1, vol: 0.38 },
  rifle: { punch: 140, body: 1600, crack: 0.08, tail: 0.25, vol: 0.55 },
  shotgun: { punch: 90, body: 900, crack: 0.12, tail: 0.4, vol: 0.75 },
  sniper: { punch: 80, body: 1200, crack: 0.14, tail: 0.6, vol: 0.8 },
  launcher: { punch: 60, body: 500, crack: 0.2, tail: 0.5, vol: 0.7 },
  ray: { punch: 900, body: 5000, crack: 0.05, tail: 0.08, vol: 0.25 },
  flamer: { punch: 300, body: 700, crack: 0.1, tail: 0.12, vol: 0.25 },
  gatling: { punch: 220, body: 2600, crack: 0.04, tail: 0.08, vol: 0.32 },
  party: { punch: 600, body: 3500, crack: 0.05, tail: 0.1, vol: 0.25 },
};

export function gunshot(kind: WeaponModelKind) {
  const c = ac();
  if (!c) return;
  const g = GUN[kind];
  const t = c.currentTime;
  if (kind === "ray") {
    tone(sfxBus, t, 0.12, 0.18, 1800, 600, "sawtooth");
    return;
  }
  if (kind === "party") {
    tone(sfxBus, t, 0.08, 0.15, 900 + Math.random() * 600, 1600, "triangle");
    noise(sfxBus, t, 0.1, 0.15, "highpass", 4000);
    return;
  }
  noise(sfxBus, t, g.crack, g.vol, "highpass", g.body);
  noise(sfxBus, t, g.tail, g.vol * 0.55, "lowpass", g.body * 0.6);
  tone(sfxBus, t, 0.12 + g.tail * 0.3, g.vol * 0.9, g.punch, 35);
}

export function reloadClick() {
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  noise(sfxBus, t, 0.04, 0.3, "bandpass", 3000, 4);
  noise(sfxBus, t + 0.28, 0.05, 0.35, "bandpass", 2200, 4);
}

export function hitTick(kill = false) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  tone(sfxBus, t, 0.06, 0.12, kill ? 1500 : 1100, kill ? 1900 : 900, "square");
  if (kill) tone(sfxBus, t + 0.06, 0.12, 0.1, 1900, 2400, "square");
}

export function hurtThump() {
  const c = ac();
  if (!c) return;
  tone(sfxBus, c.currentTime, 0.18, 0.4, 90, 40);
}

// ---------- Music ----------
let musicTimer: ReturnType<typeof setInterval> | null = null;
let step = 0;
let nextTime = 0;
let mood: MusicMood = "off";
const BPM = 160;
const SIXTEENTH = 60 / BPM / 4;
// A minor-ish progression: Am, F, C, G
const ROOTS = [110, 87.31, 130.81, 98];
const CHORDS = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]];

function scheduleStep(t: number, s: number) {
  const bar = Math.floor(s / 16) % 4;
  const i = s % 16;
  // ---- combat: drums + driving bass + stab lead ----
  if (i % 4 === 0) tone(combatBus, t, 0.25, 0.7, 150, 45); // kick
  if (i === 4 || i === 12) noise(combatBus, t, 0.16, 0.35, "bandpass", 1800, 0.8); // snare
  if (i % 2 === 0) noise(combatBus, t, 0.03, 0.12, "highpass", 8000); // hat
  if (i % 2 === 1) tone(combatBus, t, SIXTEENTH * 1.8, 0.22, ROOTS[bar]!, ROOTS[bar]!, "sawtooth");
  if (i === 0 || i === 6 || i === 10) {
    for (const f of CHORDS[bar]!) tone(combatBus, t, 0.18, 0.05, f * 2, f * 2, "square");
  }
  // ---- calm: soft pad + slow plucks ----
  if (i === 0) for (const f of CHORDS[bar]!) tone(calmBus, t, SIXTEENTH * 15, 0.06, f, f, "triangle");
  if (i === 8 || i === 14) {
    const chord = CHORDS[bar]!;
    tone(calmBus, t, 0.5, 0.05, chord[(i / 2) % 3]! * 2, chord[(i / 2) % 3]! * 2, "sine");
  }
}

export function setMusicMood(next: MusicMood) {
  const c = ac();
  if (!c) return;
  mood = next;
  const t = c.currentTime;
  calmBus.gain.setTargetAtTime(next === "calm" ? 1 : 0, t, 0.8);
  combatBus.gain.setTargetAtTime(next === "combat" ? 1 : 0, t, next === "combat" ? 0.3 : 1);
  if (next === "off") {
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = null;
    return;
  }
  if (!musicTimer) {
    nextTime = c.currentTime + 0.1;
    musicTimer = setInterval(() => {
      if (!ctx) return;
      while (nextTime < ctx.currentTime + 0.25) {
        scheduleStep(nextTime, step++);
        nextTime += SIXTEENTH;
      }
    }, 60);
  }
}

export function currentMood() {
  return mood;
}
