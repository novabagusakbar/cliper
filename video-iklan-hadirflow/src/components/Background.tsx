import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C } from "../theme";

type Props = {
  /** warna tengah radial */
  glow?: string;
  /** warna dasar */
  base?: string;
  grid?: number; // opasitas grid 0..1
  particles?: number;
  particleColor?: string;
  seed?: string;
  drift?: number;
};

/** Latar sinematik: gradien radial, grid teknologi, partikel cahaya dengan parallax. */
export const Background: React.FC<Props> = ({
  glow = C.emeraldDeep,
  base = C.bgDeep,
  grid = 0.12,
  particles = 40,
  particleColor = C.mint,
  seed = "bg",
  drift = 1,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: base, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 90% 55% at 50% 42%, ${glow} 0%, transparent 70%)`,
          opacity: 0.85,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${30 + Math.sin(f / 90) * 10}% ${20 + Math.cos(f / 110) * 6}%, rgba(229,185,78,0.10) 0%, transparent 35%)`,
        }}
      />
      {grid > 0 && (
        <AbsoluteFill
          style={{
            opacity: grid,
            backgroundImage:
              "linear-gradient(rgba(110,231,183,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(110,231,183,0.35) 1px, transparent 1px)",
            backgroundSize: "90px 90px",
            backgroundPosition: `0px ${(f * 0.6 * drift) % 90}px`,
            maskImage: "radial-gradient(ellipse 80% 60% at 50% 45%, black 20%, transparent 75%)",
            WebkitMaskImage: "radial-gradient(ellipse 80% 60% at 50% 45%, black 20%, transparent 75%)",
          }}
        />
      )}
      {new Array(particles).fill(0).map((_, i) => {
        const depth = 0.3 + random(`${seed}d${i}`) * 0.7; // parallax: partikel dekat bergerak lebih cepat
        const x = random(`${seed}x${i}`) * 1080 + Math.sin(f / 60 + i) * 14 * depth;
        const y = ((random(`${seed}y${i}`) * 2100 - f * 1.2 * depth * drift) % 2100 + 2100) % 2100 - 90;
        const s = 2 + depth * 5;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / (20 + i % 13) + i));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: s,
              height: s,
              borderRadius: "50%",
              background: i % 5 === 0 ? C.goldLight : particleColor,
              opacity: tw * depth * 0.8,
              boxShadow: `0 0 ${s * 3}px ${i % 5 === 0 ? C.gold : particleColor}`,
            }}
          />
        );
      })}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 120% 90% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};
