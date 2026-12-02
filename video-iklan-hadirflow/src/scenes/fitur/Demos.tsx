import React from "react";
import { interpolate, spring } from "remotion";
import { IconBox, IconCheck, IconFile, IconGear, IconShield, IconSpark, IconStore, IconTrend } from "../../components/Icons";
import { Chip, StatusMark, fmtAngka } from "../../components/Ui";
import { clamp } from "../../components/anim";
import { C } from "../../theme";

/**
 * Demo mini tiap fitur (simulasi visual di dalam panel dashboard).
 * `t` = frame sejak kartu fitur muncul. Animasi dibuat cepat (±20 frame) agar terbaca
 * dalam durasi tampil kartu yang singkat.
 */
type D = { t: number; fps: number };
const sp = (t: number, fps: number, at: number) => spring({ frame: t - at, fps, config: { damping: 14, mass: 0.6, stiffness: 160 } });
const row: React.CSSProperties = { display: "flex", alignItems: "center", gap: 16 };
const box: React.CSSProperties = { background: C.white, border: `1.5px solid ${C.line}`, borderRadius: 20, padding: "14px 18px" };
const In: React.FC<{ s: number; children: React.ReactNode; dx?: number; dy?: number; style?: React.CSSProperties }> = ({ s, children, dx = 0, dy = 24, style }) => (
  <div style={{ opacity: Math.min(1, s * 1.4), transform: `translate(${(1 - s) * dx}px, ${(1 - s) * dy}px)`, ...style }}>{children}</div>
);

export const DemoChat: React.FC<D> = ({ t, fps }) => {
  const typing = t >= 5 && t < 13;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <In s={sp(t, fps, 0)} dx={-40} dy={0}>
        <div style={{ ...row, alignItems: "flex-end" }}>
          <div style={{ width: 50, height: 50, borderRadius: 25, background: "#DCEAE4", color: C.emeraldDeep, fontWeight: 800, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center" }}>D</div>
          <div style={{ background: "#EEF3F1", borderRadius: "24px 24px 24px 6px", padding: "16px 22px", fontSize: 29, fontWeight: 600 }}>Kak, ukuran L masih ada?</div>
        </div>
      </In>
      <div style={{ display: "flex", justifyContent: "flex-end", minHeight: 210 }}>
        {typing ? (
          <div style={{ background: C.emerald, borderRadius: "24px 24px 6px 24px", padding: "20px 26px", display: "flex", gap: 10, alignSelf: "flex-start" }}>
            {[0, 1, 2].map((k) => (
              <div key={k} style={{ width: 14, height: 14, borderRadius: 7, background: C.white, opacity: 0.4 + 0.6 * Math.abs(Math.sin((t + k * 3) / 3)) }} />
            ))}
          </div>
        ) : t >= 13 ? (
          <In s={sp(t, fps, 13)} dx={40} dy={0}>
            <div style={{ maxWidth: 640, background: `linear-gradient(135deg, ${C.emerald}, ${C.emeraldDeep})`, color: C.white, borderRadius: "24px 24px 6px 24px", padding: "18px 24px", fontSize: 28, fontWeight: 600, lineHeight: 1.32 }}>
              Masih ada, Kak! Ukuran L tersedia dalam 3 warna. Mau saya bantu buatkan pesanannya?
            </div>
          </In>
        ) : null}
      </div>
      <In s={sp(t, fps, 18)} style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <Chip>
          <IconSpark size={20} color={C.emeraldDeep} /> Dibalas AI Agent
        </Chip>
        <Chip bg="#FFF6E0" color={C.goldDeep}>Bahasa natural</Chip>
      </In>
    </div>
  );
};

const TOKO = [
  { nama: "Toko Utama", platform: "Shopee", chat: 12, pesanan: 8 },
  { nama: "Toko Fashion", platform: "TikTok Shop", chat: 9, pesanan: 6 },
  { nama: "Toko Aksesoris", platform: "Shopee", chat: 5, pesanan: 4 },
  { nama: "Toko Kosmetik", platform: "TikTok Shop", chat: 7, pesanan: 3 },
];
export const DemoToko: React.FC<D> = ({ t, fps }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
    {TOKO.map((k, i) => (
      <In key={i} s={sp(t, fps, i * 3)} dx={50} dy={0}>
        <div style={{ ...box, ...row }}>
          <div style={{ width: 54, height: 54, borderRadius: 16, background: "#E5F8EF", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <IconStore size={30} color={C.emeraldDeep} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 27 }}>{k.nama}</div>
            <div style={{ fontWeight: 600, fontSize: 20, color: C.inkSoft }}>
              {k.chat} chat · {k.pesanan} pesanan
            </div>
          </div>
          <Chip bg={k.platform === "Shopee" ? "#FFEDE6" : "#EAEAF0"} color={k.platform === "Shopee" ? "#C2410C" : "#1F2033"}>
            {k.platform}
          </Chip>
        </div>
      </In>
    ))}
  </div>
);

export const DemoCs24: React.FC<D> = ({ t, fps }) => {
  const sweep = interpolate(t, [0, 26], [0, 1], clamp);
  const R = 150;
  const circ = 2 * Math.PI * R;
  const LOG = [
    { jam: "23.40", teks: "Chat dijawab" },
    { jam: "02.15", teks: "Chat dijawab" },
    { jam: "05.30", teks: "Chat dijawab" },
  ];
  return (
    <div style={{ ...row, gap: 30, height: "100%" }}>
      <div style={{ position: "relative", width: 340, height: 340, flexShrink: 0 }}>
        <svg width={340} height={340} viewBox="0 0 340 340">
          <circle cx={170} cy={170} r={R} stroke={C.line} strokeWidth={22} fill="none" />
          <circle cx={170} cy={170} r={R} stroke={C.emerald} strokeWidth={22} fill="none" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - sweep)} transform="rotate(-90 170 170)" />
          {new Array(24).fill(0).map((_, i) => {
            const a = (i / 24) * Math.PI * 2;
            return <circle key={i} cx={170 + Math.sin(a) * 118} cy={170 - Math.cos(a) * 118} r={i % 6 === 0 ? 4 : 2} fill={C.inkSoft} opacity={0.5} />;
          })}
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontSize: 86, fontWeight: 800, color: C.emeraldDeep, lineHeight: 1 }}>24</div>
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 4 }}>JAM</div>
        </div>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
        {LOG.map((l, i) => (
          <In key={i} s={sp(t, fps, 4 + i * 5)} dx={40} dy={0}>
            <div style={{ ...box, ...row, padding: "12px 16px" }}>
              <div style={{ fontWeight: 800, fontSize: 26, color: C.emeraldDeep, fontVariantNumeric: "tabular-nums" }}>{l.jam}</div>
              <div style={{ flex: 1, fontWeight: 600, fontSize: 23 }}>{l.teks}</div>
              <StatusMark t={t} done={1} size={32} />
            </div>
          </In>
        ))}
      </div>
    </div>
  );
};

const LANGKAH = ["Dibayar", "Dikemas", "Dikirim", "Selesai"];
const PESANAN = [
  { id: "#SP-24871", toko: "Toko Utama", status: 2 },
  { id: "#TT-90312", toko: "Toko Fashion", status: 1 },
  { id: "#SP-24872", toko: "Toko Aksesoris", status: 0 },
];
export const DemoPesanan: React.FC<D> = ({ t, fps }) => {
  const fill = interpolate(t, [2, 24], [0, 2 / 3], clamp);
  return (
    <div>
      <div style={{ position: "relative", margin: "6px 30px 30px" }}>
        <div style={{ position: "absolute", left: 22, right: 22, top: 20, height: 6, background: C.line, borderRadius: 3 }} />
        <div style={{ position: "absolute", left: 22, top: 20, height: 6, width: `calc((100% - 44px) * ${fill})`, background: C.emerald, borderRadius: 3 }} />
        <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
          {LANGKAH.map((l, i) => {
            const on = fill >= i / 3 - 0.001;
            return (
              <div key={l} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, width: 44 }}>
                <div style={{ width: 46, height: 46, borderRadius: 23, background: on ? C.emerald : C.white, border: `4px solid ${on ? C.emerald : C.line}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {on && <IconCheck size={24} color={C.white} stroke={3.4} />}
                </div>
                <div style={{ fontWeight: 700, fontSize: 21, color: on ? C.ink : C.inkSoft, whiteSpace: "nowrap" }}>{l}</div>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {PESANAN.map((p, i) => (
          <In key={p.id} s={sp(t, fps, 6 + i * 3)} dx={0} dy={20}>
            <div style={{ ...box, ...row, padding: "12px 18px" }}>
              <IconBox size={30} color={C.amber} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 25 }}>{p.id}</div>
                <div style={{ fontWeight: 600, fontSize: 19, color: C.inkSoft }}>{p.toko}</div>
              </div>
              <Chip bg={["#FFF6E0", "#E8F1FF", "#E5F8EF"][p.status]} color={[C.goldDeep, "#1D4ED8", C.emeraldDeep][p.status]}>
                {LANGKAH[p.status]}
              </Chip>
            </div>
          </In>
        ))}
      </div>
    </div>
  );
};

const BAR = [42, 55, 48, 66, 72, 88, 96];
const HARI = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
export const DemoOmzet: React.FC<D> = ({ t, fps }) => {
  const g = interpolate(t, [0, 22], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  return (
    <div style={{ display: "flex", gap: 22 }}>
      <div style={{ flex: 1.15 }}>
        <div style={{ fontWeight: 600, fontSize: 22, color: C.inkSoft }}>Omzet minggu ini</div>
        <div style={{ ...row, gap: 12 }}>
          <div style={{ fontWeight: 800, fontSize: 52, letterSpacing: -1, fontVariantNumeric: "tabular-nums" }}>Rp{(48.7 * g).toFixed(1).replace(".", ",")} jt</div>
        </div>
        <Chip style={{ marginTop: 4 }}>
          <IconTrend size={20} color={C.emeraldDeep} /> +18% dari minggu lalu
        </Chip>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 200, marginTop: 18 }}>
          {BAR.map((b, i) => (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <div style={{ width: "100%", height: b * 1.8 * Math.min(1, Math.max(0, g * 1.4 - i * 0.06)), borderRadius: 10, background: i === 6 ? `linear-gradient(180deg, ${C.goldLight}, ${C.gold})` : `linear-gradient(180deg, #34D399, ${C.emeraldDeep})` }} />
              <div style={{ fontSize: 17, fontWeight: 700, color: C.inkSoft }}>{HARI[i]}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ fontWeight: 800, fontSize: 24 }}>Produk terlaris</div>
        {["Kemeja Linen", "Tas Selempang", "Sneakers Kanvas"].map((p, i) => (
          <In key={p} s={sp(t, fps, 5 + i * 4)} dx={30} dy={0}>
            <div style={{ ...box, ...row, padding: "12px 14px", gap: 12 }}>
              <div style={{ width: 38, height: 38, borderRadius: 19, background: i === 0 ? C.gold : "#E5F8EF", color: i === 0 ? C.white : C.emeraldDeep, fontWeight: 800, fontSize: 21, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
              <div style={{ fontWeight: 700, fontSize: 22 }}>{p}</div>
            </div>
          </In>
        ))}
      </div>
    </div>
  );
};

const IKLAN = [
  { nama: "Iklan Kemeja Linen", roas: 5.2, ok: true },
  { nama: "Iklan Tas Selempang", roas: 4.1, ok: true },
  { nama: "Iklan Sneakers Kanvas", roas: 1.6, ok: false },
];
export const DemoRoas: React.FC<D> = ({ t, fps }) => {
  const g = interpolate(t, [0, 22], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const val = 4.8 * g;
  const ang = -180 + 180 * Math.min(1, val / 6);
  return (
    <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
      <div style={{ width: 300, flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <svg width={300} height={170} viewBox="0 0 300 170">
          <path d="M30 150 A120 120 0 0 1 270 150" stroke={C.line} strokeWidth={24} fill="none" strokeLinecap="round" />
          <path d="M30 150 A120 120 0 0 1 270 150" stroke={C.emerald} strokeWidth={24} fill="none" strokeLinecap="round" strokeDasharray={377} strokeDashoffset={377 * (1 - Math.min(1, val / 6))} />
          <line x1={150} y1={150} x2={150 + Math.cos((ang * Math.PI) / 180) * 92} y2={150 + Math.sin((ang * Math.PI) / 180) * 92} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          <circle cx={150} cy={150} r={12} fill={C.ink} />
        </svg>
        <div style={{ fontWeight: 800, fontSize: 54, marginTop: 4, fontVariantNumeric: "tabular-nums" }}>{val.toFixed(1).replace(".", ",")}x</div>
        <div style={{ fontWeight: 700, fontSize: 22, color: C.inkSoft }}>ROAS rata-rata</div>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
        {IKLAN.map((k, i) => (
          <In key={k.nama} s={sp(t, fps, 4 + i * 4)} dx={30} dy={0}>
            <div style={{ ...box, padding: "12px 16px", borderLeft: `7px solid ${k.ok ? C.emerald : C.amber}` }}>
              <div style={{ fontWeight: 700, fontSize: 22 }}>{k.nama}</div>
              <div style={{ ...row, justifyContent: "space-between", marginTop: 4 }}>
                <div style={{ fontWeight: 800, fontSize: 26, color: k.ok ? C.emeraldDeep : "#B45309" }}>ROAS {k.roas.toFixed(1).replace(".", ",")}x</div>
                {!k.ok && <Chip bg="#FFF1DB" color="#B45309">Perlu dicek</Chip>}
              </div>
            </div>
          </In>
        ))}
      </div>
    </div>
  );
};

const ALUR = ["Pesanan masuk", "Cek stok otomatis", "Kirim konfirmasi ke pembeli", "Perbarui status pesanan"];
export const DemoOtomasi: React.FC<D> = ({ t, fps }) => (
  <div style={{ display: "flex", gap: 22 }}>
    <div style={{ flex: 1, position: "relative" }}>
      <div style={{ position: "absolute", left: 27, top: 30, width: 5, height: interpolate(t, [0, 24], [0, 300], clamp), background: `linear-gradient(${C.emerald}, ${C.mint})`, borderRadius: 3 }} />
      {ALUR.map((a, i) => {
        const s = sp(t, fps, i * 5);
        return (
          <In key={a} s={s} dx={30} dy={0} style={{ ...row, marginBottom: 22, position: "relative" }}>
            <StatusMark t={t} done={t > i * 5 + 6 ? 1 : 0} size={58} />
            <div style={{ ...box, flex: 1, padding: "12px 16px", fontWeight: 700, fontSize: 24 }}>{a}</div>
          </In>
        );
      })}
    </div>
    <div style={{ width: 210, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
      <div style={{ transform: `rotate(${t * 6}deg)` }}>
        <IconGear size={120} color={C.emerald} stroke={1.6} />
      </div>
      <div style={{ ...row, gap: 10 }}>
        <div style={{ width: 70, height: 40, borderRadius: 20, background: C.emerald, position: "relative" }}>
          <div style={{ position: "absolute", top: 4, left: 34, width: 32, height: 32, borderRadius: 16, background: C.white }} />
        </div>
        <div style={{ fontWeight: 800, fontSize: 24, color: C.emeraldDeep }}>Aktif</div>
      </div>
    </div>
  </div>
);

const CAPTION = "Kemeja linen yang adem dan nyaman untuk aktivitas harian. Tersedia 3 warna, ukuran S sampai XL.";
export const DemoKonten: React.FC<D> = ({ t, fps }) => {
  const n = Math.floor(interpolate(t, [4, 26], [0, CAPTION.length], clamp));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <In s={sp(t, fps, 0)}>
        <div style={{ ...row, gap: 10 }}>
          <Chip bg="#EEF3F1" color={C.ink}>Produk: Kemeja Linen</Chip>
          <Chip bg="#FFF6E0" color={C.goldDeep}>
            <IconSpark size={20} color={C.goldDeep} /> Buat caption
          </Chip>
        </div>
      </In>
      <div style={{ ...box, minHeight: 190, fontSize: 30, fontWeight: 600, lineHeight: 1.38, borderColor: "#BDEBD6", background: "#F6FDF9" }}>
        {CAPTION.slice(0, n)}
        {n < CAPTION.length && <span style={{ display: "inline-block", width: 3, height: 34, background: C.emerald, marginLeft: 3, verticalAlign: -6, opacity: t % 10 < 5 ? 1 : 0 }} />}
      </div>
      <In s={sp(t, fps, 14)} style={{ ...row, gap: 10, flexWrap: "wrap" }}>
        <Chip>Caption</Chip>
        <Chip>Deskripsi produk</Chip>
        <Chip>Ide konten</Chip>
      </In>
    </div>
  );
};

export const DemoLaporan: React.FC<D> = ({ t, fps }) => {
  const g = interpolate(t, [0, 22], [0, 1], clamp);
  const ROWS = [
    ["Omzet", "Rp48,7 jt"],
    ["Pesanan", fmtAngka(312 * g)],
    ["Chat terlayani", fmtAngka(1248 * g)],
  ];
  return (
    <div style={{ display: "flex", gap: 22 }}>
      <In s={sp(t, fps, 0)} style={{ flex: 1.3 }}>
        <div style={{ ...box, padding: "18px 22px", boxShadow: "0 12px 30px rgba(0,0,0,0.08)" }}>
          <div style={{ ...row, gap: 12 }}>
            <IconFile size={34} color={C.emeraldDeep} />
            <div>
              <div style={{ fontWeight: 800, fontSize: 26 }}>Laporan Bisnis Mingguan</div>
              <div style={{ fontWeight: 600, fontSize: 19, color: C.inkSoft }}>Semua toko · 7 hari terakhir</div>
            </div>
          </div>
          <div style={{ height: 1.5, background: C.line, margin: "14px 0" }} />
          {ROWS.map(([k, v]) => (
            <div key={k} style={{ ...row, justifyContent: "space-between", padding: "6px 0" }}>
              <div style={{ fontWeight: 600, fontSize: 23, color: C.inkSoft }}>{k}</div>
              <div style={{ fontWeight: 800, fontSize: 25, fontVariantNumeric: "tabular-nums" }}>{v}</div>
            </div>
          ))}
        </div>
      </In>
      <div style={{ flex: 0.8, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <svg width={170} height={170} viewBox="0 0 42 42">
          {[
            [45, C.emerald],
            [30, C.gold],
            [25, "#7DD3B0"],
          ].reduce(
            (acc, [p, col], i) => {
              const off = acc.off;
              acc.el.push(
                <circle key={i} cx={21} cy={21} r={15.9} fill="none" stroke={col as string} strokeWidth={7} strokeDasharray={`${(p as number) * g} ${100 - (p as number) * g}`} strokeDashoffset={25 - off} />,
              );
              acc.off += (p as number) * g;
              return acc;
            },
            { el: [] as React.ReactNode[], off: 0 },
          ).el}
        </svg>
        <In s={sp(t, fps, 12)}>
          <Chip>
            <IconCheck size={20} color={C.emeraldDeep} stroke={3} /> Siap dibagikan
          </Chip>
        </In>
      </div>
    </div>
  );
};

/** Fitur 10: persetujuan manusia + pemantauan aktivitas AI. Ketukan "Setujui" pada t = TAP. */
export const TAP = 54;
export const DemoKendali: React.FC<D> = ({ t, fps }) => {
  const tapped = t >= TAP;
  const press = interpolate(t, [TAP - 4, TAP, TAP + 5], [1, 0.92, 1], clamp);
  const cursor = interpolate(t, [20, TAP - 2], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const toast = sp(t, fps, TAP + 4);
  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 14 }}>
      <In s={sp(t, fps, 0)}>
        <div style={{ ...box, padding: "18px 22px", border: `2px solid ${C.gold}`, background: "#FFFCF3" }}>
          <div style={{ ...row, gap: 10 }}>
            <IconSpark size={28} color={C.goldDeep} />
            <div style={{ fontWeight: 800, fontSize: 22, color: C.goldDeep, letterSpacing: 1 }}>SARAN AI AGENT · MENUNGGU PERSETUJUAN</div>
          </div>
          <div style={{ fontWeight: 700, fontSize: 29, marginTop: 10, lineHeight: 1.3 }}>Kirim promo diskon 10% ke 120 pelanggan setia?</div>
          <div style={{ ...row, gap: 14, marginTop: 16 }}>
            <div style={{ flex: 1, textAlign: "center", padding: "14px 0", borderRadius: 16, border: `2px solid ${C.line}`, fontWeight: 800, fontSize: 25, color: C.inkSoft }}>Tinjau dulu</div>
            <div
              style={{
                flex: 1,
                textAlign: "center",
                padding: "14px 0",
                borderRadius: 16,
                background: tapped ? C.emeraldDeep : C.emerald,
                color: C.white,
                fontWeight: 800,
                fontSize: 25,
                transform: `scale(${press})`,
                boxShadow: tapped ? `0 0 0 ${Math.max(0, 14 - (t - TAP))}px ${C.emerald}44` : undefined,
              }}
            >
              {tapped ? "Disetujui" : "Setujui"}
            </div>
          </div>
        </div>
      </In>
      <In s={sp(t, fps, 8)}>
        <div style={{ ...box, ...row, padding: "14px 18px" }}>
          <IconShield size={34} color={C.emeraldDeep} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 24 }}>Mode persetujuan manual</div>
            <div style={{ fontWeight: 600, fontSize: 19, color: C.inkSoft }}>Aksi penting menunggu keputusan Anda</div>
          </div>
          <div style={{ width: 70, height: 40, borderRadius: 20, background: C.emerald, position: "relative" }}>
            <div style={{ position: "absolute", top: 4, left: 34, width: 32, height: 32, borderRadius: 16, background: C.white }} />
          </div>
        </div>
      </In>
      <In s={toast}>
        <div style={{ ...row, gap: 12, background: C.ink, color: C.white, borderRadius: 18, padding: "14px 20px", fontWeight: 700, fontSize: 23, visibility: t >= TAP + 4 ? "visible" : "hidden" }}>
          <IconCheck size={26} color={C.mint} stroke={3} /> Disetujui oleh Anda · tercatat di log aktivitas
        </div>
      </In>
      {/* kursor/ketukan jari */}
      {t >= 18 && t < TAP + 24 && (
        <div
          style={{
            position: "absolute",
            left: interpolate(cursor, [0, 1], [780, 640]),
            top: interpolate(cursor, [0, 1], [330, 118]),
            width: 56,
            height: 56,
            borderRadius: 28,
            background: "rgba(255,255,255,0.55)",
            border: `3px solid ${C.ink}`,
            transform: `scale(${press})`,
            opacity: interpolate(t, [18, 24, TAP + 14, TAP + 24], [0, 1, 1, 0], clamp),
          }}
        />
      )}
    </div>
  );
};
