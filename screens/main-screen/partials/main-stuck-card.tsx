import React from "react"
import { Pressable, Text, View } from "react-native"

import { useThemeColors } from "../../../hooks/use-theme-colors"
import { ChevronRight, Zap } from "../../../theme/icons"
import { continuousCorner } from "../../../theme/styles"

interface MainStuckCardProps {
  onPress: () => void
}

export function MainStuckCard({ onPress }: MainStuckCardProps) {
  const colors = useThemeColors()

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Stuck? Let Hira pick your easiest step"
      style={continuousCorner}
      className="min-h-cta flex-row items-center gap-3 p-4 rounded-2xl bg-surface active:opacity-80"
    >
      <Zap size={22} color={colors["emphasis-text"]} accessible={false} />
      <View className="flex-1">
        <Text className="text-body font-semibold text-text-primary">Stuck?</Text>
        <Text className="text-subhead text-text-secondary">Let Hira pick your easiest step</Text>
      </View>
      <ChevronRight size={20} color={colors["text-secondary"]} accessible={false} />
    </Pressable>
  )
}
