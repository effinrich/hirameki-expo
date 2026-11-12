import React from "react"
import { Text, View } from "react-native"
import { Check } from "../../../theme/icons"
import { Button } from "../../../components/button/button"

interface FocusFinishProps {
  quiet: boolean
  isPending: boolean
  onClaim: () => void
  onUndo: () => void
}

// Mark done. The reward is immediate; the task is only saved after the undo window.
export function FocusFinish({ quiet, isPending, onClaim, onUndo }: FocusFinishProps) {
  if (isPending) {
    return (
      <View className="flex-row items-center gap-3 p-4 rounded-2xl bg-raised">
        <Text
          className="flex-1 text-callout font-semibold text-text-primary"
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
        >
          Marked done. Nice work.
        </Text>
        <Button label="Undo" variant="secondary" onPress={onUndo} />
      </View>
    )
  }

  if (quiet) {
    return <Button label="Already done? Mark it finished" variant="ghost" onPress={onClaim} />
  }

  return (
    <Button
      label="Mark done"
      accessibilityHint="Completes this step. You can undo for a few seconds."
      icon={Check}
      variant="success"
      size="lg"
      onPress={onClaim}
    />
  )
}
