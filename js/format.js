import { toByte, rgbToHex } from './color.js';

/**
 * The rows shown in the results list, as [{ label, hint, value }].
 * `rgb` is { r, g, b } 0–255 (floats ok; rounded for display).
 */
export function formatColor(rgb) {
  const bytes = [rgb.r, rgb.g, rgb.b].map(toByte);
  return [
    { label: 'HEX', hint: '網頁和畫圖軟體最常用的色碼', value: rgbToHex(rgb) },
    { label: 'RGB', hint: '紅、綠、藍三種光各有多少（0～255）', value: `rgb(${bytes.join(', ')})` },
  ];
}
