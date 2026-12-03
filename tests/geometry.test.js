import { test } from 'node:test';
import assert from 'node:assert/strict';
import { polygonSpansAtY, boundingBox, translateWithin } from '../js/geometry.js';

const square = [
  { x: 2, y: 2 },
  { x: 6, y: 2 },
  { x: 6, y: 6 },
  { x: 2, y: 6 },
];

test('polygonSpansAtY returns the inside interval of a square', () => {
  assert.deepEqual(polygonSpansAtY(square, 3.5), [[2, 6]]);
  assert.deepEqual(polygonSpansAtY(square, 1.5), []);
  assert.deepEqual(polygonSpansAtY(square, 6.5), []);
});

test('polygonSpansAtY counts a vertex once', () => {
  const diamond = [
    { x: 4, y: 0 },
    { x: 8, y: 4 },
    { x: 4, y: 8 },
    { x: 0, y: 4 },
  ];
  assert.deepEqual(polygonSpansAtY(diamond, 4), [[0, 8]]);
  assert.deepEqual(polygonSpansAtY(diamond, 2), [[2, 6]]);
});

test('polygonSpansAtY splits a self-intersecting (bow-tie) quad using even-odd', () => {
  const bowtie = [
    { x: 0, y: 0 },
    { x: 8, y: 8 },
    { x: 8, y: 0 },
    { x: 0, y: 8 },
  ];
  assert.deepEqual(polygonSpansAtY(bowtie, 2), [[0, 2], [6, 8]]);
});

test('boundingBox snaps outward to whole pixels and clips to the image', () => {
  const quad = [
    { x: -3, y: 1.2 },
    { x: 4.5, y: 0.7 },
    { x: 12, y: 5.1 },
    { x: 1, y: 9.9 },
  ];
  assert.deepEqual(boundingBox(quad, 10, 8), { x: 0, y: 0, width: 10, height: 8 });
  assert.deepEqual(boundingBox(square, 10, 10), { x: 2, y: 2, width: 4, height: 4 });
});

test('translateWithin moves every point but keeps the shape inside the bounds', () => {
  assert.deepEqual(translateWithin(square, 1, -1, 10, 10), square.map((p) => ({ x: p.x + 1, y: p.y - 1 })));
  const pushed = translateWithin(square, 100, -100, 10, 10);
  assert.deepEqual(pushed.map((p) => p.x), [6, 10, 10, 6]);
  assert.deepEqual(pushed.map((p) => p.y), [0, 0, 4, 4]);
  assert.notEqual(pushed, square, 'returns a new array');
});
