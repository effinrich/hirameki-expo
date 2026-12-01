import type { MicroTask } from "../services/api"

const normalized = (text: string) => text.trim().toLowerCase()

// A manually added step uses its own text as the first step; showing it twice adds nothing.
export function distinctFirstStep(task: MicroTask): string | null {
  const step = task.firstPhysicalStep.trim()
  if (!step || normalized(step) === normalized(task.title)) return null
  return step
}
