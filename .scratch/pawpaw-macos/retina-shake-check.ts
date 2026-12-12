// Retina (2x) + 1x self-check for the shake detector. Run: node .scratch/pawpaw-macos/retina-shake-check.ts
import assert from 'node:assert/strict';
import { createShakeDetector } from '../../src/shake.ts';

type Point = [number, number, number];
const run = (points: Point[], scaleFactor?: number) => {
  const detect = createShakeDetector(scaleFactor);
  return points.map(([x, y, t]) => detect(x, y, t)).at(-1);
};
const zigzagX = (amplitude: number, dt: number, count = 6): Point[] =>
  Array.from({ length: count }, (_, i): Point => [i % 2 ? amplitude : 0, 0, i * dt]);
const zigzagY = (amplitude: number, dt: number, count = 6): Point[] =>
  Array.from({ length: count }, (_, i): Point => [0, i % 2 ? amplitude : 0, i * dt]);

// 1x baseline parity
assert.equal(run(zigzagX(40, 100)), true, '1x: fast left-right shake triggers dizzy');
assert.equal(run(zigzagX(40, 400)), false, '1x: slow back and forth is not a shake');
assert.equal(
  run(Array.from({ length: 30 }, (_, i): Point => [i * 20 + (i % 2) * 3, 0, i * 30])),
  false,
  '1x: 3px jitter during steady drag is ignored',
);

// 2x Retina: onMoved reports physical px, so 4-5 logical pt wobble is 8-10 physical px.
assert.equal(
  run(Array.from({ length: 30 }, (_, i): Point => [i * 40, (i % 2) * 8, i * 30]), 2),
  false,
  '2x Retina: 4pt (8 physical px) Y-jitter during steady horizontal drag must not trigger dizzy',
);
assert.equal(
  run(zigzagX(10, 80, 8), 2),
  false,
  '2x Retina: 5pt (10 physical px) micro-wobble is below scaled MIN_STEP (12 physical px)',
);
assert.equal(
  run(zigzagX(80, 100), 2),
  true,
  '2x Retina: real horizontal shake (40pt / 80 physical px) triggers dizzy',
);
assert.equal(
  run(zigzagX(24, 100), 2),
  true,
  '2x Retina: moderate horizontal shake (12pt / 24 physical px) triggers dizzy',
);
assert.equal(
  run(zigzagY(80, 100), 2),
  true,
  '2x Retina: real vertical shake (40pt / 80 physical px) triggers dizzy',
);
assert.equal(
  run(zigzagX(80, 400), 2),
  false,
  '2x Retina: slow back-and-forth outside SHAKE_MS does not trigger dizzy',
);
assert.equal(
  run(Array.from({ length: 30 }, (_, i): Point => [i * 40, i * 10, i * 30]), 2),
  false,
  '2x Retina: steady diagonal drag does not trigger dizzy',
);

// Edge cases for scaleFactor clamping
assert.equal(run(zigzagX(40, 100), 0), true, 'invalid scaleFactor=0 falls back safely to 1');
assert.equal(run(zigzagX(40, 100), Number.NaN), true, 'NaN scaleFactor falls back safely to 1');

console.log('retina-shake-check: PASS');
