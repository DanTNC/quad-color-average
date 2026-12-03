/**
 * Colour helpers. An `rgb` argument is { r, g, b } with channels in 0–255
 * (floats allowed, so averages keep their precision until display).
 */

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const toByte = (value) => clamp(Math.round(value), 0, 255);

/** sRGB byte (0–255) → linear-light value (0–1): the real amount of light. */
export function srgbByteToLinear(byte) {
  const c = byte / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** Linear-light value (0–1) → sRGB byte (0–255, float). */
export function linearToSrgbByte(linear) {
  const c = linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055;
  return c * 255;
}

const hex2 = (byte) => byte.toString(16).padStart(2, '0').toUpperCase();

/** #RRGGBB, or #RRGGBBAA when alpha < 1. */
export function rgbToHex(rgb, alpha = 1) {
  const base = `#${hex2(toByte(rgb.r))}${hex2(toByte(rgb.g))}${hex2(toByte(rgb.b))}`;
  return alpha < 1 ? base + hex2(toByte(alpha * 255)) : base;
}
