import type { MicroTask } from "../../services/api"
import { joinMeta } from "../../src/shared/utils/meta"
import { distinctFirstStep } from "../../utils/first-step"
import { ENERGY_LABEL, ENERGY_SHORT } from "./consts"

export function taskMeta(task: MicroTask): string {
  return joinMeta([task.category, ENERGY_LABEL[task.energyLevel]])
}

// For accessibility text sizes, where the area would wrap the meta line onto several lines.
export function compactTaskMeta(task: MicroTask): string {
  return ENERGY_SHORT[task.energyLevel]
}

export function cardAccessibilityLabel(task: MicroTask): string {
  if (task.completed) return `${task.title}, done`
  const firstStep = distinctFirstStep(task)
  const label = `${task.title}. ${taskMeta(task)}`
  return firstStep ? `${label}. First step: ${firstStep}` : label
}
