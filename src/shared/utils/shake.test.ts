import { describe, expect, test } from "bun:test"

import {
  SHAKE_DEBOUNCE_MS,
  SHAKE_THRESHOLD_G,
  accelerationMagnitude,
  isShakeSample,
  shouldEmitShake,
} from "./shake"

describe("shake detection", () => {
  test("resting on a table is about 1g, not a shake", () => {
    expect(accelerationMagnitude(0, 0, 1)).toBeCloseTo(1)
    expect(isShakeSample(0, 0, 1)).toBe(false)
  })

  test("a hard flick crosses the threshold", () => {
    expect(isShakeSample(2, 1.2, 1.5)).toBe(true)
    expect(isShakeSample(SHAKE_THRESHOLD_G, 0, 0)).toBe(true)
    expect(isShakeSample(SHAKE_THRESHOLD_G - 0.1, 0, 0)).toBe(false)
  })

  test("debounce ignores a second shake inside the window", () => {
    expect(
      shouldEmitShake({ shaking: true, lastShakeAt: 1_000, now: 1_000 + SHAKE_DEBOUNCE_MS - 1 }),
    ).toBe(false)
    expect(
      shouldEmitShake({ shaking: true, lastShakeAt: 1_000, now: 1_000 + SHAKE_DEBOUNCE_MS }),
    ).toBe(true)
  })

  test("a quiet sample never emits, even after the debounce", () => {
    expect(shouldEmitShake({ shaking: false, lastShakeAt: 0, now: 10_000 })).toBe(false)
  })
})
