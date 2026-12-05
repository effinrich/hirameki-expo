import React from "react"
import { Text, View } from "react-native"

interface FocusSparkProps {
  title: string
  firstPhysicalStep?: string
  compact: boolean
}

// First physical step stays the hero — even after Start — so the timer never outranks the body move.
export function FocusSpark({ title, firstPhysicalStep, compact }: FocusSparkProps) {
  return (
    <View
      className={`rounded-2xl border border-emphasis-border bg-emphasis-muted gap-2 ${compact ? "p-4" : "p-5"}`}
    >
      <Text
        className={`font-semibold text-text-secondary ${compact ? "text-footnote" : "text-subhead"}`}
        accessibilityRole="header"
      >
        {title}
      </Text>
      {firstPhysicalStep ? (
        <View className="gap-1">
          <Text className="text-footnote font-semibold text-emphasis-text">
            First physical step
          </Text>
          <Text
            className={`font-bold text-text-primary ${compact ? "text-title2" : "text-title1"}`}
            maxFontSizeMultiplier={1.6}
          >
            {firstPhysicalStep}
          </Text>
        </View>
      ) : (
        <Text className="text-body text-text-secondary">
          No first step yet. Start when you know the next body move.
        </Text>
      )}
    </View>
  )
}
