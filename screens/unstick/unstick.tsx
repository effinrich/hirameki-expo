import React from "react"
import { useRouter } from "expo-router"
import { Text, View } from "react-native"

import { Button } from "../../components/button/button"
import { ModalHeader } from "../../components/modal-header/modal-header"
import { OptionRow } from "../../components/option-row/option-row"
import { Screen } from "../../components/screen/screen"
import { StatusBanner } from "../../components/status-banner/status-banner"
import { useOpenTasks } from "../../hooks/use-live-data"
import { Play, RotateCcw, Sparkles } from "../../theme/icons"
import { focusHref } from "../../utils/focus-href"

import { MOODS, SPARK_MINUTES } from "./consts"
import { useUnstick } from "./hooks"
import { UnstickResultCard } from "./partials/unstick-result-card"

export default function UnstickScreen() {
  const router = useRouter()
  const openTasks = useOpenTasks()
  const unstick = useUnstick(openTasks)

  const header = <ModalHeader title="Get unstuck" onClose={() => router.back()} />

  if (openTasks.length === 0) {
    return (
      <Screen header={header}>
        <Text className="text-title2 font-semibold text-text-primary">
          Nothing to pick from yet
        </Text>
        <Text className="text-body text-text-secondary">
          Do a quick brain dump first. Then Hira can pick the easiest step for you.
        </Text>
        <Button label="Back to brain dump" size="lg" onPress={() => router.back()} />
      </Screen>
    )
  }

  const handlePick = () => {
    if (!unstick.canUseAi) {
      router.push("/sign-in")
      return
    }
    unstick.pick()
  }

  const footer = unstick.result ? (
    <>
      <Button
        label="Start spark"
        icon={Play}
        size="lg"
        disabled={!unstick.chosenTask}
        onPress={() =>
          unstick.chosenTask && router.replace(focusHref(unstick.chosenTask.id, SPARK_MINUTES))
        }
      />
      <Button label="Pick again" icon={RotateCcw} variant="ghost" onPress={unstick.reset} />
    </>
  ) : (
    <Button
      label="Pick my easiest step"
      loadingLabel="Picking…"
      icon={Sparkles}
      size="lg"
      loading={unstick.loading}
      onPress={handlePick}
    />
  )

  return (
    <Screen header={header} footer={footer}>
      {unstick.result ? (
        <UnstickResultCard result={unstick.result} task={unstick.chosenTask} />
      ) : (
        <>
          <View className="gap-3">
            <Text
              className="text-title2 font-semibold text-text-primary"
              accessibilityRole="header"
            >
              Let Hira decide
            </Text>
            <Text className="text-body text-text-secondary">
              Picking a step is hard. Tell us how your brain feels and we’ll pick the lightest way
              in.
            </Text>
          </View>

          <View
            className="gap-3"
            accessibilityRole="radiogroup"
            accessibilityLabel="How does your brain feel right now?"
          >
            <Text className="text-body font-semibold text-text-primary">
              How does your brain feel right now?
            </Text>
            {MOODS.map((mood) => (
              <OptionRow
                key={mood.id}
                label={mood.label}
                description={mood.description}
                selected={unstick.moodId === mood.id}
                onSelect={() => unstick.selectMood(mood.id)}
              />
            ))}
          </View>

          {unstick.error ? (
            <StatusBanner title="Couldn't pick a step" message={unstick.error} />
          ) : null}
        </>
      )}
    </Screen>
  )
}
