import { type ComponentRef, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { and, eq, lower } from "@tanstack/db"
import { useLiveQuery } from "@tanstack/react-db"
import { AccessibilityInfo, Keyboard, TextInput } from "react-native"

import { useAppState } from "../../hooks/app-context"
import { useVoiceRecorder } from "../../hooks/use-voice-recorder"
import { MicroTask, untangleBrainDump } from "../../services/api"
import { ApiError, SIGN_IN_TO_USE_AI, friendlyErrorMessage } from "../../services/api-client"
import { hasEnoughDumpText } from "../../src/shared/utils/dump-text"
import { exclusiveUndo } from "../../src/shared/utils/undo-notice"
import * as Haptics from "../../utils/haptics"

import { ALL_AREAS } from "./consts"
import { SortType, UntangleStatus } from "./types"
import {
  areasFor,
  deletedAnnouncement,
  doneTasksIn,
  energyRank,
  priorityRank,
  resolveSortType,
  snapshotTask,
  undoDurationMs,
} from "./utils"

export function useBrainDump(onUntangled: (tasks: MicroTask[]) => void) {
  const { user } = useAppState()
  const [text, setText] = useState("")
  const [status, setStatus] = useState<UntangleStatus>({ state: "idle" })
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null)
  const voice = useVoiceRecorder((spoken) => {
    setText((prev) => (prev ? `${prev} ${spoken}` : spoken))
  })

  const changeText = (next: string) => {
    setText(next)
  }

  const promptSignIn = useCallback(() => {
    Keyboard.dismiss()
    inputRef.current?.blur()
    setStatus({ state: "error", kind: "sign-in", message: SIGN_IN_TO_USE_AI })
  }, [])

  const submit = async () => {
    if (status.state === "untangling") return
    if (!hasEnoughDumpText(text)) return
    inputRef.current?.blur()
    if (!user) {
      setStatus({ state: "error", kind: "sign-in", message: SIGN_IN_TO_USE_AI })
      return
    }
    setStatus({ state: "untangling" })
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)

    try {
      const result = await untangleBrainDump(text)
      onUntangled(result.tasks)
      setText("")
      setStatus({ state: "idle" })
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      AccessibilityInfo.announceForAccessibility(
        `Added ${result.tasks.length} ${result.tasks.length === 1 ? "step" : "steps"}`,
      )
    } catch (error) {
      setStatus({
        state: "error",
        kind: error instanceof ApiError ? error.kind : "unknown",
        message: friendlyErrorMessage(error),
      })
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    }
  }

  return {
    text,
    changeText,
    status,
    canSubmit: hasEnoughDumpText(text),
    inputRef,
    submit,
    promptSignIn,
    fillExample: (example: string) => changeText(example),
    ...voice,
  }
}

export function useTaskView(tasks: MicroTask[]) {
  const { collections } = useAppState()
  const [sortBy, setSortBy] = useState<SortType>(() => resolveSortType("energy-asc"))
  const [area, setArea] = useState(ALL_AREAS)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [sheetEpoch, setSheetEpoch] = useState(0)
  const [showDone, setShowDone] = useState(false)

  const areas = useMemo(() => areasFor(tasks), [tasks])
  const activeArea = areas.includes(area) ? area : ALL_AREAS
  const { data: openTasks } = useLiveQuery({
    queryKey: ["main-open-tasks", collections.tasks.id, activeArea, sortBy],
    query: (q) => {
      const open = q
        .from({ task: collections.tasks })
        .where(({ task }) =>
          activeArea === ALL_AREAS
            ? eq(task.completed, false)
            : and(eq(task.completed, false), eq(lower(task.category), activeArea.toLowerCase())),
        )
      const sorted = (() => {
        const sort = resolveSortType(sortBy)
        switch (sort) {
          case "energy-asc":
            return open
              .orderBy(({ task }) => energyRank(task.energyLevel), "asc")
              .orderBy(({ task }) => priorityRank(task.priority), "desc")
          case "energy-desc":
            return open
              .orderBy(({ task }) => energyRank(task.energyLevel), "desc")
              .orderBy(({ task }) => priorityRank(task.priority), "desc")
          default: {
            const unhandled: never = sort
            return unhandled
          }
        }
      })()
      return sorted.orderBy(({ task }) => task.createdAt, "desc").orderBy(({ task }) => task.id)
    },
  })
  const doneTasks = useMemo(() => doneTasksIn(tasks, activeArea), [tasks, activeArea])

  return {
    sortBy,
    selectSort: (next: SortType) => {
      setSortBy(resolveSortType(next))
      void Haptics.selectionAsync()
    },
    area: activeArea,
    areas,
    selectArea: (next: string) => {
      setArea(next)
      void Haptics.selectionAsync()
    },
    sheetOpen,
    sheetEpoch,
    openSheet: () => {
      setSheetEpoch((n) => n + 1)
      setSheetOpen(true)
    },
    closeSheet: () => setSheetOpen(false),
    showDone,
    toggleDone: () => setShowDone((v) => !v),
    openTasks,
    doneTasks,
  }
}

// Deleting is immediate; the last deleted task is held for a few seconds so Undo can put it back.
export function useDeleteWithUndo(
  onDelete: (id: string) => void,
  onRestore: (task: MicroTask) => void,
) {
  const { completePending, dismissComplete } = useAppState()
  const [deleted, setDeleted] = useState<MicroTask | null>(null)
  const [seenComplete, setSeenComplete] = useState(completePending)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const generation = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  // CompleteUndoHost sits above the stack; latest action owns the visible Undo.
  if (completePending !== seenComplete) {
    setSeenComplete(completePending)
    if (completePending && !exclusiveUndo("complete").keepDelete) setDeleted(null)
  }

  useEffect(() => {
    if (!completePending) return
    if (exclusiveUndo("complete").keepDelete) return
    generation.current++
    clearTimeout(timer.current)
  }, [completePending])

  const remove = (task: MicroTask) => {
    if (!exclusiveUndo("delete").keepComplete) dismissComplete()
    const current = ++generation.current
    const snapshot = snapshotTask(task)
    clearTimeout(timer.current)
    onDelete(task.id)
    setDeleted(snapshot)
    AccessibilityInfo.announceForAccessibility(deletedAnnouncement(snapshot))
    void AccessibilityInfo.isScreenReaderEnabled()
      .catch(() => false)
      .then((screenReaderOn) => {
        if (generation.current !== current) return
        timer.current = setTimeout(() => setDeleted(null), undoDurationMs(screenReaderOn))
      })
  }

  const undo = () => {
    if (!deleted) return
    generation.current++
    clearTimeout(timer.current)
    onRestore(deleted)
    setDeleted(null)
    void Haptics.selectionAsync()
    AccessibilityInfo.announceForAccessibility(`Restored ${deleted.title}`)
  }

  return { deleted, remove, undo }
}

export function useFilterSheetDraft(sortBy: SortType, area: string) {
  const [draftSort, setDraftSort] = useState(sortBy)
  const [draftArea, setDraftArea] = useState(area)
  return { draftSort, setDraftSort, draftArea, setDraftArea }
}
