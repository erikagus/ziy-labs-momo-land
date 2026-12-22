import { CharacterId } from "../types";
import {
  type AmbientMode,
  resolveBgmTrack,
  resolveBgmVolume,
  shouldPlayBgm,
} from "./bgmState";
import { normalizeVoiceKey, VOICE_CLIPS } from "./voiceManifest";

export type { AmbientMode };

let audioCtx: AudioContext | null = null;
let musicPref = true;
let voicePref = true;
let ambientMode: AmbientMode = "off";
const bgmCache = new Map<string, HTMLAudioElement>();
let currentBgmAudio: HTMLAudioElement | null = null;
let currentBgmUrl: string | null = null;
let visibilityListenerAttached = false;
const voiceCache = new Map<string, HTMLAudioElement>();
let currentVoiceAudio: HTMLAudioElement | null = null;
let isVoicePlaying = false;
let pendingWelcomeLine: string | null = null;
const OPENING_WELCOME_TEXT = "Selamat datang di Kerajaan Momo Land!";

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playSoftFilteredTone(
  freq: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  cutoffHz = 1800,
  delay = 0
): void {
  const ctx = getCtx();
  if (!ctx) return;

  const startAt = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startAt);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(cutoffHz, startAt);

  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(gainPeak, startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.03);
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  gainPeak = 0.18,
  delay = 0
): void {
  const ctx = getCtx();
  if (!ctx) return;

  const startAt = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startAt);

  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(gainPeak, startAt + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.02);
}

function playNoiseBurst(
  duration: number,
  filterType: BiquadFilterType,
  freqHz: number,
  gainPeak: number,
  delay = 0
): void {
  const ctx = getCtx();
  if (!ctx) return;
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const startAt = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(freqHz, startAt);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainPeak, startAt);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(startAt);
  src.stop(startAt + duration + 0.02);
}

function syncBgmVolume(): void {
  if (!currentBgmAudio) return;
  currentBgmAudio.volume = resolveBgmVolume({ isVoicePlaying });
}

function setVoicePlaying(active: boolean): void {
  if (isVoicePlaying === active) return;
  isVoicePlaying = active;
  syncBgmVolume();
}

function ensureVisibilityListener(): void {
  if (visibilityListenerAttached || typeof document === "undefined") return;
  visibilityListenerAttached = true;
  document.addEventListener("visibilitychange", syncBgmPlayback);
}

function syncBgmPlayback(): void {
  if (typeof window === "undefined") return;
  ensureVisibilityListener();

  const isPageHidden = typeof document !== "undefined" ? document.hidden : false;
  if (!shouldPlayBgm({ musicEnabled: musicPref, mode: ambientMode, isPageHidden })) {
    if (currentBgmAudio) {
      try {
        currentBgmAudio.pause();
        if (ambientMode === "off" || !musicPref) {
          currentBgmAudio.currentTime = 0;
        }
      } catch {
        // Ignore pause/seek errors before metadata loads
      }
    }
    return;
  }

  const url = resolveBgmTrack(ambientMode);
  if (!url) return;

  if (currentBgmAudio && currentBgmUrl !== url) {
    try {
      currentBgmAudio.pause();
      currentBgmAudio.currentTime = 0;
    } catch {
      // Ignore pause/seek errors when switching track
    }
    currentBgmAudio = null;
    currentBgmUrl = null;
  }

  let audio = bgmCache.get(url);
  if (!audio) {
    audio = new Audio(url);
    audio.loop = true;
    audio.preload = "auto";
    bgmCache.set(url, audio);
  }

  currentBgmAudio = audio;
  currentBgmUrl = url;
  syncBgmVolume();

  if (audio.paused) {
    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        void playPromise.catch(() => {
          // Will resume cleanly on next user interaction via unlockAudio()
        });
      }
    } catch {
      // Ignore autoplay restriction before user gesture
    }
  }
}

export function setAmbientMode(mode: AmbientMode): void {
  ambientMode = mode;
  syncBgmPlayback();
}

export function unlockAudio(): void {
  const ctx = getCtx();
  if (ctx && ctx.state !== "running") {
    void ctx.resume().catch(() => {});
  }
  syncBgmPlayback();
  if (pendingWelcomeLine && voicePref) {
    const line = pendingWelcomeLine;
    pendingWelcomeLine = null;
    speakId(line);
  }
}

/** Plays the warm opening greeting immediately when entering home, or queues it for the first gesture if autoplay is blocked. */
export function speakOpeningWelcome(): void {
  if (!voicePref || typeof window === "undefined") return;
  pendingWelcomeLine = null;
  speakId(OPENING_WELCOME_TEXT);
}

export function stopVoice(): void {
  if (currentVoiceAudio) {
    try {
      currentVoiceAudio.pause();
      currentVoiceAudio.currentTime = 0;
    } catch {
      // Ignore audio pause errors
    }
    currentVoiceAudio = null;
  }
  setVoicePlaying(false);

  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore speech cancellation error
    }
  }
}

export function setAudioPrefs(prefs: { musicEnabled: boolean; voiceEnabled: boolean }): void {
  musicPref = prefs.musicEnabled;
  voicePref = prefs.voiceEnabled;
  syncBgmPlayback();
  if (!voicePref) {
    stopVoice();
  }
}

const TOUCH_SPARKLE_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export function playTouchSparkle(xNorm = 0.5): void {
  const clamped = Math.max(0, Math.min(0.999, xNorm));
  const freq = TOUCH_SPARKLE_SCALE[Math.floor(clamped * TOUCH_SPARKLE_SCALE.length)];
  playSoftFilteredTone(freq, 0.24, "sine", 0.09, 2600, 0);
  playSoftFilteredTone(freq * 1.5, 0.18, "triangle", 0.04, 3000, 0.03);
}

export function playBubblePop(combo = 0): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const base = 360 + (combo % 7) * 44;

  // Airy bubble noise transient
  playNoiseBurst(0.04, "highpass", 1800, 0.08, 0);

  // Fast upward bloop-pop
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(base, now);
  osc.frequency.exponentialRampToValueAtTime(base * 2.25, now + 0.085);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.22, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.14);

  // Sparkling overtone chime
  playSoftFilteredTone(base * 2.5, 0.18, "sine", 0.07, 3400, 0.03);
}

export function playBalloonInflate(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(190, now);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.16);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.16, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.21);
}

export function playPeekGiggle(): void {
  playTone(659.25, 0.07, "sine", 0.12, 0);
  playTone(783.99, 0.07, "sine", 0.13, 0.07);
  playTone(987.77, 0.11, "triangle", 0.14, 0.14);
}

export function playPropSurprise(kind: "bush" | "stump" | "giftbox" | "basket"): void {
  if (kind === "bush") {
    // Fluttering butterfly chime
    playTone(783.99, 0.12, "sine", 0.12, 0);
    playTone(987.77, 0.12, "sine", 0.12, 0.06);
    playTone(1174.66, 0.16, "sine", 0.1, 0.12);
  } else if (kind === "stump") {
    // Woody tok + bouncy mushroom spring
    playSoftFilteredTone(195, 0.12, "triangle", 0.2, 900, 0);
    playTone(440, 0.15, "sine", 0.14, 0.05);
  } else if (kind === "giftbox") {
    // Ribbon zing + star sparkles
    playTone(587.33, 0.09, "triangle", 0.14, 0);
    playTone(880.0, 0.11, "sine", 0.14, 0.06);
    playTone(1174.66, 0.18, "sine", 0.12, 0.12);
  } else {
    // Soft woven chime
    playTone(523.25, 0.12, "triangle", 0.13, 0);
    playTone(659.25, 0.16, "sine", 0.13, 0.07);
  }
}

export function playBarnAnimal(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(310, now);
  osc.frequency.exponentialRampToValueAtTime(520, now + 0.09);
  osc.frequency.exponentialRampToValueAtTime(390, now + 0.18);
  osc.frequency.exponentialRampToValueAtTime(640, now + 0.28);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.35);
}

export function playMunch(): void {
  [0, 0.11, 0.22].forEach((offset, idx) => {
    playNoiseBurst(0.045, "bandpass", 1200 + idx * 180, 0.12, offset);
    playSoftFilteredTone(260 + idx * 40, 0.08, "triangle", 0.14, 1000, offset);
  });
  playTone(659.25, 0.15, "sine", 0.15, 0.34);
  playTone(880.0, 0.22, "triangle", 0.16, 0.42);
}

export function playSplash(): void {
  playNoiseBurst(0.18, "bandpass", 950, 0.14, 0);
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(280, now);
  osc.frequency.exponentialRampToValueAtTime(620, now + 0.12);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.16, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.17);
}

export function playSparkleTrail(yNorm = 0.5): void {
  if (!musicPref) return;
  const clamped = Math.max(0, Math.min(0.999, 1 - yNorm));
  const freq = TOUCH_SPARKLE_SCALE[Math.floor(clamped * TOUCH_SPARKLE_SCALE.length)];
  playSoftFilteredTone(freq, 0.22, "sine", 0.055, 2400, 0);
}

export function playCharacterVoice(char: CharacterId): void {
  if (char === "momo") {
    playTone(440, 0.08, "triangle", 0.15, 0);
    playTone(554.37, 0.12, "sine", 0.15, 0.07);
  } else if (char === "koko") {
    playTone(261.63, 0.09, "triangle", 0.18, 0);
    playTone(329.63, 0.13, "triangle", 0.17, 0.08);
  } else if (char === "lulu") {
    playTone(349.23, 0.1, "triangle", 0.15, 0);
    playTone(440, 0.15, "triangle", 0.15, 0.09);
  } else {
    playTone(783.99, 0.06, "sine", 0.14, 0);
    playTone(987.77, 0.07, "sine", 0.14, 0.06);
    playTone(1174.66, 0.1, "sine", 0.13, 0.12);
  }
}

export function playMelodyReward(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((n, idx) => {
    playSoftFilteredTone(n, 0.34, "triangle", 0.16, 3200, idx * 0.08);
  });
}

export function playPop(step = 0): void {
  playBubblePop(step);
}

export function playBoing(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(210, now);
  osc.frequency.exponentialRampToValueAtTime(360, now + 0.08);
  osc.frequency.exponentialRampToValueAtTime(250, now + 0.22);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.16, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.25);
}

export function playPeekaboo(): void {
  playTone(523.25, 0.14, "triangle", 0.2, 0);
  playTone(659.25, 0.14, "triangle", 0.22, 0.09);
  playTone(783.99, 0.26, "sine", 0.24, 0.18);
}

export function playTickle(): void {
  playTone(587.33, 0.08, "sine", 0.14, 0);
  playTone(783.99, 0.08, "sine", 0.14, 0.06);
  playTone(987.77, 0.12, "sine", 0.14, 0.12);
}

export function playStarChime(): void {
  playTone(783.99, 0.28, "sine", 0.14, 0);
  playTone(1046.5, 0.36, "triangle", 0.12, 0.07);
}

export function playCelebration(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
  notes.forEach((n, idx) => {
    playSoftFilteredTone(n, 0.36, "triangle", 0.19, 3600, idx * 0.075);
  });
  playNoiseBurst(0.14, "highpass", 2800, 0.08, 0.08);
  playSoftFilteredTone(261.63, 0.45, "sine", 0.16, 1200, 0);
}

/** Airy cartoon whoosh for screen slides and flying cards. */
export function playWhoosh(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  playNoiseBurst(0.16, "bandpass", 1350, 0.09, 0);

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.exponentialRampToValueAtTime(760, now + 0.12);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.15);
}

/** Bouncy Sugar-Block jelly button squish pop. */
export function playSquishPop(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(280, now);
  osc.frequency.exponentialRampToValueAtTime(590, now + 0.07);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.12);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.19, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.14);
}

/** Snappy tile flip swish for Cocokkan Kartu. */
export function playCardFlip(): void {
  playNoiseBurst(0.075, "bandpass", 2000, 0.09, 0);
  playSoftFilteredTone(640, 0.1, "triangle", 0.12, 2600, 0.015);
}

/** Bright watery crayon splash chime when coloring a robot/rocket part. */
export function playCrayonSplash(): void {
  const note = TOUCH_SPARKLE_SCALE[Math.floor(Math.random() * TOUCH_SPARKLE_SCALE.length)];
  playNoiseBurst(0.04, "highpass", 2400, 0.06, 0);
  playSoftFilteredTone(note, 0.22, "sine", 0.14, 3000, 0);
  playSoftFilteredTone(note * 1.5, 0.18, "triangle", 0.07, 3600, 0.035);
}

/** Ascending sparkle arpeggio for flying stars. */
export function playStarFly(): void {
  playSoftFilteredTone(783.99, 0.15, "sine", 0.14, 3200, 0);
  playSoftFilteredTone(1046.5, 0.18, "sine", 0.15, 3600, 0.055);
  playSoftFilteredTone(1318.5, 0.24, "triangle", 0.12, 4200, 0.11);
}

/** Streak-escalating fanfare chime for correct guesses & card matches. */
export function playComboFanfare(combo = 1): void {
  const pitchShift = 1 + Math.min(combo - 1, 6) * 0.06;
  playTone(523.25 * pitchShift, 0.11, "triangle", 0.18, 0);
  playTone(659.25 * pitchShift, 0.12, "triangle", 0.2, 0.07);
  playTone(783.99 * pitchShift, 0.16, "sine", 0.22, 0.14);
  playSoftFilteredTone(1046.5 * pitchShift, 0.26, "sine", 0.14, 4000, 0.2);
}

const PENTATONIC_POND = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];

export function playWaterRipple(xNorm: number): void {
  if (!musicPref) return;
  const clamped = Math.max(0, Math.min(0.999, xNorm));
  const idx = Math.floor(clamped * PENTATONIC_POND.length);
  const freq = PENTATONIC_POND[idx];
  playSoftFilteredTone(freq, 0.58, "sine", 0.12, 1800, 0);
  playSoftFilteredTone(freq * 2, 0.36, "sine", 0.04, 2400, 0.02);
}

const XYLOPHONE_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0];
const RAINBOW_PIANO_SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77];

export function playRainbowNote(noteIndex: number): void {
  const safeIdx = Math.max(0, Math.min(RAINBOW_PIANO_SCALE.length - 1, noteIndex));
  const freq = RAINBOW_PIANO_SCALE[safeIdx];
  playNoiseBurst(0.016, "bandpass", 2600, 0.06, 0);
  playSoftFilteredTone(freq, 0.48, "triangle", 0.22, 3200, 0);
  playSoftFilteredTone(freq * 2, 0.24, "sine", 0.07, 4000, 0.015);
}

export function playXylophoneNote(keyIndex: number, character: CharacterId): void {
  const baseFreq = XYLOPHONE_SCALE[keyIndex % XYLOPHONE_SCALE.length];
  // Crisp wood-mallet transient
  playNoiseBurst(0.018, "bandpass", 2400, 0.07, 0);

  if (character === "momo") {
    // Warm marimba + harmonic overtone
    playSoftFilteredTone(baseFreq, 0.36, "sine", 0.22, 2600, 0);
    playSoftFilteredTone(baseFreq * 2, 0.14, "triangle", 0.07, 3000, 0);
  } else if (character === "koko") {
    // Cozy wood drum thump + tone
    playSoftFilteredTone(baseFreq * 0.5, 0.26, "triangle", 0.24, 1200, 0);
    playSoftFilteredTone(baseFreq * 0.25, 0.14, "sine", 0.18, 700, 0);
  } else if (character === "lulu") {
    // Soft mellow horn
    playSoftFilteredTone(baseFreq * 0.75, 0.4, "triangle", 0.18, 1700, 0);
    playSoftFilteredTone(baseFreq * 1.5, 0.26, "sine", 0.055, 2200, 0.02);
  } else {
    // Piko bright kalimba bell
    playSoftFilteredTone(baseFreq * 1.5, 0.34, "sine", 0.17, 3200, 0);
    playSoftFilteredTone(baseFreq * 3, 0.16, "sine", 0.05, 4200, 0);
  }
}

function speakWithWebSpeech(text: string): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices?.() ?? [];
    const idVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("id"));
    const preferred =
      idVoices.find((v) => /natural|google/i.test(v.name)) ?? idVoices[0];
    if (preferred) {
      utter.voice = preferred;
    }
    utter.lang = "id-ID";
    utter.rate = 0.98;
    utter.pitch = 1.0;
    utter.volume = 0.9;
    utter.onstart = () => {
      setVoicePlaying(true);
    };
    utter.onend = () => {
      setVoicePlaying(false);
    };
    utter.onerror = () => {
      setVoicePlaying(false);
    };
    window.speechSynthesis.speak(utter);
  } catch {
    setVoicePlaying(false);
  }
}

export function speakId(text: string): void {
  if (!voicePref || typeof window === "undefined") return;
  stopVoice();

  const url = VOICE_CLIPS[normalizeVoiceKey(text)];
  if (url) {
    let audio = voiceCache.get(url);
    if (!audio) {
      audio = new Audio(url);
      audio.preload = "auto";
      voiceCache.set(url, audio);
    }

    const activeAudio = audio;
    const clearIfActive = () => {
      if (currentVoiceAudio === activeAudio) {
        currentVoiceAudio = null;
        setVoicePlaying(false);
      }
    };

    try {
      activeAudio.currentTime = 0;
    } catch {
      // Ignore seek errors before metadata is loaded
    }
    activeAudio.volume = 0.96;
    activeAudio.onended = clearIfActive;
    activeAudio.onerror = () => {
      clearIfActive();
      speakWithWebSpeech(text);
    };

    currentVoiceAudio = activeAudio;
    setVoicePlaying(true);

    try {
      const playPromise = activeAudio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        void playPromise.catch((err: unknown) => {
          const name = err instanceof Error ? err.name : "";
          clearIfActive();
          if (name === "NotAllowedError" && text === OPENING_WELCOME_TEXT) {
            pendingWelcomeLine = text;
            return;
          }
          if (name !== "AbortError" && name !== "NotAllowedError") {
            speakWithWebSpeech(text);
          }
        });
      }
      return;
    } catch (err) {
      const name = err instanceof Error ? err.name : "";
      clearIfActive();
      if (name === "AbortError" || name === "NotAllowedError") {
        return;
      }
    }
  }

  speakWithWebSpeech(text);
}

export const PRAISE_LINES = [
  "Yey! Hebat banget!",
  "Wah, pintar sekali!",
  "Asyik! Benar banget!",
  "Keren! Bintang buat kamu!",
  "Hore! Kamu jagoan!",
] as const;

export const RETRY_LINES = [
  "Ups! Hampir benar, coba lagi yuk!",
  "Hihi, bukan yang itu! Coba yang lain yuk!",
  "Belum pas nih, cari lagi ya!",
] as const;

export function speakRandomPraise(): void {
  const line = PRAISE_LINES[Math.floor(Math.random() * PRAISE_LINES.length)];
  speakId(line);
}

export function speakRandomRetry(): void {
  const line = RETRY_LINES[Math.floor(Math.random() * RETRY_LINES.length)];
  speakId(line);
}
