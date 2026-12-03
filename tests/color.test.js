import { test } from 'node:test';
import assert from 'node:assert/strict';
import { srgbByteToLinear, linearToSrgbByte, rgbToHex, toByte } from '../js/color.js';

const near = (actual, expected, tol, msg) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${msg ?? ''} expected ${expected} ± ${tol}, got ${actual}`);

test('sRGB transfer function round-trips every byte', () => {
  for (let v = 0; v <= 255; v++) {
    near(linearToSrgbByte(srgbByteToLinear(v)), v, 1e-9, `byte ${v}`);
  }
  near(srgbByteToLinear(255), 1, 1e-12);
  near(srgbByteToLinear(0), 0, 1e-12);
  near(srgbByteToLinear(128), 0.2158, 1e-4, 'mid-grey is ~22% of the light');
});

test('toByte rounds and clamps', () => {
  assert.equal(toByte(127.5), 128);
  assert.equal(toByte(-3), 0);
  assert.equal(toByte(300), 255);
});

test('rgbToHex rounds, clamps and adds alpha only when translucent', () => {
  assert.equal(rgbToHex({ r: 26, g: 43, b: 60 }), '#1A2B3C');
  assert.equal(rgbToHex({ r: 25.6, g: 300, b: -4 }), '#1AFF00');
  assert.equal(rgbToHex({ r: 255, g: 0, b: 0 }, 0.5), '#FF000080');
  assert.equal(rgbToHex({ r: 255, g: 0, b: 0 }, 1), '#FF0000');
});
