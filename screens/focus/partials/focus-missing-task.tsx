import React from "react"
import { Text, View } from "react-native"

import { Button } from "../../../components/button/button"

interface FocusMissingTaskProps {
  onGoHome: () => void
}

export function FocusMissingTask({ onGoHome }: FocusMissingTaskProps) {
  return (
    <View className="gap-3">
      <Text className="text-title2 font-bold text-text-primary" accessibilityRole="header">
        This step isn’t here anymore
      </Text>
      <Text className="text-body text-text-secondary">
        It may have been deleted or finished somewhere else. Your other steps are still on your
        list.
      </Text>
      <Button label="Back to your steps" size="lg" onPress={onGoHome} />
    </View>
  )
}
