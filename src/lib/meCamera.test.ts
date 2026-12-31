import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SHOTS, cameraAt } from './meCamera';

const azimuth = ([x, , z]: [number, number, number]) => (Math.atan2(x, z) * 180) / Math.PI;

const flat = ([x, , z]: [number, number, number]) => Math.hypot(x, z);

test('camera never goes past 30° from the front', () => {
  for (const shot of SHOTS) {
    for (const p of [-1, 0, 0.25, 0.5, 1, 2]) {
      assert.ok(Math.abs(azimuth(cameraAt(shot, p, false).position)) <= 30 + 1e-9);
    }
  }
});

test('camera flies from the first keyframe to the last', () => {
  for (const shot of SHOTS) {
    const start = cameraAt(shot, 0, false);
    const end = cameraAt(shot, 1, false);
    assert.ok(Math.abs(flat(start.position) - shot[0].distance) < 1e-9);
    assert.ok(Math.abs(flat(end.position) - shot.at(-1)!.distance) < 1e-9);
    assert.equal(start.target[1], shot[0].targetY);
    assert.equal(end.target[1], shot.at(-1)!.targetY);
  }
});

test('progress is clamped', () => {
  assert.deepEqual(cameraAt(SHOTS[1], -1, false), cameraAt(SHOTS[1], 0, false));
  assert.deepEqual(cameraAt(SHOTS[1], 2, false), cameraAt(SHOTS[1], 1, false));
});

test('reduced motion holds the camera still', () => {
  assert.deepEqual(cameraAt(SHOTS[2], 0, true), cameraAt(SHOTS[2], 1, true));
});

test('camera passes through every keyframe', () => {
  const frames = SHOTS[0];
  frames.forEach((frame, i) => {
    const { position, target } = cameraAt(frames, i / (frames.length - 1), false);
    assert.ok(Math.abs(flat(position) - frame.distance) < 1e-9);
    assert.ok(Math.abs(target[1] - frame.targetY) < 1e-9);
  });
});
