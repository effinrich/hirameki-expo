import { describe, expect, test } from "bun:test"

import { exclusiveUndo } from "./undo-notice"

describe("exclusiveUndo", () => {
  test("a delete displaces a pending complete undo", () => {
    expect(exclusiveUndo("delete")).toEqual({ keepComplete: false, keepDelete: true })
  })

  test("a complete displaces a pending delete undo", () => {
    expect(exclusiveUndo("complete")).toEqual({ keepComplete: true, keepDelete: false })
  })
})
