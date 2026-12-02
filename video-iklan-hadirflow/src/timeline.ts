import tl from "./data/timeline.json";
import naskah from "./data/naskah.json";
import durasi from "./data/durasi-suara.json";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION_SEC = 60;
export const TOTAL_FRAMES = DURATION_SEC * FPS; // 1800 frame = tepat 60 detik

export const s2f = (s: number) => Math.round(s * FPS);

export const SCENES = tl.adegan.map((a) => ({ ...a, from: s2f(a.mulai), dur: s2f(a.selesai - a.mulai) }));
export const BOUNDARIES = tl.batas.map(s2f);
export const TL = tl;

export type Baris = { id: string; adegan: number; mulai: number; teks: string; potongan: string[] };
const D = durasi as Record<string, number>;

/** Baris voice over beserta durasi rekaman sebenarnya. */
export const VO = (naskah.baris as Baris[]).map((b) => ({
  ...b,
  dur: D[b.id] ?? 3,
  from: s2f(b.mulai),
  frames: Math.ceil((D[b.id] ?? 3) * FPS) + 2,
}));

/** Potongan subtitle: waktu dibagi proporsional terhadap jumlah huruf di dalam satu baris. */
export const SUBTITLES = VO.flatMap((b) => {
  const total = b.potongan.reduce((n, p) => n + p.length + 6, 0);
  let t = b.mulai;
  return b.potongan.map((p, i) => {
    const len = ((p.length + 6) / total) * b.dur;
    const start = t;
    t += len;
    const end = i === b.potongan.length - 1 ? b.mulai + b.dur + 0.3 : t;
    return { teks: p, from: s2f(start), to: s2f(end) };
  });
});
