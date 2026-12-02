import React from "react";
import { Img, staticFile } from "remotion";
import { C, FONT, goldText } from "../theme";

/** Logo asli HadirFlow (berkas public/images/logo-hadirflow.png, 217x256). */
export const LogoMark: React.FC<{ height: number; glow?: number; style?: React.CSSProperties }> = ({ height, glow = 0, style }) => (
  <Img
    src={staticFile("images/logo-hadirflow.png")}
    style={{
      height,
      width: (height * 217) / 256,
      filter: glow > 0 ? `drop-shadow(0 0 ${glow}px rgba(110,231,183,0.75)) drop-shadow(0 0 ${glow * 2}px rgba(16,185,129,0.45))` : undefined,
      ...style,
    }}
  />
);

/** Tulisan merek "HADIRFLOW" + "AI AGENT". `reveal` 0..1 untuk animasi per huruf. */
export const Wordmark: React.FC<{ size: number; reveal?: number; sub?: boolean; subReveal?: number; color?: string }> = ({
  size,
  reveal = 1,
  sub = true,
  subReveal = 1,
  color = C.white,
}) => {
  const letters = "HADIRFLOW".split("");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontFamily: FONT }}>
      <div style={{ display: "flex", fontWeight: 800, fontSize: size, letterSpacing: size * 0.08, color, lineHeight: 1 }}>
        {letters.map((l, i) => {
          const t = Math.max(0, Math.min(1, reveal * (letters.length + 3) - i));
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                opacity: t,
                transform: `translateY(${(1 - t) * size * 0.45}px)`,
                filter: `blur(${(1 - t) * 8}px)`,
                color,
              }}
            >
              {l}
            </span>
          );
        })}
      </div>
      {sub && (
        <div
          style={{
            marginTop: size * 0.28,
            display: "flex",
            alignItems: "center",
            gap: size * 0.25,
            opacity: subReveal,
            transform: `translateY(${(1 - subReveal) * 20}px)`,
          }}
        >
          <div style={{ height: 3, width: size * 0.9 * subReveal, background: `linear-gradient(90deg, transparent, ${C.gold})` }} />
          <div style={{ fontWeight: 700, fontSize: size * 0.4, letterSpacing: size * 0.18, ...goldText }}>AI AGENT</div>
          <div style={{ height: 3, width: size * 0.9 * subReveal, background: `linear-gradient(90deg, ${C.gold}, transparent)` }} />
        </div>
      )}
    </div>
  );
};
