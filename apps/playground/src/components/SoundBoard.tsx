import React, { useState } from "react";
import type { EmotionToken } from "reachy-mini-emotions";
import { soundCatalog, playSound } from "../utils/emotionSounds";
import { getColorVar } from "./EmotionCard";

interface SoundBoardProps {
  soundAssignments: Record<string, string>; // emotionId → soundId
  emotions: EmotionToken[];
}

const categoryLabel: Record<string, string> = {
  rising:   "Rising",
  falling:  "Falling",
  steady:   "Steady",
  rhythmic: "Rhythmic",
  sharp:    "Sharp",
  wavering: "Wavering",
};

const categoryColor: Record<string, string> = {
  rising:   "var(--color-sky-400)",
  falling:  "var(--color-violet-400)",
  steady:   "var(--color-emerald-400)",
  rhythmic: "var(--color-amber-400)",
  sharp:    "var(--color-rose-400)",
  wavering: "var(--color-orange-400)",
};

export default function SoundBoard({ soundAssignments, emotions }: SoundBoardProps) {
  const [playing, setPlaying] = useState<string | null>(null);

  function handlePreview(soundId: string) {
    setPlaying(soundId);
    playSound(soundId);
    // clear the "playing" indicator after a short time
    setTimeout(() => setPlaying(p => p === soundId ? null : p), 700);
  }

  // Build reverse map: soundId → emotions assigned to it
  const emotionsBySoundId: Record<string, EmotionToken[]> = {};
  for (const emotion of emotions) {
    const sid = soundAssignments[emotion.id];
    if (!sid) continue;
    if (!emotionsBySoundId[sid]) emotionsBySoundId[sid] = [];
    emotionsBySoundId[sid].push(emotion);
  }

  return (
    <div style={{
      borderTop: "1.5px solid var(--color-border)",
      background: "var(--color-surface)",
      padding: "var(--space-4) var(--space-6)",
      flexShrink: 0,
    }}>
      {/* Header */}
      <div style={{
        display: "flex",
        alignItems: "baseline",
        gap: "var(--space-3)",
        marginBottom: "var(--space-3)",
      }}>
        <span style={{
          fontFamily: "var(--font-display)",
          fontSize: "15px",
          color: "var(--color-text-primary)",
        }}>
          Sound Library
        </span>
        <span style={{
          fontFamily: "var(--font-mono)",
          fontSize: "10px",
          color: "var(--color-text-muted)",
        }}>
          {soundCatalog.length} sounds · click ▶ to preview
        </span>
      </div>

      {/* Sound grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(148px, 1fr))",
        gap: "var(--space-2)",
      }}>
        {soundCatalog.map(sound => {
          const isPlaying = playing === sound.id;
          const assignedEmotions = emotionsBySoundId[sound.id] ?? [];
          const catColor = categoryColor[sound.category] ?? "var(--color-neutral-400)";

          return (
            <div
              key={sound.id}
              style={{
                background: isPlaying ? "var(--color-accent-bg)" : "var(--color-surface-raised)",
                border: `1.5px solid ${isPlaying ? "var(--color-accent)" : "var(--color-border)"}`,
                borderRadius: "var(--radius-md)",
                padding: "var(--space-3)",
                display: "flex",
                flexDirection: "column",
                gap: "var(--space-2)",
                transition: "all 0.15s",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {/* Category stripe */}
              <div style={{
                position: "absolute",
                top: 0, left: 0, right: 0,
                height: 2,
                background: catColor,
              }} />

              {/* Name + preview button */}
              <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "var(--space-2)",
                marginTop: "var(--space-1)",
              }}>
                <span style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "11px",
                  color: "var(--color-text-primary)",
                  fontWeight: 500,
                  lineHeight: 1.3,
                }}>
                  {sound.label}
                </span>
                <button
                  onClick={() => handlePreview(sound.id)}
                  title={`Preview: ${sound.label}`}
                  style={{
                    width: 22, height: 22,
                    borderRadius: "50%",
                    border: "none",
                    background: isPlaying ? "var(--color-accent)" : catColor,
                    color: "white",
                    fontSize: "9px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    transition: "all 0.15s",
                    transform: isPlaying ? "scale(1.15)" : "scale(1)",
                  }}
                >
                  {isPlaying ? "♪" : "▶"}
                </button>
              </div>

              {/* Description */}
              <p style={{
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                color: "var(--color-text-muted)",
                lineHeight: 1.4,
                margin: 0,
              }}>
                {sound.description}
              </p>

              {/* Category tag + assigned emotion dots */}
              <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "var(--space-1)",
              }}>
                <span style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "9px",
                  color: catColor,
                  padding: "1px 5px",
                  background: `${catColor}18`,
                  border: `1px solid ${catColor}40`,
                  borderRadius: "var(--radius-full)",
                  whiteSpace: "nowrap",
                }}>
                  {categoryLabel[sound.category]}
                </span>

                {assignedEmotions.length > 0 && (
                  <div style={{
                    display: "flex",
                    gap: 2,
                    flexWrap: "wrap",
                    justifyContent: "flex-end",
                  }}>
                    {assignedEmotions.map(e => (
                      <div
                        key={e.id}
                        title={e.label}
                        style={{
                          width: 8, height: 8,
                          borderRadius: "50%",
                          background: getColorVar(e.colorToken),
                          flexShrink: 0,
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
