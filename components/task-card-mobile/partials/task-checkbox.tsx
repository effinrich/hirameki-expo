import React from "react"
import { Pressable, View } from "react-native"

import { useThemeColors } from "../../../hooks/use-theme-colors"
import { Check } from "../../../theme/icons"
import { continuousCorner } from "../../../theme/styles"

interface TaskCheckboxProps {
  title: string
  checked: boolean
  onToggle: () => void
}

export function TaskCheckbox({ title, checked, onToggle }: TaskCheckboxProps) {
  const colors = useThemeColors()

  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityLabel={title}
      accessibilityHint={checked ? "Marks this step as not done" : "Marks this step as done"}
      accessibilityState={{ checked }}
      className="w-11 h-11 items-center justify-center"
    >
      <View
        style={continuousCorner}
        className={`w-7 h-7 rounded-lg items-center justify-center ${
          checked ? "bg-success" : "border-2 border-border-field"
        }`}
      >
        {checked && <Check size={18} color={colors["on-success"]} strokeWidth={3} />}
      </View>
    </Pressable>
  )
}
