import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { Character } from "../components/Character";
import { IconBox, IconChat, IconCheck, IconReport, IconTarget, IconTrend } from "../components/Icons";
import { DashHeader, Kpi, Panel } from "../components/Ui";
import { clamp, pop, prog } from "../components/anim";
import { C, FONT } from "../theme";

const POIN = [
  { teks: "Kurangi pekerjaan manual.", at: 22 },
  { teks: "Tingkatkan efisiensi.", at: 70 },
  { teks: "Fokus pada strategi & pertumbuhan.", at: 134 },
];

const SELESAI = [
  { Ikon: IconChat, teks: "Chat terbalas", x: 40, y: 640, at: 30 },
  { Ikon: IconBox, teks: "Pesanan terpantau", x: 690, y: 660, at: 42 },
  { Ikon: IconTarget, teks: "Iklan terpantau", x: 50, y: 860, at: 78 },
  { Ikon: IconReport, teks: "Laporan siap", x: 720, y: 880, at: 90 },
];

export const Scene4Transformasi: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(f, [0, 300], [1.04, 1]);
  const dash = pop(f, fps, 110, 16, 1);
  const line = prog(f, 130, 60);

  // garis pertumbuhan (path) untuk grafik
  const pts = [0, 0.12, 0.08, 0.25, 0.3, 0.46, 0.52, 0.7, 0.78, 1].map((v, i, a) => [i * (880 / (a.length - 1)), 150 - v * 130]);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");

  return (
    <AbsoluteFill>
      <Background glow="#0F8F66" base="#04301F" grid={0.1} particles={34} seed="s4" drift={0.5} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 40% at 50% 0%, rgba(248,222,138,0.18), transparent 70%)" }} />

      {/* poin kinetik */}
      <div style={{ position: "absolute", top: 150, left: 70, right: 70, fontFamily: FONT }}>
        {POIN.map((p, i) => {
          const s = pop(f, fps, p.at, 14);
          const next = POIN[i + 1];
          const dim = next ? interpolate(f, [next.at, next.at + 10], [1, 0.55], clamp) : 1;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 20, opacity: Math.min(1, s * 1.4) * dim, transform: `translateX(${(1 - s) * -60}px)` }}>
              <div style={{ width: 66, height: 66, borderRadius: 33, flexShrink: 0, background: `linear-gradient(135deg, ${C.goldLight}, ${C.goldDeep})`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s})` }}>
                <IconCheck size={40} color={C.bgDeep} stroke={3.4} />
              </div>
              <div style={{ fontWeight: 800, fontSize: i === 2 ? 50 : 58, color: C.white, lineHeight: 1.1, letterSpacing: -0.5 }}>{p.teks}</div>
            </div>
          );
        })}
      </div>

      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        {/* karakter tenang */}
        <div style={{ position: "absolute", left: 300, top: 500 }}>
          <Character mood="tenang" t={f} width={480} />
        </div>
        {/* tugas yang sudah beres */}
        {SELESAI.map(({ Ikon, teks, x, y, at }, i) => {
          const s = pop(f, fps, at, 12);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x,
                top: y + Math.sin(f / 22 + i) * 6,
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "14px 20px",
                borderRadius: 22,
                background: "rgba(255,255,255,0.96)",
                boxShadow: "0 16px 36px rgba(0,0,0,0.3)",
                fontFamily: FONT,
                opacity: Math.min(1, s * 1.4),
                transform: `scale(${0.7 + 0.3 * s})`,
              }}
            >
              <Ikon size={30} color={C.emeraldDeep} />
              <span style={{ fontWeight: 700, fontSize: 25, color: C.ink, whiteSpace: "nowrap" }}>{teks}</span>
              <div style={{ width: 30, height: 30, borderRadius: 15, background: C.emerald, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <IconCheck size={20} color={C.white} stroke={3.4} />
              </div>
            </div>
          );
        })}
      </AbsoluteFill>

      {/* ringkasan dashboard: seluruh aktivitas dalam satu sistem */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1120, opacity: Math.min(1, dash * 1.5), transform: `translateY(${(1 - dash) * 120}px)` }}>
        <Panel>
          <DashHeader title="Semua aktivitas, satu sistem" t={f} right="Terkendali" />
          <div style={{ display: "flex", gap: 18, padding: "18px 24px 22px", alignItems: "stretch" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, width: 300 }}>
              <Kpi label="Tugas otomatis hari ini" value={String(Math.round(interpolate(f, [115, 200], [0, 134], clamp)))} icon={<IconCheck size={24} color={C.emerald} stroke={3} />} style={{ padding: "14px 18px" }} />
            </div>
            <div style={{ flex: 1, background: C.white, borderRadius: 22, border: `1.5px solid ${C.line}`, padding: "14px 18px", position: "relative" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 20, color: C.inkSoft }}>
                <IconTrend size={24} color={C.emerald} /> Pertumbuhan bisnis
              </div>
              <svg width="100%" height={118} viewBox="0 0 880 160" preserveAspectRatio="none" style={{ marginTop: 4 }}>
                <defs>
                  <linearGradient id="gfill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={C.emerald} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={C.emerald} stopOpacity={0} />
                  </linearGradient>
                  <clipPath id="gclip">
                    <rect x={0} y={0} width={880 * line} height={160} />
                  </clipPath>
                </defs>
                <g clipPath="url(#gclip)">
                  <path d={`${d} L880 160 L0 160 Z`} fill="url(#gfill)" />
                  <path d={d} fill="none" stroke={C.emerald} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
                </g>
                <circle cx={880 * line} cy={pts[Math.min(9, Math.round(line * 9))][1]} r={10} fill={C.gold} opacity={line > 0.02 ? 1 : 0} />
              </svg>
            </div>
          </div>
        </Panel>
      </div>
    </AbsoluteFill>
  );
};
