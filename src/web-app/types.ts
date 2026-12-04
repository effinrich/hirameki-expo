import type { MicroTask } from "../types"

export type ActiveView = "all" | "dump" | "tasks" | "momentum"

export type UndoNotice = {
  task: MicroTask
  message: string
  kind: "delete" | "complete"
}

export interface WorkspacePanes {
  twoPane: boolean
  showDump: boolean
  showTasks: boolean
  showEmptyPlan: boolean
  showMomentum: boolean
}
