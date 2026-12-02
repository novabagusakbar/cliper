import React from "react";
import { C } from "../theme";

/**
 * Ilustrasi vektor pemilik bisnis online di balik laptop.
 * mood "stres": tangan memegang kepala, alis cemas, keringat.
 * mood "tenang": bersandar santai memegang cangkir, tersenyum.
 * `t` = waktu (frame) untuk animasi mikro (napas, goyang).
 */
export const Character: React.FC<{ mood: "stres" | "tenang"; t: number; width?: number; screenGlow?: string }> = ({
  mood,
  t,
  width = 600,
  screenGlow = C.mint,
}) => {
  const stres = mood === "stres";
  const SKIN = "#C98E62";
  const SKIN_SHADE = "#A8714A";
  const HAIR = "#1D1A1A";
  const SHIRT = stres ? "#2F4F47" : "#0E7A5A";
  const SHIRT_SHADE = stres ? "#24403A" : "#0A6049";
  const breathe = Math.sin(t / 18) * (stres ? 2.2 : 3);
  const shake = stres ? Math.sin(t * 0.9) * 1.6 + Math.sin(t * 2.3) * 0.8 : 0;
  const headTilt = stres ? Math.sin(t / 7) * 2.5 : Math.sin(t / 40) * 2 - 3;

  const arm = (d: string, key: string) => (
    <g key={key}>
      <path d={d} stroke={SHIRT_SHADE} strokeWidth={50} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={SHIRT} strokeWidth={44} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

  return (
    <svg width={width} height={(width * 720) / 600} viewBox="0 0 600 720" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id={`screen-${mood}`} cx="50%" cy="100%" r="80%">
          <stop offset="0%" stopColor={screenGlow} stopOpacity={0.55} />
          <stop offset="100%" stopColor={screenGlow} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`desk-${mood}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0C3D30" />
          <stop offset="100%" stopColor="#062A21" />
        </linearGradient>
        <linearGradient id={`laptop-${mood}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E9EFEC" />
          <stop offset="100%" stopColor="#B9C7C1" />
        </linearGradient>
      </defs>

      {/* kursi */}
      <rect x="150" y="300" width="300" height="330" rx="60" fill="#0A2E25" opacity={0.9} />

      <g transform={`translate(${shake}, ${breathe * 0.6})`}>
        {/* badan */}
        <path d="M150 640 C150 500, 200 430, 300 425 C400 430, 450 500, 450 640 Z" fill={SHIRT} />
        <path d="M265 428 L300 478 L335 428" fill="none" stroke={SHIRT_SHADE} strokeWidth={8} strokeLinejoin="round" />
        {/* leher */}
        <rect x="278" y="370" width="44" height="62" rx="16" fill={SKIN_SHADE} />

        {/* lengan di belakang kepala (stres) */}
        {stres && [arm("M205 470 L140 360 L200 262", "l"), arm("M395 470 L460 360 L400 262", "r")]}

        {/* kepala */}
        <g transform={`rotate(${headTilt} 300 300)`}>
          <ellipse cx="300" cy="292" rx="76" ry="88" fill={SKIN} />
          {/* telinga */}
          <ellipse cx="224" cy="300" rx="12" ry="20" fill={SKIN_SHADE} />
          <ellipse cx="376" cy="300" rx="12" ry="20" fill={SKIN_SHADE} />
          {/* rambut */}
          <path d="M222 286 C214 220, 250 190, 300 190 C356 190, 392 222, 380 290 C372 258, 352 240, 320 236 C292 252, 252 250, 232 262 Z" fill={HAIR} />
          {stres ? (
            <>
              <path d="M252 262 L284 252" stroke={HAIR} strokeWidth={7} strokeLinecap="round" />
              <path d="M316 252 L348 262" stroke={HAIR} strokeWidth={7} strokeLinecap="round" />
              <ellipse cx="270" cy="288" rx="7" ry="8" fill={HAIR} />
              <ellipse cx="330" cy="288" rx="7" ry="8" fill={HAIR} />
              <path d="M280 337 Q290 328 300 337 T320 337" stroke="#5A2E22" strokeWidth={6} fill="none" strokeLinecap="round" />
              {/* keringat */}
              <path
                d={`M372 ${242 + ((t * 1.2) % 30)} q8 14 0 20 q-8 -6 0 -20z`}
                fill="#9BE7FF"
                opacity={1 - ((t * 1.2) % 30) / 30}
              />
            </>
          ) : (
            <>
              <path d="M252 258 Q268 250 284 256" stroke={HAIR} strokeWidth={7} fill="none" strokeLinecap="round" />
              <path d="M316 256 Q332 250 348 258" stroke={HAIR} strokeWidth={7} fill="none" strokeLinecap="round" />
              <path d="M258 290 Q270 278 282 290" stroke={HAIR} strokeWidth={6} fill="none" strokeLinecap="round" />
              <path d="M318 290 Q330 278 342 290" stroke={HAIR} strokeWidth={6} fill="none" strokeLinecap="round" />
              <path d="M274 326 Q300 352 326 326" stroke="#5A2E22" strokeWidth={6} fill="none" strokeLinecap="round" />
              <ellipse cx="256" cy="316" rx="12" ry="7" fill="#E07A6A" opacity={0.35} />
              <ellipse cx="344" cy="316" rx="12" ry="7" fill="#E07A6A" opacity={0.35} />
            </>
          )}
        </g>

        {/* tangan di kepala */}
        {stres && (
          <>
            <circle cx="206" cy="262" r="27" fill={SKIN} />
            <circle cx="394" cy="262" r="27" fill={SKIN} />
          </>
        )}

        {/* lengan santai */}
        {!stres && (
          <>
            {arm("M205 470 L178 575 L250 612", "l")}
            {arm("M395 470 L452 560 L420 500", "r")}
            {/* cangkir */}
            <g transform={`translate(0, ${Math.sin(t / 25) * 3})`}>
              <rect x="392" y="440" width="58" height="66" rx="12" fill={C.white} />
              <path d="M450 456 q22 0 22 18 q0 18 -22 18" stroke={C.white} strokeWidth={8} fill="none" />
              <rect x="392" y="440" width="58" height="12" rx="6" fill={C.gold} />
              {[0, 1].map((k) => (
                <path
                  key={k}
                  d={`M${410 + k * 20} 428 q-8 -14 0 -26 q8 -12 0 -24`}
                  stroke="#FFFFFF"
                  strokeWidth={4}
                  fill="none"
                  strokeLinecap="round"
                  opacity={0.25 + 0.25 * Math.sin(t / 10 + k * 2)}
                />
              ))}
              <circle cx="420" cy="506" r="22" fill={SKIN} />
            </g>
          </>
        )}
      </g>

      {/* meja */}
      <rect x="0" y="610" width="600" height="110" rx="10" fill={`url(#desk-${mood})`} />
      <rect x="0" y="610" width="600" height="6" fill={C.mint} opacity={0.25} />
      {/* cahaya layar */}
      <ellipse cx="300" cy="520" rx="230" ry="120" fill={`url(#screen-${mood})`} />
      {/* laptop (bagian belakang menghadap penonton) */}
      <path d="M170 470 L430 470 L446 612 L154 612 Z" fill={`url(#laptop-${mood})`} />
      <path d="M170 470 L430 470" stroke="#FFFFFF" strokeWidth={3} opacity={0.8} />
      <circle cx="300" cy="540" r="16" fill="#FFFFFF" opacity={0.65} />
      <rect x="130" y="608" width="340" height="12" rx="6" fill="#A9B8B2" />
    </svg>
  );
};
