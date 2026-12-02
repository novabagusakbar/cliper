import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const FONT = "Plus Jakarta Sans";
for (const weight of ["400", "500", "600", "700", "800"]) {
  loadFont({
    family: FONT,
    url: staticFile(`fonts/plus-jakarta-sans-latin-${weight}-normal.woff2`),
    weight,
  });
}

/** Palet HadirFlow: emerald (utama), putih (pendukung), emas (aksen). */
export const C = {
  bgDeep: "#021A14",
  bg: "#04261D",
  bgSoft: "#073A2C",
  emerald: "#10B981",
  emeraldDeep: "#047857",
  emeraldDark: "#065F46",
  mint: "#6EE7B7",
  white: "#FFFFFF",
  ink: "#0B1F19",
  inkSoft: "#4B635A",
  line: "#E3ECE8",
  panel: "#F7FBF9",
  gold: "#E5B94E",
  goldLight: "#F8DE8A",
  goldDeep: "#B8862B",
  alert: "#F97362",
  amber: "#F5A524",
} as const;

export const GOLD_GRADIENT = `linear-gradient(135deg, ${C.goldLight} 0%, ${C.gold} 45%, ${C.goldDeep} 100%)`;
export const EMERALD_GRADIENT = `linear-gradient(135deg, #34D399 0%, ${C.emerald} 45%, ${C.emeraldDeep} 100%)`;

export const goldText: React.CSSProperties = {
  background: GOLD_GRADIENT,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};
