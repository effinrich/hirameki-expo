import { describe, expect, test } from "bun:test"

import type { MicroTask } from "../../services/api"
import { INITIAL_SEED_TASKS } from "../../src/data/seed-data"

import { ALL_AREAS } from "./consts"
import {
  arrivalGreetingFor,
  buildManualTask,
  buildTaskListRows,
  composerBanner,
  countOpen,
  deletedAnnouncement,
  doneTasksIn,
  momentumStats,
  resolveSortType,
  snapshotTask,
  undoDurationMs,
} from "./utils"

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

describe("composerBanner", () => {
  const signInError = { state: "error", kind: "sign-in", message: "Sign in to use AI" } as const

  test("idle and untangling show no banner", () => {
    expect(composerBanner({ state: "idle" }, false)).toBeNull()
    expect(composerBanner({ state: "untangling" }, false)).toBeNull()
  })

  test("a guest who needs to sign in gets a neutral banner that offers sign-in, not a retry", () => {
    const banner = composerBanner(signInError, false)
    expect(banner?.tone).toBe("info")
    expect(banner?.action).toBe("sign-in")
    expect(banner?.title).toBe("Sign in to use AI")
  })

  test("the sign-in banner goes away once the user is signed in", () => {
    expect(composerBanner(signInError, true)).toBeNull()
  })

  test("offline shows the offline tone with a retry", () => {
    const banner = composerBanner({ state: "error", kind: "offline", message: "No net." }, true)
    expect(banner).toMatchObject({ tone: "offline", title: "You're offline", action: "retry" })
  })

  test("other failures show an error with a retry and keep the user's text", () => {
    const banner = composerBanner({ state: "error", kind: "server", message: "Snag." }, true)
    expect(banner).toMatchObject({
      tone: "error",
      title: "Couldn't sort that out",
      action: "retry",
    })
    expect(banner?.message).toBe("Snag. Your text is still here.")
  })
})

describe("snapshotTask", () => {
  const doneTask: MicroTask = {
    ...seeds[0],
    completed: true,
    completedAt: "2026-10-14T10:00:00.000Z",
    substeps: [
      { id: "a", text: "Open the app", completed: true },
      { id: "b", text: "Tap send", completed: false },
    ],
  }

  test("keeps every field needed to restore the task exactly", () => {
    expect(snapshotTask(doneTask)).toEqual(doneTask)
  })

  test("does not share substeps with the live task", () => {
    const snapshot = snapshotTask(doneTask)
    expect(snapshot.substeps).not.toBe(doneTask.substeps)
    expect(snapshot.substeps[0]).not.toBe(doneTask.substeps[0])
  })
})

describe("undoDurationMs", () => {
  test("offers undo for 5 seconds", () => {
    expect(undoDurationMs(false)).toBe(5_000)
  })

  test("gives screen reader users longer to reach the Undo button", () => {
    expect(undoDurationMs(true)).toBeGreaterThan(undoDurationMs(false))
  })
})

describe("deletedAnnouncement", () => {
  test("names the deleted step and says it can be undone", () => {
    expect(deletedAnnouncement({ ...seeds[0], title: "Call the dentist" })).toBe(
      "Deleted Call the dentist. Undo is available at the bottom of the screen.",
    )
  })
})

describe("buildTaskListRows", () => {
  const open = [task("a", "Home", false), task("b", "Work", false), task("c", "Health", false)]
  const done = [task("d", "Home", true)]

  test("inserts stuck after the third open step", () => {
    const kinds = buildTaskListRows(open, [], false, true, true).map((row) => row.kind)
    expect(kinds).toEqual(["task", "task", "task", "stuck"])
  })

  test("appends stuck when fewer than three open steps", () => {
    const kinds = buildTaskListRows(open.slice(0, 2), [], false, true, true).map((row) => row.kind)
    expect(kinds).toEqual(["task", "task", "stuck"])
  })

  test("skips the empty-open row on a blank first-run list", () => {
    expect(buildTaskListRows([], [], false, false, false)).toEqual([])
  })

  test("keeps the empty-open copy and done toggle when the view is all done", () => {
    const kinds = buildTaskListRows([], done, false, false, true).map((row) => row.kind)
    expect(kinds).toEqual(["empty-open", "done-toggle"])
  })
})

describe("resolveSortType", () => {
  test("maps leftover time-asc state to the default energy sort", () => {
    expect(resolveSortType("time-asc")).toBe("energy-asc")
    expect(resolveSortType("energy-desc")).toBe("energy-desc")
  })
})

describe("buildManualTask", () => {
  const now = new Date("2026-10-14T11:00:00.000Z")

  test("uses the typed step as the title and first step, with gentle defaults", () => {
    expect(buildManualTask("  Call the pharmacy  ", now)).toEqual({
      id: `manual_${now.getTime()}`,
      title: "Call the pharmacy",
      firstPhysicalStep: "Call the pharmacy",
      spoons: 1,
      energyLevel: "low",
      category: "Personal",
      priority: "medium",
      whyItMatters: "",
      substeps: [],
      completed: false,
      createdAt: "2026-10-14T11:00:00.000Z",
    })
  })

  test("keeps the title within the 300 characters Firestore accepts", () => {
    expect(buildManualTask("x".repeat(400), now).title).toHaveLength(300)
  })
})

describe("momentumStats", () => {
  test("counts completed steps and groups by area sorted by total", () => {
    const sample: MicroTask[] = [
      { ...seeds[0], id: "1", category: "Health", completed: true },
      { ...seeds[0], id: "2", category: "Health", completed: false },
      { ...seeds[0], id: "3", category: "Work", completed: true },
      { ...seeds[0], id: "4", category: " ", completed: false },
    ]
    expect(momentumStats(sample)).toEqual({
      completedCount: 2,
      totalCount: 4,
      areas: [
        { area: "Health", completed: 1, total: 2, percent: 50 },
        { area: "Personal", completed: 0, total: 1, percent: 0 },
        { area: "Work", completed: 1, total: 1, percent: 100 },
      ],
    })
  })

  test("returns zero counts for an empty list", () => {
    expect(momentumStats([])).toEqual({ completedCount: 0, totalCount: 0, areas: [] })
  })

  test("works on Hermes where Array.prototype.toSorted is unavailable", () => {
    const original = Array.prototype.toSorted
    Reflect.defineProperty(Array.prototype, "toSorted", { value: undefined, configurable: true })
    try {
      const sample: MicroTask[] = [
        { ...seeds[0], id: "1", category: "Work", completed: false },
        { ...seeds[0], id: "2", category: "Health", completed: true },
        { ...seeds[0], id: "3", category: "Health", completed: false },
      ]
      expect(momentumStats(sample).areas.map((a) => a.area)).toEqual(["Health", "Work"])
    } finally {
      Reflect.defineProperty(Array.prototype, "toSorted", { value: original, configurable: true })
    }
  })
})
