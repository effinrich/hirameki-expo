import React from "react"
import { useRouter } from "expo-router"
import { Text, View } from "react-native"

import { AppleSignInButton } from "../../components/apple-sign-in-button/apple-sign-in-button"
import { Button } from "../../components/button/button"
import { HeaderToolbarButton } from "../../components/header-toolbar-button/header-toolbar-button"
import { OptionRow } from "../../components/option-row/option-row"
import { Screen } from "../../components/screen/screen"
import { StatusBanner } from "../../components/status-banner/status-banner"
import { useAppState } from "../../hooks/app-context"
import { useOpenTasks } from "../../hooks/use-live-data"
import { SIGN_IN_TO_USE_AI } from "../../services/api-client"
import { Play, RotateCcw, Sparkles, X } from "../../theme/icons"
import { focusHref } from "../../utils/focus-href"

import { MOODS, SPARK_MINUTES } from "./consts"
import { useUnstick } from "./hooks"
import { UnstickResultCard } from "./partials/unstick-result-card"

export default function UnstickScreen() {
  const router = useRouter()
  const { signIn, canSignIn, appleSignInAvailable, signInWithApple } = useAppState()
  const openTasks = useOpenTasks()
  const unstick = useUnstick(openTasks)

  const closeToolbar = (
    <HeaderToolbarButton
      iosIcon="xmark"
      icon={X}
      accessibilityLabel="Close"
      onPress={() => router.back()}
    />
  )

  if (openTasks.length === 0) {
    return (
      <>
        {closeToolbar}
        <Screen>
          <Text className="text-title2 font-semibold text-text-primary">
            Nothing to pick from yet
          </Text>
          <Text className="text-body text-text-secondary">
            Do a quick brain dump first. Then Hira can pick the easiest step for you.
          </Text>
          <Button label="Back to brain dump" size="lg" onPress={() => router.back()} />
        </Screen>
      </>
    )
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
      disabled={!unstick.canUseAi}
      onPress={unstick.pick}
    />
  )

  return (
    <>
      {closeToolbar}
      <Screen footer={footer}>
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

            {!unstick.canUseAi ? (
              <>
                {appleSignInAvailable ? <AppleSignInButton onPress={signInWithApple} /> : null}
                <StatusBanner
                  tone="info"
                  title={SIGN_IN_TO_USE_AI}
                  message="Hira's AI needs an account to pick a step for you."
                  actionLabel={canSignIn ? "Sign in with Google" : undefined}
                  onAction={signIn}
                />
              </>
            ) : null}

            {unstick.error ? (
              <StatusBanner title="Couldn't pick a step" message={unstick.error} />
            ) : null}
          </>
        )}
      </Screen>
    </>
  )
}
