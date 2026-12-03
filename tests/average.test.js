import { test } from 'node:test';
import assert from 'node:assert/strict';
import { averageColorInPolygon } from '../js/average.js';

/** Builds an RGBA buffer from a function (x, y) => [r, g, b, a]. */
function makeRegion(width, height, pixelAt, originX = 0, originY = 0) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      data.set(pixelAt(x + originX, y + originY), (y * width + x) * 4);
    }
  }
  return { data, width, height, originX, originY };
}

const rect = (x0, y0, x1, y1) => [
  { x: x0, y: y0 },
  { x: x1, y: y0 },
  { x: x1, y: y1 },
  { x: x0, y: y1 },
];

test('averages only the pixels whose centres are inside', () => {
  // Left half black, right half white, 4x2 image.
  const region = makeRegion(4, 2, (x) => (x < 2 ? [0, 0, 0, 255] : [255, 255, 255, 255]));
  const whole = averageColorInPolygon(region, rect(0, 0, 4, 2));
  assert.equal(whole.pixels, 8);
  assert.deepEqual(whole.color, { r: 127.5, g: 127.5, b: 127.5 });
  assert.equal(whole.alpha, 1);

  const rightOnly = averageColorInPolygon(region, rect(2, 0, 4, 2));
  assert.equal(rightOnly.pixels, 4);
  assert.deepEqual(rightOnly.color, { r: 255, g: 255, b: 255 });
});

test('respects the region origin offset', () => {
  const region = makeRegion(2, 2, (x) => (x === 10 ? [200, 0, 0, 255] : [0, 0, 200, 255]), 10, 20);
  const result = averageColorInPolygon(region, rect(10, 20, 11, 22));
  assert.equal(result.pixels, 2);
  assert.deepEqual(result.color, { r: 200, g: 0, b: 0 });
});

test('linear-light averaging of black and white gives the brighter sRGB mid-grey', () => {
  const region = makeRegion(2, 1, (x) => (x === 0 ? [0, 0, 0, 255] : [255, 255, 255, 255]));
  const result = averageColorInPolygon(region, rect(0, 0, 2, 1), { linear: true });
  assert.ok(Math.abs(result.color.r - 187.5) < 0.5, `got ${result.color.r}`);
});

test('weights colour by alpha and reports mean alpha', () => {
  const region = makeRegion(2, 1, (x) => (x === 0 ? [255, 0, 0, 255] : [0, 0, 255, 0]));
  const result = averageColorInPolygon(region, rect(0, 0, 2, 1));
  assert.deepEqual(result.color, { r: 255, g: 0, b: 0 });
  assert.equal(result.alpha, 0.5);
});

test('fully transparent and empty selections return no colour', () => {
  const clear = makeRegion(2, 2, () => [10, 20, 30, 0]);
  assert.deepEqual(averageColorInPolygon(clear, rect(0, 0, 2, 2)), { pixels: 4, alpha: 0, color: null });
  const sliver = averageColorInPolygon(clear, rect(0, 0, 0.2, 2));
  assert.deepEqual(sliver, { pixels: 0, alpha: 0, color: null });
});
