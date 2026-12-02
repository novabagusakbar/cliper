import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BOUNDARIES } from "../timeline";
import { C } from "../theme";

/** Sapuan cahaya emerald-emas di setiap batas scene (menutupi potongan antarscene). */
export const SceneTransitions: React.FC = () => {
  const f = useCurrentFrame();
  const b = BOUNDARIES.find((x) => Math.abs(f - x) <= 12);
  if (b === undefined) return null;
  const t = (f - b + 12) / 24; // 0..1
  const flash = interpolate(f - b, [-6, 0, 8], [0, 0.85, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const x = interpolate(t, [0, 1], [-1300, 1300]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 540 - 700 + x,
          top: -400,
          width: 1400,
          height: 2700,
          transform: "rotate(18deg)",
          background: `linear-gradient(90deg, transparent 0%, rgba(16,185,129,0.0) 25%, rgba(110,231,183,0.55) 44%, rgba(255,255,255,0.95) 50%, rgba(229,185,78,0.6) 56%, rgba(16,185,129,0.0) 75%, transparent 100%)`,
          filter: "blur(30px)",
          mixBlendMode: "screen",
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(255,255,255,0.9), ${C.mint}55 40%, transparent 75%)`, opacity: flash }} />
    </AbsoluteFill>
  );
};

/** Pembungkus scene: masuk (zoom-in dari blur) dan keluar (zoom + blur) yang halus. */
export const SceneWrap: React.FC<{ dur: number; children: React.ReactNode; enter?: boolean; exit?: boolean }> = ({
  dur,
  children,
  enter = true,
  exit = true,
}) => {
  const f = useCurrentFrame();
  const i = enter ? interpolate(f, [0, 14], [0, 1], { extrapolateRight: "clamp" }) : 1;
  const o = exit ? interpolate(f, [dur - 12, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const scale = (enter ? interpolate(i, [0, 1], [1.08, 1]) : 1) * (exit ? interpolate(o, [0, 1], [1.12, 1]) : 1);
  const blur = (1 - i) * 14 + (1 - o) * 18;
  return (
    <AbsoluteFill style={{ opacity: Math.min(i * 1.4, 1) * Math.min(o * 1.6, 1), transform: `scale(${scale})`, filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};
