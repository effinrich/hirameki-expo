import React from "react"
import type { LucideIcon } from "lucide-react-native"
import { Pressable, View } from "react-native"

import { useThemeColors } from "../../hooks/use-theme-colors"

interface IconButtonProps {
  icon: LucideIcon
  accessibilityLabel: string
  accessibilityHint?: string
  onPress: () => void
  color?: string
  disabled?: boolean
  circular?: boolean
  testID?: string
  className?: string
}

export function IconButton({
  icon: Icon,
  accessibilityLabel,
  accessibilityHint,
  onPress,
  color,
  disabled = false,
  circular = false,
  testID,
  className = "",
}: IconButtonProps) {
  const colors = useThemeColors()
  const glyphColor = color ?? colors["text-primary"]
  const iconElement = (
    <Icon
      size={circular ? 20 : 22}
      color={disabled ? colors["text-tertiary"] : glyphColor}
      accessible={false}
    />
  )

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      className={`min-h-touch min-w-touch items-center justify-center bg-transparent border-0 active:opacity-70 ${className}`}
    >
      {circular ? (
        <View
          className="w-9 h-9 rounded-full items-center justify-center"
          style={{
            backgroundColor: colors.raised,
            borderColor: colors["border-control"],
            borderWidth: 1,
          }}
        >
          {iconElement}
        </View>
      ) : (
        iconElement
      )}
    </Pressable>
  )
}
