// Procedural emotion sounds using the Web Audio API.
// No audio files required — all sounds are synthesized in-browser.

let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx || ctx.state === "closed") {
    ctx = new AudioContext();
  }
  if (ctx.state === "suspended") {
    ctx.resume();
  }
  return ctx;
}

interface ToneOptions {
  freq: number;
  type?: OscillatorType;
  duration?: number;
  gain?: number;
  delay?: number;
  freqEnd?: number;
  detune?: number;
}

function playTone(opts: ToneOptions): void {
  const ac = getCtx();
  const {
    freq,
    type = "sine",
    duration = 0.3,
    gain = 0.18,
    delay = 0,
    freqEnd,
    detune = 0,
  } = opts;

  const osc = ac.createOscillator();
  const gainNode = ac.createGain();

  osc.connect(gainNode);
  gainNode.connect(ac.destination);

  osc.type = type;
  osc.detune.value = detune;
  osc.frequency.setValueAtTime(freq, ac.currentTime + delay);
  if (freqEnd !== undefined) {
    osc.frequency.linearRampToValueAtTime(freqEnd, ac.currentTime + delay + duration);
  }

  const attack = Math.min(0.02, duration * 0.1);
  const release = Math.min(0.15, duration * 0.5);
  gainNode.gain.setValueAtTime(0.0001, ac.currentTime + delay);
  gainNode.gain.linearRampToValueAtTime(gain, ac.currentTime + delay + attack);
  gainNode.gain.setValueAtTime(gain, ac.currentTime + delay + duration - release);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + delay + duration);

  osc.start(ac.currentTime + delay);
  osc.stop(ac.currentTime + delay + duration + 0.01);
}

// ─── Sound Catalog ────────────────────────────────────────────────────────────

export interface SoundEntry {
  id: string;
  label: string;
  description: string;
  category: "rising" | "falling" | "steady" | "rhythmic" | "sharp" | "wavering";
  play: () => void;
}

export const soundCatalog: SoundEntry[] = [
  {
    id: "warm-hum",
    label: "Warm Hum",
    description: "Soft harmonic chord, calm presence",
    category: "steady",
    play: () => {
      playTone({ freq: 220, type: "sine", duration: 0.5, gain: 0.12 });
      playTone({ freq: 330, type: "sine", duration: 0.5, gain: 0.07, delay: 0.05 });
    },
  },
  {
    id: "rise-gentle",
    label: "Gentle Rise",
    description: "Slow upward pitch glide, questioning",
    category: "rising",
    play: () => {
      playTone({ freq: 280, type: "sine", duration: 0.35, gain: 0.18, freqEnd: 420 });
      playTone({ freq: 560, type: "sine", duration: 0.2, gain: 0.1, delay: 0.3, freqEnd: 700 });
    },
  },
  {
    id: "soft-pulse",
    label: "Soft Pulse",
    description: "Three gentle repeating beats, processing",
    category: "rhythmic",
    play: () => {
      playTone({ freq: 196, type: "sine", duration: 0.18, gain: 0.15 });
      playTone({ freq: 196, type: "sine", duration: 0.18, gain: 0.15, delay: 0.25 });
      playTone({ freq: 220, type: "sine", duration: 0.18, gain: 0.12, delay: 0.5 });
    },
  },
  {
    id: "breath-swell",
    label: "Breath Swell",
    description: "Warm low tone that slowly opens up",
    category: "steady",
    play: () => {
      playTone({ freq: 174, type: "sine", duration: 0.6, gain: 0.14 });
      playTone({ freq: 261, type: "sine", duration: 0.4, gain: 0.07, delay: 0.15 });
    },
  },
  {
    id: "chime-up",
    label: "Chime Up",
    description: "Bright ascending arpeggio, recognition",
    category: "rising",
    play: () => {
      playTone({ freq: 330, type: "triangle", duration: 0.15, gain: 0.2 });
      playTone({ freq: 415, type: "triangle", duration: 0.15, gain: 0.2, delay: 0.12 });
      playTone({ freq: 523, type: "triangle", duration: 0.25, gain: 0.22, delay: 0.24 });
    },
  },
  {
    id: "sparkle",
    label: "Sparkle",
    description: "Bubbly cascade of rising tones, celebratory",
    category: "rising",
    play: () => {
      playTone({ freq: 392, type: "triangle", duration: 0.12, gain: 0.2 });
      playTone({ freq: 494, type: "triangle", duration: 0.12, gain: 0.2, delay: 0.1 });
      playTone({ freq: 587, type: "triangle", duration: 0.12, gain: 0.22, delay: 0.2 });
      playTone({ freq: 784, type: "triangle", duration: 0.22, gain: 0.18, delay: 0.3 });
      playTone({ freq: 587, type: "sine",     duration: 0.3,  gain: 0.1,  delay: 0.42 });
    },
  },
  {
    id: "double-ping",
    label: "Double Ping",
    description: "Two-note affirmative chord, clear yes",
    category: "rhythmic",
    play: () => {
      playTone({ freq: 349, type: "sine", duration: 0.25, gain: 0.18 });
      playTone({ freq: 523, type: "sine", duration: 0.35, gain: 0.16, delay: 0.18 });
    },
  },
  {
    id: "descend-firm",
    label: "Low Descent",
    description: "Falling tone, grounded and firm",
    category: "falling",
    play: () => {
      playTone({ freq: 350, type: "sine", duration: 0.4, gain: 0.18, freqEnd: 220 });
      playTone({ freq: 220, type: "sine", duration: 0.2, gain: 0.1, delay: 0.38 });
    },
  },
  {
    id: "wobble",
    label: "Wobble",
    description: "Pitch oscillates between two tones, hesitant",
    category: "wavering",
    play: () => {
      playTone({ freq: 310, type: "sine", duration: 0.2, gain: 0.15 });
      playTone({ freq: 280, type: "sine", duration: 0.2, gain: 0.15, delay: 0.2 });
      playTone({ freq: 310, type: "sine", duration: 0.2, gain: 0.12, delay: 0.4 });
    },
  },
  {
    id: "high-blip",
    label: "High Blip",
    description: "Quick sharp spike, sudden attention",
    category: "sharp",
    play: () => {
      playTone({ freq: 440, type: "square", duration: 0.06, gain: 0.14 });
      playTone({ freq: 880, type: "sine",   duration: 0.2,  gain: 0.18, delay: 0.05, freqEnd: 660 });
    },
  },
  {
    id: "low-drone",
    label: "Low Drone",
    description: "Steady bass hum, calm concentration",
    category: "steady",
    play: () => {
      playTone({ freq: 110, type: "sine", duration: 0.7, gain: 0.12 });
      playTone({ freq: 165, type: "sine", duration: 0.5, gain: 0.06, delay: 0.1 });
    },
  },
  {
    id: "fall-soft",
    label: "Soft Fall",
    description: "Slow descending sigh, trailing off",
    category: "falling",
    play: () => {
      playTone({ freq: 261, type: "sine", duration: 0.7, gain: 0.13, freqEnd: 174 });
    },
  },
  {
    id: "ping-clear",
    label: "Clear Ping",
    description: "Single bright bell tone, neutral alert",
    category: "sharp",
    play: () => {
      playTone({ freq: 523, type: "triangle", duration: 0.4, gain: 0.2 });
      playTone({ freq: 523, type: "sine",     duration: 0.6, gain: 0.06, delay: 0.05 });
    },
  },
  {
    id: "chime-down",
    label: "Chime Down",
    description: "Descending arpeggio, closing or resolving",
    category: "falling",
    play: () => {
      playTone({ freq: 523, type: "triangle", duration: 0.15, gain: 0.2 });
      playTone({ freq: 415, type: "triangle", duration: 0.15, gain: 0.2, delay: 0.12 });
      playTone({ freq: 330, type: "triangle", duration: 0.25, gain: 0.18, delay: 0.24 });
    },
  },
  {
    id: "soft-chord",
    label: "Soft Chord",
    description: "Gentle three-note harmony, open and warm",
    category: "steady",
    play: () => {
      playTone({ freq: 261, type: "sine", duration: 0.55, gain: 0.13 });
      playTone({ freq: 329, type: "sine", duration: 0.55, gain: 0.1,  delay: 0.03 });
      playTone({ freq: 392, type: "sine", duration: 0.55, gain: 0.08, delay: 0.06 });
    },
  },
  {
    id: "shimmer",
    label: "Shimmer",
    description: "High glittering overtones, alert and bright",
    category: "sharp",
    play: () => {
      [0, 0.07, 0.14, 0.21].forEach((delay, i) => {
        playTone({
          freq: 800 + i * 120,
          type: "sine",
          duration: 0.18,
          gain: 0.1 - i * 0.015,
          delay,
        });
      });
    },
  },
];

// ─── Default assignments: emotionId → soundId ─────────────────────────────────

export const defaultSoundAssignments: Record<string, string> = {
  neutral:     "warm-hum",
  curious:     "rise-gentle",
  thinking:    "soft-pulse",
  listening:   "breath-swell",
  recognition: "chime-up",
  joy:         "sparkle",
  agreeing:    "double-ping",
  disagreeing: "descend-firm",
  uncertain:   "wobble",
  surprised:   "high-blip",
  focused:     "low-drone",
  sleepy:      "fall-soft",
};

// ─── Public API ───────────────────────────────────────────────────────────────

const soundMap = new Map(soundCatalog.map(s => [s.id, s]));

export function playSound(soundId: string): void {
  const entry = soundMap.get(soundId);
  if (!entry) return;
  try {
    entry.play();
  } catch {
    // AudioContext blocked until first user gesture — fail silently
  }
}

export function playEmotionSound(
  emotionId: string,
  assignments: Record<string, string>,
): void {
  const soundId = assignments[emotionId] ?? defaultSoundAssignments[emotionId] ?? "warm-hum";
  playSound(soundId);
}
