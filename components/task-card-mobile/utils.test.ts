import { describe, expect, test } from "bun:test"

import type { MicroTask } from "../../services/api"
import { INITIAL_SEED_TASKS } from "../../src/data/seed-data"
import { cardAccessibilityLabel, compactTaskMeta, taskMeta } from "./utils"

const task: MicroTask = {
  ...INITIAL_SEED_TASKS[0],
  title: "Call the dentist",
  category: "Health",
  energyLevel: "low",
  firstPhysicalStep: "Unlock your phone",
  completed: false,
}

describe("taskMeta", () => {
  test("joins area and energy without a duration", () => {
    expect(taskMeta(task)).toBe("Health · Low energy")
    expect(taskMeta(Object.assign({}, task, { estimatedMinutes: 15 }))).toBe("Health · Low energy")
  })

  test("drops an empty area so a stray dash is not left behind", () => {
    expect(taskMeta(Object.assign({}, task, { category: "" }))).toBe("Low energy")
    expect(taskMeta(Object.assign({}, task, { category: "  " }))).toBe("Low energy")
  })
})

describe("compactTaskMeta", () => {
  test("keeps energy and drops the area and duration", () => {
    expect(compactTaskMeta(task)).toBe("Low")
    expect(
      compactTaskMeta(Object.assign({}, task, { energyLevel: "medium", estimatedMinutes: 15 })),
    ).toBe("Medium")
  })
})

describe("cardAccessibilityLabel", () => {
  test("an open step reads its title, meta and first step", () => {
    expect(cardAccessibilityLabel(task)).toBe(
      "Call the dentist. Health · Low energy. First step: Unlock your phone",
    )
  })

  test("an open step whose first step repeats the title reads it once", () => {
    expect(cardAccessibilityLabel({ ...task, firstPhysicalStep: "call the dentist " })).toBe(
      "Call the dentist. Health · Low energy",
    )
  })

  test("a done step reads its title and that it's done", () => {
    expect(cardAccessibilityLabel({ ...task, completed: true })).toBe("Call the dentist, done")
  })
})
