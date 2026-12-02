import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { LogoMark } from "../components/Logo";
import {
  IconBox,
  IconChart,
  IconChat,
  IconGear,
  IconHeadset,
  IconReport,
  IconShield,
  IconSpark,
  IconStore,
  IconTarget,
} from "../components/Icons";
import { Panel } from "../components/Ui";
import { clamp, pop, prog } from "../components/anim";
import { s2f, TL } from "../timeline";
import { C, FONT, goldText } from "../theme";
import { DemoChat, DemoCs24, DemoKendali, DemoKonten, DemoLaporan, DemoOmzet, DemoOtomasi, DemoPesanan, DemoRoas, DemoToko } from "./fitur/Demos";

type Fitur = { judul: string; sub: string; label: string; Ikon: React.FC<{ size?: number; color?: string; stroke?: number }>; Demo: React.FC<{ t: number; fps: number }> };

/** 10 fitur unggulan sesuai brief (urutan sama dengan storyboard). */
export const FITUR: Fitur[] = [
  { judul: "Jawab Chat Otomatis", sub: "Bahasa natural ala manusia", label: "Chat", Ikon: IconChat, Demo: DemoChat },
  { judul: "Banyak Toko, Satu Dashboard", sub: "Toko Shopee & TikTok Shop dalam satu tempat", label: "Multi-toko", Ikon: IconStore, Demo: DemoToko },
  { judul: "Layanan Pelanggan 24 Jam", sub: "AI Agent membantu siang dan malam", label: "24 jam", Ikon: IconHeadset, Demo: DemoCs24 },
  { judul: "Monitoring Pesanan Otomatis", sub: "Status setiap pesanan selalu terpantau", label: "Pesanan", Ikon: IconBox, Demo: DemoPesanan },
  { judul: "Analisis Omzet & Produk Terlaris", sub: "Tahu produk mana yang paling laku", label: "Omzet", Ikon: IconChart, Demo: DemoOmzet },
  { judul: "Monitoring Iklan & ROAS", sub: "Pantau performa setiap kampanye", label: "ROAS", Ikon: IconTarget, Demo: DemoRoas },
  { judul: "Otomatisasi Operasional Toko", sub: "Pekerjaan rutin berjalan otomatis", label: "Otomasi", Ikon: IconGear, Demo: DemoOtomasi },
  { judul: "AI Content Assistant", sub: "Caption & deskripsi produk lebih cepat", label: "Konten", Ikon: IconSpark, Demo: DemoKonten },
  { judul: "Laporan Bisnis Otomatis", sub: "Ringkasan siap tanpa rekap manual", label: "Laporan", Ikon: IconReport, Demo: DemoLaporan },
  { judul: "Human Control & Monitoring", sub: "Kendali tetap di tangan Anda", label: "Kendali", Ikon: IconShield, Demo: DemoKendali },
];

const SCENE_START = 20;
const EKO = s2f(TL.ekosistem - SCENE_START); // fase ekosistem
const KEN = s2f(TL.kendali - SCENE_START); // fitur 10
const MULAI = [...TL.fitur.map((t) => s2f(t - SCENE_START)), KEN];
const AKHIR = [...MULAI.slice(1, 9), EKO, 600];

const ROW_Y = 1160;
const rowX = (i: number) => 540 + (i - 4.5) * 94;
const ORBIT = { x: 540, y: 800, r: 340 };

const FeatureCard: React.FC<{ i: number; f: number; fps: number }> = ({ i, f, fps }) => {
  const s = MULAI[i];
  const e = AKHIR[i];
  if (f < s - 2 || f > e + 12) return null;
  const enter = pop(f, fps, s, 16, 0.8);
  const exit = prog(f, e, 11);
  const { judul, sub, Ikon, Demo } = FITUR[i];
  const x = (1 - enter) * 520 - exit * 620;
  const o = Math.min(1, enter * 1.6) * (1 - exit);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, opacity: o, transform: `translateX(${x}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26, padding: "0 70px", height: 230 }}>
        <div
          style={{
            width: 132,
            height: 132,
            borderRadius: 36,
            flexShrink: 0,
            background: `linear-gradient(135deg, ${C.emerald}, ${C.emeraldDeep})`,
            border: `3px solid ${C.gold}`,
            boxShadow: `0 0 40px ${C.emerald}88`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${0.6 + 0.4 * pop(f, fps, s + 2, 10)}) rotate(${(1 - enter) * -20}deg)`,
          }}
        >
          <Ikon size={78} color={C.white} stroke={1.9} />
        </div>
        <div style={{ fontFamily: FONT, color: C.white }}>
          <div style={{ fontWeight: 800, fontSize: i === 4 || i === 1 || i === 6 || i === 3 ? 52 : 58, lineHeight: 1.06, letterSpacing: -0.5 }}>{judul}</div>
          <div style={{ fontWeight: 600, fontSize: 30, color: C.mint, marginTop: 10 }}>{sub}</div>
        </div>
      </div>
      <div style={{ padding: "0 60px", marginTop: 22 }}>
        <Panel style={{ height: 500, padding: "28px 30px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <Demo t={f - s} fps={fps} />
        </Panel>
      </div>
    </div>
  );
};

export const Scene3Fitur: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const current = f >= KEN ? 9 : f >= EKO ? -1 : Math.max(0, MULAI.filter((m) => f >= m).length - 1);

  // ikon berpindah dari deret ke orbit (ekosistem) lalu kembali
  const toOrbit = (i: number) => prog(f, EKO + i * 2, 22) * (1 - prog(f, KEN - 10 + i, 18));
  const ekoText = prog(f, EKO + 8, 16) * (1 - prog(f, KEN - 10, 12));
  const hub = pop(f, fps, EKO + 6, 12) * (1 - prog(f, KEN - 8, 12));

  return (
    <AbsoluteFill>
      <Background glow={C.emeraldDeep} grid={0.12} particles={30} seed="s3" drift={1.4} />

      {/* header */}
      <div style={{ position: "absolute", top: 140, left: 70, right: 70, display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontFamily: FONT, opacity: prog(f, 0, 14) }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 30, letterSpacing: 6, ...goldText }}>FITUR UNGGULAN</div>
          <div style={{ fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,0.75)", marginTop: 6 }}>HadirFlow AI Agent</div>
        </div>
        <div style={{ fontWeight: 800, fontSize: 84, color: C.white, lineHeight: 0.9, fontVariantNumeric: "tabular-nums", opacity: current < 0 ? 0 : 1 }}>
          {String(Math.max(1, current + 1)).padStart(2, "0")}
          <span style={{ fontSize: 40, color: "rgba(255,255,255,0.45)" }}> / 10</span>
        </div>
      </div>
      {/* garis progres */}
      <div style={{ position: "absolute", top: 268, left: 70, right: 70, height: 5, borderRadius: 3, background: "rgba(255,255,255,0.12)" }}>
        <div style={{ height: 5, borderRadius: 3, width: `${interpolate(f, [MULAI[0], 560], [10, 100], clamp)}%`, background: `linear-gradient(90deg, ${C.emerald}, ${C.gold})` }} />
      </div>

      {FITUR.map((_, i) => (
        <FeatureCard key={i} i={i} f={f} fps={fps} />
      ))}

      {/* fase ekosistem */}
      {ekoText > 0 && (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <circle cx={ORBIT.x} cy={ORBIT.y} r={ORBIT.r} fill="none" stroke={C.mint} strokeOpacity={0.25 * ekoText} strokeWidth={2} strokeDasharray="6 12" />
            {FITUR.map((_, i) => {
              const a = ((-90 + i * 36 + (f - EKO) * 0.25) * Math.PI) / 180;
              const ex = ORBIT.x + Math.cos(a) * ORBIT.r;
              const ey = ORBIT.y + Math.sin(a) * ORBIT.r;
              const pulse = ((f - EKO) * 0.04 + i * 0.1) % 1;
              return (
                <g key={i} opacity={toOrbit(i)}>
                  <line x1={ORBIT.x} y1={ORBIT.y} x2={ex} y2={ey} stroke={C.mint} strokeOpacity={0.35} strokeWidth={2} />
                  <circle cx={ORBIT.x + (ex - ORBIT.x) * pulse} cy={ORBIT.y + (ey - ORBIT.y) * pulse} r={6} fill={C.goldLight} />
                </g>
              );
            })}
          </svg>
          <div style={{ position: "absolute", left: ORBIT.x - 130, top: ORBIT.y - 130, width: 260, height: 260, borderRadius: 130, background: `radial-gradient(circle, ${C.bgSoft}, ${C.bgDeep})`, border: `3px solid ${C.gold}`, boxShadow: `0 0 80px ${C.emerald}aa`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${hub})` }}>
            <LogoMark height={150} glow={10} />
          </div>
          <div style={{ position: "absolute", top: 1290, left: 60, right: 60, textAlign: "center", fontFamily: FONT, opacity: ekoText, transform: `translateY(${(1 - ekoText) * 20}px)` }}>
            <div style={{ fontWeight: 800, fontSize: 60, color: C.white }}>
              Satu Ekosistem <span style={goldText}>AI Agent</span>
            </div>
          </div>
        </>
      )}

      {/* deret ikon fitur → orbit */}
      {FITUR.map(({ Ikon, label }, i) => {
        const k0 = toOrbit(i);
        const lit = f >= MULAI[i] || k0 > 0.3;
        const isCur = i === current;
        const k = toOrbit(i);
        const a = ((-90 + i * 36 + (f - EKO) * 0.25) * Math.PI) / 180;
        const x = interpolate(k, [0, 1], [rowX(i), ORBIT.x + Math.cos(a) * ORBIT.r]);
        const y = interpolate(k, [0, 1], [ROW_Y, ORBIT.y + Math.sin(a) * ORBIT.r]);
        const size = interpolate(k, [0, 1], [isCur ? 86 : 72, 104]);
        const appear = pop(f, fps, MULAI[i] - 2, 12);
        return (
          <div key={i} style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div
              style={{
                width: size,
                height: size,
                borderRadius: size / 2,
                background: lit ? `linear-gradient(135deg, ${C.emerald}, ${C.emeraldDeep})` : "rgba(255,255,255,0.06)",
                border: `${isCur || k > 0.5 ? 3 : 2}px solid ${isCur || k > 0.5 ? C.gold : lit ? C.mint : "rgba(255,255,255,0.18)"}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: lit ? `0 0 ${isCur ? 30 : 14}px ${C.emerald}99` : undefined,
                transform: `scale(${lit ? 0.85 + 0.15 * appear : 0.85})`,
              }}
            >
              <Ikon size={size * 0.5} color={lit ? C.white : "rgba(255,255,255,0.35)"} stroke={2} />
            </div>
            {k > 0.05 && (
              <div style={{ marginTop: 8, fontFamily: FONT, fontWeight: 700, fontSize: 22, color: C.white, whiteSpace: "nowrap", opacity: k }}>{label}</div>
            )}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
