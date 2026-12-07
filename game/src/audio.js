/** Procedural WebAudio: blips, creaks, gulls, the lamp swell, and a soft arpeggio. */

let ctx = null;
let master = null;
let musicGain = null;
let muted = false;
let started = false;
let nextNoteTime = 0;
let patternStep = 0;
let noise = null;

const SCALE = [220, 261.63, 293.66, 349.23, 392, 440];
const PATTERN = [0, 2, 4, 2, 3, 4, 5, 3, 1, 2, 4, 1];

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (master && ctx) {
    master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.04);
  }
  return muted;
}

export function ensureAudio() {
  if (started) {
    if (ctx && ctx.state === "suspended") ctx.resume();
    return;
  }
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    ctx = new AudioCtx();
  } catch (err) {
    return;
  }
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  musicGain = ctx.createGain();
  musicGain.gain.value = 0.55;
  musicGain.connect(master);
  started = true;
  nextNoteTime = ctx.currentTime + 0.08;
  if (ctx.state === "suspended") ctx.resume();
}

function canPlay() {
  return Boolean(started && ctx && master);
}

function envGain(when, peak, dur, dest) {
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), when + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  amp.connect(dest);
  return amp;
}

function tone(freq, when, dur, type, peak, dest) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, when);
  const amp = envGain(when, peak, dur, dest);
  osc.connect(amp);
  osc.start(when);
  osc.stop(when + dur + 0.03);
  return osc;
}

export function pumpMusic() {
  if (!canPlay()) return;
  const spacing = 0.52;
  while (nextNoteTime < ctx.currentTime + 0.35) {
    const degree = PATTERN[patternStep % PATTERN.length];
    const freq = SCALE[degree];
    tone(freq, nextNoteTime, 0.46, "triangle", 0.045, musicGain);
    if (patternStep % 4 === 0) {
      tone(freq / 2, nextNoteTime, 0.7, "sine", 0.028, musicGain);
    }
    nextNoteTime += spacing;
    patternStep += 1;
  }
}

export function playClick() {
  if (!canPlay()) return;
  try {
    tone(760, ctx.currentTime, 0.045, "sine", 0.05, master);
  } catch (err) {
    /* garnish */
  }
}

export function playPickup() {
  if (!canPlay()) return;
  try {
    const now = ctx.currentTime;
    tone(660, now, 0.09, "triangle", 0.06, master);
    tone(880, now + 0.08, 0.12, "sine", 0.05, master);
  } catch (err) {
    /* garnish */
  }
}

function noiseBuffer() {
  if (noise) return noise;
  const length = Math.floor(ctx.sampleRate * 0.45);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let sample = 0;
  for (let i = 0; i < length; i += 1) {
    sample = sample * 0.84 + (Math.random() * 2 - 1) * 0.16;
    data[i] = sample;
  }
  noise = buffer;
  return noise;
}

export function playCreak() {
  if (!canPlay()) return;
  try {
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(140, now + 0.32);
    const amp = envGain(now, 0.12, 0.34, master);
    src.connect(filter);
    filter.connect(amp);
    src.start(now);
    src.stop(now + 0.36);
    tone(150, now, 0.28, "triangle", 0.03, master);
  } catch (err) {
    /* garnish */
  }
}

function chirp(when, from, to, dur, peak) {
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(from, when);
  osc.frequency.exponentialRampToValueAtTime(to, when + dur);
  const amp = envGain(when, peak, dur, master);
  osc.connect(amp);
  osc.start(when);
  osc.stop(when + dur + 0.02);
}

export function playGull() {
  if (!canPlay()) return;
  try {
    const now = ctx.currentTime;
    chirp(now, 1500, 880, 0.16, 0.045);
    chirp(now + 0.18, 1680, 1020, 0.12, 0.035);
  } catch (err) {
    /* garnish */
  }
}

export function playLamp() {
  if (!canPlay()) return;
  try {
    const now = ctx.currentTime;
    const chord = [196, 246.94, 293.66, 392];
    for (const freq of chord) {
      tone(freq, now, 1.6, "sine", 0.04, master);
    }
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(1280, now + 1.1);
    const amp = envGain(now, 0.03, 1.15, master);
    osc.connect(amp);
    osc.start(now);
    osc.stop(now + 1.2);
  } catch (err) {
    /* garnish */
  }
}
