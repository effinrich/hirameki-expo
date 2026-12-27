import React from "react"
import { Pressable, Text } from "react-native"

import { continuousCorner } from "../../theme/styles"
import * as Haptics from "../../utils/haptics"

interface FilterChipProps {
  label: string
  selected: boolean
  onSelect: () => void
}

export function FilterChip({ label, selected, onSelect }: FilterChipProps) {
  return (
    <Pressable
      onPress={() => {
        void Haptics.selectionAsync()
        onSelect()
      }}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ selected, checked: selected }}
      style={continuousCorner}
      className={`min-h-touch min-w-touch px-4 rounded-full items-center justify-center ${
        selected ? "bg-selected border-2 border-selected-border" : "bg-raised"
      }`}
    >
      <Text className="text-subhead font-semibold text-text-primary">{label}</Text>
    </Pressable>
  )
}
