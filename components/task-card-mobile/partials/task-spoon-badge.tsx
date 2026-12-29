import React from "react"
import { Pressable, Text, View } from "react-native"

import { parseSpoons, spoonsLabel } from "../../../src/shared/utils/spoons"
import { continuousCorner } from "../../../theme/styles"

interface TaskSpoonBadgeProps {
  value: unknown
  energyLevel?: unknown
  onPress: () => void
  testID?: string
}

export function TaskSpoonBadge({ value, energyLevel, onPress, testID }: TaskSpoonBadgeProps) {
  const spoons = parseSpoons({ spoons: value, energyLevel })

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={`${spoonsLabel(spoons)}. Tap to change`}
      style={continuousCorner}
      className="min-h-[32px] min-w-[44px] flex-row items-center justify-center gap-1 rounded-full bg-raised px-2.5 py-1 active:opacity-70"
    >
      <View className="items-center" accessible={false}>
        <View className="w-2 h-2.5 rounded-full bg-text-secondary" />
        <View className="w-0.5 h-1.5 -mt-0.5 bg-text-secondary" />
      </View>
      <Text className="text-footnote font-semibold text-text-secondary">{spoons}</Text>
    </Pressable>
  )
}
