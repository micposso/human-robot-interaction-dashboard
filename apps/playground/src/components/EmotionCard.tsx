import React from "react";
import type { EmotionToken } from "reachy-mini-emotions";
import { soundCatalog, playSound } from "../utils/emotionSounds";

interface EmotionCardProps {
  emotion: EmotionToken;
  isSelected?: boolean;
  onAdd?: (emotion: EmotionToken) => void;
  compact?: boolean;
  assignedSoundId?: string;
  onSoundChange?: (emotionId: string, soundId: string) => void;
}

const colorVarMap: Record<string, string> = {
  "neutral-400": "var(--color-neutral-400)",
  "neutral-300": "var(--color-neutral-300)",
  "amber-300": "var(--color-amber-300)",
  "amber-400": "var(--color-amber-400)",
  "amber-500": "var(--color-amber-500)",
  "sky-400": "var(--color-sky-400)",
  "sky-600": "var(--color-sky-600)",
  "emerald-400": "var(--color-emerald-400)",
  "rose-400": "var(--color-rose-400)",
  "violet-400": "var(--color-violet-400)",
  "orange-400": "var(--color-orange-400)",
};

export function getColorVar(token: string): string {
  return colorVarMap[token] || "var(--color-neutral-400)";
}

export default function EmotionCard({ emotion, isSelected, onAdd, compact, assignedSoundId, onSoundChange }: EmotionCardProps) {
  const accent = getColorVar(emotion.colorToken);

  if (compact) {
    return (
      <button
        onClick={() => onAdd?.(emotion)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--space-2)",
          padding: "var(--space-2) var(--space-3)",
          background: isSelected ? "var(--color-accent-bg)" : "var(--color-surface-raised)",
          border: `1.5px solid ${isSelected ? "var(--color-accent)" : "var(--color-border)"}`,
          borderRadius: "var(--radius-full)",
          cursor: "pointer",
          transition: "all 0.15s ease",
          fontFamily: "var(--font-mono)",
          fontSize: "12px",
          color: "var(--color-text-primary)",
          whiteSpace: "nowrap",
        }}
      >
        <span style={{
          width: 10, height: 10, borderRadius: "50%",
          background: accent, flexShrink: 0,
        }} />
        {emotion.label}
      </button>
    );
  }

  return (
    <div
      style={{
        background: "var(--color-surface-raised)",
        border: `1.5px solid ${isSelected ? accent : "var(--color-border)"}`,
        borderRadius: "var(--radius-lg)",
        padding: "var(--space-5)",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-3)",
        boxShadow: isSelected ? `0 0 0 3px ${accent}22` : "var(--shadow-sm)",
        transition: "all 0.2s ease",
        cursor: onAdd ? "pointer" : "default",
        position: "relative",
        overflow: "hidden",
      }}
      onClick={() => onAdd?.(emotion)}
    >
      {/* Color stripe */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 3,
        background: accent,
        borderRadius: "var(--radius-lg) var(--radius-lg) 0 0",
      }} />

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginTop: "var(--space-1)" }}>
        <div>
          <div style={{
            fontFamily: "var(--font-display)",
            fontSize: "18px",
            color: "var(--color-text-primary)",
            lineHeight: 1.2,
          }}>
            {emotion.label}
          </div>
          <div style={{
            fontFamily: "var(--font-mono)",
            fontSize: "11px",
            color: "var(--color-text-muted)",
            marginTop: "2px",
          }}>
            .{emotion.id}
          </div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-1)", flexWrap: "wrap", justifyContent: "flex-end" }}>
          <Tag label={emotion.intensity} color={accent} />
          <Tag label={emotion.socialSignal} />
        </div>
      </div>

      {/* Description */}
      <p style={{
        fontSize: "13px",
        color: "var(--color-text-secondary)",
        lineHeight: 1.6,
        fontFamily: "var(--font-body)",
      }}>
        {emotion.description}
      </p>

      {/* Context tags */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-1)" }}>
        {emotion.contextTags.map(tag => (
          <span key={tag} style={{
            fontFamily: "var(--font-mono)",
            fontSize: "10px",
            padding: "2px 8px",
            background: "var(--color-bg)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-full)",
            color: "var(--color-text-muted)",
          }}>
            {tag}
          </span>
        ))}
      </div>

      {/* Duration */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        paddingTop: "var(--space-2)",
        borderTop: "1px solid var(--color-border-subtle)",
      }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--color-text-muted)" }}>
          default duration
        </span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--color-text-primary)" }}>
          {emotion.defaultDurationMs}ms
        </span>
      </div>

      {/* Sound picker */}
      {onSoundChange && (
        <div
          onClick={e => e.stopPropagation()}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--space-2)",
            paddingTop: "var(--space-2)",
            borderTop: "1px solid var(--color-border-subtle)",
          }}
        >
          <span style={{
            fontFamily: "var(--font-mono)",
            fontSize: "10px",
            color: "var(--color-text-muted)",
            flexShrink: 0,
          }}>
            ♪ sound
          </span>
          <select
            value={assignedSoundId ?? ""}
            onChange={e => onSoundChange(emotion.id, e.target.value)}
            style={{
              flex: 1,
              fontFamily: "var(--font-mono)",
              fontSize: "11px",
              background: "var(--color-bg)",
              color: "var(--color-text-primary)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-sm)",
              padding: "2px 4px",
              cursor: "pointer",
              minWidth: 0,
            }}
          >
            {soundCatalog.map(s => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
          <button
            onClick={() => assignedSoundId && playSound(assignedSoundId)}
            title="Preview sound"
            style={{
              width: 22, height: 22,
              borderRadius: "50%",
              border: "1px solid var(--color-border)",
              background: "var(--color-bg)",
              color: accent,
              fontSize: "10px",
              cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}
          >
            ▶
          </button>
        </div>
      )}

      {/* Add button */}
      {onAdd && (
        <button
          style={{
            background: accent,
            color: "white",
            border: "none",
            borderRadius: "var(--radius-md)",
            padding: "var(--space-2) var(--space-4)",
            fontFamily: "var(--font-mono)",
            fontSize: "12px",
            cursor: "pointer",
            transition: "opacity 0.15s",
            alignSelf: "flex-start",
          }}
          onMouseEnter={e => (e.currentTarget.style.opacity = "0.85")}
          onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
          onClick={e => { e.stopPropagation(); onAdd(emotion); }}
        >
          + add to timeline
        </button>
      )}
    </div>
  );
}

function Tag({ label, color }: { label: string; color?: string }) {
  return (
    <span style={{
      fontFamily: "var(--font-mono)",
      fontSize: "10px",
      padding: "2px 8px",
      background: color ? `${color}18` : "var(--color-bg)",
      border: `1px solid ${color || "var(--color-border)"}`,
      borderRadius: "var(--radius-full)",
      color: color || "var(--color-text-muted)",
      whiteSpace: "nowrap",
    }}>
      {label}
    </span>
  );
}
