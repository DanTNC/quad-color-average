import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatColor } from '../js/format.js';

test('shows only HEX and RGB', () => {
  const rows = formatColor({ r: 255, g: 0, b: 0 });
  assert.deepEqual(
    rows.map(({ label, value }) => [label, value]),
    [
      ['HEX', '#FF0000'],
      ['RGB', 'rgb(255, 0, 0)'],
    ],
  );
});

test('rounds averaged (fractional) channels to whole numbers', () => {
  const rows = formatColor({ r: 127.5, g: 0.4, b: 254.6 });
  assert.deepEqual(rows.map((row) => row.value), ['#8000FF', 'rgb(128, 0, 255)']);
});

test('every row carries a short plain-language hint', () => {
  for (const row of formatColor({ r: 10, g: 200, b: 90 })) {
    assert.equal(typeof row.hint, 'string', row.label);
    assert.ok(row.hint.length > 0 && row.hint.length <= 24, `${row.label}: ${row.hint}`);
  }
});
