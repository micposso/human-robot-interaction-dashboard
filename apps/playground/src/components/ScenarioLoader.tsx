import React, { useState } from "react";
import { scenarios } from "reachy-mini-emotions";
import type { BehaviorSequence } from "reachy-mini-emotions";

interface ScenarioLoaderProps {
  onLoad: (scenario: BehaviorSequence) => void;
}

export default function ScenarioLoader({ onLoad }: ScenarioLoaderProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      <div style={{
        display: "flex",
        alignItems: "baseline",
        justifyContent: "space-between",
      }}>
        <h2 style={{
          fontFamily: "var(--font-display)",
          fontSize: "20px",
          color: "var(--color-text-primary)",
        }}>
          Pre-loaded Scenarios
        </h2>
        <span style={{
          fontFamily: "var(--font-mono)",
          fontSize: "10px",
          color: "var(--color-text-muted)",
        }}>
          eldercare / companionship
        </span>
      </div>

      <p style={{
        fontSize: "13px",
        color: "var(--color-text-secondary)",
        lineHeight: 1.6,
      }}>
        Load a scenario to see a pre-designed behavior sequence. Study it, critique it, then build your own.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
        {scenarios.map(scenario => (
          <div
            key={scenario.id}
            style={{
              background: "var(--color-surface-raised)",
              border: `1.5px solid ${expanded === scenario.id ? "var(--color-accent)" : "var(--color-border)"}`,
              borderRadius: "var(--radius-lg)",
              overflow: "hidden",
              transition: "border-color 0.2s",
            }}
          >
            {/* Header */}
            <button
              onClick={() => setExpanded(expanded === scenario.id ? null : scenario.id)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "var(--space-4) var(--space-5)",
                cursor: "pointer",
                background: "none",
                border: "none",
                textAlign: "left",
                gap: "var(--space-3)",
              }}
            >
              <div>
                <div style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "16px",
                  color: "var(--color-text-primary)",
                }}>
                  {scenario.label}
                </div>
                <div style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "12px",
                  color: "var(--color-text-muted)",
                  marginTop: 2,
                }}>
                  {scenario.steps.length} steps · {(scenario.steps.reduce((s, step) => s + step.durationMs, 0) / 1000).toFixed(1)}s
                </div>
              </div>
              <span style={{
                fontFamily: "var(--font-mono)",
                fontSize: "14px",
                color: "var(--color-text-muted)",
                transform: expanded === scenario.id ? "rotate(180deg)" : "none",
                transition: "transform 0.2s",
              }}>
                ▾
              </span>
            </button>

            {/* Expanded */}
            {expanded === scenario.id && (
              <div style={{
                padding: "0 var(--space-5) var(--space-5)",
                display: "flex",
                flexDirection: "column",
                gap: "var(--space-4)",
                borderTop: "1px solid var(--color-border-subtle)",
                paddingTop: "var(--space-4)",
              }}>
                {/* Scenario context */}
                <div style={{
                  background: "var(--color-bg)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-md)",
                  padding: "var(--space-4)",
                }}>
                  <span style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "10px",
                    color: "var(--color-accent)",
                    display: "block",
                    marginBottom: "var(--space-2)",
                  }}>
                    scenario context
                  </span>
                  <p style={{
                    fontSize: "13px",
                    color: "var(--color-text-secondary)",
                    lineHeight: 1.6,
                    fontStyle: "italic",
                  }}>
                    {scenario.scenario}
                  </p>
                </div>

                {/* Step preview */}
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                  {scenario.steps.map((step, i) => (
                    <div key={i} style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-3)",
                      fontSize: "12px",
                    }}>
                      <span style={{
                        fontFamily: "var(--font-mono)",
                        color: "var(--color-text-muted)",
                        width: 16,
                        textAlign: "right",
                        flexShrink: 0,
                      }}>
                        {i + 1}
                      </span>
                      <span style={{
                        fontFamily: "var(--font-display)",
                        fontSize: "14px",
                        color: "var(--color-text-primary)",
                        minWidth: 90,
                      }}>
                        {step.emotionId}
                      </span>
                      <span style={{
                        fontFamily: "var(--font-mono)",
                        color: "var(--color-text-muted)",
                        fontSize: "11px",
                        minWidth: 60,
                      }}>
                        {step.durationMs}ms
                      </span>
                      {step.note && (
                        <span style={{
                          color: "var(--color-text-secondary)",
                          fontStyle: "italic",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}>
                          {step.note}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => onLoad(scenario)}
                  style={{
                    background: "var(--color-accent)",
                    color: "white",
                    border: "none",
                    borderRadius: "var(--radius-md)",
                    padding: "var(--space-3) var(--space-5)",
                    fontFamily: "var(--font-mono)",
                    fontSize: "13px",
                    cursor: "pointer",
                    alignSelf: "flex-start",
                    transition: "opacity 0.15s",
                  }}
                  onMouseEnter={e => (e.currentTarget.style.opacity = "0.85")}
                  onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
                >
                  Load into timeline →
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
