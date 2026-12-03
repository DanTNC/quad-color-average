import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lightness, lightnessLevel } from '../js/lightness.js';

test('lightness is BT.601 luma ÷ 255, with exact worked steps', () => {
  const result = lightness({ r: 76, g: 154, b: 42 });
  assert.deepEqual([result.r, result.g, result.b], [76, 154, 42]);
  assert.deepEqual(result.parts, { r: 22.724, g: 90.398, b: 4.788 });
  assert.equal(result.luma, 117.91);
  assert.equal(result.share, 117.91 / 255);
  assert.equal(result.gray, 118, 'black-and-white equivalent');
});

test('reference colours', () => {
  assert.equal(lightness({ r: 255, g: 255, b: 255 }).share, 1, 'white');
  assert.equal(lightness({ r: 0, g: 0, b: 0 }).share, 0, 'black');
  assert.equal(lightness({ r: 0, g: 255, b: 0 }).share, 0.587, 'green looks bright');
  assert.equal(lightness({ r: 0, g: 0, b: 255 }).share, 0.114, 'blue looks dark');
  assert.equal(lightness({ r: 127.5, g: 127.5, b: 127.5 }).gray, 128, 'uses the rounded displayed RGB');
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
