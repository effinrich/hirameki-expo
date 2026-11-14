import { ActiveView } from "./types"

export const RESET_TO_SEED_PROMPT = "Load fresh sample ADHD tasks with priority categories?"

export const SHELL_WIDTH_CLASS = "max-w-3xl lg:max-w-7xl w-full mx-auto px-4 sm:px-6"

export const NAV_ITEMS: { view: ActiveView; label: string }[] = [
  { view: "all", label: "Workspace" },
  { view: "dump", label: "Brain Dump" },
  { view: "tasks", label: "Steps" },
  { view: "momentum", label: "Momentum Ledger" },
]
