import { SortType } from "./types"

export const ALL_AREAS = "All areas"

export const SORT_OPTIONS: Array<{
  id: SortType
  label: string
  description: string
}> = [
  {
    id: "energy-asc",
    label: "Low energy first",
    description: "Easiest steps on top when you're running low",
  },
  {
    id: "energy-desc",
    label: "High energy first",
    description: "Big stuff on top while you're charged up",
  },
  {
    id: "time-asc",
    label: "Quickest first",
    description: "Short wins to build momentum",
  },
]

export const ENERGY_ORDER = { low: 1, medium: 2, high: 3 }

export const EXAMPLE_DUMP =
  "Need to call the dentist, the kitchen is a mess, reply to Jordan about the budget, and renew my car insurance before Friday."

export const SKELETON_ROWS = [0, 1, 2]

export const UNDO_MS = 5_000

// VoiceOver users have to find the toast before they can act on it.
export const UNDO_SCREEN_READER_MS = 10_000

// Same defaults as the web quick-add: a short, low-energy personal step.
export const MANUAL_STEP_DEFAULTS = {
  estimatedMinutes: 5,
  energyLevel: "low",
  category: "Personal",
  priority: "medium",
} as const

// firestore.rules caps a task title at 300 characters.
export const MANUAL_TITLE_MAX = 300
