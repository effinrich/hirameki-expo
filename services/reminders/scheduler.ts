import * as Notifications from "expo-notifications"
import { Platform } from "react-native"

import { logError } from "../../src/shared/utils/logger"

import { REMINDER_CHANNEL_ID, REMINDER_KIND } from "./consts"
import { ensureNotificationHandler } from "./handler"
import { getReminder, removeReminder, upsertReminder } from "./store"
import { reminderNotificationId } from "./utils"

function nativeNotifications(): boolean {
  return Platform.OS !== "web"
}

async function requestPermission(): Promise<boolean> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync()
  const status =
    existingStatus === "granted"
      ? existingStatus
      : (await Notifications.requestPermissionsAsync()).status
  return status === "granted"
}

async function cancelById(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId)
}

async function cancelStored(taskOrStepId: string): Promise<void> {
  const record = getReminder(taskOrStepId)
  const deterministic = reminderNotificationId(taskOrStepId)
  if (record?.notificationId && record.notificationId !== deterministic) {
    await cancelById(record.notificationId)
  }
  await cancelById(deterministic)
}

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== "android") return
  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
    name: "Reminders",
    importance: Notifications.AndroidImportance.DEFAULT,
  })
}

export async function scheduleReminder(
  taskOrStepId: string,
  fireAt: number,
  title?: string,
): Promise<boolean> {
  if (!nativeNotifications()) return false
  ensureNotificationHandler()
  if (fireAt <= Date.now()) {
    await clearReminder(taskOrStepId)
    return false
  }

  try {
    await cancelStored(taskOrStepId)
    if (!(await requestPermission())) return false
    await ensureAndroidChannel()

    const identifier = reminderNotificationId(taskOrStepId)
    const notificationId = await Notifications.scheduleNotificationAsync({
      identifier,
      content: {
        title: "Reminder",
        body: `A nudge for "${title ?? "your next step"}". Come back when you're ready.`,
        sound: true,
        data: { kind: REMINDER_KIND, taskId: taskOrStepId },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(fireAt),
        channelId: REMINDER_CHANNEL_ID,
      },
    })
    upsertReminder(taskOrStepId, { fireAt, notificationId })
    return true
  } catch (error) {
    logError("Failed to schedule reminder:", error)
    return false
  }
}

export async function pauseReminder(taskOrStepId: string): Promise<void> {
  if (!nativeNotifications()) return
  const record = getReminder(taskOrStepId)
  if (!record) return
  try {
    await cancelStored(taskOrStepId)
    upsertReminder(taskOrStepId, { fireAt: record.fireAt, notificationId: null })
  } catch (error) {
    logError("Failed to pause reminder:", error)
  }
}

export async function resumeReminderIfFuture(taskOrStepId: string, title?: string): Promise<void> {
  const record = getReminder(taskOrStepId)
  if (!record) return
  if (record.fireAt <= Date.now()) {
    await clearReminder(taskOrStepId)
    return
  }
  await scheduleReminder(taskOrStepId, record.fireAt, title)
}

export async function clearReminder(taskOrStepId: string): Promise<void> {
  if (nativeNotifications()) {
    try {
      await cancelStored(taskOrStepId)
    } catch (error) {
      logError("Failed to cancel reminder:", error)
    }
  }
  removeReminder(taskOrStepId)
}
