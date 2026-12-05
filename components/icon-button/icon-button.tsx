import type { LucideIcon } from "lucide-react-native"
import React from "react"
import { Pressable } from "react-native"

import colors from "../../theme/colors"

interface IconButtonProps {
  icon: LucideIcon
  accessibilityLabel: string
  accessibilityHint?: string
  onPress: () => void
  color?: string
  disabled?: boolean
  className?: string
}

export function IconButton({
  icon: Icon,
  accessibilityLabel,
  accessibilityHint,
  onPress,
  color = colors["text-primary"],
  disabled = false,
  className = "",
}: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      className={`min-h-touch min-w-touch items-center justify-center bg-transparent border-0 active:opacity-70 ${className}`}
    >
      <Icon size={22} color={disabled ? colors["text-tertiary"] : color} accessible={false} />
    </Pressable>
  )
}
