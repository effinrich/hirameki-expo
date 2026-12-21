import { useSyncExternalStore } from "react"

import { getReminders, subscribeReminders } from "./store"
import type { ReminderRecord } from "./types"

export function useReminder(taskOrStepId: string | undefined): ReminderRecord | undefined {
  const map = useSyncExternalStore(subscribeReminders, getReminders, getReminders)
  if (!taskOrStepId) return undefined
  return map[taskOrStepId]
}
