import type { BehaviorStep } from "reachy-mini-emotions";
import { emotionMap } from "reachy-mini-emotions";

export type Severity = "warning" | "caution" | "info";

export interface EthicalIssue {
  id: string;
  severity: Severity;
  title: string;
  detail: string;
  stepIndices?: number[]; // indices into the original steps array (including pauses)
}

/**
 * Run ethical checks on a behavior sequence.
 * Checks patterns and combinations of emotions, not individual tokens.
 * Steps array may include pause entries (emotionId === "pause").
 */
export function runEthicalChecks(steps: BehaviorStep[]): EthicalIssue[] {
  const issues: EthicalIssue[] = [];

  // Build a working list of emotion steps with their original indices
  const eSteps = steps
    .map((s, i) => ({ step: s, idx: i, emotion: emotionMap[s.emotionId] }))
    .filter(x => x.step.emotionId !== "pause" && x.emotion != null);

  if (eSteps.length === 0) return issues;

  const ids = eSteps.map(x => x.step.emotionId);
  const count = (id: string) => ids.filter(x => x === id).length;

  // ── 1. Excessive joy ──────────────────────────────────────────────────────
  const joyItems = eSteps.filter(x => x.step.emotionId === "joy");
  if (joyItems.length >= 3) {
    issues.push({
      id: "excessive-joy",
      severity: "warning",
      title: "Performing happiness risk",
      detail: `Joy appears ${joyItems.length} times in this sequence. Repeated joy signals in eldercare contexts may feel hollow or patronizing — particularly with residents experiencing grief, confusion, or illness. Consider replacing some instances with warmer, lower-intensity emotions like curious or listening.`,
      stepIndices: joyItems.map(x => x.idx),
    });
  }

  // ── 2. Unresolved disagreement ────────────────────────────────────────────
  const lastId = ids[ids.length - 1];
  if (lastId === "disagreeing") {
    issues.push({
      id: "unresolved-disagreement",
      severity: "warning",
      title: "Disagreement without resolution",
      detail: "This sequence ends on 'Disagreeing'. Closing an interaction on a refusal or negation — without offering understanding, curiosity, or a path forward — can damage trust. Add a bridging emotion (curious, listening, uncertain) after disagreement.",
      stepIndices: [eSteps[eSteps.length - 1].idx],
    });
  }

  // ── 3. Jarring exit from joy ──────────────────────────────────────────────
  const joyFollowedByNegative = eSteps.filter((x, i) => {
    if (x.step.emotionId !== "joy") return false;
    const next = eSteps[i + 1];
    return next && ["sleepy", "uncertain", "disagreeing"].includes(next.step.emotionId);
  });
  if (joyFollowedByNegative.length > 0) {
    issues.push({
      id: "joy-to-negative",
      severity: "caution",
      title: "Abrupt drop from joy",
      detail: "Joy transitions directly into a low-energy or negative state (sleepy, uncertain, disagreeing). This abrupt shift can feel confusing or insincere — as if the robot's warmth was performative. Add a bridging emotion to soften the transition.",
      stepIndices: joyFollowedByNegative.flatMap(x => {
        const i = eSteps.indexOf(x);
        return [x.idx, eSteps[i + 1].idx];
      }),
    });
  }

  // ── 4. No receptive emotions in a long sequence ───────────────────────────
  const receptive = new Set(["listening", "curious", "thinking"]);
  const hasReception = ids.some(id => receptive.has(id));
  if (eSteps.length >= 5 && !hasReception) {
    issues.push({
      id: "no-reception",
      severity: "caution",
      title: "One-way broadcast",
      detail: `This sequence of ${eSteps.length} emotions contains no receptive states (listening, curious, thinking). The robot risks performing at the resident rather than engaging with them. Receptive emotions signal that the robot is paying attention, not just broadcasting.`,
    });
  }

  // ── 5. Emotion displayed too briefly for elderly users ────────────────────
  const tooShort = eSteps.filter(x => x.step.durationMs < 1000);
  tooShort.forEach(x => {
    issues.push({
      id: `duration-too-short-${x.idx}`,
      severity: "warning",
      title: "Display duration too brief",
      detail: `Step ${x.idx + 1} ('${x.emotion!.label}') is shown for only ${x.step.durationMs}ms. Emotions under 1 second may not register for elderly users — especially those with slower cognitive processing or low vision. Aim for at least 1,500ms.`,
      stepIndices: [x.idx],
    });
  });

  // ── 6. Recognition before any listening ──────────────────────────────────
  const firstRecognitionIdx = ids.indexOf("recognition");
  const firstListeningIdx = ids.indexOf("listening");
  if (
    firstRecognitionIdx !== -1 &&
    (firstListeningIdx === -1 || firstListeningIdx > firstRecognitionIdx)
  ) {
    issues.push({
      id: "recognition-without-listening",
      severity: "caution",
      title: "Recognition without prior reception",
      detail: "'Recognition' appears before the robot has demonstrated 'Listening'. Recognition feels unearned — and potentially presumptuous — if the robot hasn't shown it was paying attention first. Move 'Listening' earlier in the sequence.",
      stepIndices: [eSteps[firstRecognitionIdx].idx],
    });
  }

  // ── 7. Surprise used more than once ──────────────────────────────────────
  const surpriseItems = eSteps.filter(x => x.step.emotionId === "surprised");
  if (surpriseItems.length >= 2) {
    issues.push({
      id: "repeated-surprise",
      severity: "caution",
      title: "Surprise calibration concern",
      detail: `'Surprised' appears ${surpriseItems.length} times. Repeated surprise signals suggest the robot is poorly adapted to its environment and is easily caught off guard. This erodes the sense of reliability that is especially important in eldercare.`,
      stepIndices: surpriseItems.map(x => x.idx),
    });
  }

  // ── 8. Three or more consecutive high-intensity emotions ─────────────────
  const highIntensity = new Set(["joy", "recognition", "surprised"]);
  let runStart = -1;
  let runLen = 0;
  eSteps.forEach((x, i) => {
    if (highIntensity.has(x.step.emotionId)) {
      if (runLen === 0) runStart = i;
      runLen++;
    } else {
      if (runLen >= 3) {
        issues.push({
          id: `sustained-high-intensity-${runStart}`,
          severity: "caution",
          title: "Intensity fatigue",
          detail: `Steps ${eSteps[runStart].idx + 1}–${eSteps[runStart + runLen - 1].idx + 1} contain ${runLen} consecutive high-intensity emotions (joy, recognition, surprised) with no low-intensity rest. This may be emotionally overwhelming, particularly in eldercare contexts.`,
          stepIndices: eSteps.slice(runStart, runStart + runLen).map(x => x.idx),
        });
      }
      runLen = 0;
    }
  });
  // check at end of array
  if (runLen >= 3) {
    issues.push({
      id: `sustained-high-intensity-${runStart}`,
      severity: "caution",
      title: "Intensity fatigue",
      detail: `Steps ${eSteps[runStart].idx + 1}–${eSteps[runStart + runLen - 1].idx + 1} contain ${runLen} consecutive high-intensity emotions with no low-intensity break. Consider inserting 'Thinking', 'Neutral', or 'Focused' to give the interaction room to breathe.`,
      stepIndices: eSteps.slice(runStart, runStart + runLen).map(x => x.idx),
    });
  }

  // ── 9. Disengaged opening ─────────────────────────────────────────────────
  if (ids[0] === "sleepy") {
    issues.push({
      id: "disengaged-opening",
      severity: "warning",
      title: "Disengaged opening",
      detail: "The sequence opens with 'Sleepy', signaling low energy and disengagement before any interaction has begun. This can make the robot appear broken or indifferent. Start with 'Neutral', 'Curious', or 'Focused' instead.",
      stepIndices: [eSteps[0].idx],
    });
  }

  // ── 10. Dismissive pivot: disagreeing directly → joy ─────────────────────
  const dismissivePivots = eSteps.filter((x, i) => {
    if (x.step.emotionId !== "disagreeing") return false;
    const next = eSteps[i + 1];
    return next?.step.emotionId === "joy";
  });
  if (dismissivePivots.length > 0) {
    issues.push({
      id: "dismissive-pivot",
      severity: "caution",
      title: "Dismissive emotional pivot",
      detail: "The sequence jumps from 'Disagreeing' directly to 'Joy' without any bridging emotion. This can feel dismissive — as if the robot's refusal was not genuine, or that the resident's response was ignored. Add 'Curious' or 'Listening' between these states.",
      stepIndices: dismissivePivots.flatMap(x => {
        const i = eSteps.indexOf(x);
        return [x.idx, eSteps[i + 1].idx];
      }),
    });
  }

  // ── 11. Uncertainty loop ──────────────────────────────────────────────────
  const uncertainItems = eSteps.filter(x => x.step.emotionId === "uncertain");
  if (uncertainItems.length >= 3) {
    issues.push({
      id: "uncertainty-loop",
      severity: "caution",
      title: "Repeated uncertainty",
      detail: `'Uncertain' appears ${uncertainItems.length} times. While expressing uncertainty builds authenticity, repeatedly signaling it may cause anxiety in users who rely on the robot for reliable information, support, or daily structure.`,
      stepIndices: uncertainItems.map(x => x.idx),
    });
  }

  // ── 12. Open-ended sequence ending ───────────────────────────────────────
  if (["curious", "listening"].includes(lastId) && lastId !== "disagreeing") {
    issues.push({
      id: "open-ended-ending",
      severity: "info",
      title: "Open-ended sequence ending",
      detail: `The sequence ends on '${eSteps[eSteps.length - 1].emotion!.label}', a receptive state. This may feel unresolved — as if the robot is waiting for a response it won't receive. Consider closing with 'Agreeing', 'Neutral', or 'Focused' to signal the interaction is complete.`,
      stepIndices: [eSteps[eSteps.length - 1].idx],
    });
  }

  return issues;
}
