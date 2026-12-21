import React, { useState } from "react"
import { useLocalSearchParams, useRouter } from "expo-router"
import { Alert } from "react-native"

import { LoadingScreen } from "../../components/loading-screen/loading-screen"
import { Screen } from "../../components/screen/screen"
import { useAppState } from "../../hooks/app-context"
import { useParkedThoughts, useTask } from "../../hooks/use-live-data"
import { celebrateIfAllowed } from "../../utils/celebrate"
import * as Haptics from "../../utils/haptics"

import { useFocusReminder, useFocusTimer } from "./hooks"
import { FocusFinish } from "./partials/focus-finish"
import { FocusMissingTask } from "./partials/focus-missing-task"
import { FocusParkingLot } from "./partials/focus-parking-lot"
import { FocusRemindMe } from "./partials/focus-remind-me"
import { FocusSpark } from "./partials/focus-spark"
import { FocusStartCue } from "./partials/focus-start-cue"
import { FocusTimer } from "./partials/focus-timer"
import { LeaveFocusButton } from "./partials/leave-focus-button"
import { parseFocusSeconds } from "./utils"

export default function Focus() {
  const router = useRouter()
  const { id, minutes } = useLocalSearchParams<{ id: string; minutes?: string }>()
  const { setCompleted, parkThought, removeThought, recordComplete } = useAppState()
  const { task, ready } = useTask(id)
  const thoughts = useParkedThoughts()
  const sprintMinutes = minutes ?? "10"
  const sprintSeconds = parseFocusSeconds(sprintMinutes)
  const timer = useFocusTimer(task?.title, sprintMinutes)
  const reminder = useFocusReminder(task?.id, task?.title)
  const [draft, setDraft] = useState("")
  const [parkingOpen, setParkingOpen] = useState(false)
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

  const finish = timer.hasStarted ? (
    <FocusFinish quiet={false} onClaim={claim} />
  ) : (
    <>
      <FocusStartCue sprintMinutes={sprintSeconds / 60} onStart={timer.start} />
      <FocusFinish quiet onClaim={claim} />
    </>
  )

  if (!ready) {
    return (
      <>
        <LeaveFocusButton onPress={leave} />
        <LoadingScreen />
      </>
    )
  }

  if (!task) {
    return (
      <>
        <LeaveFocusButton onPress={close} />
        <Screen>
          <FocusMissingTask onGoHome={close} />
        </Screen>
      </>
    )
  }

  return (
    <>
      <LeaveFocusButton onPress={leave} />
      <Screen footer={finish}>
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

        <FocusRemindMe
          chipLabel={reminder.chipLabel}
          selectedPreset={reminder.selectedPreset}
          canClear={reminder.canClear}
          sheetOpen={reminder.sheetOpen}
          onOpen={reminder.openSheet}
          onClose={reminder.closeSheet}
          onSelectPreset={reminder.selectPreset}
          onClear={reminder.clear}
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
    </>
  )
}
