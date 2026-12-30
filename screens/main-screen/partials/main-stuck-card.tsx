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
      className="min-h-cta flex-row items-center gap-3 px-4 py-3.5 rounded-2xl bg-emphasis-muted border border-emphasis-border active:opacity-80"
    >
      <Zap size={20} color={colors["emphasis-text"]} accessible={false} />
      <View className="flex-1 gap-0.5">
        <Text className="text-subhead font-semibold text-emphasis-text">
          Stuck? Can’t pick one?
        </Text>
        <Text className="text-footnote text-text-secondary">
          Let Hira choose a gentle 2-minute start.
        </Text>
      </View>
      <ChevronRight size={18} color={colors["emphasis-text"]} accessible={false} />
    </Pressable>
  )
}
