import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { Character } from "../components/Character";
import { IconBox, IconChat, IconFile, IconStore } from "../components/Icons";
import { pop, prog } from "../components/anim";
import { C, FONT } from "../theme";

type Item =
  | { k: "chat"; t: number; x: number; y: number; nama: string; pesan: string }
  | { k: "order"; t: number; x: number; y: number; id: string; toko: string }
  | { k: "store"; t: number; x: number; y: number; nama: string; n: number }
  | { k: "admin"; t: number; x: number; y: number; teks: string };

const ITEMS: Item[] = [
  { k: "chat", t: 0.9, x: 36, y: 600, nama: "Rina", pesan: "Kak, pesanan saya sudah dikirim?" },
  { k: "chat", t: 1.6, x: 640, y: 650, nama: "Budi", pesan: "Masih ready, Kak?" },
  { k: "chat", t: 2.2, x: 30, y: 890, nama: "Sari", pesan: "Bisa kirim hari ini?" },
  { k: "chat", t: 2.9, x: 650, y: 930, nama: "Dimas", pesan: "Ukuran L masih ada?" },
  { k: "chat", t: 3.6, x: 46, y: 1170, nama: "Ayu", pesan: "Kak, kok belum dibalas?" },
  { k: "chat", t: 4.6, x: 640, y: 1200, nama: "Fajar", pesan: "Ada promo gratis ongkir?" },
  { k: "order", t: 5.0, x: 330, y: 575, id: "#SP-24871", toko: "Shopee" },
  { k: "order", t: 5.5, x: 70, y: 1035, id: "#TT-90312", toko: "TikTok Shop" },
  { k: "order", t: 5.9, x: 620, y: 1075, id: "#SP-24872", toko: "Shopee" },
  { k: "store", t: 6.2, x: 110, y: 790, nama: "Toko Utama", n: 48 },
  { k: "store", t: 6.5, x: 700, y: 800, nama: "Toko Fashion", n: 36 },
  { k: "store", t: 6.9, x: 90, y: 1330, nama: "Toko Aksesoris", n: 27 },
  { k: "store", t: 7.2, x: 700, y: 1345, nama: "Toko Kosmetik", n: 19 },
  { k: "admin", t: 7.4, x: 340, y: 1360, teks: "Rekap stok belum selesai" },
  { k: "admin", t: 7.7, x: 20, y: 720, teks: "Invoice menunggu" },
  { k: "admin", t: 8.1, x: 640, y: 545, teks: "Retur perlu dicek" },
  { k: "admin", t: 8.4, x: 640, y: 1265, teks: "Laporan mingguan" },
  { k: "admin", t: 8.8, x: 40, y: 1255, teks: "Balas ulasan pembeli" },
];

const cardBase: React.CSSProperties = {
  position: "absolute",
  fontFamily: FONT,
  background: C.white,
  borderRadius: 22,
  boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
  color: C.ink,
};

const ItemView: React.FC<{ it: Item; f: number; fps: number; i: number }> = ({ it, f, fps, i }) => {
  const s = pop(f, fps, it.t * fps, 11, 0.7);
  if (s <= 0.001) return null;
  const wob = Math.sin(f / 9 + i) * 4;
  const rot = Math.sin(f / 13 + i * 2) * 2.5 + (i % 2 ? 3 : -3);
  const style: React.CSSProperties = {
    ...cardBase,
    left: it.x,
    top: it.y + wob,
    opacity: Math.min(1, s * 1.5),
    transform: `scale(${0.6 + 0.4 * s}) rotate(${rot * s}deg)`,
  };
  if (it.k === "chat") {
    return (
      <div style={{ ...style, width: 400, padding: "16px 20px", display: "flex", gap: 14, alignItems: "flex-start", borderTopLeftRadius: 6 }}>
        <div style={{ width: 52, height: 52, borderRadius: 26, background: C.emerald, color: C.white, fontWeight: 800, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {it.nama[0]}
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 22, color: C.emeraldDeep }}>{it.nama}</div>
          <div style={{ fontWeight: 600, fontSize: 25, lineHeight: 1.25, marginTop: 2 }}>{it.pesan}</div>
        </div>
        <div style={{ position: "absolute", top: -10, right: -10, width: 30, height: 30, borderRadius: 15, background: C.alert, color: C.white, fontSize: 17, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>
          1
        </div>
      </div>
    );
  }
  if (it.k === "order") {
    return (
      <div style={{ ...style, width: 410, padding: "16px 18px", display: "flex", gap: 14, alignItems: "center", borderLeft: `8px solid ${C.amber}` }}>
        <div style={{ width: 54, height: 54, borderRadius: 14, background: "#FFF4DE", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <IconBox size={34} color={C.amber} />
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 24, whiteSpace: "nowrap" }}>Pesanan baru {it.id}</div>
          <div style={{ fontWeight: 600, fontSize: 21, color: C.inkSoft }}>{it.toko} · perlu diproses</div>
        </div>
      </div>
    );
  }
  if (it.k === "store") {
    return (
      <div style={{ ...style, padding: "12px 20px", borderRadius: 40, display: "flex", gap: 10, alignItems: "center", background: "#0E3B2F", color: C.white, border: "1.5px solid rgba(110,231,183,0.4)" }}>
        <IconStore size={28} color={C.mint} />
        <span style={{ fontWeight: 700, fontSize: 24 }}>{it.nama}</span>
        <span style={{ background: C.alert, borderRadius: 20, padding: "2px 10px", fontWeight: 800, fontSize: 20 }}>{it.n}</span>
      </div>
    );
  }
  return (
    <div style={{ ...style, padding: "12px 18px", borderRadius: 16, display: "flex", gap: 10, alignItems: "center", background: "#FFF7F5", border: `2px dashed ${C.alert}` }}>
      <IconFile size={26} color={C.alert} />
      <span style={{ fontWeight: 700, fontSize: 23, color: "#7A2A20" }}>{it.teks}</span>
    </div>
  );
};

const Word: React.FC<{ text: string; f: number; fps: number; at: number; size: number; color?: string; strong?: boolean }> = ({ text, f, fps, at, size, color = C.white, strong }) => {
  const s = pop(f, fps, at, 14, 0.7);
  return (
    <div
      style={{
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.08,
        color,
        opacity: Math.min(1, s * 1.4),
        transform: `translateY(${(1 - s) * 40}px) scale(${0.9 + 0.1 * s})`,
        textShadow: strong ? `0 0 30px ${C.alert}66` : "0 4px 20px rgba(0,0,0,0.5)",
        letterSpacing: -1,
      }}
    >
      {text}
    </div>
  );
};

export const Scene1Masalah: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chaos = prog(f, 120, 170); // tekanan meningkat
  const push = interpolate(f, [0, 300], [1.0, 1.07]);
  const shake = chaos > 0.6 ? Math.sin(f * 1.7) * 3 * (chaos - 0.6) * 2.5 : 0;
  const phaseA = interpolate(f, [112, 124], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const unread = Math.min(99, Math.floor(interpolate(f, [25, 270], [3, 99], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));

  return (
    <AbsoluteFill>
      <Background glow={`rgba(${Math.round(4 + chaos * 120)}, ${Math.round(80 - chaos * 30)}, 60, 1)`} grid={0.08} particles={22} seed="s1" drift={0.6} />
      {/* vignette merah halus saat makin kacau */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 55%, transparent 40%, rgba(160,40,30,0.45) 100%)", opacity: chaos }} />

      <AbsoluteFill style={{ transform: `scale(${push}) translate(${shake}px, ${shake * 0.6}px)` }}>
        {/* karakter */}
        <div style={{ position: "absolute", left: 260, top: 620 }}>
          <Character mood="stres" t={f} width={560} screenGlow="#9FE3C9" />
        </div>
        {/* lencana pesan belum dibaca di laptop */}
        <div
          style={{
            position: "absolute",
            left: 640,
            top: 1030,
            minWidth: 64,
            height: 54,
            padding: "0 14px",
            borderRadius: 27,
            background: C.alert,
            color: C.white,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 30,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: `0 0 ${20 + chaos * 30}px ${C.alert}`,
            transform: `scale(${1 + 0.08 * Math.sin(f / 3)})`,
            opacity: prog(f, 20, 10),
          }}
        >
          {unread >= 99 ? "99+" : unread}
        </div>
        {ITEMS.map((it, i) => (
          <ItemView key={i} it={it} f={f} fps={fps} i={i} />
        ))}
      </AbsoluteFill>

      {/* teks kinetik */}
      <div style={{ position: "absolute", top: 150, left: 70, right: 70 }}>
        <div style={{ opacity: phaseA, transform: `translateY(${(1 - phaseA) * -30}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: prog(f, 8, 14), fontFamily: FONT, fontWeight: 700, fontSize: 40, letterSpacing: 4, color: C.mint }}>
            <IconChat size={44} color={C.mint} />
            MENJALANKAN BISNIS ONLINE
          </div>
          <div style={{ marginTop: 18 }}>
            <Word text="Semakin" f={f} fps={fps} at={50} size={118} />
            <Word text="kompleks." f={f} fps={fps} at={62} size={118} color={C.amber} strong />
          </div>
        </div>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0 }}>
          {f >= 120 && (
            <>
              <Word text="Banyak chat." f={f} fps={fps} at={129} size={86} />
              <Word text="Banyak pesanan." f={f} fps={fps} at={152} size={86} />
              <Word text="Banyak toko." f={f} fps={fps} at={180} size={86} />
              <Word text="Pekerjaan tidak ada habisnya." f={f} fps={fps} at={212} size={56} color={C.amber} strong />
            </>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
