import React, { useRef, useState } from "react"
import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import { Button } from "../../components/button/button"
import { Screen } from "../../components/screen/screen"
import { useAppState } from "../../hooks/app-context"
import { useParkedThoughts, useTask } from "../../hooks/use-live-data"
import * as Haptics from "../../utils/haptics"
import { useClaimUndo, useFocusTimer } from "./hooks"
import { FocusFinish } from "./partials/focus-finish"
import { FocusParkingLot } from "./partials/focus-parking-lot"
import { FocusSpark } from "./partials/focus-spark"
import { FocusStartCue } from "./partials/focus-start-cue"
import { FocusTimer } from "./partials/focus-timer"
import { ClaimCommitReason } from "./types"
import { parseFocusSeconds } from "./utils"

export default function Focus() {
  const router = useRouter()
  const { id, minutes } = useLocalSearchParams<{ id: string; minutes?: string }>()
  const { setCompleted, parkThought, removeThought } = useAppState()
  const task = useTask(id)
  const thoughts = useParkedThoughts()
  const sprintMinutes = minutes ?? String(task?.estimatedMinutes ?? 10)
  const sprintSeconds = parseFocusSeconds(sprintMinutes)
  const timer = useFocusTimer(task?.title, sprintMinutes)
  const resumeAfterUndoRef = useRef(false)
  const [draft, setDraft] = useState("")

  const claimUndo = useClaimUndo((reason: ClaimCommitReason) => {
    if (task) setCompleted(task.id, true)
    if (reason !== "unmount") router.back()
  })

  const claim = () => {
    resumeAfterUndoRef.current = timer.isRunning
    timer.setIsRunning(false)
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    claimUndo.claim()
  }

  const undoClaim = () => {
    claimUndo.undo()
    if (resumeAfterUndoRef.current) timer.setIsRunning(true)
  }

  const leave = () => {
    if (claimUndo.isPending) claimUndo.commit("leave")
    else router.back()
  }

  const park = () => {
    if (!draft.trim()) return
    parkThought(draft)
    setDraft("")
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => <Button label="Leave focus" variant="ghost" onPress={leave} />,
        }}
      />
      <Screen>
        <FocusSpark
          title={task?.title ?? "Your next step"}
          firstPhysicalStep={task?.firstPhysicalStep}
          compact={timer.hasStarted}
        />

        {timer.hasStarted ? (
          <FocusTimer
            secondsRemaining={timer.secondsRemaining}
            totalSeconds={sprintSeconds}
            isRunning={timer.isRunning}
            onToggleRunning={timer.toggleRunning}
          />
        ) : !claimUndo.isPending ? (
          <FocusStartCue sprintMinutes={sprintSeconds / 60} onStart={timer.start} />
        ) : null}

        <FocusFinish
          quiet={!timer.hasStarted}
          isPending={claimUndo.isPending}
          onClaim={claim}
          onUndo={undoClaim}
        />

        <FocusParkingLot
          draft={draft}
          onChangeDraft={setDraft}
          thoughts={thoughts}
          onPark={park}
          onRemove={removeThought}
        />
      </Screen>
    </>
  )
}
