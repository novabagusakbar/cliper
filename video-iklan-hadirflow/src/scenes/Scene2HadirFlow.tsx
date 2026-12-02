import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { LogoMark, Wordmark } from "../components/Logo";
import { IconBox, IconChat, IconFile, IconStore, IconBell } from "../components/Icons";
import { Chip, DashHeader, Kpi, Panel, StatusMark, fmtAngka } from "../components/Ui";
import { clamp, pop, prog } from "../components/anim";
import { C, FONT, goldText } from "../theme";

const AKTIVITAS = [
  { ikon: IconChat, teks: "Membalas chat pelanggan", sub: "Toko Utama · 12 percakapan", mulai: 140 },
  { ikon: IconBox, teks: "Memperbarui status pesanan", sub: "#SP-24871 · Dikemas", mulai: 172 },
  { ikon: IconFile, teks: "Menyiapkan ringkasan penjualan", sub: "Laporan harian", mulai: 204 },
  { ikon: IconBell, teks: "Mengingatkan stok menipis", sub: "Kemeja Linen · sisa 8", mulai: 236 },
];

export const Scene2HadirFlow: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 1) partikel berkumpul ke tengah lalu meledak menjadi cahaya
  const gather = prog(f, 0, 22);
  const burst = interpolate(f, [16, 24, 60], [0, 1, 0], clamp);
  // 2) logo muncul
  const logoIn = pop(f, fps, 14, 12, 0.9);
  const ring = prog(f, 14, 40);
  const word = prog(f, 32, 34);
  const sub = prog(f, 58, 22);
  // 3) logo naik menjadi header, dashboard terbuka
  const up = prog(f, 104, 26);
  const groupY = interpolate(up, [0, 1], [700, 92]);
  const groupScale = interpolate(up, [0, 1], [1, 0.42]);
  const dash = pop(f, fps, 112, 16, 1);
  const tagline = prog(f, 150, 18);

  return (
    <AbsoluteFill>
      <Background glow={C.emeraldDeep} grid={0.14} particles={36} seed="s2" />
      {/* partikel berkumpul */}
      {gather < 1 &&
        new Array(48).fill(0).map((_, i) => {
          const a = random(`a${i}`) * Math.PI * 2;
          const r0 = 500 + random(`r${i}`) * 600;
          const r = r0 * (1 - gather);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 540 + Math.cos(a + gather * 2) * r,
                top: 860 + Math.sin(a + gather * 2) * r,
                width: 8,
                height: 8,
                borderRadius: 4,
                background: i % 4 ? C.mint : C.goldLight,
                boxShadow: `0 0 16px ${C.mint}`,
                opacity: 0.4 + gather * 0.6,
              }}
            />
          );
        })}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(255,255,255,0.95), rgba(110,231,183,0.5) 25%, transparent 60%)`, opacity: burst }} />

      {/* logo + wordmark */}
      <div style={{ position: "absolute", left: 0, right: 0, top: groupY, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${groupScale})`, transformOrigin: "50% 0%" }}>
        <div style={{ position: "relative", width: 420, height: 420, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={420} height={420} style={{ position: "absolute", inset: 0, transform: `rotate(${f * 0.6 - 90}deg)` }}>
            <defs>
              <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={C.goldLight} />
                <stop offset="60%" stopColor={C.gold} />
                <stop offset="100%" stopColor={C.goldDeep} stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <circle cx={210} cy={210} r={196} fill="none" stroke="url(#ring)" strokeWidth={5} strokeLinecap="round" strokeDasharray={1232} strokeDashoffset={1232 * (1 - ring * 0.82)} />
            <circle cx={210} cy={210} r={176} fill="none" stroke={C.mint} strokeOpacity={0.25} strokeWidth={2} strokeDasharray="4 14" />
          </svg>
          <div style={{ position: "absolute", width: 330, height: 330, borderRadius: 165, background: "radial-gradient(circle, rgba(16,185,129,0.35), transparent 70%)", opacity: logoIn }} />
          <div style={{ transform: `scale(${0.4 + 0.6 * logoIn})`, opacity: Math.min(1, logoIn * 1.5) }}>
            <LogoMark height={270} glow={14 + 6 * Math.sin(f / 10)} />
          </div>
        </div>
        <div style={{ marginTop: 34 }}>
          <Wordmark size={100} reveal={word} subReveal={sub} />
        </div>
      </div>

      {/* tagline */}
      <div style={{ position: "absolute", top: 388, left: 60, right: 60, textAlign: "center", fontFamily: FONT, opacity: tagline, transform: `translateY(${(1 - tagline) * 24}px)` }}>
        <div style={{ fontWeight: 600, fontSize: 34, color: "rgba(255,255,255,0.8)", letterSpacing: 1 }}>Partner</div>
        <div style={{ fontWeight: 800, fontSize: 56, lineHeight: 1.12, color: C.white }}>
          <span style={goldText}>Transformasi Digital</span>
          <br />
          Bisnis Anda
        </div>
      </div>

      {/* dashboard AI Agent bekerja */}
      {f >= 108 && (
        <div style={{ position: "absolute", left: 60, right: 60, top: interpolate(tagline, [0, 1], [430, 612]), perspective: 1600 }}>
          <Panel style={{ transform: `rotateX(${(1 - dash) * 40}deg) translateY(${(1 - dash) * 140}px) scale(${0.85 + 0.15 * dash})`, transformOrigin: "50% 0%", opacity: Math.min(1, dash * 1.6) }}>
            <DashHeader title="Dashboard AI Agent" t={f} />
            <div style={{ padding: "22px 26px 26px" }}>
              <div style={{ display: "flex", gap: 14 }}>
                <Kpi label="Chat dibalas" value={fmtAngka(interpolate(f, [125, 280], [0, 248], clamp))} icon={<IconChat size={24} color={C.emerald} />} />
                <Kpi label="Pesanan dipantau" value={fmtAngka(interpolate(f, [130, 280], [0, 86], clamp))} icon={<IconBox size={24} color={C.amber} />} accent={C.amber} />
                <Kpi label="Toko dikelola" value="4" icon={<IconStore size={24} color={C.emeraldDeep} />} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "24px 4px 12px" }}>
                <div style={{ fontWeight: 800, fontSize: 26 }}>Aktivitas AI Agent</div>
                <Chip>Langsung</Chip>
              </div>
              {AKTIVITAS.map((a, i) => {
                const s = pop(f, fps, a.mulai, 15);
                const done = f > a.mulai + 26 ? 1 : 0;
                const Ikon = a.ikon;
                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      padding: "14px 16px",
                      marginBottom: 10,
                      borderRadius: 20,
                      background: C.white,
                      border: `1.5px solid ${done ? "#BDEBD6" : C.line}`,
                      opacity: s,
                      transform: `translateX(${(1 - s) * 60}px)`,
                    }}
                  >
                    <div style={{ width: 54, height: 54, borderRadius: 16, background: "#E5F8EF", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Ikon size={30} color={C.emeraldDeep} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 25 }}>{a.teks}</div>
                      <div style={{ fontWeight: 500, fontSize: 20, color: C.inkSoft }}>{a.sub}</div>
                    </div>
                    <StatusMark t={f} done={done} />
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>
      )}
    </AbsoluteFill>
  );
};
