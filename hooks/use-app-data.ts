import { useEffect, useState } from "react"
import type { Collection } from "@tanstack/db"
import type { OfflineExecutor } from "@tanstack/offline-transactions"
import { randomUUID } from "expo-crypto"
import type { User } from "firebase/auth"

import type { MicroTask } from "../services/api"
import { guestParkingLotCollection } from "../services/db/guest-parking-lot-collection"
import { ensureGuestSeeded, guestTasksCollection } from "../services/db/guest-tasks-collection"
import { clearGuestData } from "../services/db/clear-guest-data"
import { importLegacyGuestData } from "../services/db/legacy-guest-data"
import { FIRESTORE_WRITE, startUserOutbox } from "../services/db/outbox"
import { STORAGE_KEYS, removeDeviceKeys } from "../services/db/storage"
import type { ParkedThought } from "../services/db/types"
import { createUserParkingLotCollection } from "../services/db/user-parking-lot-collection"
import { createUserTasksCollection } from "../services/db/user-tasks-collection"
import { logWarn } from "../src/shared/utils/logger"
import { SpoonCount, spoonsFields } from "../src/shared/utils/spoons"

import { useDataSourceStore } from "./data-source-store"

export interface DataCollections {
  tasks: Collection<MicroTask, string>
  parkingLot: Collection<ParkedThought, string>
}

type DataSource = DataCollections & { outbox: OfflineExecutor | null }

const GUEST_SOURCE: DataSource = {
  tasks: guestTasksCollection,
  parkingLot: guestParkingLotCollection,
  outbox: null,
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/**
 * Guests read and write device-only collections. Signed-in users read a live Firestore mirror
 * and write through a persisted outbox. Guest dumps are discarded on sign-in.
 */
export function useAppData(user: User | null, authReady: boolean) {
  const { source, publish } = useDataSourceStore(GUEST_SOURCE)
  const userId = user?.uid ?? null
  const sessionKey = !authReady ? null : (userId ?? "guest")
  const [readyKey, setReadyKey] = useState<string | null>(null)
  const [seenKey, setSeenKey] = useState(sessionKey)
  const [syncError, setSyncError] = useState<string | null>(null)
  if (sessionKey !== seenKey) {
    setSeenKey(sessionKey)
    setReadyKey(null)
    setSyncError(null)
  }
  const dataReady = sessionKey !== null && readyKey === sessionKey

  useEffect(() => {
    if (!authReady) return undefined
    let cancelled = false

    if (!userId) {
      removeDeviceKeys(STORAGE_KEYS.userPrefix)
      publish(GUEST_SOURCE)
      importLegacyGuestData()
        .then(() => Promise.all([ensureGuestSeeded(), guestParkingLotCollection.preload()]))
        .catch((error) => setSyncError(errorMessage(error)))
        .finally(() => {
          if (!cancelled) setReadyKey("guest")
        })
      return () => {
        cancelled = true
      }
    }

    removeDeviceKeys(STORAGE_KEYS.userPrefix, `${STORAGE_KEYS.userPrefix}${userId}.`)
    const onError = (error: unknown) => setSyncError(errorMessage(error))
    const tasks = createUserTasksCollection(userId, onError)
    const parkingLot = createUserParkingLotCollection(userId, onError)
    const outbox = startUserOutbox(userId, tasks, parkingLot)
    publish({ tasks, parkingLot, outbox })

    Promise.all([
      tasks.preload(),
      parkingLot.preload(),
      outbox.waitForInit(),
      clearGuestData(),
    ])
      .catch(onError)
      .finally(() => {
        if (!cancelled) setReadyKey(userId)
      })

    return () => {
      cancelled = true
      outbox.dispose()
      void tasks.cleanup()
      void parkingLot.cleanup()
    }
  }, [authReady, userId, publish])

  const write = (change: (collections: DataCollections) => void) => {
    if (!source.outbox) {
      change(source)
      return
    }
    const transaction = source.outbox.createOfflineTransaction({
      mutationFnName: FIRESTORE_WRITE,
      autoCommit: false,
    })
    transaction.mutate(() => change(source))
    transaction.commit().catch((error: unknown) => setSyncError(errorMessage(error)))
  }

  // AI-provided ids repeat across dumps and may not match the Firestore id rule.
  const addTasks = (newTasks: MicroTask[]) =>
    write(({ tasks }) =>
      tasks.insert(
        newTasks.map((task) => ({
          ...task,
          ...spoonsFields(task),
          id: `task_${randomUUID()}`,
          ...(userId ? { userId } : {}),
        })),
      ),
    )

  const setCompleted = (id: string, completed: boolean) => {
    if (!source.tasks.has(id)) {
      logWarn("setCompleted skipped: task is gone", id)
      return
    }
    write(({ tasks }) =>
      tasks.update(id, (draft) => {
        draft.completed = completed
        if (completed) draft.completedAt = new Date().toISOString()
        else delete draft.completedAt
      }),
    )
  }

  const setSpoons = (id: string, spoons: SpoonCount) =>
    write(({ tasks }) =>
      tasks.update(id, (draft) => {
        const next = spoonsFields({ spoons })
        draft.spoons = next.spoons
        draft.energyLevel = next.energyLevel
      }),
    )

  const toggleSubstep = (id: string, substepId: string) => {
    if (!source.tasks.has(id)) {
      logWarn("toggleSubstep skipped: task is gone", id)
      return
    }
    write(({ tasks }) =>
      tasks.update(id, (draft) => {
        draft.substeps = draft.substeps.map((sub) =>
          sub.id === substepId ? { ...sub, completed: !sub.completed } : sub,
        )
      }),
    )
  }

  const applyBreakdown = (id: string, easierFirstStep: string, microSteps: string[]) => {
    if (!source.tasks.has(id)) {
      logWarn("applyBreakdown skipped: task is gone", id)
      return
    }
    const added = microSteps
      .map((text) => text.trim())
      .filter((text) => text.length > 0)
      .map((text) => ({ id: `micro_${randomUUID()}`, text, completed: false }))
    write(({ tasks }) =>
      tasks.update(id, (draft) => {
        if (easierFirstStep.trim()) draft.firstPhysicalStep = easierFirstStep.trim()
        draft.substeps = [...draft.substeps, ...added].slice(0, 50)
      }),
    )
  }

  const deleteTask = (id: string) => write(({ tasks }) => tasks.delete(id))

  // Undo re-inserts the deleted task as it was (same id and createdAt, so the same place in the
  // list). The outbox runs transactions in order, so Firestore sees the delete, then the create.
  const restoreTask = (task: MicroTask) => {
    if (source.tasks.has(task.id)) {
      logWarn("restoreTask skipped: task already present, undo restored nothing", task.id)
      return
    }
    write(({ tasks }) => tasks.insert(task))
  }

  const parkThought = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    const thought: ParkedThought = {
      id: `thought_${randomUUID()}`,
      text: trimmed,
      createdAt: new Date().toISOString(),
      ...(userId ? { userId } : {}),
    }
    write(({ parkingLot }) => parkingLot.insert(thought))
  }

  const removeThought = (id: string) => write(({ parkingLot }) => parkingLot.delete(id))

  return {
    collections: source as DataCollections,
    dataReady,
    syncError,
    clearSyncError: () => setSyncError(null),
    hasUnsyncedChanges: () => (source.outbox?.getPendingCount() ?? 0) > 0,
    addTasks,
    setCompleted,
    setSpoons,
    toggleSubstep,
    applyBreakdown,
    deleteTask,
    restoreTask,
    parkThought,
    removeThought,
  }
}
