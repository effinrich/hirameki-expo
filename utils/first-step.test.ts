import { describe, expect, test } from "bun:test"

import type { MicroTask } from "../services/api"
import { INITIAL_SEED_TASKS } from "../src/data/seed-data"

import { distinctFirstStep } from "./first-step"

const task = (title: string, firstPhysicalStep: string): MicroTask => ({
  ...INITIAL_SEED_TASKS[0],
  title,
  firstPhysicalStep,
})

describe("distinctFirstStep", () => {
  test("returns the first step when it adds something to the title", () => {
    expect(distinctFirstStep(task("Call the dentist", "Unlock your phone"))).toBe(
      "Unlock your phone",
    )
  })

  test("returns null when the first step only repeats the title", () => {
    expect(distinctFirstStep(task("Call the dentist", " call the Dentist "))).toBeNull()
  })

  test("returns null when there is no first step", () => {
    expect(distinctFirstStep(task("Call the dentist", "  "))).toBeNull()
  })
})
