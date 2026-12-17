import { describe, expect, test } from "bun:test"

import { exclusiveUndo } from "./undo-notice"

describe("exclusiveUndo", () => {
  test("a delete displaces a pending complete undo", () => {
    expect(exclusiveUndo("delete")).toEqual({ keepComplete: false, keepDelete: true })
  })

  test("a complete displaces a pending delete undo", () => {
    expect(exclusiveUndo("complete")).toEqual({ keepComplete: true, keepDelete: false })
  })

  // Regression: ISSUE-001 — parking-lot delete fires with no undo
  // Found by /qa on 2026-12-17
  test("a parking-lot delete displaces a pending complete undo", () => {
    expect(exclusiveUndo("parking-delete")).toEqual({
      keepComplete: false,
      keepDelete: false,
    })
  })
})

