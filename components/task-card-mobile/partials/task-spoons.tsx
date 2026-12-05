import React from "react"
import { Pressable, View } from "react-native"

import {
  SPOON_COUNTS,
  SpoonCount,
  parseSpoons,
  spoonsLabel,
} from "../../../src/shared/utils/spoons"

interface TaskSpoonsProps {
  value: unknown
  energyLevel?: unknown
  onChange: (spoons: SpoonCount) => void
}

export function TaskSpoons({ value, energyLevel, onChange }: TaskSpoonsProps) {
  const spoons = parseSpoons({ spoons: value, energyLevel })

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={spoonsLabel(spoons)}
      className="flex-row items-center"
    >
      {SPOON_COUNTS.map((count) => {
        const filled = count <= spoons
        return (
          <Pressable
            key={count}
            onPress={() => onChange(count)}
            accessibilityRole="radio"
            accessibilityLabel={spoonsLabel(count)}
            accessibilityState={{ selected: count === spoons }}
            hitSlop={4}
            className="min-h-touch min-w-touch items-center justify-center active:opacity-70"
          >
            <View className="items-center">
              <View
                className={`w-3.5 h-[18px] rounded-full ${
                  filled ? "bg-text-primary" : "border-2 border-border-field"
                }`}
              />
              <View
                className={`w-0.5 h-2.5 -mt-0.5 ${filled ? "bg-text-primary" : "bg-border-field"}`}
              />
            </View>
          </Pressable>
        )
      })}
    </View>
  )
}
