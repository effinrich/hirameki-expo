import { describe, expect, test } from "bun:test"

import type { ActiveView } from "./types"
import { workspacePanes } from "./utils"

function panes(view: ActiveView, hasTasks: boolean) {
  return workspacePanes(view, hasTasks)
}

describe("workspacePanes", () => {
  test("Workspace uses a two-pane desktop layout", () => {
    expect(panes("all", true)).toEqual({
      twoPane: true,
      showDump: true,
      showTasks: true,
      showEmptyPlan: false,
      showMomentum: true,
    })
  })

  test("Workspace with no tasks still shows the empty plan pane", () => {
    expect(panes("all", false)).toEqual({
      twoPane: true,
      showDump: true,
      showTasks: false,
      showEmptyPlan: true,
      showMomentum: false,
    })
  })

  test("Brain Dump and Steps stay single-column so mobile tabs keep working", () => {
    expect(panes("dump", true).twoPane).toBe(false)
    expect(panes("dump", true).showDump).toBe(true)
    expect(panes("dump", true).showTasks).toBe(false)
    expect(panes("tasks", true).showDump).toBe(false)
    expect(panes("tasks", true).showTasks).toBe(true)
    expect(panes("momentum", true)).toEqual({
      twoPane: false,
      showDump: false,
      showTasks: false,
      showEmptyPlan: false,
      showMomentum: true,
    })
  })

  test("Workspace and Brain Dump both keep the composer mounted", () => {
    expect(panes("all", true).showDump).toBe(true)
    expect(panes("dump", true).showDump).toBe(true)
  })
})
