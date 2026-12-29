import React from "react"
import { Pressable, Text, View } from "react-native"

import { IconButton } from "../../../components/icon-button/icon-button"
import { useThemeColors } from "../../../hooks/use-theme-colors"
import { Plus, SlidersHorizontal } from "../../../theme/icons"
import { continuousCorner } from "../../../theme/styles"

interface MainListHeaderProps {
  count: number
  summary: string
  showChip: boolean
  onOpenSheet: () => void
  onAddStep: () => void
}

export function MainListHeader({
  count,
  summary,
  showChip,
  onOpenSheet,
  onAddStep,
}: MainListHeaderProps) {
  const colors = useThemeColors()

  return (
    <View className="gap-3">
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
          accessibilityLabel="Add a step yourself"
          accessibilityHint="Type one step without using AI"
          onPress={onAddStep}
        />
      </View>
      {showChip ? (
        <Pressable
          testID="main-filter-chip"
          onPress={onOpenSheet}
          accessibilityRole="button"
          accessibilityLabel={`Sort and filter. Currently ${summary}`}
          style={continuousCorner}
          className="min-h-touch min-w-touch flex-row items-center gap-2 self-start px-4 py-2 rounded-full bg-raised active:opacity-80"
        >
          <SlidersHorizontal size={18} color={colors["text-primary"]} accessible={false} />
          <Text className="text-subhead text-text-primary shrink">{summary}</Text>
        </Pressable>
      ) : null}
    </View>
  )
}
