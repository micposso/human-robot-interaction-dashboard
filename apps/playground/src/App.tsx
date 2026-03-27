import React, { useState } from "react";
import { emotions } from "reachy-mini-emotions";
import type { BehaviorStep, EmotionToken, BehaviorSequence } from "reachy-mini-emotions";
import EmotionCard from "./components/EmotionCard";
import BehaviorTimeline from "./components/BehaviorTimeline";
import ReachyAvatar from "./components/ReachyAvatar";
import ScenarioLoader from "./components/ScenarioLoader";
import SoundBoard from "./components/SoundBoard";
import { defaultSoundAssignments } from "./utils/emotionSounds";

type Panel = "library" | "scenarios";

export default function App() {
  const [steps, setSteps] = useState<BehaviorStep[]>([]);
  const [activeEmotion, setActiveEmotion] = useState("neutral");
  const [panel, setPanel] = useState<Panel>("library");
  const [search, setSearch] = useState("");
  const [soundAssignments, setSoundAssignments] = useState<Record<string, string>>(
    { ...defaultSoundAssignments }
  );
  const [pauseDuration, setPauseDuration] = useState(1500);

  const handleSoundChange = (emotionId: string, soundId: string) => {
    setSoundAssignments(prev => ({ ...prev, [emotionId]: soundId }));
  };

  const handleAddPause = () => {
    setSteps(prev => [...prev, { emotionId: "pause", durationMs: pauseDuration, note: "" }]);
  };

  const handleAddEmotion = (emotion: EmotionToken) => {
    setSteps(prev => [...prev, {
      emotionId: emotion.id,
      durationMs: emotion.defaultDurationMs,
      note: "",
    }]);
  };

  const handleLoadScenario = (scenario: BehaviorSequence) => {
    setSteps(scenario.steps);
    setPanel("library");
  };

  const filteredEmotions = emotions.filter(e =>
    search === "" ||
    e.label.toLowerCase().includes(search.toLowerCase()) ||
    e.id.toLowerCase().includes(search.toLowerCase()) ||
    e.socialSignal.toLowerCase().includes(search.toLowerCase()) ||
    e.contextTags.some(t => t.includes(search.toLowerCase()))
  );

  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "280px 1fr 360px",
      gridTemplateRows: "auto 1fr",
      height: "100vh",
      overflow: "hidden",
    }}>

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header style={{
        gridColumn: "1 / -1",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "var(--space-4) var(--space-8)",
        background: "var(--color-surface-raised)",
        borderBottom: "1.5px solid var(--color-border)",
        boxShadow: "var(--shadow-sm)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)" }}>
          <ReachyAvatar emotionId={activeEmotion} size={44} animated />
          <div>
            <h1 style={{
              fontFamily: "var(--font-display)",
              fontSize: "22px",
              color: "var(--color-text-primary)",
              lineHeight: 1,
            }}>
              Reachy Mini
            </h1>
            <p style={{
              fontFamily: "var(--font-mono)",
              fontSize: "11px",
              color: "var(--color-accent)",
              marginTop: 2,
            }}>
              Behavior Composer · Design System
            </p>
          </div>
        </div>

        {/* Live emotion state */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--space-3)",
          padding: "var(--space-2) var(--space-4)",
          background: "var(--color-bg)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-full)",
        }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--color-text-muted)" }}>
            current state
          </span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--color-text-primary)" }}>
            .{activeEmotion}
          </span>
        </div>

        <div style={{
          fontFamily: "var(--font-mono)",
          fontSize: "11px",
          color: "var(--color-text-muted)",
          textAlign: "right",
          lineHeight: 1.6,
        }}>
          <div>reachy-mini-emotions v1.0.0</div>
          <div style={{ color: "var(--color-accent)" }}>Eldercare / Companionship context</div>
        </div>
      </header>

      {/* ── Left Panel — Emotion Library / Scenarios ───────────────────── */}
      <aside style={{
        gridRow: 2,
        gridColumn: 1,
        display: "flex",
        flexDirection: "column",
        borderRight: "1.5px solid var(--color-border)",
        background: "var(--color-surface)",
        overflow: "hidden",
      }}>
        {/* Panel tabs */}
        <div style={{
          display: "flex",
          borderBottom: "1.5px solid var(--color-border)",
          flexShrink: 0,
        }}>
          {(["library", "scenarios"] as Panel[]).map(p => (
            <button
              key={p}
              onClick={() => setPanel(p)}
              style={{
                flex: 1,
                padding: "var(--space-3) var(--space-4)",
                fontFamily: "var(--font-mono)",
                fontSize: "11px",
                color: panel === p ? "var(--color-accent)" : "var(--color-text-muted)",
                background: panel === p ? "var(--color-accent-bg)" : "transparent",
                cursor: "pointer",
                borderTop: "none",
                borderLeft: "none",
                borderRight: "none",
                borderBottom: panel === p ? `2px solid var(--color-accent)` : "2px solid transparent",
                transition: "all 0.15s",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
              }}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Search (library only) */}
        {panel === "library" && (
          <div style={{ padding: "var(--space-4)", borderBottom: "1px solid var(--color-border-subtle)", flexShrink: 0 }}>
            <input
              type="text"
              placeholder="Search emotions..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: "100%",
                fontFamily: "var(--font-mono)",
                fontSize: "12px",
                border: "1.5px solid var(--color-border)",
                borderRadius: "var(--radius-md)",
                padding: "var(--space-2) var(--space-3)",
                background: "var(--color-surface-raised)",
                color: "var(--color-text-primary)",
                outline: "none",
              }}
            />
          </div>
        )}

        {/* Panel content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "var(--space-4)" }}>
          {panel === "library" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              <p style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--color-text-muted)" }}>
                {filteredEmotions.length} emotion{filteredEmotions.length !== 1 ? "s" : ""}
              </p>

              {/* Pause card */}
              {search === "" && (
                <div style={{
                  background: "var(--color-surface-raised)",
                  border: "1.5px dashed var(--color-border)",
                  borderRadius: "var(--radius-lg)",
                  padding: "var(--space-4) var(--space-5)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "var(--space-3)",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                    <span style={{ fontSize: "20px", lineHeight: 1 }}>⏸</span>
                    <div>
                      <div style={{
                        fontFamily: "var(--font-display)",
                        fontSize: "16px",
                        color: "var(--color-text-primary)",
                        lineHeight: 1.2,
                      }}>
                        Pause
                      </div>
                      <div style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "10px",
                        color: "var(--color-text-muted)",
                        marginTop: 2,
                      }}>
                        .pause
                      </div>
                    </div>
                  </div>

                  <p style={{
                    fontSize: "12px",
                    color: "var(--color-text-secondary)",
                    lineHeight: 1.6,
                    fontFamily: "var(--font-body)",
                    margin: 0,
                  }}>
                    A silent gap — robot idles in neutral while the sequence waits. Use pauses to let moments land.
                  </p>

                  {/* Duration control */}
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--space-3)",
                    paddingTop: "var(--space-2)",
                    borderTop: "1px solid var(--color-border-subtle)",
                  }}>
                    <span style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "10px",
                      color: "var(--color-text-muted)",
                      flexShrink: 0,
                    }}>
                      default
                    </span>
                    <input
                      type="range"
                      min={500}
                      max={10000}
                      step={500}
                      value={pauseDuration}
                      onChange={e => setPauseDuration(Number(e.target.value))}
                      style={{ flex: 1, accentColor: "var(--color-accent)", cursor: "pointer" }}
                    />
                    <span style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "11px",
                      color: "var(--color-text-primary)",
                      minWidth: 52,
                      textAlign: "right",
                    }}>
                      {(pauseDuration / 1000).toFixed(1)}s
                    </span>
                  </div>

                  <button
                    onClick={handleAddPause}
                    style={{
                      background: "transparent",
                      color: "var(--color-text-secondary)",
                      border: "1.5px dashed var(--color-border)",
                      borderRadius: "var(--radius-md)",
                      padding: "var(--space-2) var(--space-4)",
                      fontFamily: "var(--font-mono)",
                      fontSize: "12px",
                      cursor: "pointer",
                      alignSelf: "flex-start",
                      transition: "all 0.15s",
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
                    + add pause
                  </button>
                </div>
              )}

              {filteredEmotions.map(emotion => (
                <EmotionCard
                  key={emotion.id}
                  emotion={emotion}
                  onAdd={handleAddEmotion}
                  assignedSoundId={soundAssignments[emotion.id]}
                  onSoundChange={handleSoundChange}
                />
              ))}
            </div>
          ) : (
            <ScenarioLoader onLoad={handleLoadScenario} />
          )}
        </div>
      </aside>

      {/* ── Center — Robot Preview + Sound Board ───────────────────────── */}
      <main style={{
        gridRow: 2,
        gridColumn: 2,
        display: "flex",
        flexDirection: "column",
        background: "var(--color-bg)",
        position: "relative",
        overflowY: "auto",
      }}>
        {/* Background grid — tiles the full scrollable content area */}
        <div style={{
          position: "absolute",
          inset: 0,
          minHeight: "100%",
          backgroundImage: `
            linear-gradient(var(--color-border-subtle) 1px, transparent 1px),
            linear-gradient(90deg, var(--color-border-subtle) 1px, transparent 1px)
          `,
          backgroundSize: "32px 32px",
          opacity: 0.6,
          pointerEvents: "none",
          zIndex: 0,
        }} />

        {/* Robot stage — min-height so it visually fills the viewport */}
        <div style={{
          position: "relative",
          zIndex: 1,
          minHeight: "60vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "var(--space-8) var(--space-6) var(--space-4)",
          gap: "var(--space-6)",
        }}>
          {/* Glow ring behind robot */}
          <div style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <div style={{
              position: "absolute",
              width: 200,
              height: 200,
              borderRadius: "50%",
              background: "radial-gradient(circle, var(--color-accent-light) 0%, transparent 70%)",
              opacity: 0.25,
              animation: "pulse 3s ease-in-out infinite",
            }} />
            <style>{`
              @keyframes pulse {
                0%, 100% { transform: scale(1); opacity: 0.2; }
                50% { transform: scale(1.1); opacity: 0.35; }
              }
            `}</style>
            <ReachyAvatar emotionId={activeEmotion} size={180} animated />
          </div>

          {/* State label */}
          <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "var(--space-2)",
          }}>
            <div style={{
              fontFamily: "var(--font-display)",
              fontSize: "32px",
              color: "var(--color-text-primary)",
              lineHeight: 1,
              textAlign: "center",
            }}>
              {emotions.find(e => e.id === activeEmotion)?.label || "Neutral"}
            </div>
            <div style={{
              fontFamily: "var(--font-mono)",
              fontSize: "13px",
              color: "var(--color-text-muted)",
            }}>
              .{activeEmotion}
            </div>
            <div style={{
              fontFamily: "var(--font-body)",
              fontSize: "13px",
              color: "var(--color-text-secondary)",
              maxWidth: 300,
              textAlign: "center",
              lineHeight: 1.5,
              marginTop: "var(--space-2)",
            }}>
              {emotions.find(e => e.id === activeEmotion)?.description}
            </div>
          </div>

          {/* Quick-add pills */}
          <div style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "var(--space-2)",
            justifyContent: "center",
            maxWidth: 480,
          }}>
            {emotions.map(e => (
              <EmotionCard key={e.id} emotion={e} compact onAdd={handleAddEmotion} />
            ))}
          </div>
        </div>

        {/* Sound Board — full height, no cropping */}
        <div style={{ position: "relative", zIndex: 1 }}>
          <SoundBoard soundAssignments={soundAssignments} emotions={emotions} />
        </div>
      </main>

      {/* ── Right Panel — Timeline ─────────────────────────────────────── */}
      <aside style={{
        gridRow: 2,
        gridColumn: 3,
        display: "flex",
        flexDirection: "column",
        borderLeft: "1.5px solid var(--color-border)",
        background: "var(--color-surface)",
        overflow: "hidden",
      }}>
        <div style={{
          padding: "var(--space-5) var(--space-5) var(--space-4)",
          borderBottom: "1.5px solid var(--color-border)",
          flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
            <h2 style={{
              fontFamily: "var(--font-display)",
              fontSize: "20px",
            }}>
              Behavior Timeline
            </h2>
            {steps.length > 0 && (
              <button
                onClick={() => setSteps([])}
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "11px",
                  color: "var(--color-text-muted)",
                  cursor: "pointer",
                  background: "none",
                  border: "none",
                  padding: 0,
                }}
              >
                clear all
              </button>
            )}
          </div>
          <p style={{
            fontFamily: "var(--font-mono)",
            fontSize: "11px",
            color: "var(--color-text-muted)",
            marginTop: "var(--space-1)",
          }}>
            compose · validate · annotate
          </p>
        </div>

        <div style={{ flex: 1, overflow: "hidden", padding: "var(--space-4)" }}>
          <BehaviorTimeline
            steps={steps}
            onStepsChange={setSteps}
            onActiveEmotion={setActiveEmotion}
            soundAssignments={soundAssignments}
          />
        </div>
      </aside>
    </div>
  );
}
