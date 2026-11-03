import { FocusStartMode, NotificationPermissionState } from "./types"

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
