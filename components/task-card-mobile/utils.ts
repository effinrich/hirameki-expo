import type { MicroTask } from "../../services/api"
import { ENERGY_LABEL, ENERGY_SHORT } from "./consts"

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
