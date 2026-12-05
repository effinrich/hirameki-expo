import { describe, expect, mock, test } from "bun:test"

import { MicroTask } from "../../../types"

import {
  categoryMenuLabel,
  filterTasks,
  resolveSortOption,
  runCompleteTaskRow,
  sortTasks,
} from "./utils"

function task(overrides: Partial<MicroTask> & { id: string }): MicroTask {
  return {
    title: overrides.title ?? overrides.id,
    firstPhysicalStep: "Start",
    spoons: 1,
    energyLevel: "low",
    category: "Personal",
    priority: "medium",
    whyItMatters: "",
    substeps: [],
    completed: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  }
}

const extraFilters = {
  searchQuery: "",
  selectedCategory: "all",
  selectedPriority: "all",
}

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

describe("filterTasks quick-wins", () => {
  test("keeps open low-energy tasks with at most two substeps", () => {
    const none = task({ id: "none" })
    const two = task({
      id: "two",
      substeps: [
        { id: "s1", text: "a", completed: false },
        { id: "s2", text: "b", completed: false },
      ],
    })
    const three = task({
      id: "three",
      substeps: [
        { id: "s1", text: "a", completed: false },
        { id: "s2", text: "b", completed: false },
        { id: "s3", text: "c", completed: false },
      ],
    })
    const medium = task({ id: "medium", spoons: 2, energyLevel: "medium" })
    const done = task({ id: "done", completed: true })
    const leftoverMinutes = Object.assign(task({ id: "leftover" }), { estimatedMinutes: 20 })
    const ids = filterTasks([none, two, three, medium, done, leftoverMinutes], {
      ...extraFilters,
      filterTab: "quick-wins",
    }).map((item) => item.id)
    expect(ids).toEqual(["none", "two", "leftover"])
  })
})

describe("resolveSortOption", () => {
  test("maps leftover time-asc state to the default energy sort", () => {
    expect(resolveSortOption("time-asc")).toBe("energy-asc")
    expect(resolveSortOption("energy-desc")).toBe("energy-desc")
  })
})

describe("categoryMenuLabel", () => {
  test("keeps a real area name", () => {
    expect(categoryMenuLabel("Health")).toBe("Health")
  })

  test("uses a nonempty placeholder when the area is missing", () => {
    expect(categoryMenuLabel("")).toBe("Area")
    expect(categoryMenuLabel("  ")).toBe("Area")
    expect(categoryMenuLabel(undefined)).toBe("Area")
  })
})

describe("sortTasks energy tie-break", () => {
  test("breaks energy ties by priority, then original order", () => {
    const first = task({ id: "first", energyLevel: "low", priority: "medium" })
    const second = task({ id: "second", energyLevel: "low", priority: "medium" })
    const high = task({ id: "high", energyLevel: "low", priority: "high" })
    expect(sortTasks([first, second, high], "energy-asc", "all").map((item) => item.id)).toEqual([
      "high",
      "first",
      "second",
    ])
  })
})
