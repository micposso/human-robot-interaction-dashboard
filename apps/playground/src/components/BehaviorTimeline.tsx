import React, { useState, useEffect, useRef } from "react";
import type { BehaviorStep, EmotionToken } from "reachy-mini-emotions";
import { emotionMap, validateSequence } from "reachy-mini-emotions";
import { getColorVar } from "./EmotionCard";
import ReachyAvatar from "./ReachyAvatar";
import { playEmotionSound } from "../utils/emotionSounds";
import { runEthicalChecks } from "../utils/ethicalChecks";
import type { EthicalIssue } from "../utils/ethicalChecks";

interface BehaviorTimelineProps {
  steps: BehaviorStep[];
  onStepsChange: (steps: BehaviorStep[]) => void;
  onActiveEmotion: (id: string) => void;
  soundAssignments: Record<string, string>;
}

export default function BehaviorTimeline({ steps, onStepsChange, onActiveEmotion, soundAssignments }: BehaviorTimelineProps) {
  const [playing, setPlaying] = useState(false);
  const [playhead, setPlayhead] = useState(0); // index
  const [validation, setValidation] = useState<{ valid: boolean; warnings: string[] }>({ valid: true, warnings: [] });
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [ethicalIssues, setEthicalIssues] = useState<EthicalIssue[] | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear ethical results whenever the sequence changes
  useEffect(() => {
    setEthicalIssues(null);
  }, [steps]);

  useEffect(() => {
    const emotionSteps = steps.filter(s => s.emotionId !== "pause");
    if (emotionSteps.length > 0) {
      setValidation(validateSequence(emotionSteps));
    } else {
      setValidation({ valid: true, warnings: [] });
    }
  }, [steps]);

  // Playback
  useEffect(() => {
    if (!playing) return;
    if (playhead >= steps.length) {
      setPlaying(false);
      setPlayhead(0);
      onActiveEmotion("neutral");
      setHasPlayedOnce(true);
      return;
    }
    const step = steps[playhead];
    if (step.emotionId === "pause") {
      onActiveEmotion("neutral");
    } else {
      onActiveEmotion(step.emotionId);
      if (soundEnabled) playEmotionSound(step.emotionId, soundAssignments);
    }
    timerRef.current = setTimeout(() => {
      setPlayhead(p => p + 1);
    }, step.durationMs);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [playing, playhead, steps, soundEnabled]);

  const handlePlay = () => {
    if (steps.length === 0) return;
    setPlayhead(0);
    setPlaying(true);
  };

  const handleStop = () => {
    setPlaying(false);
    setPlayhead(0);
    onActiveEmotion("neutral");
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const handleRemoveStep = (index: number) => {
    onStepsChange(steps.filter((_, i) => i !== index));
  };

  const handleDurationChange = (index: number, value: number) => {
    const updated = [...steps];
    updated[index] = { ...updated[index], durationMs: value };
    onStepsChange(updated);
  };

  const handleNoteChange = (index: number, value: string) => {
    const updated = [...steps];
    updated[index] = { ...updated[index], note: value };
    onStepsChange(updated);
  };

  const handleMoveStep = (index: number, dir: -1 | 1) => {
    const updated = [...steps];
    const swap = index + dir;
    if (swap < 0 || swap >= updated.length) return;
    [updated[index], updated[swap]] = [updated[swap], updated[index]];
    onStepsChange(updated);
  };

  const totalDuration = steps.reduce((sum, s) => sum + s.durationMs, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", height: "100%" }}>

      {/* Playback controls */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--space-3)",
        padding: "var(--space-4) var(--space-5)",
        background: "var(--color-surface-raised)",
        border: "1.5px solid var(--color-border)",
        borderRadius: "var(--radius-lg)",
        boxShadow: "var(--shadow-sm)",
      }}>
        <button
          onClick={playing ? handleStop : handlePlay}
          disabled={steps.length === 0}
          style={{
            width: 36, height: 36,
            borderRadius: "50%",
            background: steps.length === 0 ? "var(--color-border)" : "var(--color-accent)",
            color: "white",
            fontSize: "14px",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: steps.length === 0 ? "not-allowed" : "pointer",
            transition: "all 0.15s",
            border: "none",
            flexShrink: 0,
          }}
        >
          {playing ? "■" : "▶"}
        </button>

        <button
          onClick={() => setSoundEnabled(e => !e)}
          title={soundEnabled ? "Mute sounds" : "Unmute sounds"}
          style={{
            width: 28, height: 28,
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--color-border)",
            background: soundEnabled ? "var(--color-accent-bg)" : "var(--color-bg)",
            color: soundEnabled ? "var(--color-accent)" : "var(--color-text-muted)",
            fontSize: "13px",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer",
            transition: "all 0.15s",
            flexShrink: 0,
          }}
        >
          {soundEnabled ? "♪" : "♩"}
        </button>

        {/* Progress bar */}
        <div style={{ flex: 1, position: "relative" }}>
          <div style={{
            height: 4, background: "var(--color-border)",
            borderRadius: 2, overflow: "hidden",
          }}>
            <div style={{
              height: "100%",
              background: "var(--color-accent)",
              width: steps.length > 0 ? `${(playhead / steps.length) * 100}%` : "0%",
              transition: "width 0.1s linear",
            }} />
          </div>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 4,
          }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--color-text-muted)" }}>
              {steps.length} steps
            </span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--color-text-muted)" }}>
              {(totalDuration / 1000).toFixed(1)}s total
            </span>
          </div>
        </div>
      </div>

      {/* Validation warnings */}
      {validation.warnings.length > 0 && (
        <div style={{
          background: "var(--color-accent-bg)",
          border: "1px solid var(--color-accent-light)",
          borderRadius: "var(--radius-md)",
          padding: "var(--space-4)",
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-2)",
        }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--color-accent)" }}>
            sequence warnings
          </span>
          {validation.warnings.map((w, i) => (
            <p key={i} style={{ fontSize: "12px", color: "var(--color-text-secondary)", lineHeight: 1.5 }}>{w}</p>
          ))}
        </div>
      )}

      {/* Ethical check */}
      {hasPlayedOnce && steps.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
          <button
            onClick={() => setEthicalIssues(runEthicalChecks(steps))}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "var(--space-2)",
              padding: "var(--space-3) var(--space-4)",
              background: ethicalIssues === null
                ? "var(--color-surface-raised)"
                : "var(--color-bg)",
              border: "1.5px solid var(--color-border)",
              borderRadius: "var(--radius-md)",
              fontFamily: "var(--font-mono)",
              fontSize: "11px",
              color: "var(--color-text-secondary)",
              cursor: "pointer",
              transition: "all 0.15s",
              letterSpacing: "0.03em",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = "var(--color-text-muted)";
              e.currentTarget.style.color = "var(--color-text-primary)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = "var(--color-border)";
              e.currentTarget.style.color = "var(--color-text-secondary)";
            }}
          >
            <span>⚖</span>
            <span>{ethicalIssues === null ? "run ethical check" : "re-run ethical check"}</span>
          </button>

          {ethicalIssues !== null && (
            <EthicalResults issues={ethicalIssues} />
          )}
        </div>
      )}

      {/* Timeline steps */}
      <div style={{
        flex: 1,
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-2)",
      }}>
        {steps.length === 0 && (
          <div style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "var(--space-4)",
            padding: "var(--space-12)",
            color: "var(--color-text-muted)",
            textAlign: "center",
          }}>
            <ReachyAvatar emotionId="sleepy" size={80} />
            <div>
              <p style={{ fontFamily: "var(--font-display)", fontSize: "18px", color: "var(--color-text-secondary)" }}>
                No behavior yet
              </p>
              <p style={{ fontFamily: "var(--font-mono)", fontSize: "12px", marginTop: "var(--space-2)" }}>
                Add emotions or pauses from the library →
              </p>
            </div>
          </div>
        )}

        {steps.map((step, i) => {
          const isPause = step.emotionId === "pause";
          const emotion = isPause ? null : emotionMap[step.emotionId];
          if (!isPause && !emotion) return null;
          const accent = emotion ? getColorVar(emotion.colorToken) : "var(--color-neutral-400)";
          const isActive = playing && playhead === i;

          return (
            <div key={i} style={{
              display: "flex",
              alignItems: "stretch",
              gap: "var(--space-3)",
              padding: "var(--space-3) var(--space-4)",
              background: isActive
                ? (isPause ? "var(--color-bg)" : "var(--color-accent-bg)")
                : "var(--color-surface-raised)",
              border: isPause
                ? `1.5px dashed ${isActive ? "var(--color-text-muted)" : "var(--color-border)"}`
                : `1.5px solid ${isActive ? "var(--color-accent)" : "var(--color-border)"}`,
              borderRadius: "var(--radius-md)",
              transition: "all 0.2s ease",
              position: "relative",
              overflow: "hidden",
              opacity: isPause ? 0.85 : 1,
            }}>
              {/* Step number + connector */}
              <div style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "var(--space-1)",
                flexShrink: 0,
              }}>
                <span style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "10px",
                  color: "var(--color-text-muted)",
                  width: 20,
                  textAlign: "center",
                }}>
                  {i + 1}
                </span>
                {i < steps.length - 1 && (
                  <div style={{
                    width: 2,
                    flex: 1,
                    background: "var(--color-border)",
                    borderRadius: 1,
                    minHeight: 16,
                  }} />
                )}
              </div>

              {/* Icon: pause symbol or emotion color dot */}
              {isPause ? (
                <span style={{
                  fontSize: "13px",
                  color: "var(--color-text-muted)",
                  flexShrink: 0,
                  marginTop: 1,
                  lineHeight: 1,
                }}>
                  ⏸
                </span>
              ) : (
                <div style={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  background: accent,
                  flexShrink: 0,
                  marginTop: 2,
                }} />
              )}

              {/* Content */}
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{
                    fontFamily: isPause ? "var(--font-mono)" : "var(--font-display)",
                    fontSize: isPause ? "12px" : "15px",
                    color: isPause ? "var(--color-text-muted)" : "var(--color-text-primary)",
                    letterSpacing: isPause ? "0.05em" : undefined,
                  }}>
                    {isPause ? "pause" : emotion!.label}
                  </span>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                    <input
                      type="number"
                      value={step.durationMs}
                      min={100}
                      max={30000}
                      step={100}
                      onChange={e => handleDurationChange(i, Number(e.target.value))}
                      style={{
                        width: 80,
                        fontFamily: "var(--font-mono)",
                        fontSize: "12px",
                        border: "1px solid var(--color-border)",
                        borderRadius: "var(--radius-sm)",
                        padding: "2px 6px",
                        background: "var(--color-bg)",
                        color: "var(--color-text-primary)",
                      }}
                    />
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--color-text-muted)" }}>ms</span>
                  </div>
                </div>

                <input
                  type="text"
                  placeholder={isPause ? "Why pause here? (e.g. let words land)" : "Add a note about this step's intention..."}
                  value={step.note || ""}
                  onChange={e => handleNoteChange(i, e.target.value)}
                  style={{
                    width: "100%",
                    fontFamily: "var(--font-body)",
                    fontSize: "12px",
                    border: "1px solid var(--color-border-subtle)",
                    borderRadius: "var(--radius-sm)",
                    padding: "var(--space-2) var(--space-3)",
                    background: "var(--color-bg)",
                    color: "var(--color-text-secondary)",
                  }}
                />
              </div>

              {/* Actions */}
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)", flexShrink: 0 }}>
                <ActionBtn label="↑" onClick={() => handleMoveStep(i, -1)} disabled={i === 0} />
                <ActionBtn label="↓" onClick={() => handleMoveStep(i, 1)} disabled={i === steps.length - 1} />
                <ActionBtn label="×" onClick={() => handleRemoveStep(i)} danger />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Ethical Results Panel ────────────────────────────────────────────────────

const severityConfig = {
  warning: { icon: "⚠", color: "var(--color-rose-400)", bg: "#ff4d6d18", border: "#ff4d6d40", label: "warning" },
  caution: { icon: "◆", color: "var(--color-amber-400)", bg: "#f59e0b18", border: "#f59e0b40", label: "caution" },
  info:    { icon: "○", color: "var(--color-sky-400)",   bg: "#38bdf818", border: "#38bdf840", label: "note"    },
};

function EthicalResults({ issues }: { issues: EthicalIssue[] }) {
  const warnings = issues.filter(i => i.severity === "warning").length;
  const cautions = issues.filter(i => i.severity === "caution").length;
  const infos    = issues.filter(i => i.severity === "info").length;

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      gap: "var(--space-2)",
      background: "var(--color-surface-raised)",
      border: "1.5px solid var(--color-border)",
      borderRadius: "var(--radius-md)",
      overflow: "hidden",
    }}>
      {/* Summary header */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--space-3)",
        padding: "var(--space-3) var(--space-4)",
        borderBottom: issues.length > 0 ? "1px solid var(--color-border-subtle)" : "none",
        background: "var(--color-bg)",
      }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--color-text-muted)", letterSpacing: "0.05em" }}>
          ethical review
        </span>
        <div style={{ flex: 1 }} />
        {issues.length === 0 ? (
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--color-emerald-400)" }}>
            ✓ no concerns
          </span>
        ) : (
          <div style={{ display: "flex", gap: "var(--space-2)" }}>
            {warnings > 0 && <Badge n={warnings} color="var(--color-rose-400)" />}
            {cautions > 0 && <Badge n={cautions} color="var(--color-amber-400)" />}
            {infos > 0    && <Badge n={infos}    color="var(--color-sky-400)"   />}
          </div>
        )}
      </div>

      {/* Issue list */}
      {issues.map(issue => {
        const cfg = severityConfig[issue.severity];
        return (
          <div
            key={issue.id}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-2)",
              padding: "var(--space-3) var(--space-4)",
              borderBottom: "1px solid var(--color-border-subtle)",
              background: cfg.bg,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              <span style={{ color: cfg.color, fontSize: "12px", flexShrink: 0 }}>{cfg.icon}</span>
              <span style={{
                fontFamily: "var(--font-mono)",
                fontSize: "11px",
                color: cfg.color,
                fontWeight: 600,
                flex: 1,
              }}>
                {issue.title}
              </span>
              {issue.stepIndices && issue.stepIndices.length > 0 && (
                <span style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "9px",
                  color: "var(--color-text-muted)",
                  background: "var(--color-bg)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-sm)",
                  padding: "1px 5px",
                  whiteSpace: "nowrap",
                }}>
                  {issue.stepIndices.length === 1
                    ? `step ${issue.stepIndices[0] + 1}`
                    : `steps ${issue.stepIndices.map(i => i + 1).join(", ")}`}
                </span>
              )}
            </div>
            <p style={{
              fontFamily: "var(--font-body)",
              fontSize: "11px",
              color: "var(--color-text-secondary)",
              lineHeight: 1.6,
              margin: 0,
            }}>
              {issue.detail}
            </p>
          </div>
        );
      })}
    </div>
  );
}

function Badge({ n, color }: { n: number; color: string }) {
  return (
    <span style={{
      fontFamily: "var(--font-mono)",
      fontSize: "9px",
      color,
      background: `${color}20`,
      border: `1px solid ${color}50`,
      borderRadius: "var(--radius-full)",
      padding: "1px 6px",
      whiteSpace: "nowrap",
    }}>
      {n}
    </span>
  );
}

// ─── Action Button ────────────────────────────────────────────────────────────

function ActionBtn({ label, onClick, disabled, danger }: { label: string; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: 24, height: 24,
        borderRadius: "var(--radius-sm)",
        border: "1px solid var(--color-border)",
        background: "var(--color-bg)",
        color: danger ? "var(--color-rose-400)" : disabled ? "var(--color-border)" : "var(--color-text-secondary)",
        fontSize: "12px",
        cursor: disabled ? "not-allowed" : "pointer",
        display: "flex", alignItems: "center", justifyContent: "center",
        transition: "all 0.1s",
      }}
    >
      {label}
    </button>
  );
}
