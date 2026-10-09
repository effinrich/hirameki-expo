import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import React, { useCallback, useState } from "react"
import { Text, View } from "react-native"

import { Button } from "../../components/button/button"
import { Screen } from "../../components/screen/screen"
import { useAppState } from "../../hooks/app-context"
import { useParkedThoughts, useTask } from "../../hooks/use-live-data"
import * as Haptics from "../../utils/haptics"
import { useFocusTimer } from "./hooks"
import { FocusCloseButton } from "./partials/focus-close-button"
import { FocusParkingLot } from "./partials/focus-parking-lot"
import { FocusTimer } from "./partials/focus-timer"
import { parseFocusSeconds } from "./utils"

const renderCloseButton = () => <FocusCloseButton />

export default function Focus() {
  const router = useRouter()
  const { id, minutes } = useLocalSearchParams<{
    id: string
    minutes?: string
  }>()
  const { setCompleted, parkThought, removeThought } = useAppState()
  const task = useTask(id)
  const thoughts = useParkedThoughts()
  const sprintMinutes = minutes ?? String(task?.estimatedMinutes ?? 10)
  const { secondsRemaining, isRunning, toggleRunning } = useFocusTimer(task?.title, sprintMinutes)
  const [draft, setDraft] = useState("")

  const complete = () => {
    if (task) setCompleted(task.id, true)
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    router.back()
  }

  const park = () => {
    if (!draft.trim()) return
    parkThought(draft)
    setDraft("")
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
  }

  const headerRight = useCallback(
    () => <Button label="Close" variant="ghost" onPress={() => router.back()} />,
    [router],
  )

  return (
    <>
      <Stack.Screen options={{ headerRight }} />
      <Screen>
        <View className="gap-3">
          <Text className="text-title2 font-bold text-text-primary" accessibilityRole="header">
            {task?.title ?? "Your next step"}
          </Text>
          {task ? (
            <View className="p-4 rounded-2xl bg-raised gap-1">
              <Text className="text-footnote font-semibold text-accent-text">First step</Text>
              <Text className="text-body text-text-primary">{task.firstPhysicalStep}</Text>
            </View>
          ) : null}
        </View>

        <FocusTimer
          secondsRemaining={secondsRemaining}
          totalSeconds={parseFocusSeconds(sprintMinutes)}
          isRunning={isRunning}
          onToggleRunning={toggleRunning}
          onComplete={complete}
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
