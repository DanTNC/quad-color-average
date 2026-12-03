import { toByte } from './color.js';

/**
 * "How green is it?" — the Green Chromatic Coordinate (GCC):
 *
 *     green share = G ÷ (R + G + B)
 *
 * It is the fraction of the colour's light that is green. Equal R, G, B
 * (grey, white) gives exactly 1/3; above that the colour leans green, 1 is
 * pure green. Brightness cancels out, so a dark and a light leaf of the same
 * hue score the same. Caveat: yellow (R = G, B = 0) also scores 1/2.
 *
 * Computed from the rounded bytes that the page shows, so anyone can redo
 * the division with a calculator and get the same answer.
 */

export const EVEN_SHARE = 1 / 3;

/** Lower bounds of each level, checked from the top. */
const LEVELS = [
  ['super', 0.7],
  ['high', 0.5],
  ['some', 0.37],
  ['even', 0.3],
];

export function greenShare(rgb) {
  const r = toByte(rgb.r);
  const g = toByte(rgb.g);
  const b = toByte(rgb.b);
  const total = r + g + b;
  return { r, g, b, total, share: total === 0 ? null : g / total };
}

/** 'none' (black) | 'low' | 'even' | 'some' | 'high' | 'super' */
export function greenLevel(share) {
  if (share === null) return 'none';
  const match = LEVELS.find(([, min]) => share >= min);
  return match ? match[0] : 'low';
}
