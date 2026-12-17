import type { MicroTask, ParkingLotItem } from "../types"

export type ActiveView = "all" | "dump" | "tasks" | "momentum"

export type UndoNotice =
  | {
      kind: "delete" | "complete"
      task: MicroTask
      message: string
    }
  | {
      kind: "parking-delete"
      item: ParkingLotItem
      message: string
    }

export interface WorkspacePanes {
  twoPane: boolean
  showDump: boolean
  showTasks: boolean
  showEmptyPlan: boolean
  showMomentum: boolean
}
