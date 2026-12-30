import React from "react"
import { Text, View } from "react-native"

import { IconButton } from "../../../components/icon-button/icon-button"
import { Plus } from "../../../theme/icons"

interface MainListHeaderProps {
  count: number
  onAddStep: () => void
}

export function MainListHeader({ count, onAddStep }: MainListHeaderProps) {
  return (
    <View className="flex-row items-center justify-between gap-2">
      <Text
        className="flex-1 text-title2 font-semibold text-text-primary"
        accessibilityRole="header"
      >
        Next steps{count > 0 ? ` (${count})` : ""}
      </Text>
      <IconButton
        testID="main-add-step-button"
        icon={Plus}
        circular
        accessibilityLabel="Add a step yourself"
        accessibilityHint="Type one step without using AI"
        onPress={onAddStep}
      />
    </View>
  )
}
