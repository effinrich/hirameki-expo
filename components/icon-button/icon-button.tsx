import React from "react"
import type { LucideIcon } from "lucide-react-native"
import { Pressable } from "react-native"

import { useThemeColors } from "../../hooks/use-theme-colors"

interface IconButtonProps {
  icon: LucideIcon
  accessibilityLabel: string
  accessibilityHint?: string
  onPress: () => void
  color?: string
  disabled?: boolean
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
  testID,
  className = "",
}: IconButtonProps) {
  const colors = useThemeColors()
  const glyphColor = color ?? colors["text-primary"]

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
      <Icon size={22} color={disabled ? colors["text-tertiary"] : glyphColor} accessible={false} />
    </Pressable>
  )
}
