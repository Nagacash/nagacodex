/** Camera moves for the `/me` character screens. Model: 3.6 tall, feet at y=0, facing +Z. */
export type Framing = { targetY: number; distance: number; azimuthDeg: number };
/** Keyframes spread evenly over the screen's scroll length. */
export type Shot = readonly Framing[];

const at = (targetY: number, distance: number, azimuthDeg: number): Framing => ({
  targetY,
  distance,
  azimuthDeg,
});

export const SHOTS: readonly [Shot, Shot, Shot] = [
  // The opening: face, both sides of it, chest, waist, shoes, full body.
  [at(3.38, 2, 0), at(3.35, 1.5, 28), at(3.4, 1.55, -28), at(3, 2.8, 22), at(2.4, 4, -24), at(0.8, 3.6, 20), at(1.85, 8, 0)],
  [at(1.85, 8, -28), at(3.2, 2.3, 24), at(2.9, 3.2, -16)],
  [at(3.15, 2.4, 28), at(2.3, 4.6, 0), at(1.85, 8, -22)],
];

const MAX_DEG = 30; // the side profile is weak; never go past this

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function cameraAt(
  shot: Shot,
  progress: number,
  still: boolean,
): { position: [number, number, number]; target: [number, number, number] } {
  const span = (still ? 0 : clamp(progress, 0, 1)) * (shot.length - 1);
  const i = Math.min(Math.floor(span), shot.length - 2);
  const f = span - i;
  const t = f * f * (3 - 2 * f); // ease in and out of each keyframe
  const [a, b] = [shot[i], shot[i + 1]];
  const distance = mix(a.distance, b.distance, t);
  const targetY = mix(a.targetY, b.targetY, t);
  const rad = (clamp(mix(a.azimuthDeg, b.azimuthDeg, t), -MAX_DEG, MAX_DEG) * Math.PI) / 180;
  return {
    position: [Math.sin(rad) * distance, targetY, Math.cos(rad) * distance],
    target: [0, targetY, 0],
  };
}
