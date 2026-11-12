import React from "react"
import { Text, View } from "react-native"

interface FocusSparkProps {
  title: string
  firstPhysicalStep?: string
  compact: boolean
}

// Task title plus the first physical step: the hero before Start, compact once the timer runs
export function FocusSpark({ title, firstPhysicalStep, compact }: FocusSparkProps) {
  return (
    <View className={`rounded-2xl bg-raised gap-2 ${compact ? "p-4" : "p-5"}`}>
      <Text
        className={`font-semibold text-text-secondary ${compact ? "text-footnote" : "text-callout"}`}
        accessibilityRole="header"
      >
        {title}
      </Text>
      {firstPhysicalStep ? (
        <View className="gap-1">
          <Text className="text-footnote font-semibold text-accent-text">First physical step</Text>
          <Text
            className={`font-bold text-text-primary ${compact ? "text-body" : "text-title1"}`}
            maxFontSizeMultiplier={compact ? undefined : 1.6}
          >
            {firstPhysicalStep}
          </Text>
        </View>
      ) : null}
    </View>
  )
}
