import type { MicroTask } from "../../services/api"
import { ENERGY_LABEL } from "./consts"

export function taskMeta(task: MicroTask): string {
  return `${task.category} · ${ENERGY_LABEL[task.energyLevel]} · ${task.estimatedMinutes} min`
}

export function cardAccessibilityLabel(task: MicroTask): string {
  return task.completed
    ? `${task.title}, done`
    : `${task.title}. ${taskMeta(task)}. First step: ${task.firstPhysicalStep}`
}
