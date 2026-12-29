import React from "react"
import { Pressable, Text, View } from "react-native"
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { useStackedLayout } from "../../../hooks/use-stacked-layout"
import { MicroTask } from "../../../services/api"
import { continuousCorner } from "../../../theme/styles"

interface MainUndoToastProps {
  task: MicroTask | null
  onUndo: () => void
  bottomOffset?: number
}

// Floats over the list above the home indicator (or capture dock). Entering and exiting animations
// follow the system Reduce Motion setting.
export function MainUndoToast({ task, onUndo, bottomOffset = 0 }: MainUndoToastProps) {
  const insets = useSafeAreaInsets()
  const stacked = useStackedLayout()
  if (!task) return null

  return (
    <Animated.View
      key={task.id}
      entering={FadeInDown}
      exiting={FadeOutDown}
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: 16,
        right: 16,
        bottom: bottomOffset > 0 ? bottomOffset : insets.bottom + 8,
      }}
    >
      <View
        style={continuousCorner}
        className={`${stacked ? "flex-col items-start" : "flex-row items-center"} gap-2 py-1 pl-4 pr-2 rounded-2xl border border-border-control bg-raised`}
      >
        <Text
          className={`${stacked ? "" : "flex-1 "}py-2 text-subhead text-text-primary`}
          numberOfLines={2}
        >
          Deleted “{task.title}”
        </Text>
        <Pressable
          onPress={onUndo}
          accessibilityRole="button"
          accessibilityLabel="Undo delete"
          accessibilityHint={`Puts ${task.title} back in your list`}
          className="min-h-touch min-w-touch items-center justify-center px-3 rounded-xl active:opacity-70"
        >
          <Text className="text-subhead font-semibold text-text-primary">Undo</Text>
        </Pressable>
      </View>
    </Animated.View>
  )
}
