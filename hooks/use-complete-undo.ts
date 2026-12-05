import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { AccessibilityInfo } from "react-native"

import type { MicroTask } from "../services/api"
import {
  clearCompleteUndo,
  peekCompleteUndo,
  popCompleteUndo,
  pushCompleteUndo,
} from "../src/shared/utils/complete-undo"

import { useShakeToUndo } from "./use-shake-to-undo"

const COMPLETE_UNDO_MS = 5_000
const COMPLETE_UNDO_SCREEN_READER_MS = 10_000

export function useCompleteUndo(onRestore: (task: MicroTask) => void) {
  const [stack, setStack] = useState<MicroTask[]>([])
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const generation = useRef(0)
  const onRestoreRef = useRef(onRestore)

  useEffect(() => {
    onRestoreRef.current = onRestore
  }, [onRestore])

  useEffect(() => () => clearTimeout(timer.current), [])

  const pending = peekCompleteUndo(stack)

  const dismiss = useCallback(() => {
    generation.current++
    clearTimeout(timer.current)
    setStack((prev) => clearCompleteUndo(prev))
  }, [])

  const record = useCallback((task: MicroTask) => {
    const current = ++generation.current
    clearTimeout(timer.current)
    setStack((prev) => pushCompleteUndo(prev, task))
    AccessibilityInfo.announceForAccessibility(
      `Marked ${task.title} done. Undo is available at the bottom of the screen.`,
    )
    void AccessibilityInfo.isScreenReaderEnabled()
      .catch(() => false)
      .then((screenReaderOn) => {
        if (generation.current !== current) return
        const ms = screenReaderOn ? COMPLETE_UNDO_SCREEN_READER_MS : COMPLETE_UNDO_MS
        timer.current = setTimeout(() => {
          if (generation.current !== current) return
          setStack((prev) => clearCompleteUndo(prev))
        }, ms)
      })
  }, [])

  const undo = useCallback(() => {
    const item = peekCompleteUndo(stack)
    if (!item) return
    generation.current++
    clearTimeout(timer.current)
    setStack((prev) => popCompleteUndo(prev).rest)
    onRestoreRef.current(item)
  }, [stack])

  useShakeToUndo(undo)

  return useMemo(
    () => ({
      completePending: pending,
      recordComplete: record,
      undoComplete: undo,
      dismissComplete: dismiss,
    }),
    [pending, record, undo, dismiss],
  )
}
