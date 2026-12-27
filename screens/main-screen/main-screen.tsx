import React, { useEffect, useRef, useState } from "react"
import { Redirect, Stack, useRouter } from "expo-router"
import { View } from "react-native"

import { LoadingScreen } from "../../components/loading-screen/loading-screen"
import { StatusBanner } from "../../components/status-banner/status-banner"
import { useAppState } from "../../hooks/app-context"
import { useTasks } from "../../hooks/use-live-data"
import { celebrateIfAllowed } from "../../utils/celebrate"
import { focusHref } from "../../utils/focus-href"

import { EXAMPLE_DUMP } from "./consts"
import { useBrainDump, useDeleteWithUndo, useTaskView } from "./hooks"
import { MainAccountButton } from "./partials/main-account-button"
import { MainAddStep } from "./partials/main-add-step"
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
  const dump = useBrainDump(app.addTasks)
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

  if (app.onboardingComplete === null) return <LoadingScreen />
  if (!app.onboardingComplete) return <Redirect href="/onboarding" />
  if (!app.dataReady) return <LoadingScreen />

  const untangling = dump.status.state === "untangling"
  const hasTasks = tasks.length > 0
  const openCount = countOpen(tasks)
  const stuckCard = openCount > 1 ? <MainStuckCard onPress={() => router.push("/unstick")} /> : null

  const markDone = (id: string, completed: boolean) => {
    if (completed) {
      const task = tasks.find((item) => item.id === id)
      if (task) {
        app.recordComplete(task)
        void celebrateIfAllowed()
      }
    }
    app.setCompleted(id, completed)
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <MainAccountButton
              user={app.user}
              onPromptSignIn={dump.promptSignIn}
              onSignOut={app.signOut}
              hasUnsyncedChanges={app.hasUnsyncedChanges}
            />
          ),
        }}
      />
      <MainTaskList
        header={
          <>
            <MainGreeting greeting={arrival} openCount={openCount} />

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
        showStuck={hasTasks && openCount > 1}
        stuckCard={stuckCard}
        onToggleDone={view.toggleDone}
        onSetCompleted={markDone}
        onSetSpoons={app.setSpoons}
        onStartFocus={(task) => router.push(focusHref(task.id))}
        onDelete={undoable.remove}
      />

      <MainUndoToast task={undoable.deleted} onUndo={undoable.undo} />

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
    </>
  )
}
