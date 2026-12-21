import { isRecord, optionalNumber, optionalString } from "../../src/shared/utils/unknown"

import { REMINDER_ID_PREFIX, REMINDER_KIND } from "./consts"
import type { ReminderMap, ReminderRecord } from "./types"

export function reminderNotificationId(taskOrStepId: string): string {
  return `${REMINDER_ID_PREFIX}${taskOrStepId}`
}

export function reminderTaskIdFromData(data: unknown): string | null {
  if (!isRecord(data)) return null
  if (data.kind !== REMINDER_KIND) return null
  const taskId = optionalString(data.taskId)
  return taskId && taskId.length > 0 ? taskId : null
}

export function parseReminderRecord(value: unknown): ReminderRecord | null {
  if (!isRecord(value)) return null
  const fireAt = optionalNumber(value.fireAt)
  if (fireAt === undefined) return null
  const notificationId = value.notificationId
  if (notificationId !== null && typeof notificationId !== "string") return null
  return { fireAt, notificationId }
}

export function parseReminderMap(raw: string | null): ReminderMap {
  if (!raw) return {}
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed)) return {}
    const map: ReminderMap = {}
    for (const [id, value] of Object.entries(parsed)) {
      const record = parseReminderRecord(value)
      if (record) map[id] = record
    }
    return map
  } catch {
    return {}
  }
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function isSameLocalDay(a: Date, b: Date): boolean {
  return startOfLocalDay(a).getTime() === startOfLocalDay(b).getTime()
}

function isLocalTomorrow(at: Date, now: Date): boolean {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return isSameLocalDay(at, tomorrow)
}

function clockLabel(date: Date): string {
  const hour = date.getHours() % 12 || 12
  return `${hour}:${String(date.getMinutes()).padStart(2, "0")}`
}

export function reminderChipLabel(fireAt: number, now: Date = new Date()): string | null {
  if (fireAt <= now.getTime()) return null
  const at = new Date(fireAt)
  const time = clockLabel(at)
  if (isSameLocalDay(at, now)) return `⏰ ${time}`
  if (isLocalTomorrow(at, now)) return `⏰ tomorrow ${time}`
  const month = at.toLocaleString("en-US", { month: "short" })
  return `⏰ ${month} ${at.getDate()} ${time}`
}
