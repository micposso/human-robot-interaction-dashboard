import React from "react";

interface ReachyAvatarProps {
  emotionId?: string;
  size?: number;
  animated?: boolean;
}

// Eye expressions per emotion
const eyeExpressions: Record<string, { left: string; right: string; pupils: string }> = {
  neutral:     { left: "M 32 38 A 10 10 0 1 1 52 38 A 10 10 0 1 1 32 38", right: "M 68 38 A 10 10 0 1 1 88 38 A 10 10 0 1 1 68 38", pupils: "M42,38 a4,4 0 1,1 0,0.01 M78,38 a4,4 0 1,1 0,0.01" },
  curious:     { left: "M 32 38 A 10 10 0 1 1 52 38 A 10 10 0 1 1 32 38", right: "M 68 38 A 10 10 0 1 1 88 38 A 10 10 0 1 1 68 38", pupils: "M42,34 a4,4 0 1,1 0,0.01 M78,34 a4,4 0 1,1 0,0.01" },
  thinking:    { left: "M 33 42 A 10 8 0 1 1 53 42",                       right: "M 69 42 A 10 8 0 1 1 89 42",                       pupils: "M40,40 a3,3 0 1,1 0,0.01 M76,40 a3,3 0 1,1 0,0.01" },
  listening:   { left: "M 32 38 A 10 10 0 1 1 52 38 A 10 10 0 1 1 32 38", right: "M 68 38 A 10 10 0 1 1 88 38 A 10 10 0 1 1 68 38", pupils: "M42,38 a5,5 0 1,1 0,0.01 M78,38 a5,5 0 1,1 0,0.01" },
  recognition: { left: "M 32 34 A 10 12 0 1 1 52 34 A 10 12 0 1 1 32 34", right: "M 68 34 A 10 12 0 1 1 88 34 A 10 12 0 1 1 68 34", pupils: "M42,34 a5,5 0 1,1 0,0.01 M78,34 a5,5 0 1,1 0,0.01" },
  joy:         { left: "M 32 42 A 10 8 0 0 0 52 42",                       right: "M 68 42 A 10 8 0 0 0 88 42",                       pupils: "M42,40 a4,4 0 1,1 0,0.01 M78,40 a4,4 0 1,1 0,0.01" },
  agreeing:    { left: "M 32 38 A 10 10 0 1 1 52 38 A 10 10 0 1 1 32 38", right: "M 68 38 A 10 10 0 1 1 88 38 A 10 10 0 1 1 68 38", pupils: "M42,40 a4,4 0 1,1 0,0.01 M78,40 a4,4 0 1,1 0,0.01" },
  disagreeing: { left: "M 34 36 A 8 10 0 1 1 52 40 A 8 10 0 1 1 34 36",   right: "M 68 40 A 8 10 0 1 1 86 36 A 8 10 0 1 1 68 40",   pupils: "M42,40 a4,4 0 1,1 0,0.01 M78,40 a4,4 0 1,1 0,0.01" },
  uncertain:   { left: "M 32 38 A 10 10 0 1 1 52 38 A 10 10 0 1 1 32 38", right: "M 68 38 A 10 10 0 1 1 88 38 A 10 10 0 1 1 68 38", pupils: "M40,42 a4,4 0 1,1 0,0.01 M76,38 a4,4 0 1,1 0,0.01" },
  surprised:   { left: "M 30 34 A 12 13 0 1 1 54 34 A 12 13 0 1 1 30 34", right: "M 66 34 A 12 13 0 1 1 90 34 A 12 13 0 1 1 66 34", pupils: "M42,34 a6,6 0 1,1 0,0.01 M78,34 a6,6 0 1,1 0,0.01" },
  focused:     { left: "M 32 40 A 10 8 0 1 1 52 40 A 10 8 0 1 1 32 40",   right: "M 68 40 A 10 8 0 1 1 88 40 A 10 8 0 1 1 68 40",   pupils: "M42,40 a3,3 0 1,1 0,0.01 M78,40 a3,3 0 1,1 0,0.01" },
  sleepy:      { left: "M 32 42 A 10 6 0 1 1 52 42",                       right: "M 68 42 A 10 6 0 1 1 88 42",                       pupils: "M42,42 a3,3 0 1,1 0,0.01 M78,42 a3,3 0 1,1 0,0.01" },
};

const antennaAnimation: Record<string, string> = {
  joy: "antenna-bounce",
  surprised: "antenna-bounce",
  recognition: "antenna-bounce",
  curious: "antenna-tilt",
  thinking: "antenna-tilt",
  sleepy: "antenna-droop",
};

export default function ReachyAvatar({ emotionId = "neutral", size = 120, animated = true }: ReachyAvatarProps) {
  const expr = eyeExpressions[emotionId] || eyeExpressions.neutral;
  const antennaAnim = antennaAnimation[emotionId];

  const headTilt: Record<string, number> = {
    curious: -8,
    thinking: 6,
    uncertain: -4,
    listening: 3,
    sleepy: 12,
    surprised: -3,
  };
  const tilt = headTilt[emotionId] || 0;

  return (
    <>
      <style>{`
        @keyframes antenna-bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        @keyframes antenna-tilt {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-8deg); }
        }
        @keyframes antenna-droop {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(6deg); }
        }
        @keyframes body-breathe {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(1.015); }
        }
        @keyframes head-bob {
          0%, 100% { transform: translateY(0) rotate(${tilt}deg); }
          50% { transform: translateY(-2px) rotate(${tilt}deg); }
        }
        .reachy-head {
          transform-origin: center;
          transform: rotate(${tilt}deg);
          animation: ${animated ? "head-bob 3s ease-in-out infinite" : "none"};
          transform-box: fill-box;
        }
        .reachy-antenna {
          transform-origin: bottom center;
          animation: ${animated && antennaAnim ? `${antennaAnim} 1.2s ease-in-out infinite` : "none"};
          transform-box: fill-box;
        }
        .reachy-body {
          transform-origin: center bottom;
          animation: ${animated ? "body-breathe 4s ease-in-out infinite" : "none"};
          transform-box: fill-box;
        }
      `}</style>
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label={`Reachy Mini expressing ${emotionId}`}
      >
        {/* Body */}
        <g className="reachy-body">
          {/* Base/stand */}
          <ellipse cx="60" cy="148" rx="28" ry="7" fill="#d4cfc8" />
          {/* Neck */}
          <rect x="50" y="105" width="20" height="14" rx="4" fill="#e8e4de" />
          {/* Torso */}
          <rect x="32" y="112" width="56" height="36" rx="14" fill="#f0ece6" stroke="#ddd9d2" strokeWidth="1" />
          {/* Torso detail line */}
          <line x1="48" y1="120" x2="72" y2="120" stroke="#d4cfc8" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="44" y1="127" x2="76" y2="127" stroke="#d4cfc8" strokeWidth="1" strokeLinecap="round" />
          {/* Logo dot */}
          <circle cx="60" cy="136" r="3" fill="#d4820a" opacity="0.7" />
        </g>

        {/* Antennas */}
        <g className="reachy-antenna">
          <line x1="44" y1="28" x2="36" y2="8" stroke="#c8c4be" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="36" cy="7" r="4" fill="#e8a820" />
        </g>
        <g className="reachy-antenna" style={{ animationDelay: "0.15s" }}>
          <line x1="76" y1="28" x2="84" y2="8" stroke="#c8c4be" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="84" cy="7" r="4" fill="#e8a820" />
        </g>

        {/* Head */}
        <g className="reachy-head">
          {/* Head shape */}
          <rect x="22" y="22" width="76" height="84" rx="28" fill="#f5f2ec" stroke="#e2ddd6" strokeWidth="1.5" />
          {/* Head highlight */}
          <ellipse cx="46" cy="30" rx="12" ry="6" fill="white" opacity="0.5" transform="rotate(-10, 46, 30)" />

          {/* Eyes — left */}
          <path
            d={expr.left}
            fill="#1a1714"
            style={{ transition: "d 0.3s ease" }}
          />
          {/* Eyes — right */}
          <path
            d={expr.right}
            fill="#1a1714"
            style={{ transition: "d 0.3s ease" }}
          />
          {/* Pupils */}
          <path
            d={expr.pupils}
            fill="white"
            opacity="0.5"
            style={{ transition: "d 0.3s ease" }}
          />

          {/* Cheek blush for joy/recognition */}
          {(emotionId === "joy" || emotionId === "recognition") && (
            <>
              <ellipse cx="34" cy="52" rx="8" ry="5" fill="#f5a0a0" opacity="0.25" />
              <ellipse cx="86" cy="52" rx="8" ry="5" fill="#f5a0a0" opacity="0.25" />
            </>
          )}
        </g>
      </svg>
    </>
  );
}
