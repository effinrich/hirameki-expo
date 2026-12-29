import React from "react"
import { Pressable, Text, View } from "react-native"
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { useStackedLayout } from "../../hooks/use-stacked-layout"
import { continuousCorner } from "../../theme/styles"

interface UndoToastProps {
  message: string
  onUndo: () => void
  onDismiss?: () => void
  undoAccessibilityLabel: string
  undoAccessibilityHint: string
}

export function UndoToast({
  message,
  onUndo,
  onDismiss,
  undoAccessibilityLabel,
  undoAccessibilityHint,
}: UndoToastProps) {
  const insets = useSafeAreaInsets()
  const stacked = useStackedLayout()

  return (
    <Animated.View
      entering={FadeInDown}
      exiting={FadeOutDown}
      pointerEvents="box-none"
      style={{ position: "absolute", left: 16, right: 16, bottom: insets.bottom + 8, zIndex: 90 }}
    >
      <View
        style={continuousCorner}
        className={`${stacked ? "flex-col items-start" : "flex-row items-center"} gap-2 py-1 pl-4 pr-2 rounded-2xl border border-border-control bg-raised`}
      >
        <Text
          className={`${stacked ? "" : "flex-1 "}py-2 text-subhead text-text-primary`}
          numberOfLines={2}
        >
          {message}
        </Text>
        <View className="flex-row items-center">
          <Pressable
            onPress={onUndo}
            accessibilityRole="button"
            accessibilityLabel={undoAccessibilityLabel}
            accessibilityHint={undoAccessibilityHint}
            className="min-h-touch min-w-touch items-center justify-center px-3 rounded-xl active:opacity-70"
          >
            <Text className="text-subhead font-semibold text-link">Undo</Text>
          </Pressable>
          {onDismiss ? (
            <Pressable
              onPress={onDismiss}
              accessibilityRole="button"
              accessibilityLabel="Dismiss"
              className="min-h-touch min-w-touch items-center justify-center px-3 rounded-xl active:opacity-70"
            >
              <Text className="text-subhead text-text-secondary">Dismiss</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Animated.View>
  )
}
