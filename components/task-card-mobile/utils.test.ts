import { describe, expect, test } from "bun:test"

import type { MicroTask } from "../../services/api"
import { INITIAL_SEED_TASKS } from "../../src/data/seed-data"
import { cardAccessibilityLabel, compactTaskMeta, taskMeta } from "./utils"

const task: MicroTask = {
  ...INITIAL_SEED_TASKS[0],
  title: "Call the dentist",
  category: "Health",
  energyLevel: "low",
  estimatedMinutes: 3,
  firstPhysicalStep: "Unlock your phone",
  completed: false,
}

describe("taskMeta", () => {
  test("joins area, energy and minutes", () => {
    expect(taskMeta(task)).toBe("Health · Low energy · 3 min")
  })
})

describe("compactTaskMeta", () => {
  test("keeps minutes and energy and drops the area", () => {
    expect(compactTaskMeta(task)).toBe("3 min · Low")
    expect(compactTaskMeta({ ...task, energyLevel: "medium", estimatedMinutes: 15 })).toBe(
      "15 min · Medium",
    )
  })
})

describe("cardAccessibilityLabel", () => {
  test("an open step reads its title, meta and first step", () => {
    expect(cardAccessibilityLabel(task)).toBe(
      "Call the dentist. Health · Low energy · 3 min. First step: Unlock your phone",
    )
  })

  test("an open step whose first step repeats the title reads it once", () => {
    expect(cardAccessibilityLabel({ ...task, firstPhysicalStep: "call the dentist " })).toBe(
      "Call the dentist. Health · Low energy · 3 min",
    )
  })

  test("a done step reads its title and that it's done", () => {
    expect(cardAccessibilityLabel({ ...task, completed: true })).toBe("Call the dentist, done")
  })
})
