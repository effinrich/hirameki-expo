import { describe, expect, test } from "bun:test"

import { MicroTask } from "../../../types"
import { filterTasks } from "./utils"

function task(partial: Partial<MicroTask> & Pick<MicroTask, "id" | "title" | "category">): MicroTask {
  return {
    firstPhysicalStep: "Start",
    estimatedMinutes: 5,
    energyLevel: "low",
    whyItMatters: "",
    substeps: [],
    completed: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    priority: "medium",
    ...partial,
  }
}

/** Mirrors TaskList scoped Active/Completed counts (ISSUE-002). */
function scopedCounts(
  tasks: MicroTask[],
  scope: { searchQuery: string; selectedCategory: string; selectedPriority: string },
) {
  const scoped = filterTasks(tasks, { filterTab: "all", ...scope })
  const completedCount = scoped.filter((t) => t.completed).length
  return { activeCount: scoped.length - completedCount, completedCount }
}

describe("scoped Active/Completed counts", () => {
  const tasks = [
    task({ id: "1", title: "Work open", category: "Work" }),
    task({ id: "2", title: "Work done", category: "Work", completed: true }),
    task({ id: "3", title: "Home open", category: "Personal" }),
    task({ id: "4", title: "Home done", category: "Personal", completed: true }),
  ]

  test("with no filters, Active ignores the status tab and counts every incomplete", () => {
    expect(
      scopedCounts(tasks, {
        searchQuery: "",
        selectedCategory: "all",
        selectedPriority: "all",
      }),
    ).toEqual({ activeCount: 2, completedCount: 2 })
  })

  test("category filter scopes Active/Completed to that category only", () => {
    expect(
      scopedCounts(tasks, {
        searchQuery: "",
        selectedCategory: "Work",
        selectedPriority: "all",
      }),
    ).toEqual({ activeCount: 1, completedCount: 1 })
  })

  test("search scopes Active/Completed without requiring the Active tab", () => {
    expect(
      scopedCounts(tasks, {
        searchQuery: "Home",
        selectedCategory: "all",
        selectedPriority: "all",
      }),
    ).toEqual({ activeCount: 1, completedCount: 1 })
  })
})

  test("priority filter scopes Active/Completed to that priority only", () => {
    const mixed = [
      task({ id: "1", title: "High open", category: "Work", priority: "high" }),
      task({ id: "2", title: "High done", category: "Work", priority: "high", completed: true }),
      task({ id: "3", title: "Low open", category: "Work", priority: "low" }),
    ]
    expect(
      scopedCounts(mixed, {
        searchQuery: "",
        selectedCategory: "all",
        selectedPriority: "high",
      }),
    ).toEqual({ activeCount: 1, completedCount: 1 })
  })

