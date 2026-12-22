import { StatusBannerTone } from "../../components/status-banner/types"
import { MicroTask } from "../../services/api"
import { ApiErrorKind } from "../../services/api-client"

export type Greeting = "samples" | "returning" | null

export type SortType = "energy-asc" | "energy-desc"

export type UntangleStatus =
  | { state: "idle" }
  | { state: "untangling" }
  | { state: "error"; kind: ApiErrorKind | "unknown"; message: string }

export interface ComposerBannerContent {
  tone: StatusBannerTone
  title: string
  message: string
  action: "retry" | "sign-in"
}

export type TaskListRow =
  | { kind: "empty-open"; id: "empty-open"; doneCount: number }
  | { kind: "task"; id: string; task: MicroTask }
  | { kind: "stuck"; id: "stuck" }
  | { kind: "done-toggle"; id: "done-toggle"; count: number; expanded: boolean }
  | { kind: "done-task"; id: string; task: MicroTask }
