import { toByte } from './color.js';

/**
 * "How light is it?" — luma from ITU-R BT.601, the classic formula for
 * turning a colour photo into black and white:
 *
 *     lightness = (0.299 × R + 0.587 × G + 0.114 × B) ÷ 255
 *
 * Green weighs most and blue least because that is how bright each light
 * looks to our eyes. Computed on the rounded bytes the page shows, with
 * integer thousandths, so every worked step is exact and calculator-checkable.
 */

/** Weights in thousandths (they add up to 1000). */
export const LUMA_WEIGHTS = Object.freeze({ r: 299, g: 587, b: 114 });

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
  const thousandths = {
    r: LUMA_WEIGHTS.r * r,
    g: LUMA_WEIGHTS.g * g,
    b: LUMA_WEIGHTS.b * b,
  };
  const sum = thousandths.r + thousandths.g + thousandths.b;
  return {
    r,
    g,
    b,
    parts: { r: thousandths.r / 1000, g: thousandths.g / 1000, b: thousandths.b / 1000 },
    luma: sum / 1000,
    share: sum / 255000,
    gray: toByte(sum / 1000),
  };
}

/** 'veryDark' | 'dark' | 'medium' | 'light' | 'veryLight' */
export function lightnessLevel(share) {
  const match = LEVELS.find(([, min]) => share >= min);
  return match ? match[0] : 'veryDark';
}
