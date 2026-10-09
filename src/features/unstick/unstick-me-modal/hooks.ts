import { useEffect, useState } from "react"

import { apiUnstickMe } from "../../../services/api"
import { SIGN_IN_TO_USE_AI } from "../../../shared/consts/ai"
import { logError } from "../../../shared/utils/logger"
import { errorStatus } from "../../../shared/utils/unknown"
import { UnstickResult } from "../../../types"
import { MOOD_OPTIONS } from "./consts"
import { UnstickMeModalProps } from "./types"

export function useUnstickMeModal({
  isOpen,
  onClose,
  tasks,
  onStartFocus,
  canUseAi,
}: UnstickMeModalProps) {
  const [mood, setMood] = useState<string>(MOOD_OPTIONS[0])
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<UnstickResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  // A failed attempt must not follow the user into the next open.
  useEffect(() => {
    if (!isOpen) setError(null)
  }, [isOpen])

  const incompleteTasks = tasks.filter((t) => !t.completed)
  const chosenTask =
    incompleteTasks.find((t) => t.id === result?.chosenTaskId) || incompleteTasks[0]

  const diagnose = async () => {
    if (incompleteTasks.length === 0) return
    if (!canUseAi) {
      setError(SIGN_IN_TO_USE_AI)
      return
    }
    setError(null)
    setLoading(true)
    try {
      const res = await apiUnstickMe(incompleteTasks, mood)
      setResult(res)
    } catch (err) {
      logError(err)
      const status = errorStatus(err)
      const message = err instanceof Error ? err.message : ""
      setError(
        status === 401 || message === SIGN_IN_TO_USE_AI
          ? SIGN_IN_TO_USE_AI
          : status === 429
            ? "Too many AI requests. Try again in a few minutes."
            : status === 503
              ? "Untangle's model is busy right now. Try again in a moment."
              : "Couldn't reach Untangle right now. Try again in a moment.",
      )
    } finally {
      setLoading(false)
    }
  }

  const acceptSpark = () => {
    if (chosenTask) {
      onStartFocus({
        ...chosenTask,
        estimatedMinutes: 2,
      })
      onClose()
    }
  }

  return {
    mood,
    setMood,
    loading,
    result,
    setResult,
    error,
    incompleteTasks,
    chosenTask,
    diagnose,
    acceptSpark,
  }
}
