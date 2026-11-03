import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import React, { useCallback, useState } from "react"
import { Text, View } from "react-native"

import { Button } from "../../components/button/button"
import { LoadingScreen } from "../../components/loading-screen/loading-screen"
import { Screen } from "../../components/screen/screen"
import { useAppState } from "../../hooks/app-context"
import { useParkedThoughts, useTask } from "../../hooks/use-live-data"
import { distinctFirstStep } from "../../utils/first-step"
import * as Haptics from "../../utils/haptics"
import { useFocusTimer } from "./hooks"
import { FocusMissingTask } from "./partials/focus-missing-task"
import { FocusParkingLot } from "./partials/focus-parking-lot"
import { FocusTimer } from "./partials/focus-timer"
import { parseFocusSeconds } from "./utils"

export default function Focus() {
  const router = useRouter()
  const { id, minutes } = useLocalSearchParams<{
    id: string
    minutes?: string
  }>()
  const { setCompleted, parkThought, removeThought } = useAppState()
  const { task, ready } = useTask(id)
  const thoughts = useParkedThoughts()
  const sprintMinutes = minutes ?? String(task?.estimatedMinutes ?? 10)
  const timer = useFocusTimer(task?.title, sprintMinutes, !!task)
  const [draft, setDraft] = useState("")
  const firstStep = task ? distinctFirstStep(task) : null

  // A cold deep link into Focus has nothing to go back to.
  const close = useCallback(
    () => (router.canGoBack() ? router.back() : router.replace("/")),
    [router],
  )

  const complete = () => {
    if (task) setCompleted(task.id, true)
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    close()
  }

  const park = () => {
    if (!draft.trim()) return
    parkThought(draft)
    setDraft("")
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
  }

  const headerRight = useCallback(
    () => <Button label="Close" variant="ghost" onPress={close} />,
    [close],
  )

  return (
    <>
      <Stack.Screen options={{ headerRight }} />
      {!ready ? (
        <LoadingScreen />
      ) : (
        <Screen>
          {task ? (
            <>
              <View className="gap-3">
                <Text
                  className="text-title2 font-bold text-text-primary"
                  accessibilityRole="header"
                >
                  {task.title}
                </Text>
                {firstStep ? (
                  <View className="p-4 rounded-2xl bg-raised gap-1">
                    <Text className="text-footnote font-semibold text-accent-text">First step</Text>
                    <Text className="text-body text-text-primary">{firstStep}</Text>
                  </View>
                ) : null}
              </View>

              <FocusTimer
                secondsRemaining={timer.secondsRemaining}
                totalSeconds={parseFocusSeconds(sprintMinutes)}
                isRunning={timer.isRunning}
                hasStarted={timer.hasStarted}
                needsPermission={timer.needsPermission}
                onToggleRunning={timer.toggleRunning}
                onComplete={complete}
              />

              <FocusParkingLot
                draft={draft}
                onChangeDraft={setDraft}
                thoughts={thoughts}
                onPark={park}
                onRemove={removeThought}
              />
            </>
          ) : (
            <FocusMissingTask onGoHome={close} />
          )}
        </Screen>
      )}
    </>
  )
}
