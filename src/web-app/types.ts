export type ActiveView = "all" | "dump" | "tasks" | "momentum"

export interface WorkspacePanes {
  twoPane: boolean
  showDump: boolean
  showTasks: boolean
  showEmptyPlan: boolean
  showMomentum: boolean
}
