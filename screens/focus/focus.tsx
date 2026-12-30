import React, { useState } from "react"
import { useLocalSearchParams, useRouter } from "expo-router"
import { Alert } from "react-native"

import { LoadingScreen } from "../../components/loading-screen/loading-screen"
import { ModalHeader } from "../../components/modal-header/modal-header"
import { Screen } from "../../components/screen/screen"
import { useAppState } from "../../hooks/app-context"
import { useParkedThoughts, useTask } from "../../hooks/use-live-data"
import { breakdownTask } from "../../services/api"
import { friendlyErrorMessage } from "../../services/api-client"
import { celebrateIfAllowed } from "../../utils/celebrate"
import * as Haptics from "../../utils/haptics"

import { useFocusTimer } from "./hooks"
import { FocusFinish } from "./partials/focus-finish"
import { FocusMissingTask } from "./partials/focus-missing-task"
import { FocusParkingLot } from "./partials/focus-parking-lot"
import { FocusSpark } from "./partials/focus-spark"
import { FocusStartCue } from "./partials/focus-start-cue"
import { FocusSubsteps } from "./partials/focus-substeps"
import { FocusTimer } from "./partials/focus-timer"
import { parseFocusSeconds } from "./utils"

export default function Focus() {
  const router = useRouter()
  const { id, minutes } = useLocalSearchParams<{ id: string; minutes?: string }>()
  const {
    user,
    setCompleted,
    toggleSubstep,
    applyBreakdown,
    parkThought,
    removeThought,
    recordComplete,
  } = useAppState()
  const { task, ready } = useTask(id)
  const thoughts = useParkedThoughts()
  const sprintMinutes = minutes ?? "10"
  const sprintSeconds = parseFocusSeconds(sprintMinutes)
  const timer = useFocusTimer(task?.title, sprintMinutes)
  const [draft, setDraft] = useState("")
  const [parkingOpen, setParkingOpen] = useState(false)
  const [stepsOpen, setStepsOpen] = useState(false)
  const [isBreakingDown, setIsBreakingDown] = useState(false)
  const [breakdownError, setBreakdownError] = useState<string | null>(null)
  const close = () => (router.canGoBack() ? router.back() : router.replace("/"))

  const claim = () => {
    if (!task) return
    timer.setIsRunning(false)
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    setCompleted(task.id, true)
    recordComplete(task)
    void celebrateIfAllowed()
    close()
  }

  const leave = () => {
    if (!timer.hasStarted) {
      close()
      return
    }

    Alert.alert("Leave this focus?", "Your step stays open. You can come back anytime.", [
      { text: "Keep focusing", style: "cancel" },
      {
        text: "Leave for now",
        style: "default",
        onPress: close,
      },
    ])
  }

  const park = () => {
    if (!draft.trim()) return
    parkThought(draft)
    setDraft("")
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
  }

  const handleToggleSubstep = (substepId: string) => {
    if (!task) return
    void Haptics.selectionAsync()
    toggleSubstep(task.id, substepId)
  }

  const handleBreakdownFurther = async () => {
    if (!task || isBreakingDown) return
    if (!user) {
      router.push("/sign-in")
      return
    }
    setIsBreakingDown(true)
    setBreakdownError(null)
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    try {
      const result = await breakdownTask(task.title, task.firstPhysicalStep)
      if (result.microSteps.length === 0 && !result.easierFirstStep) {
        setBreakdownError("Couldn't break that down right now. Try again in a moment.")
        return
      }
      applyBreakdown(task.id, result.easierFirstStep, result.microSteps)
      setStepsOpen(true)
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    } catch (error) {
      setBreakdownError(friendlyErrorMessage(error))
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    } finally {
      setIsBreakingDown(false)
    }
  }

  const finish = timer.hasStarted ? (
    <FocusFinish quiet={false} onClaim={claim} />
  ) : (
    <>
      <FocusStartCue sprintMinutes={sprintSeconds / 60} onStart={timer.start} />
      <FocusFinish quiet onClaim={claim} />
    </>
  )

  const header = (
    <ModalHeader
      title="Focus"
      closeLabel="Leave focus"
      closeHint="Leaves without marking the step done"
      onClose={leave}
    />
  )

  if (!ready) {
    return (
      <>
        {header}
        <LoadingScreen />
      </>
    )
  }

  if (!task) {
    return (
      <Screen header={<ModalHeader title="Focus" closeLabel="Leave focus" onClose={close} />}>
        <FocusMissingTask onGoHome={close} />
      </Screen>
    )
  }

  return (
    <Screen header={header} footer={finish}>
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
          onAddMinutes={timer.addMinutes}
        />
      ) : null}

      <FocusSubsteps
        open={stepsOpen}
        onToggleOpen={() => setStepsOpen((prev) => !prev)}
        substeps={task.substeps}
        onToggleSubstep={handleToggleSubstep}
        isBreakingDown={isBreakingDown}
        breakdownError={breakdownError}
        onDismissError={() => setBreakdownError(null)}
        onBreakdownFurther={() => {
          void handleBreakdownFurther()
        }}
      />

      <FocusParkingLot
        open={parkingOpen}
        onToggle={() => setParkingOpen((prev) => !prev)}
        draft={draft}
        onChangeDraft={setDraft}
        thoughts={thoughts}
        onPark={park}
        onRemove={removeThought}
      />
    </Screen>
  )
}
