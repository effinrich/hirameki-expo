import { describe, expect, test } from "bun:test"

import type { MicroTask } from "../../types"
import { JSON_BODY_MAX_BYTES } from "../consts/ai"
import { createUnstickPayload } from "./unstick-payload"

describe("createUnstickPayload", () => {
  test("projects open tasks and keeps the serialized request within the byte cap", () => {
    const tasks = Array.from({ length: 40 }, (_, index) => ({
      id: `task-${index}`,
      title: `🧠 Task ${index}`,
      estimatedMinutes: 5,
      energyLevel: "low",
      firstPhysicalStep: "Open the relevant app",
      whyItMatters: "A long rationale ".repeat(100),
      substeps: [{ id: "substep", text: "Do a small step", completed: false }],
    })) as MicroTask[]

    const payload = createUnstickPayload(tasks, "tired")
    const body = JSON.stringify(payload)

    expect(payload.tasks).toHaveLength(40)
    expect(new TextEncoder().encode(body).byteLength).toBeLessThanOrEqual(JSON_BODY_MAX_BYTES)
    expect(payload.tasks[0]).toEqual({
      id: "task-0",
      title: "🧠 Task 0",
      estimatedMinutes: 5,
      energyLevel: "low",
    })
  })

  test("skips a candidate that cannot fit and still includes later small tasks", () => {
    const tasks = [
      {
        id: "large",
        title: "x".repeat(JSON_BODY_MAX_BYTES),
        estimatedMinutes: 5,
        energyLevel: "low",
      },
      { id: "small", title: "Small task", estimatedMinutes: 5, energyLevel: "low" },
    ] as MicroTask[]

    expect(createUnstickPayload(tasks, "ready").tasks.map((task) => task.id)).toEqual(["small"])
  })
})
