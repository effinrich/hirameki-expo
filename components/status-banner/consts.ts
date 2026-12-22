import { CircleAlert, Info, WifiOff } from "../../theme/icons"
import type { PaletteToken } from "../../theme/palettes"

import { StatusBannerTone } from "./types"

// Info is for gating states (sign in to continue), not failures, so it stays neutral and polite.
// Offline is transient, not an error — emphasis, not danger.
export const TONE_STYLES: Record<
  StatusBannerTone,
  {
    container: string
    message: string
    icon: typeof Info
    iconToken: PaletteToken
    urgent: boolean
  }
> = {
  error: {
    container: "bg-danger-muted border-danger",
    message: "text-danger-text",
    icon: CircleAlert,
    iconToken: "danger-text",
    urgent: true,
  },
  offline: {
    container: "bg-emphasis-muted border-emphasis-border",
    message: "text-emphasis-text",
    icon: WifiOff,
    iconToken: "emphasis-text",
    urgent: false,
  },
  info: {
    container: "bg-raised border-border-control",
    message: "text-text-secondary",
    icon: Info,
    iconToken: "text-secondary",
    urgent: false,
  },
}
