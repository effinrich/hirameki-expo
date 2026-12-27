import { describe, expect, test } from "bun:test"

import { hasEnoughDumpText, MIN_DUMP_TEXT_LENGTH } from "./dump-text"

describe("hasEnoughDumpText", () => {
  test("rejects empty and whitespace-only dumps", () => {
    expect(hasEnoughDumpText("")).toBe(false)
    expect(hasEnoughDumpText("   ")).toBe(false)
    expect(hasEnoughDumpText("\n\t")).toBe(false)
  })

  test("needs 5 trimmed characters", () => {
    expect(MIN_DUMP_TEXT_LENGTH).toBe(5)
    expect(hasEnoughDumpText("abcd")).toBe(false)
    expect(hasEnoughDumpText("abcde")).toBe(true)
  })

  test("trims padded whitespace before counting", () => {
    expect(hasEnoughDumpText("  abcd  ")).toBe(false)
    expect(hasEnoughDumpText("  abcde  ")).toBe(true)
    expect(hasEnoughDumpText("  hi  ")).toBe(false)
  })
})
