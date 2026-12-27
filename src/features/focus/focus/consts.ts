import { AmbientSoundType } from "../../../types"

export const DEFAULT_FOCUS_MINUTES = 10

export const PARKING_LOT_LABEL = "Thought Parking Lot"

export const AMBIENT_SOUND_TYPES: AmbientSoundType[] = ["none", "brown", "rain", "white"]

export const AMBIENT_SOUND_LABELS: Record<AmbientSoundType, string> = {
  none: "Off",
  brown: "Brown Noise",
  rain: "Rain",
  white: "White Noise",
}

export const FOCUS_COMPLETE_CONFETTI = {
  particleCount: 60,
  spread: 70,
  origin: { y: 0.6 },
  colors: ["#fbbf24", "#34d399", "#818cf8", "#e879f9"],
  disableForReducedMotion: true,
}

export const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900"

export const FOCUS_SECONDARY_BUTTON = `min-h-11 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 transition-colors ${FOCUS_RING}`
