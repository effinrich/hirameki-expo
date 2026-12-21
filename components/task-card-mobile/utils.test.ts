import { describe, expect, test } from "bun:test"

import type { MicroTask } from "../../services/api"
import { INITIAL_SEED_TASKS } from "../../src/data/seed-data"

import { cardAccessibilityLabel, compactTaskMeta, reminderChipLabel, taskMeta } from "./utils"

const task: MicroTask = {
  ...INITIAL_SEED_TASKS[0],
  title: "Call the dentist",
  category: "Health",
  spoons: 1,
  energyLevel: "low",
  firstPhysicalStep: "Unlock your phone",
  completed: false,
}

describe("taskMeta", () => {
  test("joins area and energy without a duration", () => {
    expect(taskMeta(task)).toBe("Health · 1 of 3 spoons")
    expect(taskMeta(Object.assign({}, task, { estimatedMinutes: 15 }))).toBe(
      "Health · 1 of 3 spoons",
    )
  })

  test("drops an empty area so a stray dash is not left behind", () => {
    expect(taskMeta(Object.assign({}, task, { category: "" }))).toBe("1 of 3 spoons")
    expect(taskMeta(Object.assign({}, task, { category: "  " }))).toBe("1 of 3 spoons")
  })
})

describe("compactTaskMeta", () => {
  test("keeps energy and drops the area and duration", () => {
    expect(compactTaskMeta(task)).toBe("1 spoon")
    expect(
      compactTaskMeta(
        Object.assign({}, task, { spoons: 2, energyLevel: "medium", estimatedMinutes: 15 }),
      ),
    ).toBe("2 spoons")
  })
})

describe("cardAccessibilityLabel", () => {
  test("an open step reads its title, meta and first step", () => {
    expect(cardAccessibilityLabel(task)).toBe(
      "Call the dentist. Health · 1 of 3 spoons. First step: Unlock your phone",
    )
  })

  test("an open step whose first step repeats the title reads it once", () => {
    expect(cardAccessibilityLabel({ ...task, firstPhysicalStep: "call the dentist " })).toBe(
      "Call the dentist. Health · 1 of 3 spoons",
    )
  })

  test("a done step reads its title and that it's done", () => {
    expect(cardAccessibilityLabel({ ...task, completed: true })).toBe("Call the dentist, done")
  })

  test("an open step with a reminder includes the chip text", () => {
    expect(cardAccessibilityLabel(task, "⏰ tomorrow 9:00")).toBe(
      "Call the dentist. Health · 1 of 3 spoons. First step: Unlock your phone. Reminder tomorrow 9:00",
    )
  })
})

describe("reminderChipLabel", () => {
  test("formats tomorrow morning the way the card chip shows it", () => {
    const now = new Date(2026, 11, 21, 14, 0, 0)
    const fireAt = new Date(2026, 11, 22, 9, 0, 0).getTime()
    expect(reminderChipLabel(fireAt, now)).toBe("⏰ tomorrow 9:00")
  })
})
