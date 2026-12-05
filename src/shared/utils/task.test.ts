import { describe, expect, test } from "bun:test"

import { INITIAL_SEED_TASKS } from "../../data/seed-data"

import { toggleTaskCompleted } from "./task"

describe("toggleTaskCompleted", () => {
  test("marks the coffee-mugs seed done with a timestamp", () => {
    const task = INITIAL_SEED_TASKS.find((item) => item.title.includes("coffee mugs"))
    if (!task) throw new Error("coffee mugs seed missing")

    const updated = toggleTaskCompleted(task)

    expect(updated.completed).toBe(true)
    expect(updated.completedAt).toEqual(expect.any(String))
    expect(task.completed).toBe(false)
  })
})
