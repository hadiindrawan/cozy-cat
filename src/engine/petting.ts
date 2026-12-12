export interface PetDetectorOptions {
  maxLocalY?: number;
  minStrokePx?: number;
  requiredReversals?: number;
  windowMs?: number;
  cooldownMs?: number;
}

export interface PetDetector {
  onMove(localX: number, localY: number, buttons: number, nowMs: number): boolean;
  reset(): void;
}

export const DEFAULT_PET_MAX_LOCAL_Y = 48;
export const DEFAULT_PET_MIN_STROKE_PX = 8;
export const DEFAULT_PET_REQUIRED_REVERSALS = 2;
export const DEFAULT_PET_WINDOW_MS = 1200;
export const DEFAULT_PET_COOLDOWN_MS = 3000;

/**
 * Creates a pure, deterministic hover-rub petting detector for Pawpaw's upper half.
 * Detects gentle back-and-forth horizontal pointer reversals without mouse buttons pressed.
 */
export function createPetDetector(options: PetDetectorOptions = {}): PetDetector {
  const maxLocalY = options.maxLocalY ?? DEFAULT_PET_MAX_LOCAL_Y;
  const minStrokePx = options.minStrokePx ?? DEFAULT_PET_MIN_STROKE_PX;
  const requiredReversals = options.requiredReversals ?? DEFAULT_PET_REQUIRED_REVERSALS;
  const windowMs = options.windowMs ?? DEFAULT_PET_WINDOW_MS;
  const cooldownMs = options.cooldownMs ?? DEFAULT_PET_COOLDOWN_MS;

  let anchorX: number | null = null;
  let dir = 0;
  let reversals: number[] = [];
  let cooldownUntil = -Infinity;

  function reset(): void {
    anchorX = null;
    dir = 0;
    reversals = [];
  }

  function onMove(localX: number, localY: number, buttons: number, nowMs: number): boolean {
    if (
      buttons !== 0 ||
      !Number.isFinite(localX) ||
      !Number.isFinite(localY) ||
      !Number.isFinite(nowMs) ||
      localY < 0 ||
      localY > maxLocalY
    ) {
      reset();
      return false;
    }

    if (nowMs < cooldownUntil) {
      reset();
      return false;
    }

    if (anchorX === null) {
      anchorX = localX;
      return false;
    }

    const delta = localX - anchorX;
    if (Math.abs(delta) < minStrokePx) {
      return false;
    }

    anchorX = localX;
    const nextDir = Math.sign(delta);
    if (dir !== 0 && nextDir !== dir) {
      reversals = reversals.filter((t) => nowMs - t <= windowMs);
      reversals.push(nowMs);
    }
    dir = nextDir;

    if (reversals.length >= requiredReversals) {
      cooldownUntil = nowMs + cooldownMs;
      reset();
      return true;
    }

    return false;
  }

  return { onMove, reset };
}
