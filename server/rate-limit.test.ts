import { describe, expect, test } from "bun:test"

import { createRateLimiter } from "./rate-limit"

describe("createRateLimiter", () => {
  test("allows up to the max hits in the window", () => {
    const limiter = createRateLimiter(3, 10_000)
    const now = 1_000_000
    expect(limiter.allow("u1", now)).toBe(true)
    expect(limiter.allow("u1", now + 1)).toBe(true)
    expect(limiter.allow("u1", now + 2)).toBe(true)
    expect(limiter.allow("u1", now + 3)).toBe(false)
  })

  test("counts each uid separately", () => {
    const limiter = createRateLimiter(1, 10_000)
    expect(limiter.allow("a", 0)).toBe(true)
    expect(limiter.allow("b", 0)).toBe(true)
    expect(limiter.allow("a", 1)).toBe(false)
  })

  test("forgets hits that fall outside the window", () => {
    const limiter = createRateLimiter(1, 100)
    expect(limiter.allow("u1", 0)).toBe(true)
    expect(limiter.allow("u1", 99)).toBe(false)
    expect(limiter.allow("u1", 100)).toBe(true)
  })

  test("preserves active uid windows during an expired-entry sweep", () => {
    const limiter = createRateLimiter(1, 10)
    expect(limiter.allow("baseline", 0)).toBe(true)
    expect(limiter.allow("active", 9)).toBe(true)
    expect(limiter.allow("sweeper", 10)).toBe(true)
    expect(limiter.allow("active", 11)).toBe(false)
  })
})
