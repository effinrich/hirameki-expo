import { SortType } from "./types"

export const ALL_AREAS = "All areas"

export const SORT_OPTIONS: Array<{
  id: SortType
  label: string
  description: string
}> = [
  {
    id: "energy-asc",
    label: "Fewest spoons first",
    description: "1-spoon steps on top",
  },
  {
    id: "energy-desc",
    label: "Most spoons first",
    description: "3-spoon steps on top",
  },
]

export const ENERGY_ORDER = { low: 1, medium: 2, high: 3 }

export const PRIORITY_ORDER = { high: 3, medium: 2, low: 1 }

export const EXAMPLE_DUMP =
  "Need to call the dentist, the kitchen is a mess, reply to Jordan about the budget, and renew my car insurance before Friday."

export const SKELETON_ROWS = [0, 1, 2]

export const UNDO_MS = 5_000

// VoiceOver users have to find the toast before they can act on it.
export const UNDO_SCREEN_READER_MS = 10_000

// Same defaults as the web quick-add: a short, low-energy personal step.
export const MANUAL_STEP_DEFAULTS = {
  spoons: 1,
  energyLevel: "low",
  category: "Personal",
  priority: "medium",
} as const

// firestore.rules caps a task title at 300 characters.
export const MANUAL_TITLE_MAX = 300

// headerRight hosts this control. NativeWind min-* and RN hitSlop are unreliable
// inside Stack.Toolbar.View on the large-title home header, so the box is 44pt.
export const ACCOUNT_BUTTON_HIT_TARGET_PT = 44
