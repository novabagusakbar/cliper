import React from "react";
import { C, FONT } from "../theme";
import { LogoMark } from "./Logo";
import { IconCheck } from "./Icons";

/** Elemen UI dashboard HadirFlow (simulasi visual) — dipakai konsisten di semua scene. */

export const Panel: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div
    style={{
      background: C.panel,
      borderRadius: 34,
      boxShadow: "0 40px 90px rgba(0,0,0,0.45), 0 0 0 1.5px rgba(255,255,255,0.6) inset",
      fontFamily: FONT,
      color: C.ink,
      overflow: "hidden",
      ...style,
    }}
  >
    {children}
  </div>
);

export const DashHeader: React.FC<{ title: string; t: number; right?: string }> = ({ title, t, right = "AI Agent aktif" }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px 30px", background: C.white, borderBottom: `1.5px solid ${C.line}` }}>
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <LogoMark height={46} />
      <div>
        <div style={{ fontWeight: 800, fontSize: 27, letterSpacing: 0.3 }}>HadirFlow</div>
        <div style={{ fontWeight: 600, fontSize: 19, color: C.inkSoft }}>{title}</div>
      </div>
    </div>
    <LivePill t={t} label={right} />
  </div>
);

export const LivePill: React.FC<{ t: number; label: string }> = ({ t, label }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#E5F8EF", color: C.emeraldDeep, fontWeight: 700, fontSize: 21, padding: "9px 18px", borderRadius: 30 }}>
    <div style={{ position: "relative", width: 14, height: 14 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 7, background: C.emerald }} />
      <div
        style={{
          position: "absolute",
          inset: -((t % 30) / 30) * 10,
          borderRadius: 20,
          border: `2px solid ${C.emerald}`,
          opacity: 1 - (t % 30) / 30,
        }}
      />
    </div>
    {label}
  </div>
);

export const Kpi: React.FC<{ label: string; value: string; icon: React.ReactNode; accent?: string; style?: React.CSSProperties }> = ({ label, value, icon, accent = C.emerald, style }) => (
  <div style={{ flex: 1, background: C.white, borderRadius: 22, padding: "18px 20px", border: `1.5px solid ${C.line}`, ...style }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ width: 40, height: 40, borderRadius: 12, background: `${accent}1F`, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
      <div style={{ fontSize: 19, fontWeight: 600, color: C.inkSoft, lineHeight: 1.15 }}>{label}</div>
    </div>
    <div style={{ fontSize: 46, fontWeight: 800, marginTop: 8, letterSpacing: -1, fontVariantNumeric: "tabular-nums" }}>{value}</div>
  </div>
);

/** Indikator proses: berputar saat `done` < 1, lalu berubah menjadi centang. */
export const StatusMark: React.FC<{ t: number; done: number; size?: number }> = ({ t, done, size = 40 }) =>
  done < 1 ? (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        border: `4px solid ${C.line}`,
        borderTopColor: C.emerald,
        transform: `rotate(${t * 18}deg)`,
      }}
    />
  ) : (
    <div style={{ width: size, height: size, borderRadius: size / 2, background: C.emerald, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <IconCheck size={size * 0.62} color={C.white} stroke={3.2} />
    </div>
  );

export const Chip: React.FC<{ children: React.ReactNode; color?: string; bg?: string; style?: React.CSSProperties }> = ({ children, color = C.emeraldDeep, bg = "#E5F8EF", style }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: bg, color, fontWeight: 700, fontSize: 19, padding: "6px 14px", borderRadius: 20, whiteSpace: "nowrap", ...style }}>
    {children}
  </span>
);

export const fmtAngka = (n: number) => Math.round(n).toLocaleString("id-ID");
