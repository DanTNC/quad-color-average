import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lightness, lightnessLevel } from '../js/lightness.js';

test('lightness is (R + G + B) ÷ 3 ÷ 255 on the displayed (rounded) RGB', () => {
  const result = lightness({ r: 104, g: 122, b: 61 });
  assert.deepEqual([result.r, result.g, result.b, result.total], [104, 122, 61, 287]);
  assert.equal(result.share, 287 / 765);
  assert.equal(result.gray, 96, 'average grey = round(287 ÷ 3)');
  assert.deepEqual(lightness({ r: 127.5, g: 0.4, b: 254.6 }).total, 128 + 0 + 255);
});

test('reference colours', () => {
  assert.equal(lightness({ r: 255, g: 255, b: 255 }).share, 1, 'white');
  assert.equal(lightness({ r: 0, g: 0, b: 0 }).share, 0, 'black');
  assert.equal(lightness({ r: 0, g: 255, b: 0 }).share, 1 / 3, 'every pure primary is one third');
  assert.equal(lightness({ r: 0, g: 0, b: 255 }).share, 1 / 3);
});

test('lightnessLevel buckets the share', () => {
  assert.equal(lightnessLevel(0), 'veryDark');
  assert.equal(lightnessLevel(0.1999), 'veryDark');
  assert.equal(lightnessLevel(0.2), 'dark');
  assert.equal(lightnessLevel(0.4), 'medium');
  assert.equal(lightnessLevel(0.6), 'light');
  assert.equal(lightnessLevel(0.8), 'veryLight');
  assert.equal(lightnessLevel(1), 'veryLight');
});
