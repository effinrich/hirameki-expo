import { describe, expect, test } from "bun:test"

import {
  parseReminderMap,
  reminderChipLabel,
  reminderNotificationId,
  reminderTaskIdFromData,
} from "./utils"

describe("reminderNotificationId", () => {
  test("prefixes a stable id so sprint nudges are never targeted", () => {
    expect(reminderNotificationId("task_1")).toBe("hira.reminder.task_1")
  })
})

describe("reminderTaskIdFromData", () => {
  test("reads a reminder tap payload", () => {
    expect(reminderTaskIdFromData({ kind: "reminder", taskId: "task_9" })).toBe("task_9")
  })

  test("ignores a sprint nudge and other payloads", () => {
    expect(reminderTaskIdFromData({ title: "Sprint nudge" })).toBeNull()
    expect(reminderTaskIdFromData({ kind: "reminder", taskId: "" })).toBeNull()
    expect(reminderTaskIdFromData(null)).toBeNull()
  })
})

describe("parseReminderMap", () => {
  test("keeps valid records and drops junk", () => {
    expect(
      parseReminderMap(
        JSON.stringify({
          a: { fireAt: 12, notificationId: "n" },
          b: { fireAt: "nope" },
          c: { fireAt: 13, notificationId: null },
        }),
      ),
    ).toEqual({
      a: { fireAt: 12, notificationId: "n" },
      c: { fireAt: 13, notificationId: null },
    })
  })
})

describe("reminderChipLabel", () => {
  const now = new Date(2026, 11, 21, 14, 0, 0)

  test("labels a time later today", () => {
    const fireAt = new Date(2026, 11, 21, 15, 30, 0).getTime()
    expect(reminderChipLabel(fireAt, now)).toBe("⏰ 3:30")
  })

  test("labels tomorrow morning", () => {
    const fireAt = new Date(2026, 11, 22, 9, 0, 0).getTime()
    expect(reminderChipLabel(fireAt, now)).toBe("⏰ tomorrow 9:00")
  })

  test("hides a reminder that already fired", () => {
    const fireAt = new Date(2026, 11, 21, 13, 0, 0).getTime()
    expect(reminderChipLabel(fireAt, now)).toBeNull()
  })

  test("falls back to a date for later days", () => {
    const fireAt = new Date(2026, 11, 24, 18, 0, 0).getTime()
    expect(reminderChipLabel(fireAt, now)).toBe("⏰ Dec 24 6:00")
  })
})
