export const FOCUS_ADJUST_MINUTES = 5

export function canAdjustFocusMinutes(secondsRemaining: number, deltaMinutes: number): boolean {
  return secondsRemaining + deltaMinutes * 60 >= 0
}

export function clampFocusSeconds(seconds: number): number {
  return Math.max(0, seconds)
}
