# Reachy Mini — Behavior Composer & Design System

A design system for expressive robot behavior, built for UX/UI masters students studying Human-Robot Interaction.

---

## What Is This?

This repo is your starting point for the **HRI Behavior Design** project. It contains:

- **`packages/reachy-mini-emotions/`** — An npm package of typed **emotion design tokens** that mirror Reachy Mini's official emotion vocabulary (from Pollen Robotics / Hugging Face)
- **`apps/playground/`** — A React app where you can browse emotions, compose behavior sequences on a timeline, and preview how Reachy Mini moves through emotional states

Your job is to **fork the emotion token package** and extend it for your assigned deployment context.

---

## Quick Start

You need: **Node.js 18+** and **npm 8+**

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_INSTRUCTOR/reachy-mini-design-system.git
cd reachy-mini-design-system

# 2. Install all dependencies
npm install

# 3. Start the playground
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) — you should see the Behavior Composer.

---

## Project Structure

```
reachy-mini-design-system/
│
├── packages/
│   └── reachy-mini-emotions/        ← THE PACKAGE YOU WILL EXTEND
│       └── src/
│           └── index.ts             ← All emotion tokens, types, scenarios
│
├── apps/
│   └── playground/                  ← The React app (do not modify for Part 1)
│       └── src/
│           ├── App.tsx
│           ├── components/
│           │   ├── ReachyAvatar.tsx
│           │   ├── EmotionCard.tsx
│           │   ├── BehaviorTimeline.tsx
│           │   └── ScenarioLoader.tsx
│           └── styles.css
│
├── FORK_GUIDE.md                    ← Read this for your assignment brief
└── README.md                        ← This file
```

---

## The Emotion Token Package

Every emotion is a typed object with the following shape:

```typescript
interface EmotionToken {
  id: string;               // Unique key, e.g. "curious"
  label: string;            // Display name, e.g. "Curious"
  description: string;      // What this communicates to a human observer
  intensity: "low" | "medium" | "high";
  socialSignal: SocialSignal;  // The communicative function
  contextTags: ContextTag[];   // When in an interaction this is appropriate
  defaultDurationMs: number;   // How long to show this emotion (in ms)
  transitions: {
    canTransitionTo: string[];  // Which emotions can follow this one
    minDurationMs: number;      // Minimum time before transitioning
  };
  requiresContext: boolean;    // Does this need a preceding emotion to make sense?
  ethicalNotes?: string;       // Ethical considerations (context-dependent)
  colorToken: string;          // Maps to the design system color palette
}
```

Import and use it like this:

```typescript
import { emotions, emotionMap, validateSequence } from "reachy-mini-emotions";

// Get all emotions
console.log(emotions);

// Look up a specific emotion
const joy = emotionMap["joy"];

// Validate a behavior sequence
const result = validateSequence([
  { emotionId: "neutral", durationMs: 1000 },
  { emotionId: "curious", durationMs: 2000 },
]);
console.log(result.warnings);
```

---

## Utility Functions

```typescript
import { getEmotionsBySignal, getEmotionsByContext } from "reachy-mini-emotions";

// Find all emotions that signal agreement
getEmotionsBySignal("agreement");

// Find all emotions appropriate for an error state
getEmotionsByContext("error");
```

---

## What Reachy Mini Actually Does

Reachy Mini is a desktop robot by Pollen Robotics (now part of Hugging Face). The USB version connects to your computer and is controlled via its Python SDK — **but for this project, you do not need the robot, the SDK, or Python at all.**

You are designing the *vocabulary* of behavior — the design system that would govern how the robot expresses itself — not the implementation. Think of this like designing a motion language or a component library for emotional expression.

**Robot capabilities that map to emotion tokens:**
- Head rotation and tilt (6 degrees of freedom)
- Antenna movement (up/down, speed)
- Body rotation and "breathing" motion
- Eye/screen expressions

Each emotion token in this package was designed with those physical capabilities in mind.

---

## Tech Stack (for the curious)

| Layer | Tech |
|---|---|
| Token package | TypeScript |
| Playground app | React 18 + Vite |
| Styling | Pure CSS with custom properties (no framework) |
| State | React hooks (useState, useEffect) |
| Fonts | DM Serif Display + DM Mono + DM Sans |

No backend. No database. No Python. Everything runs in your browser.

---

## Getting Help

- Use **Gemini Pro** for coding questions — it handles React and TypeScript well
- Read `FORK_GUIDE.md` for the full assignment brief
- Check `packages/reachy-mini-emotions/src/index.ts` — it's heavily commented
- Post questions in the class channel

---

*Built for HRI + Design Systems, [Your University], [Semester]*
