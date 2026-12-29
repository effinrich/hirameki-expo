import React from "react"
import { Text, View } from "react-native"

import { Button } from "../../../components/button/button"
import { Play } from "../../../theme/icons"

interface FocusStartCueProps {
  sprintMinutes: number
  onStart: () => void
}

// The single obvious action before a session: the timer only appears once this is pressed
export function FocusStartCue({ sprintMinutes, onStart }: FocusStartCueProps) {
  return (
    <View className="gap-2">
      <Button
        testID="focus-start-button"
        label={`Start ${sprintMinutes}-min sprint`}
        accessibilityHint="Starts the timer for this step"
        icon={Play}
        size="lg"
        onPress={onStart}
      />
      <Text className="text-footnote text-text-secondary text-center">
        The timer is just a nudge. Pause anytime.
      </Text>
    </View>
  )
}
