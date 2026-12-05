import type { MicroTask } from "../types"

import type { ActiveView, WorkspacePanes } from "./types"

export function countActive(tasks: MicroTask[]): number {
  return tasks.filter((t) => !t.completed).length
}

export function countActiveInCategory(tasks: MicroTask[], keyword: string): number {
  return tasks.filter((t) => t.category.toLowerCase().includes(keyword) && !t.completed).length
}

export function workspacePanes(activeView: ActiveView, hasTasks: boolean): WorkspacePanes {
  const showDump = activeView === "all" || activeView === "dump"
  const showTasks = hasTasks && (activeView === "all" || activeView === "tasks")
  const showMomentum = hasTasks && (activeView === "all" || activeView === "momentum")
  return {
    twoPane: activeView === "all",
    showDump,
    showTasks,
    showEmptyPlan: activeView === "all" && !hasTasks,
    showMomentum,
  }
}
