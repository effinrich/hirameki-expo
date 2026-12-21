import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test"

import type { ReminderRecord } from "./types"

const Platform = { OS: "ios" }
const reminders = new Map<string, ReminderRecord>()

const scheduleNotificationAsync = mock((_request?: unknown) => Promise.resolve("notif-returned"))
const cancelScheduledNotificationAsync = mock(() => Promise.resolve())
const cancelAllScheduledNotificationsAsync = mock(() => Promise.resolve())
const getPermissionsAsync = mock(() => Promise.resolve({ status: "granted" }))
const requestPermissionsAsync = mock(() => Promise.resolve({ status: "granted" }))
const setNotificationChannelAsync = mock(() => Promise.resolve())

void mock.module("react-native", () => ({ Platform }))
void mock.module("expo-notifications", () => ({
  scheduleNotificationAsync,
  cancelScheduledNotificationAsync,
  cancelAllScheduledNotificationsAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  setNotificationChannelAsync,
  AndroidImportance: { DEFAULT: 5 },
  SchedulableTriggerInputTypes: { DATE: "date", TIME_INTERVAL: "timeInterval" },
}))
void mock.module("./handler", () => ({ ensureNotificationHandler: () => {} }))
void mock.module("../../src/shared/utils/logger", () => ({
  logError: () => {},
  logWarn: () => {},
}))
void mock.module("./store", () => ({
  getReminder: (id: string) => reminders.get(id),
  upsertReminder: (id: string, record: ReminderRecord) => {
    reminders.set(id, record)
  },
  removeReminder: (id: string) => {
    reminders.delete(id)
  },
}))

const { clearReminder, pauseReminder, resumeReminderIfFuture, scheduleReminder } =
  await import("./scheduler")

describe("reminder scheduler", () => {
  beforeEach(() => {
    Platform.OS = "ios"
    reminders.clear()
    scheduleNotificationAsync.mockClear()
    cancelScheduledNotificationAsync.mockClear()
    cancelAllScheduledNotificationsAsync.mockClear()
    getPermissionsAsync.mockClear()
    requestPermissionsAsync.mockClear()
    getPermissionsAsync.mockImplementation(() => Promise.resolve({ status: "granted" }))
    requestPermissionsAsync.mockImplementation(() => Promise.resolve({ status: "granted" }))
    scheduleNotificationAsync.mockImplementation((_request?: unknown) =>
      Promise.resolve("notif-returned"),
    )
  })

  afterEach(() => {
    expect(cancelAllScheduledNotificationsAsync).not.toHaveBeenCalled()
  })

  test("schedules a DATE trigger with deep-link data after asking for permission once", async () => {
    getPermissionsAsync.mockImplementation(() => Promise.resolve({ status: "undetermined" }))
    let scheduled: unknown
    scheduleNotificationAsync.mockImplementation((_request?: unknown) => {
      scheduled = _request
      return Promise.resolve("notif-returned")
    })
    const fireAt = Date.now() + 60 * 60 * 1000
    const ok = await scheduleReminder("task_1", fireAt, "Call the dentist")
    expect(ok).toBe(true)
    expect(requestPermissionsAsync).toHaveBeenCalled()
    expect(scheduleNotificationAsync).toHaveBeenCalledTimes(1)
    const request = scheduled as {
      identifier: string
      content: { data: { kind: string; taskId: string }; body: string }
      trigger: { type: string; date: Date }
    }
    expect(request.identifier).toBe("hira.reminder.task_1")
    expect(request.content.data).toEqual({ kind: "reminder", taskId: "task_1" })
    expect(request.content.body).toContain("Call the dentist")
    expect(request.trigger.type).toBe("date")
    expect(request.trigger.date.getTime()).toBe(fireAt)
    expect(reminders.get("task_1")).toEqual({ fireAt, notificationId: "notif-returned" })
  })

  test("cancels the previous reminder by its notification id, never all notifications", async () => {
    reminders.set("task_1", { fireAt: Date.now() + 1000, notificationId: "old-id" })
    const fireAt = Date.now() + 2 * 60 * 60 * 1000
    await scheduleReminder("task_1", fireAt)
    expect(cancelScheduledNotificationAsync).toHaveBeenCalledWith("old-id")
    expect(cancelScheduledNotificationAsync).toHaveBeenCalledWith("hira.reminder.task_1")
    expect(cancelAllScheduledNotificationsAsync).not.toHaveBeenCalled()
  })

  test("does not schedule when permission is denied", async () => {
    getPermissionsAsync.mockImplementation(() => Promise.resolve({ status: "denied" }))
    requestPermissionsAsync.mockImplementation(() => Promise.resolve({ status: "denied" }))
    const ok = await scheduleReminder("task_1", Date.now() + 60_000)
    expect(ok).toBe(false)
    expect(scheduleNotificationAsync).not.toHaveBeenCalled()
    expect(reminders.has("task_1")).toBe(false)
  })

  test("no-ops on web so metro's empty expo-notifications stub is never called", async () => {
    Platform.OS = "web"
    const ok = await scheduleReminder("task_1", Date.now() + 60_000)
    expect(ok).toBe(false)
    expect(scheduleNotificationAsync).not.toHaveBeenCalled()
    expect(getPermissionsAsync).not.toHaveBeenCalled()
  })

  test("pause keeps fireAt so undo can reschedule", async () => {
    const fireAt = Date.now() + 60_000
    reminders.set("task_1", { fireAt, notificationId: "n1" })
    await pauseReminder("task_1")
    expect(cancelScheduledNotificationAsync).toHaveBeenCalledWith("n1")
    expect(reminders.get("task_1")).toEqual({ fireAt, notificationId: null })
  })

  test("resume reschedules a future reminder and drops a past one", async () => {
    const future = Date.now() + 60_000
    reminders.set("future", { fireAt: future, notificationId: null })
    await resumeReminderIfFuture("future", "Step")
    expect(scheduleNotificationAsync).toHaveBeenCalled()

    scheduleNotificationAsync.mockClear()
    reminders.set("past", { fireAt: Date.now() - 1000, notificationId: "old" })
    await resumeReminderIfFuture("past")
    expect(scheduleNotificationAsync).not.toHaveBeenCalled()
    expect(reminders.has("past")).toBe(false)
  })

  test("clear cancels the specific notification and removes the record", async () => {
    reminders.set("task_1", { fireAt: Date.now() + 60_000, notificationId: "n1" })
    await clearReminder("task_1")
    expect(cancelScheduledNotificationAsync).toHaveBeenCalledWith("n1")
    expect(reminders.has("task_1")).toBe(false)
  })
})
