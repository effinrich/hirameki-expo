import { describe, expect, test } from "bun:test"

import { FOCUS_ADJUST_MINUTES, canAdjustFocusMinutes, clampFocusSeconds } from "./focus-minutes"

describe("focus minute adjustments", () => {
  test("subtracting 5 is allowed at exactly 5 minutes, and lands at zero", () => {
    expect(canAdjustFocusMinutes(FOCUS_ADJUST_MINUTES * 60, -FOCUS_ADJUST_MINUTES)).toBe(true)
    expect(clampFocusSeconds(FOCUS_ADJUST_MINUTES * 60 + -FOCUS_ADJUST_MINUTES * 60)).toBe(0)
  })

  test("subtracting 5 is blocked when it would go below zero", () => {
    expect(canAdjustFocusMinutes(FOCUS_ADJUST_MINUTES * 60 - 1, -FOCUS_ADJUST_MINUTES)).toBe(false)
    expect(canAdjustFocusMinutes(0, -FOCUS_ADJUST_MINUTES)).toBe(false)
  })

  test("adding 5 is always allowed", () => {
    expect(canAdjustFocusMinutes(0, FOCUS_ADJUST_MINUTES)).toBe(true)
  })
})
