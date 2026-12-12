// A shake is SHAKE_FLIPS direction reversals (on either axis) within SHAKE_MS while Pawpaw is dragged.
export const SHAKE_FLIPS = 4;
export const SHAKE_MS = 1200;
const MIN_STEP = 6; // logical px; scaled by display scaleFactor since onMoved uses physical coordinates

export function createShakeDetector(scaleFactor = 1) {
  const minStep = MIN_STEP * Math.max(1, Number.isFinite(scaleFactor) ? scaleFactor : 1);
  const axes = [{ anchor: NaN, dir: 0 }, { anchor: NaN, dir: 0 }];
  let flips: number[] = [];
  return (x: number, y: number, now: number): boolean => {
    [x, y].forEach((value, i) => {
      const axis = axes[i];
      if (Number.isNaN(axis.anchor)) { axis.anchor = value; return; }
      const delta = value - axis.anchor;
      if (Math.abs(delta) < minStep) return;
      axis.anchor = value;
      if (axis.dir && Math.sign(delta) !== axis.dir) flips.push(now);
      axis.dir = Math.sign(delta);
    });
    flips = flips.filter((t) => now - t < SHAKE_MS);
    return flips.length >= SHAKE_FLIPS;
  };
}
