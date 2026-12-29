import React, { useCallback, useEffect, useRef, useState } from "react"
import { Redirect, Stack, useRouter } from "expo-router"
import { View } from "react-native"

import { LoadingScreen } from "../../components/loading-screen/loading-screen"
import { StatusBanner } from "../../components/status-banner/status-banner"
import { useAppState } from "../../hooks/app-context"
import { useTasks } from "../../hooks/use-live-data"
import { MicroTask } from "../../services/api"
import { celebrateIfAllowed } from "../../utils/celebrate"
import { focusHref } from "../../utils/focus-href"

import { EXAMPLE_DUMP } from "./consts"
import { useBrainDump, useDeleteWithUndo, useTaskView } from "./hooks"
import { MainAccountButton } from "./partials/main-account-button"
import { MainAddStep } from "./partials/main-add-step"
import { MainCaptureDock } from "./partials/main-capture-dock"
import { MainCaptureSheet } from "./partials/main-capture-sheet"
import { MainComposer } from "./partials/main-composer"
import { MainEmptyState } from "./partials/main-empty-state"
import { MainFilterSheet } from "./partials/main-filter-sheet"
import { MainGreeting } from "./partials/main-greeting"
import { MainListHeader } from "./partials/main-list-header"
import { MainStuckCard } from "./partials/main-stuck-card"
import { MainTaskList } from "./partials/main-task-list"
import { MainTaskSkeleton } from "./partials/main-task-skeleton"
import { MainUndoToast } from "./partials/main-undo-toast"
import { Greeting } from "./types"
import { arrivalGreetingFor, buildManualTask, countOpen, viewSummary } from "./utils"

export default function MainScreen() {
  const router = useRouter()
  const app = useAppState()
  const [captureOpen, setCaptureOpen] = useState(false)
  const handleUntangled = useCallback(
    (newTasks: MicroTask[]) => {
      app.addTasks(newTasks)
      setCaptureOpen(false)
    },
    [app],
  )
  const dump = useBrainDump(handleUntangled)
  const tasks = useTasks()
  const view = useTaskView(tasks)
  const undoable = useDeleteWithUndo(app.deleteTask, app.restoreTask)
  const [arrival, setArrival] = useState<Greeting>(null)
  const [addOpen, setAddOpen] = useState(false)
  const arrivalCaptured = useRef(false)

  useEffect(() => {
    if (!app.dataReady || arrivalCaptured.current) return
    arrivalCaptured.current = true
    setArrival(arrivalGreetingFor(tasks))
  }, [tasks, app.dataReady])

  const { recordComplete, setCompleted } = app
  const markDone = useCallback(
    (id: string, completed: boolean) => {
      if (completed) {
        const task = tasks.find((item) => item.id === id)
        if (task) {
          recordComplete(task)
          void celebrateIfAllowed()
        }
      }
      setCompleted(id, completed)
    },
    [recordComplete, setCompleted, tasks],
  )

  const handleStartFocus = useCallback(
    (task: { id: string }) => router.push(focusHref(task.id)),
    [router],
  )

  const handleOpenCapture = useCallback(() => {
    setCaptureOpen(true)
  }, [])

  const handleOpenVoice = useCallback(() => {
    setCaptureOpen(true)
    void dump.startRecording()
  }, [dump])

  const handlePromptSignIn = useCallback(() => {
    dump.promptSignIn()
    setCaptureOpen(true)
  }, [dump])

  const renderHeaderRight = useCallback(
    () => (
      <MainAccountButton
        user={app.user}
        onPromptSignIn={handlePromptSignIn}
        onSignOut={app.signOut}
        hasUnsyncedChanges={app.hasUnsyncedChanges}
      />
    ),
    [app.hasUnsyncedChanges, app.signOut, app.user, handlePromptSignIn],
  )

  if (app.onboardingComplete === null) return <LoadingScreen />
  if (!app.onboardingComplete) return <Redirect href="/onboarding" />
  if (!app.dataReady) return <LoadingScreen />

  const untangling = dump.status.state === "untangling"
  const hasTasks = tasks.length > 0
  const openCount = countOpen(tasks)

  const composer = (
    <MainComposer
      inputRef={dump.inputRef}
      text={dump.text}
      onChangeText={dump.changeText}
      status={dump.status}
      canSubmit={dump.canSubmit}
      isRecording={dump.isRecording}
      isTranscribing={dump.isTranscribing}
      onStartRecording={dump.startRecording}
      onStopRecording={dump.stopRecording}
      onSubmit={dump.submit}
      signedIn={!!app.user}
      canSignIn={app.canSignIn}
      onSignIn={app.signIn}
      appleSignInAvailable={app.appleSignInAvailable}
      onSignInWithApple={app.signInWithApple}
    />
  )

  return (
    <View className="flex-1 bg-canvas">
      <Stack.Screen options={{ headerRight: renderHeaderRight }} />

      <MainTaskList
        header={
          <>
            {hasTasks && openCount > 1 ? (
              <MainStuckCard onPress={() => router.push("/unstick")} />
            ) : (
              <MainGreeting greeting={arrival} openCount={openCount} />
            )}

            {app.signInError || app.syncError ? (
              <View className="gap-3">
                {app.signInError ? (
                  <StatusBanner
                    tone="info"
                    compact
                    title="Sign-in didn't work"
                    message={app.signInError}
                    actionLabel="Dismiss"
                    onAction={app.clearSignInError}
                  />
                ) : null}
                {app.syncError ? (
                  <StatusBanner
                    compact
                    title="A change didn't save"
                    message={`It may have been undone, so check your tasks and try again. (${app.syncError})`}
                    actionLabel="Dismiss"
                    onAction={app.clearSyncError}
                  />
                ) : null}
              </View>
            ) : null}

            {!hasTasks ? composer : null}

            <View className="gap-3">
              <MainListHeader
                count={view.openTasks.length}
                summary={viewSummary(view.sortBy, view.area)}
                showChip={hasTasks}
                onOpenSheet={view.openSheet}
                onAddStep={() => setAddOpen(true)}
              />
              {addOpen ? (
                <MainAddStep
                  open={addOpen}
                  onClose={() => setAddOpen(false)}
                  onAdd={(text) => app.addTasks([buildManualTask(text)])}
                />
              ) : null}

              {untangling ? <MainTaskSkeleton /> : null}

              {!hasTasks && !untangling ? (
                <MainEmptyState onTryExample={() => dump.fillExample(EXAMPLE_DUMP)} />
              ) : null}
            </View>
          </>
        }
        openTasks={hasTasks ? view.openTasks : []}
        doneTasks={hasTasks ? view.doneTasks : []}
        showDone={view.showDone}
        showStuck={false}
        stuckCard={null}
        onToggleDone={view.toggleDone}
        onSetCompleted={markDone}
        onSetSpoons={app.setSpoons}
        onStartFocus={handleStartFocus}
        onDelete={undoable.remove}
        bottomOffset={hasTasks ? 24 : 0}
      />

      {hasTasks ? (
        <MainCaptureDock
          hasDraft={dump.text.trim().length > 0}
          onOpenCapture={handleOpenCapture}
          onOpenVoice={handleOpenVoice}
        />
      ) : null}

      <MainUndoToast
        task={undoable.deleted}
        onUndo={undoable.undo}
        bottomOffset={hasTasks ? 88 : 0}
      />

      <MainCaptureSheet visible={hasTasks && captureOpen} onClose={() => setCaptureOpen(false)}>
        {composer}
      </MainCaptureSheet>

      <MainFilterSheet
        key={view.sheetEpoch}
        visible={view.sheetOpen}
        onClose={view.closeSheet}
        sortBy={view.sortBy}
        onSelectSort={view.selectSort}
        area={view.area}
        areas={view.areas}
        onSelectArea={view.selectArea}
      />
    </View>
  )
}
