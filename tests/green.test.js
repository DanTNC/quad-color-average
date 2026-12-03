import { test } from 'node:test';
import assert from 'node:assert/strict';
import { greenShare, greenLevel, EVEN_SHARE } from '../js/green.js';

test('greenShare is G ÷ (R + G + B) on the displayed (rounded) RGB', () => {
  assert.deepEqual(greenShare({ r: 220, g: 90, b: 116 }), { r: 220, g: 90, b: 116, total: 426, share: 90 / 426 });
  const rounded = greenShare({ r: 127.5, g: 0.4, b: 254.6 });
  assert.deepEqual([rounded.r, rounded.g, rounded.b, rounded.total], [128, 0, 255, 383]);
});

test('reference colours', () => {
  assert.equal(greenShare({ r: 0, g: 255, b: 0 }).share, 1, 'pure green');
  assert.equal(greenShare({ r: 0, g: 40, b: 0 }).share, 1, 'dark green is just as green');
  assert.equal(greenShare({ r: 255, g: 0, b: 0 }).share, 0, 'pure red');
  assert.equal(greenShare({ r: 128, g: 128, b: 128 }).share, EVEN_SHARE, 'grey = one third');
  assert.equal(greenShare({ r: 255, g: 255, b: 255 }).share, EVEN_SHARE, 'white = one third');
});

test('black has no light, so there is no share', () => {
  assert.deepEqual(greenShare({ r: 0, g: 0, b: 0 }), { r: 0, g: 0, b: 0, total: 0, share: null });
});

test('greenLevel buckets the share', () => {
  assert.equal(greenLevel(null), 'none');
  assert.equal(greenLevel(0), 'low');
  assert.equal(greenLevel(0.2999), 'low');
  assert.equal(greenLevel(0.3), 'even');
  assert.equal(greenLevel(EVEN_SHARE), 'even');
  assert.equal(greenLevel(0.37), 'some');
  assert.equal(greenLevel(0.5), 'high');
  assert.equal(greenLevel(0.7), 'super');
  assert.equal(greenLevel(1), 'super');
});
