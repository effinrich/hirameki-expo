import { describe, expect, test } from "bun:test"

import { hasEnoughDumpText } from "./dump-text"

describe("hasEnoughDumpText", () => {
  test("rejects empty and whitespace-only dumps", () => {
    expect(hasEnoughDumpText("")).toBe(false)
    expect(hasEnoughDumpText("   ")).toBe(false)
    expect(hasEnoughDumpText("\n\t")).toBe(false)
  })

  test("accepts any trimmed thought", () => {
    expect(hasEnoughDumpText("call dentist")).toBe(true)
    expect(hasEnoughDumpText("  hi  ")).toBe(true)
  })
})
