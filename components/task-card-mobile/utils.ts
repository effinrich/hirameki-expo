import type { MicroTask } from "../../services/api"
import { reminderChipLabel } from "../../services/reminders/utils"
import { joinMeta } from "../../src/shared/utils/meta"
import { parseSpoons, spoonsLabel } from "../../src/shared/utils/spoons"
import { distinctFirstStep } from "../../utils/first-step"

import { SPOON_SHORT } from "./consts"

export { reminderChipLabel }

export function taskMeta(task: MicroTask): string {
  return joinMeta([task.category, spoonsLabel(parseSpoons(task))])
}

// For accessibility text sizes, where the area would wrap the meta line onto several lines.
export function compactTaskMeta(task: MicroTask): string {
  return SPOON_SHORT[parseSpoons(task)]
}

export function cardAccessibilityLabel(task: MicroTask, reminderLabel?: string | null): string {
  if (task.completed) return `${task.title}, done`
  const firstStep = distinctFirstStep(task)
  const label = `${task.title}. ${taskMeta(task)}`
  const withStep = firstStep ? `${label}. First step: ${firstStep}` : label
  return reminderLabel ? `${withStep}. Reminder ${reminderLabel.replace(/^⏰\s*/, "")}` : withStep
}
