import { StatusBannerTone } from "../../components/status-banner/types"
import { ApiErrorKind } from "../../services/api-client"

export type Greeting = "samples" | "returning" | null

export type SortType = "energy-asc" | "energy-desc" | "time-asc"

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
