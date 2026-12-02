import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SUBTITLES } from "../timeline";
import { C, FONT } from "../theme";

/** Subtitle sinkron dengan narasi; posisi di zona aman 9:16 (di atas area UI platform). */
export const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const cur = SUBTITLES.find((s) => f >= s.from && f < s.to);
  if (!cur) return null;
  const local = f - cur.from;
  const left = cur.to - f;
  const o = Math.min(interpolate(local, [0, 5], [0, 1], { extrapolateRight: "clamp" }), interpolate(left, [0, 4], [0, 1], { extrapolateRight: "clamp" }));
  const y = interpolate(local, [0, 7], [14, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 330 }}>
      <div
        style={{
          opacity: o,
          transform: `translateY(${y}px)`,
          maxWidth: 940,
          padding: "16px 34px 18px",
          borderRadius: 22,
          background: "rgba(2, 26, 20, 0.72)",
          border: "1.5px solid rgba(110, 231, 183, 0.28)",
          boxShadow: "0 10px 40px rgba(0,0,0,0.35)",
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 46,
          lineHeight: 1.25,
          color: C.white,
          textAlign: "center",
          textShadow: "0 2px 8px rgba(0,0,0,0.5)",
        }}
      >
        {cur.teks}
      </div>
    </AbsoluteFill>
  );
};
