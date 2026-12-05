import confetti from "canvas-confetti"

import { PriorityLevel } from "../../../types"

import { SortOptionConfig } from "./types"

export const FILTER_TABS = ["all", "quick-wins", "low-energy", "high-focus", "completed"] as const
export const PRIORITY_LEVELS = ["high", "medium", "low"] as const

export const SORT_OPTIONS: SortOptionConfig[] = [
  {
    id: "energy-asc",
    label: "Fewest spoons first",
    description: "Start with 1-spoon steps.",
    mentalState: "Brain is tired, foggy, or facing strong initiation resistance.",
  },
  {
    id: "energy-desc",
    label: "Most spoons first",
    description: "Start with 3-spoon steps.",
    mentalState: "Riding a hyperfocus wave or high morning motivation.",
  },
  {
    id: "priority-desc",
    label: "Highest priority",
    description: "Surface critical commitments and deadline-sensitive items.",
    mentalState: "Clear goal orientation without getting pulled into busywork.",
  },
  {
    id: "newest",
    label: "Recently added",
    description: "The freshest thoughts from your last brain dump.",
    mentalState: "Working through your most recent stream of consciousness.",
  },
]

export const priorityValues: Record<PriorityLevel, number> = {
  high: 3,
  medium: 2,
  low: 1,
}

export const priorityStyles: Record<PriorityLevel, { text: string; label: string }> = {
  high: { text: "text-rose-400", label: "High priority" },
  medium: { text: "text-emphasis-text", label: "Medium priority" },
  low: { text: "text-neutral-500", label: "Low priority" },
}

export const priorityCycle: Record<PriorityLevel, PriorityLevel> = {
  high: "medium",
  medium: "low",
  low: "high",
}

export const completionConfetti: confetti.Options = {
  particleCount: 45,
  spread: 55,
  origin: { y: 0.75 },
  colors: ["#fbbf24", "#34d399", "#818cf8", "#e879f9"],
  disableForReducedMotion: true,
}
