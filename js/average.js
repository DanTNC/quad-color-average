import { polygonSpansAtY } from './geometry.js';
import { srgbByteToLinear, linearToSrgbByte } from './color.js';

const LINEAR_LUT = Float64Array.from({ length: 256 }, (_, byte) => srgbByteToLinear(byte));

const EMPTY = Object.freeze({ pixels: 0, alpha: 0, color: null });

/**
 * Average colour of the pixels whose centres fall inside `polygon`.
 *
 * @param region  { data: RGBA bytes, width, height, originX, originY } — a crop
 *                of the image (e.g. from getImageData) and where it sits in it.
 * @param polygon array of { x, y } in image pixel coordinates.
 * @param options { linear }: average in linear light instead of gamma-encoded sRGB.
 * @returns { pixels, alpha (mean, 0–1), color: { r, g, b } 0–255 floats | null }.
 *          Colour is alpha-weighted, so transparent pixels don't drag it to black.
 */
export function averageColorInPolygon(region, polygon, options = {}) {
  const { data, width, height, originX = 0, originY = 0 } = region;
  const decode = options.linear ? (byte) => LINEAR_LUT[byte] : (byte) => byte;

  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let sumAlpha = 0;
  let pixels = 0;

  for (let row = 0; row < height; row++) {
    const spans = polygonSpansAtY(polygon, originY + row + 0.5);
    for (const [x0, x1] of spans) {
      // Pixel column c is inside when x0 <= originX + c + 0.5 < x1.
      const start = Math.max(0, Math.ceil(x0 - 0.5 - originX));
      const end = Math.min(width, Math.ceil(x1 - 0.5 - originX));
      for (let col = start; col < end; col++) {
        const i = (row * width + col) * 4;
        const weight = data[i + 3] / 255;
        sumR += decode(data[i]) * weight;
        sumG += decode(data[i + 1]) * weight;
        sumB += decode(data[i + 2]) * weight;
        sumAlpha += weight;
        pixels++;
      }
    }
  }

  if (pixels === 0) return EMPTY;
  if (sumAlpha === 0) return { pixels, alpha: 0, color: null };

  const encode = options.linear ? (sum) => linearToSrgbByte(sum / sumAlpha) : (sum) => sum / sumAlpha;
  return {
    pixels,
    alpha: sumAlpha / pixels,
    color: { r: encode(sumR), g: encode(sumG), b: encode(sumB) },
  };
}
