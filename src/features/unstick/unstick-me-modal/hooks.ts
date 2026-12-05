import { useEffect, useRef, useState } from "react"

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
  const requestId = useRef(0)

  // X / Escape cancel: drop the draft so the next open starts clean, and
  // ignore a pick that lands after close.
  useEffect(() => {
    if (isOpen) return
    requestId.current += 1
    setMood(MOOD_OPTIONS[0])
    setResult(null)
    setError(null)
    setLoading(false)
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
    const current = ++requestId.current
    setError(null)
    setLoading(true)
    try {
      const res = await apiUnstickMe(incompleteTasks, mood)
      if (current !== requestId.current) return
      setResult(res)
    } catch (err) {
      if (current !== requestId.current) return
      logError(err)
      const status = errorStatus(err)
      const message = err instanceof Error ? err.message : ""
      setError(
        status === 401 || message === SIGN_IN_TO_USE_AI
          ? SIGN_IN_TO_USE_AI
          : status === 429
            ? "Too many AI requests. Try again in a few minutes."
            : status === 503
              ? "Hira's model is busy right now. Try again in a moment."
              : "Couldn't reach Hira right now. Try again in a moment.",
      )
    } finally {
      if (current === requestId.current) setLoading(false)
    }
  }

  const acceptSpark = () => {
    if (chosenTask) {
      onStartFocus(chosenTask)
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
