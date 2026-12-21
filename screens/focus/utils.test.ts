import { describe, expect, test } from "bun:test"

import { focusStartMode, permissionStateFrom, reminderFireAt, timerToggleLabel } from "./utils"

describe("permissionStateFrom", () => {
  test("granted stays granted", () => {
    expect(permissionStateFrom({ status: "granted", canAskAgain: true })).toBe("granted")
  })

  test("undetermined that can still be asked is undetermined", () => {
    expect(permissionStateFrom({ status: "undetermined", canAskAgain: true })).toBe("undetermined")
  })

  test("denied, or anything that can't be asked again, counts as denied", () => {
    expect(permissionStateFrom({ status: "denied", canAskAgain: false })).toBe("denied")
    expect(permissionStateFrom({ status: "undetermined", canAskAgain: false })).toBe("denied")
  })
})

describe("focusStartMode", () => {
  test("waits while the permission is still being checked", () => {
    expect(focusStartMode("checking", true)).toBe("wait")
  })

  test("asks first when the system prompt hasn't been shown yet", () => {
    expect(focusStartMode("undetermined", true)).toBe("ask-first")
  })

  test("starts on its own once the answer is known either way", () => {
    expect(focusStartMode("granted", true)).toBe("auto")
    expect(focusStartMode("denied", true)).toBe("auto")
  })

  test("never starts without a task to focus on", () => {
    expect(focusStartMode("granted", false)).toBe("wait")
    expect(focusStartMode("undetermined", false)).toBe("wait")
  })
})

describe("timerToggleLabel", () => {
  test("offers Start before the first run, then Pause and Resume", () => {
    expect(timerToggleLabel(false, false)).toBe("Start")
    expect(timerToggleLabel(true, true)).toBe("Pause")
    expect(timerToggleLabel(true, false)).toBe("Resume")
  })
})

describe("reminderFireAt", () => {
  test("adds one hour", () => {
    const now = new Date(2026, 11, 21, 14, 15, 0)
    expect(reminderFireAt("in-1-hour", now)).toEqual(new Date(2026, 11, 21, 15, 15, 0))
  })

  test("uses 6 PM today when that is still ahead", () => {
    const now = new Date(2026, 11, 21, 17, 0, 0)
    expect(reminderFireAt("this-evening", now)).toEqual(new Date(2026, 11, 21, 18, 0, 0))
  })

  test("rolls 6 PM to the next day when that time has passed", () => {
    const now = new Date(2026, 11, 21, 18, 0, 0)
    expect(reminderFireAt("this-evening", now)).toEqual(new Date(2026, 11, 22, 18, 0, 0))
    expect(reminderFireAt("this-evening", new Date(2026, 11, 21, 19, 0, 0))).toEqual(
      new Date(2026, 11, 22, 18, 0, 0),
    )
  })

  test("always uses 9 AM tomorrow, even if 9 AM today is still ahead", () => {
    const now = new Date(2026, 11, 21, 8, 0, 0)
    expect(reminderFireAt("tomorrow-morning", now)).toEqual(new Date(2026, 11, 22, 9, 0, 0))
  })
})
