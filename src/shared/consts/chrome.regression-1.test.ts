import { describe, expect, test } from "bun:test"

import { DIALOG_CLOSE, FOCUS_RING, PRIMARY_BUTTON, SECONDARY_BUTTON } from "./chrome"

// Regression: ISSUE-002 — chrome buttons drop the keyboard focus ring
// Found by /qa on 2026-12-17
// Report: .gstack/qa-reports/run-20261217T231500Z/

describe("chrome focus rings", () => {
  test("primary, secondary, and dialog-close buttons reuse FOCUS_RING", () => {
    expect(PRIMARY_BUTTON).toContain(FOCUS_RING)
    expect(SECONDARY_BUTTON).toContain(FOCUS_RING)
    expect(DIALOG_CLOSE).toContain(FOCUS_RING)
  })
})
