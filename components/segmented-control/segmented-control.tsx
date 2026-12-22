import React from "react"
import { Pressable, Text, View } from "react-native"

import { continuousCorner } from "../../theme/styles"
import * as Haptics from "../../utils/haptics"

import { SegmentedControlProps } from "./types"

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={continuousCorner}
      className="flex-row bg-raised rounded-xl p-1 min-h-touch"
    >
      {options.map((option) => {
        const selected = option.id === value
        return (
          <Pressable
            key={option.id}
            onPress={() => {
              void Haptics.selectionAsync()
              onChange(option.id)
            }}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ selected, checked: selected }}
            style={continuousCorner}
            className={`flex-1 min-h-touch items-center justify-center rounded-lg px-2 border-2 ${
              selected ? "bg-selected border-selected-border" : "bg-transparent border-transparent"
            }`}
          >
            <Text
              className={`text-center text-subhead ${
                selected ? "font-semibold text-text-primary" : "text-text-secondary"
              }`}
            >
              {option.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}
