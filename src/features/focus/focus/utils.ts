import { DEFAULT_FOCUS_MINUTES } from "./consts"

export function getTaskFocusSeconds(): number {
  return DEFAULT_FOCUS_MINUTES * 60
}

export function formatTimer(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}

export function getTimerStatus(secondsRemaining: number, isRunning: boolean): string {
  if (secondsRemaining === 0) return "Time's up. Keep going or finish when you're ready."
  return isRunning ? "Focusing on one thing" : "Paused. Pick it back up when you're ready."
}
