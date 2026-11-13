import type { MicroTask } from "../../services/api"

const ENERGY_LABEL = {
  low: "Low energy",
  medium: "Medium energy",
  high: "High energy",
} as const

const ENERGY_SHORT = {
  low: "Low",
  medium: "Med",
  high: "High",
} as const

function distinctFirstStep(task: MicroTask): string | null {
  const step = task.firstPhysicalStep?.trim()
  if (!step) return null
  if (step.toLowerCase() === task.title.trim().toLowerCase()) return null
  return step
}

export function taskMeta(task: MicroTask): string {
  return `${task.category} · ${ENERGY_LABEL[task.energyLevel]} · ${task.estimatedMinutes} min`
}

// For accessibility text sizes, where the area would wrap the meta line onto several lines.
export function compactTaskMeta(task: MicroTask): string {
  return `${task.estimatedMinutes} min · ${ENERGY_SHORT[task.energyLevel]}`
}

export function cardAccessibilityLabel(task: MicroTask): string {
  if (task.completed) return `${task.title}, done`
  const firstStep = distinctFirstStep(task)
  const label = `${task.title}. ${taskMeta(task)}`
  return firstStep ? `${label}. First step: ${firstStep}` : label
}
