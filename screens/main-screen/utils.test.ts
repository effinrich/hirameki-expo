import { describe, expect, test } from "bun:test"

import type { MicroTask } from "../../services/api"
import { INITIAL_SEED_TASKS } from "../../src/data/seed-data"
import { ALL_AREAS } from "./consts"
import { arrivalGreetingFor, countOpen, doneTasksIn } from "./utils"

const seeds = INITIAL_SEED_TASKS

// Content no longer matching any seed fingerprint, i.e. something the user wrote or touched.
const ownTask = (title: string): MicroTask => ({ ...seeds[0], id: `own-${title}`, title })

const startedSeed = (): MicroTask[] =>
  seeds.map((task, index) =>
    index === 0
      ? {
          ...task,
          substeps: task.substeps.map((step, i) => (i === 0 ? { ...step, completed: true } : step)),
        }
      : task,
  )

describe("arrivalGreetingFor", () => {
  test("arriving to an empty list greets with nothing", () => {
    expect(arrivalGreetingFor([])).toBeNull()
  })

  test("arriving to samples that are all completed greets with nothing", () => {
    const completed = seeds.map((task) => ({ ...task, completed: true }))
    expect(arrivalGreetingFor(completed)).toBeNull()
  })

  test("arriving to untouched samples explains them", () => {
    expect(arrivalGreetingFor(seeds)).toBe("samples")
  })

  test("one checked substep of one sample greets as returning", () => {
    expect(arrivalGreetingFor(startedSeed())).toBe("returning")
  })

  test("samples beside the user's own tasks greet as returning", () => {
    expect(arrivalGreetingFor([...seeds, ownTask("Call the dentist back")])).toBe("returning")
  })
})

const task = (id: string, category: string, completed: boolean): MicroTask => ({
  ...seeds[0],
  id,
  category,
  completed,
})

const mixed = [
  task("a", "Home", false),
  task("b", "Work", false),
  task("c", "Health", false),
  task("d", "Home", true),
  task("e", "Work", true),
]

describe("countOpen", () => {
  test("counts every open step regardless of area", () => {
    expect(countOpen(mixed)).toBe(3)
  })

  test("an empty or all-done list has nothing open", () => {
    expect(countOpen([])).toBe(0)
    expect(countOpen([task("d", "Home", true)])).toBe(0)
  })
})

describe("doneTasksIn", () => {
  test("all areas lists every done step", () => {
    expect(doneTasksIn(mixed, ALL_AREAS).map((t) => t.id)).toEqual(["d", "e"])
  })

  test("an area lists only its own done steps", () => {
    expect(doneTasksIn(mixed, "Home").map((t) => t.id)).toEqual(["d"])
  })

  test("area matching ignores case, like the open-steps filter", () => {
    expect(doneTasksIn([task("f", "home", true)], "Home").map((t) => t.id)).toEqual(["f"])
  })
})
