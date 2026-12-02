import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { LogoMark, Wordmark } from "../components/Logo";
import { clamp, pop, prog } from "../components/anim";
import { C, FONT, GOLD_GRADIENT } from "../theme";

export const Scene5CTA: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const flash = interpolate(f, [0, 3, 26], [0.9, 0.7, 0], clamp);
  const logo = pop(f, fps, 3, 11, 1);
  const word = prog(f, 16, 30);
  const sub = prog(f, 40, 20);
  const tag1 = pop(f, fps, 60, 14);
  const tag2 = pop(f, fps, 70, 14);
  const cta = pop(f, fps, 102, 12, 0.9);
  const url = prog(f, 138, 16);
  const shine = ((f - 110) % 70) / 70;
  const divider = prog(f, 52, 18);

  return (
    <AbsoluteFill>
      <Background glow="#06573F" base="#01140F" grid={0.06} particles={70} particleColor={C.goldLight} seed="s5" drift={0.4} />
      {/* sinar cahaya berputar di belakang logo */}
      <div
        style={{
          position: "absolute",
          left: 540 - 900,
          top: 500 - 900,
          width: 1800,
          height: 1800,
          background: `repeating-conic-gradient(from ${f * 0.3}deg, rgba(248,222,138,0.10) 0deg 6deg, transparent 6deg 22deg)`,
          maskImage: "radial-gradient(circle, black 0%, transparent 55%)",
          WebkitMaskImage: "radial-gradient(circle, black 0%, transparent 55%)",
          opacity: logo,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 26%, rgba(16,185,129,0.35), transparent 40%)" }} />

      {/* logo */}
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", width: 400, height: 400, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.5 + 0.5 * logo})`, opacity: Math.min(1, logo * 1.6) }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 200, border: `4px solid ${C.gold}`, boxShadow: `0 0 60px ${C.gold}66, inset 0 0 60px ${C.emerald}55` }} />
          <div style={{ position: "absolute", inset: 18, borderRadius: 200, border: `2px dashed rgba(248,222,138,0.35)`, transform: `rotate(${f * 0.5}deg)` }} />
          <LogoMark height={260} glow={16 + 6 * Math.sin(f / 12)} />
        </div>
      </div>

      <div style={{ position: "absolute", top: 710, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Wordmark size={108} reveal={word} subReveal={sub} />
      </div>

      {/* tagline */}
      <div style={{ position: "absolute", top: 965, left: 60, right: 60, textAlign: "center", fontFamily: FONT }}>
        <div style={{ height: 3, width: 520 * divider, margin: "0 auto 34px", background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)` }} />
        <div style={{ fontWeight: 800, fontSize: 60, color: C.white, letterSpacing: 1, opacity: tag1, transform: `translateY(${(1 - tag1) * 30}px)` }}>BISNIS LEBIH CERDAS.</div>
        <div style={{ fontWeight: 800, fontSize: 52, color: C.mint, letterSpacing: 1, marginTop: 8, opacity: tag2, transform: `translateY(${(1 - tag2) * 30}px)` }}>OPERASIONAL LEBIH OTOMATIS.</div>
      </div>

      {/* CTA */}
      <div style={{ position: "absolute", top: 1200, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            padding: "28px 50px",
            borderRadius: 60,
            background: GOLD_GRADIENT,
            boxShadow: `0 0 ${40 + 14 * Math.sin(f / 8)}px ${C.gold}88, 0 20px 40px rgba(0,0,0,0.4)`,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 42,
            color: C.bgDeep,
            letterSpacing: 0.5,
            transform: `scale(${0.6 + 0.4 * cta})`,
            opacity: Math.min(1, cta * 1.5),
            whiteSpace: "nowrap",
          }}
        >
          SAATNYA BISNIS ANDA NAIK KELAS.
          <div style={{ position: "absolute", top: -20, bottom: -20, width: 120, left: `${-20 + shine * 140}%`, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)", transform: "skewX(-20deg)", opacity: f > 110 ? 1 : 0 }} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 1352, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 34, letterSpacing: 2, color: "rgba(255,255,255,0.85)", opacity: url }}>
        hadirflow.my.id
      </div>

      <AbsoluteFill style={{ background: "white", opacity: flash, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};
