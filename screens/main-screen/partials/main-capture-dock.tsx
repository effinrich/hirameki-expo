import React from "react"
import { LayoutChangeEvent, Pressable, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { IconButton } from "../../../components/icon-button/icon-button"
import { useThemeColors } from "../../../hooks/use-theme-colors"
import { Mic, Sparkles } from "../../../theme/icons"
import { continuousCorner } from "../../../theme/styles"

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
      className="border-t border-divider bg-canvas px-4 pt-2.5"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
    >
      <View
        style={continuousCorner}
        className="flex-row items-center gap-1 rounded-2xl border border-border-control bg-surface pl-3.5 pr-1"
      >
        <Pressable
          testID="main-capture-dock-trigger"
          onPress={onOpenCapture}
          accessibilityRole="button"
          accessibilityLabel={hasDraft ? "Continue brain dump" : "What's on your mind? Open brain dump"}
          className="flex-1 min-h-touch flex-row items-center gap-2.5 py-2 active:opacity-70"
        >
          <Sparkles size={18} color={colors["emphasis-text"]} accessible={false} />
          <Text
            numberOfLines={2}
            maxFontSizeMultiplier={1.5}
            className={`flex-1 text-body ${hasDraft ? "text-text-primary" : "text-text-tertiary"}`}
          >
            {hasDraft ? "Continue your brain dump…" : "What's on your mind?"}
          </Text>
        </Pressable>
        <IconButton
          testID="main-capture-dock-mic"
          icon={Mic}
          accessibilityLabel="Speak a brain dump"
          accessibilityHint="Opens brain dump and starts recording"
          onPress={onOpenVoice}
        />
      </View>
    </View>
  )
}
