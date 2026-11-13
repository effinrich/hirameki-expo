import React from "react"
import { Text, View } from "react-native"
import { Check } from "../../../theme/icons"
import { Button } from "../../../components/button/button"

interface FocusFinishProps {
  quiet: boolean
  isPending: boolean
  secondsLeft: number
  onClaim: () => void
  onUndo: () => void
}

// Mark done. Reward is immediate; save waits for the undo window (visible countdown).
export function FocusFinish({
  quiet,
  isPending,
  secondsLeft,
  onClaim,
  onUndo,
}: FocusFinishProps) {
  if (isPending) {
    return (
      <View className="flex-row items-center gap-3 p-4 rounded-2xl bg-raised border border-accent/20">
        <View className="flex-1 gap-1">
          <Text
            className="text-callout font-semibold text-text-primary"
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
          >
            Marked done. Nice work.
          </Text>
          <Text className="text-footnote text-text-secondary" accessibilityLiveRegion="polite">
            {secondsLeft > 0 ? `Undo available · ${secondsLeft}s` : "Saving…"}
          </Text>
        </View>
        <Button
          label="Undo"
          variant="secondary"
          onPress={onUndo}
          accessibilityHint="Cancels the win and returns to your focus session"
        />
      </View>
    )
  }

  if (quiet) {
    return (
      <Button
        label="Already done? Mark it finished"
        variant="ghost"
        onPress={onClaim}
        accessibilityHint="Marks the step done with a few seconds to undo"
      />
    )
  }

  return (
    <Button
      label="I finished this. Claim the win"
      accessibilityHint="Completes this step. You can undo for a few seconds."
      icon={Check}
      variant="success"
      size="lg"
      onPress={onClaim}
    />
  )
}
