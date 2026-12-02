import { MicroTask } from "../../types"
import { NewTaskInput } from "../types/task"

// Completing a row always persists the toggle. Celebration is best-effort and must
// not skip or delay that write (awaiting confetti used to return before persist).
export function runCompleteTaskRow(options: {
  completed: boolean
  celebrate: () => void | Promise<void>
  toggle: () => void
}): void {
  if (!options.completed) {
    try {
      void options.celebrate()
    } catch {
      // Celebration is optional; the write still happens.
    }
  }
  options.toggle()
}

export function toggleTaskCompleted(task: MicroTask): MicroTask {
  return {
    ...task,
    completed: !task.completed,
    completedAt: !task.completed ? new Date().toISOString() : undefined,
  }
}

export function toggleTaskSubstep(task: MicroTask, substepId: string): MicroTask {
  const updatedSubsteps = task.substeps.map((sub) =>
    sub.id === substepId ? { ...sub, completed: !sub.completed } : sub,
  )
  const allCompleted = updatedSubsteps.every((s) => s.completed)
  return {
    ...task,
    substeps: updatedSubsteps,
    completed: allCompleted ? true : task.completed,
  }
}

export function createTask(input: NewTaskInput, userId: string | undefined): MicroTask {
  return {
    ...input,
    id: `task_${Date.now()}`,
    userId,
    createdAt: new Date().toISOString(),
    completed: false,
  }
}
