import { Easing, interpolate, spring } from "remotion";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0 -> 1 dengan easing halus antara frame `start` dan `start + dur`. */
export const prog = (frame: number, start: number, dur: number, ease = Easing.bezier(0.22, 1, 0.36, 1)) =>
  interpolate(frame, [start, start + dur], [0, 1], { ...clamp, easing: ease });

/** 1 -> 0 (untuk keluar). */
export const progOut = (frame: number, start: number, dur: number) =>
  interpolate(frame, [start, start + dur], [1, 0], { ...clamp, easing: Easing.bezier(0.55, 0, 0.75, 0.2) });

export const pop = (frame: number, fps: number, start: number, damping = 13, mass = 0.8) =>
  spring({ frame: frame - start, fps, config: { damping, mass, stiffness: 140 } });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export { clamp };
