// Self-check for the shake detector. Run: node .scratch/pawpaw-windows/shake-check.ts
import assert from 'node:assert/strict';
import { createShakeDetector } from '../../src/shake.ts';

const run = (points: [number, number, number][]) => { const d = createShakeDetector(); return points.map(([x, y, t]) => d(x, y, t)).at(-1); };
const zigzag = (dt: number) => Array.from({ length: 6 }, (_, i): [number, number, number] => [i % 2 ? 40 : 0, 0, i * dt]);

assert.equal(run(zigzag(100)), true, 'fast left-right shake is dizzy');
assert.equal(run(zigzag(400)), false, 'slow back and forth is not a shake');
assert.equal(run(Array.from({ length: 30 }, (_, i): [number, number, number] => [i * 20, i * 5, i * 30])), false, 'steady drag is not a shake');
assert.equal(run(Array.from({ length: 6 }, (_, i): [number, number, number] => [0, i % 2 ? 40 : 0, i * 100])), true, 'up-down shake counts');
assert.equal(run(Array.from({ length: 30 }, (_, i): [number, number, number] => [i * 20 + (i % 2) * 3, 0, i * 30])), false, 'small jitter is ignored');
console.log('shake-check: PASS');
