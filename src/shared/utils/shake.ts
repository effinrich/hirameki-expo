export const SHAKE_THRESHOLD_G = 2.2
export const SHAKE_DEBOUNCE_MS = 1500
export const SHAKE_UPDATE_INTERVAL_MS = 100

export function accelerationMagnitude(x: number, y: number, z: number): number {
  return Math.sqrt(x * x + y * y + z * z)
}

export function isShakeSample(
  x: number,
  y: number,
  z: number,
  thresholdG = SHAKE_THRESHOLD_G,
): boolean {
  return accelerationMagnitude(x, y, z) >= thresholdG
}

export function shouldEmitShake(options: {
  shaking: boolean
  lastShakeAt: number
  now: number
  debounceMs?: number
}): boolean {
  if (!options.shaking) return false
  const debounceMs = options.debounceMs ?? SHAKE_DEBOUNCE_MS
  return options.now - options.lastShakeAt >= debounceMs
}
