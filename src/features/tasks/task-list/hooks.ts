import React, { useState } from "react"
import confetti from "canvas-confetti"

import { apiBreakdownTask } from "../../../services/api"
import { soundService } from "../../../services/sound"
import { SIGN_IN_TO_USE_AI } from "../../../shared/consts/ai"
import { NewTaskInput } from "../../../shared/types/task"
import { celebrateIfAllowed } from "../../../shared/utils/celebrate"
import { logError } from "../../../shared/utils/logger"
import { SpoonCount, spoonsFields } from "../../../shared/utils/spoons"
import { errorStatus } from "../../../shared/utils/unknown"
import { PriorityLevel } from "../../../types"

import { completionConfetti, priorityCycle } from "./consts"
import { TaskCardProps } from "./types"
import { buildQuickAddTask, runCompleteTaskRow } from "./utils"

// Lives in the list (not the form) so spoons/category/priority persist between openings.
export function useQuickAddForm(onAddTask: (task: NewTaskInput) => void, onSaved: () => void) {
  const [newTitle, setNewTitle] = useState("")
  const [newFirstStep, setNewFirstStep] = useState("")
  const [newSpoons, setNewSpoons] = useState<SpoonCount>(1)
  const [newCategory, setNewCategory] = useState("Personal")
  const [newPriority, setNewPriority] = useState<PriorityLevel>("medium")

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return

    onAddTask(
      buildQuickAddTask({
        title: newTitle,
        firstStep: newFirstStep,
        spoons: newSpoons,
        category: newCategory,
        priority: newPriority,
      }),
    )

    setNewTitle("")
    setNewFirstStep("")
    onSaved()
  }

  return {
    newTitle,
    setNewTitle,
    newFirstStep,
    setNewFirstStep,
    newSpoons,
    setNewSpoons,
    newCategory,
    setNewCategory,
    newPriority,
    setNewPriority,
    handleCreateTask,
  }
}

export type QuickAddFormState = ReturnType<typeof useQuickAddForm>

export function useTaskCardActions({
  task,
  onToggleComplete,
  onToggleSubstep,
  onUpdateTask,
}: Pick<TaskCardProps, "task" | "onToggleComplete" | "onToggleSubstep" | "onUpdateTask">) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isBreakingDown, setIsBreakingDown] = useState(false)
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false)
  const [breakdownError, setBreakdownError] = useState<string | null>(null)

  const handleComplete = () => {
    runCompleteTaskRow({
      completed: task.completed,
      celebrate: () => {
        soundService.playCompletionChime()
        return celebrateIfAllowed(() => confetti(completionConfetti))
      },
      toggle: () => onToggleComplete(task.id),
    })
  }

  const handleSubstepCheck = (subId: string, currentCompleted: boolean) => {
    if (!currentCompleted) {
      soundService.playTick()
    }
    onToggleSubstep(task.id, subId)
  }

  const handleBreakdownFurther = async () => {
    setIsBreakingDown(true)
    setBreakdownError(null)
    try {
      const result = await apiBreakdownTask(task.title, task.firstPhysicalStep)
      const newSubsteps = result.microSteps.map((stepText, idx) => ({
        id: `micro_${Date.now()}_${idx}`,
        text: stepText,
        completed: false,
      }))

      onUpdateTask({
        ...task,
        firstPhysicalStep: result.easierFirstStep || task.firstPhysicalStep,
        substeps: [...task.substeps, ...newSubsteps],
      })
      setIsExpanded(true)
    } catch (err) {
      logError(err)
      const status = errorStatus(err)
      const message = err instanceof Error ? err.message : ""
      setBreakdownError(
        status === 401 || message === SIGN_IN_TO_USE_AI
          ? SIGN_IN_TO_USE_AI
          : status === 429
            ? "Too many AI requests. Try again in a few minutes."
            : status === 503
              ? "Hira's model is busy right now. Try again in a moment."
              : "Couldn't break that down right now. Try again in a moment.",
      )
    } finally {
      setIsBreakingDown(false)
    }
  }

  const handleSelectCategory = (categoryName: string) => {
    onUpdateTask({
      ...task,
      category: categoryName,
    })
    setIsCategoryMenuOpen(false)
  }

  const handleTogglePriority = () => {
    const current = task.priority || "medium"
    onUpdateTask({
      ...task,
      priority: priorityCycle[current],
    })
  }

  const handleSetSpoons = (spoons: SpoonCount) => {
    onUpdateTask({
      ...task,
      ...spoonsFields({ spoons }),
    })
  }

  return {
    isExpanded,
    setIsExpanded,
    isBreakingDown,
    breakdownError,
    isCategoryMenuOpen,
    setIsCategoryMenuOpen,
    handleComplete,
    handleSubstepCheck,
    handleBreakdownFurther,
    handleSelectCategory,
    handleTogglePriority,
    handleSetSpoons,
  }
}
