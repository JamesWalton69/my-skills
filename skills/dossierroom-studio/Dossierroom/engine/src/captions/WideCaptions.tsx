import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { INK } from "../theme";

type Word = { text: string; start: number; end: number };

export const WideCaptions: React.FC<{ words?: Word[] }> = ({ words = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Group words into 3-word phrases (breaking earlier if pause > 0.35s)
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    if (cur.length >= 3 || (cur.length > 0 && w.start - cur[cur.length - 1].end > 0.35)) {
      chunks.push(cur);
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length) chunks.push(cur);

  const active = chunks.find((c, i) => {
    const start = c[0].start;
    const end = chunks[i + 1] ? Math.min(c[c.length - 1].end + 0.5, chunks[i + 1][0].start) : c[c.length - 1].end + 0.5;
    return t >= start && t <= end;
  });
  if (!active) return null;

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 56, pointerEvents: "none" }}>
      <div style={{
        fontFamily: "'Archivo Black', Impact, 'Arial Black', sans-serif",
        fontSize: 58,
        fontWeight: 900,
        letterSpacing: -0.5,
        textAlign: "center",
        padding: "8px 26px",
        WebkitTextStroke: `12px ${INK}`,
        paintOrder: "stroke fill",
        textShadow: "0 4px 14px rgba(0,0,0,0.65)",
      }}>
        {active.map((w, idx) => {
          const lit = t >= w.start && t <= w.end + 0.12;
          return (
            <span key={idx} style={{ color: lit ? "#ffe042" : "#ffffff", marginRight: idx < active.length - 1 ? 14 : 0 }}>
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
