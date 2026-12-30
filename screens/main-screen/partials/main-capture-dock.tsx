import React from "react"
import { LayoutChangeEvent, Pressable, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { useThemeColors } from "../../../hooks/use-theme-colors"
import { Mic } from "../../../theme/icons"

interface MainCaptureDockProps {
  hasDraft: boolean
  onOpenCapture: () => void
  onOpenVoice: () => void
  onLayout?: (event: LayoutChangeEvent) => void
}

export function MainCaptureDock({
  hasDraft,
  onOpenCapture,
  onOpenVoice,
  onLayout,
}: MainCaptureDockProps) {
  const colors = useThemeColors()
  const insets = useSafeAreaInsets()

  return (
    <View
      onLayout={onLayout}
      className="bg-canvas px-4 pt-2"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
    >
      <View className="flex-row items-center gap-2 rounded-full border border-border-field bg-field pl-4 pr-1.5 py-1">
        <Pressable
          testID="main-capture-dock-trigger"
          onPress={onOpenCapture}
          accessibilityRole="button"
          accessibilityLabel={
            hasDraft ? "Continue brain dump" : "Brain dump something. Open brain dump"
          }
          className="flex-1 min-h-touch justify-center py-2 active:opacity-70"
        >
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.5}
            className={`text-subhead ${hasDraft ? "text-text-primary" : "text-text-tertiary"}`}
          >
            {hasDraft ? "Continue your brain dump…" : "Brain dump something…"}
          </Text>
        </Pressable>
        <Pressable
          testID="main-capture-dock-mic"
          onPress={onOpenVoice}
          accessibilityRole="button"
          accessibilityLabel="Speak a brain dump"
          accessibilityHint="Opens brain dump and starts recording"
          className="min-h-touch min-w-touch items-center justify-center active:opacity-80"
        >
          <View className="w-10 h-10 rounded-full bg-accent items-center justify-center">
            <Mic size={18} color={colors["on-accent"]} accessible={false} />
          </View>
        </Pressable>
      </View>
    </View>
  )
}
