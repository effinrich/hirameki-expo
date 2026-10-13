import { and, eq, lower } from "@tanstack/db"
import { useLiveQuery } from "@tanstack/react-db"
import { useMemo, useRef, useState } from "react"
import { AccessibilityInfo, TextInput } from "react-native"

import { useAppState } from "../../hooks/app-context"
import { useVoiceRecorder } from "../../hooks/use-voice-recorder"
import { MicroTask, untangleBrainDump } from "../../services/api"
import { ApiError, SIGN_IN_TO_USE_AI, friendlyErrorMessage } from "../../services/api-client"
import * as Haptics from "../../utils/haptics"
import { ALL_AREAS } from "./consts"
import { SortType, UntangleStatus } from "./types"
import { areasFor, doneTasksIn, energyRank } from "./utils"

export function useBrainDump(onUntangled: (tasks: MicroTask[]) => void) {
  const { user } = useAppState()
  const [text, setText] = useState("")
  const [status, setStatus] = useState<UntangleStatus>({ state: "idle" })
  const [emptyError, setEmptyError] = useState(false)
  const inputRef = useRef<TextInput>(null)
  const voice = useVoiceRecorder((spoken) => {
    setText((prev) => (prev ? `${prev} ${spoken}` : spoken))
    setEmptyError(false)
  })

  const changeText = (next: string) => {
    setText(next)
    if (next.trim()) setEmptyError(false)
  }

  const submit = async () => {
    if (status.state === "untangling") return
    if (!text.trim()) {
      setEmptyError(true)
      inputRef.current?.focus()
      return
    }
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
    emptyError,
    inputRef,
    submit,
    fillExample: (example: string) => changeText(example),
    ...voice,
  }
}

export function useTaskView(tasks: MicroTask[]) {
  const { collections } = useAppState()
  const [sortBy, setSortBy] = useState<SortType>("energy-asc")
  const [area, setArea] = useState(ALL_AREAS)
  const [sheetOpen, setSheetOpen] = useState(false)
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
        switch (sortBy) {
          case "energy-asc":
            return open.orderBy(({ task }) => energyRank(task.energyLevel), "asc")
          case "energy-desc":
            return open.orderBy(({ task }) => energyRank(task.energyLevel), "desc")
          case "time-asc":
            return open.orderBy(({ task }) => task.estimatedMinutes, "asc")
          default: {
            const unhandled: never = sortBy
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
      setSortBy(next)
      void Haptics.selectionAsync()
    },
    area: activeArea,
    areas,
    selectArea: (next: string) => {
      setArea(next)
      void Haptics.selectionAsync()
    },
    sheetOpen,
    openSheet: () => setSheetOpen(true),
    closeSheet: () => setSheetOpen(false),
    showDone,
    toggleDone: () => setShowDone((v) => !v),
    openTasks,
    doneTasks,
  }
}
