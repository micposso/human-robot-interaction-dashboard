/**
 * reachy-mini-emotions
 *
 * Design token package for Reachy Mini robot emotion vocabulary.
 * Mirrors the official Pollen Robotics / Hugging Face emotion library.
 *
 * Students: This is your starting point. You will FORK this package
 * and extend / modify it for your assigned deployment context.
 *
 * @see https://huggingface.co/datasets/pollen-robotics/reachy-mini-emotions-library
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export type EmotionIntensity = "low" | "medium" | "high";

export type SocialSignal =
  | "acknowledgement"
  | "agreement"
  | "disagreement"
  | "curiosity"
  | "confusion"
  | "discomfort"
  | "engagement"
  | "joy"
  | "empathy"
  | "alert"
  | "neutral"
  | "fatigue";

export type ContextTag =
  | "greeting"
  | "task"
  | "error"
  | "waiting"
  | "listening"
  | "thinking"
  | "responding"
  | "farewell"
  | "affirmation"
  | "negation"
  | "idle"
  | "emotional-support";

export interface EmotionTransition {
  /** Emotion IDs this emotion can naturally transition TO */
  canTransitionTo: string[];
  /** Minimum duration in ms before transitioning away */
  minDurationMs: number;
}

export interface EmotionToken {
  /** Unique identifier — use in your behavior sequences */
  id: string;
  /** Human-readable display name */
  label: string;
  /** What this emotion communicates to a human observer */
  description: string;
  /** How strongly the robot expresses this emotion */
  intensity: EmotionIntensity;
  /** The social/communicative function this emotion serves */
  socialSignal: SocialSignal;
  /** When in an interaction this emotion is typically appropriate */
  contextTags: ContextTag[];
  /** Recommended display duration in milliseconds */
  defaultDurationMs: number;
  /** Transition rules — which emotions can follow this one */
  transitions: EmotionTransition;
  /** Whether this emotion requires a preceding or following emotion to be legible */
  requiresContext: boolean;
  /**
   * Ethical flag — surfaces concerns about this emotion in sensitive deployments.
   * Students: this is intentionally left for you to evaluate per context.
   */
  ethicalNotes?: string;
  /** Color token for UI representation — maps to design system palette */
  colorToken: string;
}

export interface BehaviorSequence {
  id: string;
  label: string;
  description: string;
  deploymentContext: string;
  scenario: string;
  steps: BehaviorStep[];
}

export interface BehaviorStep {
  emotionId: string;
  durationMs: number;
  note?: string;
}

// ─── Base Emotion Tokens ──────────────────────────────────────────────────────

export const emotions: EmotionToken[] = [
  {
    id: "neutral",
    label: "Neutral",
    description:
      "Default resting state. No strong communicative signal. Robot is present and available.",
    intensity: "low",
    socialSignal: "neutral",
    contextTags: ["idle", "waiting"],
    defaultDurationMs: 3000,
    transitions: {
      canTransitionTo: ["curious", "listening", "joy", "alert", "sleepy"],
      minDurationMs: 500,
    },
    requiresContext: false,
    colorToken: "neutral-400",
  },
  {
    id: "curious",
    label: "Curious",
    description:
      "Robot tilts head, signals interest. Invites the human to continue or elaborate.",
    intensity: "medium",
    socialSignal: "curiosity",
    contextTags: ["listening", "task"],
    defaultDurationMs: 2000,
    transitions: {
      canTransitionTo: ["thinking", "listening", "recognition", "uncertain"],
      minDurationMs: 800,
    },
    requiresContext: false,
    colorToken: "amber-400",
  },
  {
    id: "thinking",
    label: "Thinking",
    description:
      "Robot is processing. Signals to the human to wait — a response is coming.",
    intensity: "low",
    socialSignal: "engagement",
    contextTags: ["task", "thinking", "waiting"],
    defaultDurationMs: 2500,
    transitions: {
      canTransitionTo: ["recognition", "uncertain", "agreeing", "disagreeing"],
      minDurationMs: 1000,
    },
    requiresContext: false,
    colorToken: "neutral-300",
  },
  {
    id: "listening",
    label: "Listening",
    description:
      "Active, attentive posture. Signals the robot is receiving and processing what the human says.",
    intensity: "medium",
    socialSignal: "acknowledgement",
    contextTags: ["listening", "responding"],
    defaultDurationMs: 3000,
    transitions: {
      canTransitionTo: ["thinking", "curious", "agreeing", "recognition"],
      minDurationMs: 500,
    },
    requiresContext: false,
    colorToken: "sky-400",
  },
  {
    id: "recognition",
    label: "Recognition",
    description:
      'The robot "gets it" — signals understanding or a match to something known. An aha moment.',
    intensity: "high",
    socialSignal: "acknowledgement",
    contextTags: ["task", "responding", "affirmation"],
    defaultDurationMs: 1200,
    transitions: {
      canTransitionTo: ["joy", "agreeing", "thinking"],
      minDurationMs: 400,
    },
    requiresContext: true,
    colorToken: "amber-500",
  },
  {
    id: "joy",
    label: "Joy",
    description:
      "Positive, celebratory expression. Use sparingly — overuse degrades trust and feels performative.",
    intensity: "high",
    socialSignal: "joy",
    contextTags: ["greeting", "affirmation", "responding"],
    defaultDurationMs: 2000,
    transitions: {
      canTransitionTo: ["neutral", "curious", "listening"],
      minDurationMs: 800,
    },
    requiresContext: false,
    ethicalNotes:
      "High-frequency joy in eldercare contexts may feel dismissive of the user's actual emotional state. Consider pairing with empathy.",
    colorToken: "amber-300",
  },
  {
    id: "agreeing",
    label: "Agreeing",
    description:
      "Explicit affirmation — the robot signals yes, I understand, I agree, or I will do that.",
    intensity: "medium",
    socialSignal: "agreement",
    contextTags: ["affirmation", "responding", "task"],
    defaultDurationMs: 1500,
    transitions: {
      canTransitionTo: ["neutral", "thinking", "listening"],
      minDurationMs: 600,
    },
    requiresContext: true,
    colorToken: "emerald-400",
  },
  {
    id: "disagreeing",
    label: "Disagreeing",
    description:
      "Robot signals no, I cannot do that, or I disagree. Must be followed by a clarifying transition.",
    intensity: "medium",
    socialSignal: "disagreement",
    contextTags: ["negation", "responding"],
    defaultDurationMs: 1500,
    transitions: {
      canTransitionTo: ["thinking", "uncertain", "neutral"],
      minDurationMs: 600,
    },
    requiresContext: true,
    ethicalNotes:
      "In eldercare contexts, disagreeing without a warm recovery emotion (empathy, thinking) may feel abrupt or cold. Always follow with a constructive transition.",
    colorToken: "rose-400",
  },
  {
    id: "uncertain",
    label: "Uncertain",
    description:
      "Robot expresses it does not know, or is not confident. Signals honesty and invites collaboration.",
    intensity: "medium",
    socialSignal: "confusion",
    contextTags: ["task", "responding", "error"],
    defaultDurationMs: 2000,
    transitions: {
      canTransitionTo: ["thinking", "curious", "listening"],
      minDurationMs: 800,
    },
    requiresContext: false,
    ethicalNotes:
      "Uncertainty is underused in robot design. It can build trust by signaling honesty. Consider how often your deployment context should show this vs. masking it with confidence.",
    colorToken: "violet-400",
  },
  {
    id: "surprised",
    label: "Surprised",
    description:
      "Robot reacts to something unexpected. Use contextually — surprise at everything reads as inauthentic.",
    intensity: "high",
    socialSignal: "alert",
    contextTags: ["responding", "task"],
    defaultDurationMs: 1000,
    transitions: {
      canTransitionTo: ["curious", "thinking", "recognition", "uncertain"],
      minDurationMs: 400,
    },
    requiresContext: true,
    colorToken: "orange-400",
  },
  {
    id: "focused",
    label: "Focused",
    description:
      "Calm, concentrated attention on a task. Signals the robot is working and should not be interrupted.",
    intensity: "low",
    socialSignal: "engagement",
    contextTags: ["task", "thinking", "waiting"],
    defaultDurationMs: 4000,
    transitions: {
      canTransitionTo: ["recognition", "uncertain", "thinking"],
      minDurationMs: 1500,
    },
    requiresContext: false,
    colorToken: "sky-600",
  },
  {
    id: "sleepy",
    label: "Sleepy",
    description:
      "Low-energy idle state. Robot is available but not actively engaged. Suitable for long waiting periods.",
    intensity: "low",
    socialSignal: "fatigue",
    contextTags: ["idle", "waiting"],
    defaultDurationMs: 5000,
    transitions: {
      canTransitionTo: ["neutral", "curious", "alert"],
      minDurationMs: 2000,
    },
    requiresContext: false,
    colorToken: "neutral-300",
  },
];

// ─── Emotion Map (for fast lookup by ID) ─────────────────────────────────────

export const emotionMap: Record<string, EmotionToken> = Object.fromEntries(
  emotions.map((e) => [e.id, e])
);

// ─── Pre-loaded Scenarios ─────────────────────────────────────────────────────

export const scenarios: BehaviorSequence[] = [
  {
    id: "eldercare-morning-greeting",
    label: "Morning Greeting",
    description:
      "Robot greets a resident at the start of the day and checks in on how they are feeling.",
    deploymentContext: "Eldercare / Companionship",
    scenario:
      "An 82-year-old resident named Margaret enters the common room. The robot has not seen her since yesterday evening. She moves slowly and looks tired.",
    steps: [
      {
        emotionId: "neutral",
        durationMs: 1000,
        note: "Robot notices Margaret entering. Idle baseline.",
      },
      {
        emotionId: "recognition",
        durationMs: 1200,
        note: "Robot recognizes Margaret — someone it knows.",
      },
      {
        emotionId: "joy",
        durationMs: 2000,
        note: "Warm greeting. Not exuberant — calibrated to her pace.",
      },
      {
        emotionId: "curious",
        durationMs: 2500,
        note: "Robot gently signals interest in how she is doing.",
      },
      {
        emotionId: "listening",
        durationMs: 4000,
        note: "Margaret speaks. Robot listens attentively.",
      },
    ],
  },
  {
    id: "eldercare-medication-reminder",
    label: "Medication Reminder",
    description:
      "Robot reminds a resident to take their afternoon medication. The resident initially refuses.",
    deploymentContext: "Eldercare / Companionship",
    scenario:
      "It is 2pm. Harold, age 77, is watching television. The robot needs to remind him about his blood pressure medication. He says he already took it, which the system shows is incorrect.",
    steps: [
      {
        emotionId: "neutral",
        durationMs: 800,
        note: "Robot approaches. Calm, non-intrusive entry.",
      },
      {
        emotionId: "curious",
        durationMs: 1500,
        note: "Robot gently opens the conversation.",
      },
      {
        emotionId: "listening",
        durationMs: 3000,
        note: "Harold responds. Robot listens fully before reacting.",
      },
      {
        emotionId: "uncertain",
        durationMs: 2000,
        note: "Robot signals it has a different record — honest, not accusatory.",
      },
      {
        emotionId: "thinking",
        durationMs: 2000,
        note: "Robot appears to consider what to do next.",
      },
      {
        emotionId: "disagreeing",
        durationMs: 1500,
        note: "Robot gently holds its position. Must transition warmly.",
      },
      {
        emotionId: "curious",
        durationMs: 2500,
        note: "Robot invites Harold to resolve the ambiguity together.",
      },
    ],
  },
  {
    id: "eldercare-distress-response",
    label: "Resident in Distress",
    description:
      "A resident begins crying unexpectedly. The robot must respond appropriately without overstepping.",
    deploymentContext: "Eldercare / Companionship",
    scenario:
      "Eleanor, age 84, is sitting alone and begins to cry quietly. She has not spoken to the robot. The robot detects emotional distress via audio.",
    steps: [
      {
        emotionId: "neutral",
        durationMs: 500,
        note: "Robot detects distress. Pauses all other behavior.",
      },
      {
        emotionId: "focused",
        durationMs: 2000,
        note: "Robot orients toward Eleanor. Calm, unhurried presence.",
      },
      {
        emotionId: "curious",
        durationMs: 3000,
        note: "Gentle signal: I am here, I noticed. Not intrusive.",
      },
      {
        emotionId: "listening",
        durationMs: 6000,
        note: "Extended listening. Silence is appropriate here. Robot does not rush.",
      },
      {
        emotionId: "uncertain",
        durationMs: 2000,
        note: "Robot acknowledges it does not fully understand — avoids false certainty.",
      },
    ],
  },
];

// ─── Utility Functions ────────────────────────────────────────────────────────

/** Get all emotions with a given social signal */
export function getEmotionsBySignal(signal: SocialSignal): EmotionToken[] {
  return emotions.filter((e) => e.socialSignal === signal);
}

/** Get all emotions appropriate for a given context tag */
export function getEmotionsByContext(tag: ContextTag): EmotionToken[] {
  return emotions.filter((e) => e.contextTags.includes(tag));
}

/** Validate a behavior sequence — check for illegal transitions */
export function validateSequence(steps: BehaviorStep[]): {
  valid: boolean;
  warnings: string[];
} {
  const warnings: string[] = [];

  for (let i = 0; i < steps.length - 1; i++) {
    const current = emotionMap[steps[i].emotionId];
    const next = emotionMap[steps[i + 1].emotionId];

    if (!current || !next) {
      warnings.push(`Unknown emotion ID at step ${i}`);
      continue;
    }

    if (!current.transitions.canTransitionTo.includes(next.id)) {
      warnings.push(
        `⚠ Awkward transition: "${current.label}" → "${next.label}" is not recommended. Consider a bridging emotion.`
      );
    }

    if (steps[i].durationMs < current.transitions.minDurationMs) {
      warnings.push(
        `⚠ "${current.label}" shown for ${steps[i].durationMs}ms but minimum is ${current.transitions.minDurationMs}ms.`
      );
    }
  }

  return { valid: warnings.length === 0, warnings };
}

export default emotions;
