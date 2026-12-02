import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { s2f } from "../timeline";
import { FONT } from "../theme";

/** Catatan kejujuran: dashboard di video adalah simulasi visual, bukan tangkapan data nyata. */
export const Disclaimer: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [s2f(13.6), s2f(14.2), s2f(49.4), s2f(49.9)], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 262 }}>
      <div style={{ opacity: o * 0.75, fontFamily: FONT, fontWeight: 500, fontSize: 22, color: "rgba(255,255,255,0.85)", letterSpacing: 0.5 }}>
        Tampilan dashboard merupakan simulasi visual. Angka bersifat ilustrasi.
      </div>
    </AbsoluteFill>
  );
};
