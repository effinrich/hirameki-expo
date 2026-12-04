import { describe, expect, test } from "bun:test"

import {
  clearCompleteUndo,
  peekCompleteUndo,
  popCompleteUndo,
  pushCompleteUndo,
} from "./complete-undo"

describe("complete undo stack", () => {
  test("keeps only the most recent mark-done", () => {
    const once = pushCompleteUndo([], "first")
    const twice = pushCompleteUndo(once, "second")
    expect(twice).toEqual(["second"])
    expect(peekCompleteUndo(twice)).toBe("second")
  })

  test("pop returns the latest item and an empty rest", () => {
    const stack = pushCompleteUndo([], "done")
    expect(popCompleteUndo(stack)).toEqual({ item: "done", rest: [] })
  })

  test("pop and peek on an empty stack restore nothing", () => {
    expect(peekCompleteUndo([])).toBeNull()
    expect(popCompleteUndo([])).toEqual({ item: null, rest: [] })
  })

  test("clear drops the pending undo", () => {
    expect(clearCompleteUndo(["done"])).toEqual([])
  })
})
