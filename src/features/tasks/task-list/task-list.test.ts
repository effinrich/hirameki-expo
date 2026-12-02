import { describe, expect, mock, test } from "bun:test"

import { runCompleteTaskRow } from "./utils"

describe("runCompleteTaskRow", () => {
  // Regression: ISSUE-001 — marking a step done doesn't persist
  // Found by gstack-qa on 2026-12-01
  test("marking an open step done still persists after celebration", () => {
    const toggle = mock(() => {})
    const celebrate = mock(() => {})

    runCompleteTaskRow({
      completed: false,
      celebrate,
      toggle,
    })

    expect(celebrate).toHaveBeenCalledTimes(1)
    expect(toggle).toHaveBeenCalledTimes(1)
  })

  test("a failed celebration still persists the toggle", () => {
    const toggle = mock(() => {})

    runCompleteTaskRow({
      completed: false,
      celebrate: () => {
        throw new Error("confetti failed")
      },
      toggle,
    })

    expect(toggle).toHaveBeenCalledTimes(1)
  })

  test("a rejected celebration promise still persists the toggle", () => {
    const toggle = mock(() => {})

    runCompleteTaskRow({
      completed: false,
      celebrate: () => Promise.reject(new Error("confetti failed")),
      toggle,
    })

    expect(toggle).toHaveBeenCalledTimes(1)
  })

  test("unmarking a done step persists without celebration", () => {
    const toggle = mock(() => {})
    const celebrate = mock(() => {})

    runCompleteTaskRow({
      completed: true,
      celebrate,
      toggle,
    })

    expect(celebrate).not.toHaveBeenCalled()
    expect(toggle).toHaveBeenCalledTimes(1)
  })
})
