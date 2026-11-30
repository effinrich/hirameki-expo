import React, { useState } from "react"
import { Text, View } from "react-native"
import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import { Screen } from "../../components/screen/screen"
import { useAppState } from "../../hooks/app-context"
import { useParkedThoughts, useTask } from "../../hooks/use-live-data"
import * as Haptics from "../../utils/haptics"
import { useFocusTimer } from "./hooks"
import { FocusParkingLot } from "./partials/focus-parking-lot"
import { FocusTimer } from "./partials/focus-timer"
import { parseFocusSeconds } from "./utils"
import { Button } from "../../components/button/button"

export default function Focus() {
  const router = useRouter()
  const { id, minutes } = useLocalSearchParams<{ id: string; minutes?: string }>()
  const { dataReady, setCompleted, parkThought, removeThought } = useAppState()
  const task = useTask(id)
  const taskMissing = Boolean(id) && dataReady && !task
  const thoughts = useParkedThoughts()
  const sprintMinutes = minutes ?? String(task?.estimatedMinutes ?? 10)
  const { secondsRemaining, isRunning, toggleRunning } = useFocusTimer(task?.title, sprintMinutes)
  const [draft, setDraft] = useState("")

  const complete = () => {
    if (task) setCompleted(task.id, true)
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    router.back()
  }

  const park = () => {
    if (!draft.trim()) return
    parkThought(draft)
    setDraft("")
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
  }

  if (taskMissing) {
    return (
      <>
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.View hidesSharedBackground>
            <Button label="Close" onPress={() => router.back()} accessibilityLabel="Close" />
          </Stack.Toolbar.View>
        </Stack.Toolbar>
        <Screen>
          <Text className="text-title2 font-bold text-text-primary" accessibilityRole="header">
            Step not found
          </Text>
          <Text className="text-body text-text-secondary">
            This step may have been removed or completed. Head back and pick another.
          </Text>
          <Button label="Go back" size="lg" onPress={() => router.back()} />
        </Screen>
      </>
    )
  }

  return (
    <>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.View hidesSharedBackground>
          <Button label="Close" onPress={() => router.back()} accessibilityLabel="Close" />
        </Stack.Toolbar.View>
      </Stack.Toolbar>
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
