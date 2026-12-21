import { REMINDER_PRESET_OPTIONS } from "./consts"
import { FocusStartMode, NotificationPermissionState, ReminderPreset } from "./types"

export function parseFocusSeconds(minutes: string | undefined): number {
  return (parseInt(minutes || "10", 10) || 10) * 60
}

export function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

export function spokenTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  const parts = [
    mins > 0 ? `${mins} ${mins === 1 ? "minute" : "minutes"}` : "",
    secs > 0 ? `${secs} ${secs === 1 ? "second" : "seconds"}` : "",
  ].filter(Boolean)
  return parts.length ? `${parts.join(" ")} left` : "Time's up"
}

export function permissionStateFrom(response: {
  status: string
  canAskAgain: boolean
}): NotificationPermissionState {
  if (response.status === "granted") return "granted"
  return response.status === "undetermined" && response.canAskAgain ? "undetermined" : "denied"
}

// The countdown must not run behind the system permission alert, so a first-time user starts
// it themselves (which asks first); once the answer is known either way it starts on its own.
export function focusStartMode(
  permission: NotificationPermissionState,
  hasTask: boolean,
): FocusStartMode {
  if (!hasTask) return "wait"
  switch (permission) {
    case "checking":
      return "wait"
    case "undetermined":
      return "ask-first"
    case "granted":
    case "denied":
      return "auto"
    default: {
      const unhandled: never = permission
      return unhandled
    }
  }
}

export function timerToggleLabel(hasStarted: boolean, isRunning: boolean): string {
  if (!hasStarted) return "Start"
  return isRunning ? "Pause" : "Resume"
}

function atLocalTime(now: Date, hours: number, minutes: number): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, 0, 0)
}

export function reminderFireAt(preset: ReminderPreset, now: Date = new Date()): Date {
  switch (preset) {
    case "in-1-hour":
      return new Date(now.getTime() + 60 * 60 * 1000)
    case "this-evening": {
      const evening = atLocalTime(now, 18, 0)
      if (evening.getTime() <= now.getTime()) {
        evening.setDate(evening.getDate() + 1)
      }
      return evening
    }
    case "tomorrow-morning": {
      const morning = atLocalTime(now, 9, 0)
      morning.setDate(morning.getDate() + 1)
      return morning
    }
    default: {
      const unhandled: never = preset
      return unhandled
    }
  }
}

export function matchingReminderPreset(
  fireAt: number,
  now: Date = new Date(),
): ReminderPreset | null {
  for (const option of REMINDER_PRESET_OPTIONS) {
    if (Math.abs(reminderFireAt(option.id, now).getTime() - fireAt) < 60_000) return option.id
  }
  return null
}
