import React from "react"
import { Pressable, Text, View } from "react-native"

import { useThemeColors } from "../../hooks/use-theme-colors"
import { Check } from "../../theme/icons"
import { continuousCorner } from "../../theme/styles"

interface OptionRowProps {
  label: string
  description?: string
  selected: boolean
  onSelect: () => void
  role?: "radio" | "checkbox"
}

export function OptionRow({
  label,
  description,
  selected,
  onSelect,
  role = "radio",
}: OptionRowProps) {
  const colors = useThemeColors()
  const isRadio = role === "radio"

  // The selected border is 1pt thicker, so its padding is 1pt less: selecting a row must not
  // change its height and nudge the rows below it.
  return (
    <Pressable
      onPress={onSelect}
      accessibilityRole={role}
      accessibilityLabel={description ? `${label}. ${description}` : label}
      accessibilityState={{ checked: selected, selected }}
      style={continuousCorner}
      className={`min-h-cta flex-row items-center gap-3 rounded-2xl active:opacity-80 ${
        selected
          ? "bg-selected border-2 border-selected-border px-[15px] py-[11px]"
          : "bg-raised px-4 py-3"
      }`}
    >
      <View
        accessible={false}
        className={`w-6 h-6 items-center justify-center ${isRadio ? "rounded-full" : "rounded-md"} ${
          selected
            ? isRadio
              ? "border-2 border-selected-border"
              : "bg-selected-border"
            : "border-2 border-border-field"
        }`}
      >
        {selected && isRadio ? (
          <View className="w-2.5 h-2.5 rounded-full bg-selected-border" />
        ) : null}
        {selected && !isRadio ? (
          <Check size={16} color={colors["on-selected"]} strokeWidth={3} />
        ) : null}
      </View>
      <View className="flex-1 gap-0.5">
        <Text className="text-body font-semibold text-text-primary">{label}</Text>
        {description ? (
          <Text className="text-footnote text-text-secondary">{description}</Text>
        ) : null}
      </View>
    </Pressable>
  )
}
