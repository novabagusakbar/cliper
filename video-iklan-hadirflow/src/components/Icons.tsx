import React from "react";

/** Ikon garis sederhana (digambar sendiri, gaya konsisten: stroke bulat). */
type P = { size?: number; color?: string; stroke?: number };
const Svg: React.FC<P & { children: React.ReactNode }> = ({ size = 48, color = "currentColor", stroke = 2.2, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

export const IconChat: React.FC<P> = (p) => (
  <Svg {...p}>
    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z" />
    <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" strokeWidth={3} />
  </Svg>
);
export const IconStore: React.FC<P> = (p) => (
  <Svg {...p}>
    <path d="M3.5 9.5 5 4h14l1.5 5.5" />
    <path d="M3.5 9.5a2.8 2.8 0 0 0 5.6 0 2.9 2.9 0 0 0 5.8 0 2.8 2.8 0 0 0 5.6 0" />
    <path d="M5 12v8h14v-8" />
    <path d="M10 20v-4.5h4V20" />
  </Svg>
);
export const IconHeadset: React.FC<P> = (p) => (
  <Svg {...p}>
    <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
    <rect x="3" y="13.5" width="4" height="6" rx="1.6" />
    <rect x="17" y="13.5" width="4" height="6" rx="1.6" />
    <path d="M19 19.5c0 1.5-2 2.5-5 2.5" />
  </Svg>
);
export const IconBox: React.FC<P> = (p) => (
  <Svg {...p}>
    <path d="M12 2.8 20.5 7v10L12 21.2 3.5 17V7z" />
    <path d="M3.5 7 12 11.2 20.5 7M12 11.2v10" />
    <path d="m7.8 4.9 8.4 4.2" />
  </Svg>
);
export const IconChart: React.FC<P> = (p) => (
  <Svg {...p}>
    <path d="M3.5 20.5h17" />
    <path d="M6 17v-5M10.5 17V8M15 17v-7M19.5 17V5" />
  </Svg>
);
export const IconTarget: React.FC<P> = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="4.5" />
    <circle cx="12" cy="12" r="1" />
    <path d="m15 9 5-5M17.5 4H20v2.5" />
  </Svg>
);
export const IconGear: React.FC<P> = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M12 2.5v2.6M12 18.9v2.6M21.5 12h-2.6M5.1 12H2.5M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8M18.7 18.7l-1.8-1.8M7.1 7.1 5.3 5.3" />
    <circle cx="12" cy="12" r="6.6" />
  </Svg>
);
export const IconSpark: React.FC<P> = (p) => (
  <Svg {...p}>
    <path d="M12 3.5 13.9 9 19.5 11 13.9 13 12 18.5 10.1 13 4.5 11 10.1 9z" />
    <path d="M19 3v3.5M17.2 4.7h3.6M5 17.5v3M3.5 19h3" />
  </Svg>
);
export const IconReport: React.FC<P> = (p) => (
  <Svg {...p}>
    <path d="M6 2.8h8.5L19 7.3v13.9H6z" />
    <path d="M14.5 2.8v4.5H19" />
    <path d="M9 17v-3M12 17v-5M15 17v-2" />
  </Svg>
);
export const IconShield: React.FC<P> = (p) => (
  <Svg {...p}>
    <path d="M12 2.8 19.5 6v5.5c0 4.6-3.2 8.4-7.5 9.7-4.3-1.3-7.5-5.1-7.5-9.7V6z" />
    <circle cx="12" cy="10" r="2.3" />
    <path d="M8.3 16c.8-1.7 2.1-2.6 3.7-2.6s2.9.9 3.7 2.6" />
  </Svg>
);
export const IconCheck: React.FC<P> = (p) => (
  <Svg {...p}>
    <path d="m4.5 12.5 4.8 4.8L19.5 7" />
  </Svg>
);
export const IconClock: React.FC<P> = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </Svg>
);
export const IconTrend: React.FC<P> = (p) => (
  <Svg {...p}>
    <path d="m3.5 16.5 5.5-5.5 4 4 7.5-7.5" />
    <path d="M15 7.5h5.5V13" />
  </Svg>
);
export const IconBell: React.FC<P> = (p) => (
  <Svg {...p}>
    <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z" />
    <path d="M10 20.5a2 2 0 0 0 4 0" />
  </Svg>
);
export const IconFile: React.FC<P> = (p) => (
  <Svg {...p}>
    <path d="M6 2.8h8.5L19 7.3v13.9H6z" />
    <path d="M14.5 2.8v4.5H19M9 12h6M9 15.5h6" />
  </Svg>
);
