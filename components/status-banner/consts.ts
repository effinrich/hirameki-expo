import colors from "../../theme/colors"
import { CircleAlert, Info, WifiOff } from "../../theme/icons"

import { StatusBannerTone } from "./types"

// Info is for gating states (sign in to continue), not failures, so it stays neutral and polite.
export const TONE_STYLES: Record<
  StatusBannerTone,
  {
    container: string
    message: string
    icon: typeof Info
    iconColor: string
    urgent: boolean
  }
> = {
  error: {
    container: "bg-danger-muted border-danger",
    message: "text-danger-text",
    icon: CircleAlert,
    iconColor: colors["danger-text"],
    urgent: true,
  },
  offline: {
    container: "bg-danger-muted border-danger",
    message: "text-danger-text",
    icon: WifiOff,
    iconColor: colors["danger-text"],
    urgent: true,
  },
  info: {
    container: "bg-raised border-border-control",
    message: "text-text-secondary",
    icon: Info,
    iconColor: colors["text-secondary"],
    urgent: false,
  },
}
