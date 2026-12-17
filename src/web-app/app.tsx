import { useCallback, useEffect, useRef, useState } from "react"

import { useUntangle } from "../features/braindump/hooks"
import { UntangleSummary } from "../features/braindump/untangle-summary/untangle-summary"
import { Focus } from "../features/focus/focus/focus"
import { DopamineTracker } from "../features/stats/dopamine-tracker/dopamine-tracker"
import { UnstickMeModal } from "../features/unstick/unstick-me-modal/unstick-me-modal"
import { useParkingLot } from "../shared/hooks/use-parking-lot"
import { useTasks } from "../shared/hooks/use-tasks"
import { ErrorBoundary } from "../shared/ui/error-boundary/error-boundary"
import { OverlayErrorFallback } from "../shared/ui/error-boundary/partials/overlay-error-fallback"
import { MicroTask } from "../types"

import { RESET_TO_SEED_PROMPT } from "./consts"
import { useAuth, useFirestoreConnectionTest } from "./hooks"
import { AppAuthErrorBanner } from "./partials/app-auth-error-banner"
import { AppDumpSection } from "./partials/app-dump-section"
import { AppFooter } from "./partials/app-footer"
import { AppHeader } from "./partials/app-header"
import { AppPlanSection } from "./partials/app-plan-section"
import { AppRootErrorFallback } from "./partials/app-root-error-fallback"
import { AppStatusLine } from "./partials/app-status-line"
import { AppUndoBar } from "./partials/app-undo-bar"
import { AppWriteErrorBanner } from "./partials/app-write-error-banner"
import { EmptyPlan } from "./partials/empty-plan"
import { FirstRunEntry } from "./partials/first-run-entry"
import { WorkspaceLayout } from "./partials/workspace-layout"
import { ActiveView, UndoNotice } from "./types"
import { workspacePanes } from "./utils"

export default function App() {
  useFirestoreConnectionTest()
  const {
    currentUser,
    authLoading,
    authError,
    dismissAuthError,
    handleGoogleSignIn,
    handleSignOut,
  } = useAuth()
  const {
    tasks,
    writeError,
    clearWriteError,
    toggleComplete,
    toggleSubstep,
    deleteTask,
    restoreTask,
    updateTask,
    addTask,
    addUntangledTasks,
    clearCompleted,
    resetToSeed,
  } = useTasks(currentUser)
  const {
    parkingLot,
    parkingLotError,
    addParkingLotItem,
    deleteParkingLotItem,
    restoreParkingLotItem,
  } = useParkingLot(currentUser)
  const { aiSummary, untangleError, clearAiSummary, handleUntangle, isUntangling } =
    useUntangle(addUntangledTasks)

  const [focusTask, setFocusTask] = useState<MicroTask | null>(null)
  const [isUnstickOpen, setIsUnstickOpen] = useState(false)
  const [activeView, setActiveView] = useState<ActiveView>("all")
  const [undo, setUndo] = useState<UndoNotice | null>(null)

  // A single delete is recoverable, so it gets undo rather than a confirm, and
  // the bar clears itself if the user moves on. Bulk delete keeps a confirm.
  useEffect(() => {
    if (!undo) return undefined
    const timer = setTimeout(() => setUndo(null), 7000)
    return () => clearTimeout(timer)
  }, [undo])

  const handleDeleteTask = (id: string) => {
    const task = tasks.find((t) => t.id === id)
    if (!task) return
    deleteTask(id)
    setUndo({ task, message: `Removed "${task.title}".`, kind: "delete" })
  }

  const handleToggleComplete = (id: string) => {
    const task = tasks.find((item) => item.id === id)
    const markingDone = Boolean(task && !task.completed)
    toggleComplete(id)
    if (markingDone && task) {
      setUndo({ task, message: `Marked "${task.title}" done.`, kind: "complete" })
      return
    }
    if (undo?.kind === "complete" && undo.task.id === id) setUndo(null)
  }

  const handleClearCompleted = () => {
    if (!confirm("Delete every completed step? This cannot be undone.")) return
    clearCompleted()
  }

  const handleDeleteParkingLotItem = (id: string) => {
    const item = parkingLot.find((p) => p.id === id)
    if (!item) return
    deleteParkingLotItem(id)
    setUndo({ item, message: `Removed "${item.text}".`, kind: "parking-delete" })
  }

  const untangleResultRef = useRef<HTMLDivElement>(null)

  // A result that renders off-screen reads as nothing happening at all. The
  // composer sitting above the list is the real fix; this is the safety net for
  // anyone scrolled past it.
  useEffect(() => {
    if (!aiSummary) return
    untangleResultRef.current?.scrollIntoView({ block: "nearest" })
  }, [aiSummary])

  const handleResetToSeed = () => {
    if (!confirm(RESET_TO_SEED_PROMPT)) return
    resetToSeed()
    clearAiSummary()
  }

  const hasTasks = tasks.length > 0
  const panes = workspacePanes(activeView, hasTasks)

  const renderRootErrorFallback = useCallback(
    ({ reset }: { error: Error; reset: () => void }) => <AppRootErrorFallback onRetry={reset} />,
    [],
  )
  const closeFocus = useCallback(() => setFocusTask(null), [])
  const renderFocusErrorFallback = useCallback(
    () => <OverlayErrorFallback onClose={closeFocus} />,
    [closeFocus],
  )
  const closeUnstick = useCallback(() => setIsUnstickOpen(false), [])
  const renderUnstickErrorFallback = useCallback(
    () => <OverlayErrorFallback onClose={closeUnstick} />,
    [closeUnstick],
  )

  const undoBar = undo ? (
    <AppUndoBar
      message={undo.message}
      onUndo={() => {
        switch (undo.kind) {
          case "complete": {
            const current = tasks.find((item) => item.id === undo.task.id)
            if (current?.completed) toggleComplete(undo.task.id)
            break
          }
          case "delete":
            restoreTask(undo.task)
            break
          case "parking-delete":
            restoreParkingLotItem(undo.item)
            break
          default: {
            const unhandled: never = undo
            throw new Error(`unhandled undo: ${String(unhandled)}`)
          }
        }
        setUndo(null)
      }}
      onDismiss={() => setUndo(null)}
    />
  ) : null

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans selection:bg-accent selection:text-on-accent">
      <ErrorBoundary fallback={renderRootErrorFallback}>
        <AppHeader
          activeView={activeView}
          onChangeView={setActiveView}
          currentUser={currentUser}
          authLoading={authLoading}
          onSignIn={handleGoogleSignIn}
          onSignOut={handleSignOut}
          onOpenUnstick={() => setIsUnstickOpen(true)}
          onResetToSeed={handleResetToSeed}
        />

        {authError && <AppAuthErrorBanner message={authError} onDismiss={dismissAuthError} />}

        {writeError && <AppWriteErrorBanner onDismiss={clearWriteError} />}

        {/* The composer is the entry point. On a wide screen it sits beside the
            generated plan; on mobile it stays stacked above the list. */}
        <WorkspaceLayout
          twoPane={panes.twoPane}
          dumpVisible={panes.showDump}
          status={
            <>
              {hasTasks ? (
                <AppStatusLine tasks={tasks} isSynced={!!currentUser} />
              ) : (
                <FirstRunEntry />
              )}
              <output className="sr-only">{aiSummary ?? ""}</output>
            </>
          }
          dump={
            <AppDumpSection
              untangleError={untangleError}
              onUntangle={handleUntangle}
              isUntangling={isUntangling}
              canUseAi={!!currentUser}
              composerVisible={panes.showDump}
            />
          }
          summary={
            panes.showDump && aiSummary ? (
              <div ref={untangleResultRef}>
                <UntangleSummary summary={aiSummary} onDismiss={clearAiSummary} />
              </div>
            ) : null
          }
          plan={
            panes.showTasks ? (
              <AppPlanSection
                tasks={tasks}
                onToggleComplete={handleToggleComplete}
                onToggleSubstep={toggleSubstep}
                onDelete={handleDeleteTask}
                onStartFocus={(task) => setFocusTask(task)}
                onUpdateTask={updateTask}
                onAddTask={addTask}
                onClearCompleted={handleClearCompleted}
                onOpenUnstick={() => setIsUnstickOpen(true)}
              />
            ) : panes.showEmptyPlan ? (
              <EmptyPlan />
            ) : null
          }
          momentum={
            panes.showMomentum ? (
              <section id="momentum-section">
                <ErrorBoundary>
                  <DopamineTracker tasks={tasks} />
                </ErrorBoundary>
              </section>
            ) : null
          }
        />

        {/* Focus Radar Modal ("One Thing Mode") */}
        {focusTask && (
          <ErrorBoundary fallback={renderFocusErrorFallback}>
            <Focus
              task={focusTask}
              isOpen={!!focusTask}
              onClose={() => setFocusTask(null)}
              onCompleteTask={(taskId) => {
                const task = tasks.find((item) => item.id === taskId) ?? focusTask
                toggleComplete(taskId)
                setFocusTask(null)
                if (task) {
                  setUndo({ task, message: `Marked "${task.title}" done.`, kind: "complete" })
                }
              }}
              parkingLot={parkingLot}
              parkingLotError={parkingLotError}
              onAddParkingLotItem={addParkingLotItem}
              onDeleteParkingLotItem={handleDeleteParkingLotItem}
              notice={undo?.kind === "parking-delete" ? undoBar : null}
            />
          </ErrorBoundary>
        )}

        {/* Unstick Me Decision Assistant Modal */}
        <ErrorBoundary fallback={renderUnstickErrorFallback} resetKeys={[isUnstickOpen]}>
          {isUnstickOpen ? (
            <UnstickMeModal
              isOpen={isUnstickOpen}
              onClose={() => setIsUnstickOpen(false)}
              tasks={tasks}
              canUseAi={!!currentUser}
              onStartFocus={(task) => {
                setFocusTask(task)
                setIsUnstickOpen(false)
              }}
            />
          ) : null}
        </ErrorBoundary>

        {undo && undo.kind !== "parking-delete" ? undoBar : null}

        <AppFooter onOpenUnstick={() => setIsUnstickOpen(true)} />
      </ErrorBoundary>
    </div>
  )
}
