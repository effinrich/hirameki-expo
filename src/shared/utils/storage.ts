import { logError, logWarn } from "./logger"

export function readStoredList<T>(key: string, fallback: T[], label: string): T[] {
  try {
    const saved = localStorage.getItem(key)
    if (saved) return JSON.parse(saved)
  } catch (e) {
    logWarn(`Failed to parse saved ${label}`, e)
  }
  return fallback
}

export function writeStoredList(key: string, items: readonly unknown[]) {
  try {
    localStorage.setItem(key, JSON.stringify(items))
  } catch (e) {
    logError(e)
  }
}
