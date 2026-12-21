import { STORAGE_KEYS, deviceStorage } from "../db/storage"

import type { ReminderMap, ReminderRecord } from "./types"
import { parseReminderMap } from "./utils"

const listeners = new Set<() => void>()
let memory: ReminderMap | null = null

function emit(): void {
  for (const listener of listeners) listener()
}

function readMap(): ReminderMap {
  if (memory) return memory
  memory = parseReminderMap(deviceStorage.getItem(STORAGE_KEYS.reminders))
  return memory
}

function writeMap(next: ReminderMap): void {
  memory = next
  deviceStorage.setItem(STORAGE_KEYS.reminders, JSON.stringify(next))
  emit()
}

export function subscribeReminders(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getReminders(): ReminderMap {
  return readMap()
}

export function getReminder(taskOrStepId: string): ReminderRecord | undefined {
  return readMap()[taskOrStepId]
}

export function upsertReminder(taskOrStepId: string, record: ReminderRecord): void {
  writeMap({ ...readMap(), [taskOrStepId]: record })
}

export function removeReminder(taskOrStepId: string): void {
  const current = readMap()
  if (!(taskOrStepId in current)) return
  const next = { ...current }
  delete next[taskOrStepId]
  writeMap(next)
}

export function reloadRemindersFromStorage(): void {
  memory = null
}
