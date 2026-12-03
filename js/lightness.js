import { toByte } from './color.js';

/**
 * "How light is it?" — the plain average of the three channels:
 *
 *     lightness = (R + G + B) ÷ 3 ÷ 255  =  (R + G + B) ÷ 765
 *
 * Every channel counts the same. (Our eyes see green as brighter than blue,
 * so pure green and pure blue both score 33.3% here; the page says so.)
 * Computed on the rounded bytes the page shows, so the worked steps match a
 * calculator.
 */

const CHANNELS = 3;
const MAX_BYTE = 255;
export const MAX_TOTAL = CHANNELS * MAX_BYTE; // 765

/** Lower bounds of each level, checked from the top. */
const LEVELS = [
  ['veryLight', 0.8],
  ['light', 0.6],
  ['medium', 0.4],
  ['dark', 0.2],
];

export function lightness(rgb) {
  const r = toByte(rgb.r);
  const g = toByte(rgb.g);
  const b = toByte(rgb.b);
  const total = r + g + b;
  return { r, g, b, total, share: total / MAX_TOTAL, gray: toByte(total / CHANNELS) };
}

/** 'veryDark' | 'dark' | 'medium' | 'light' | 'veryLight' */
export function lightnessLevel(share) {
  const match = LEVELS.find(([, min]) => share >= min);
  return match ? match[0] : 'veryDark';
}
