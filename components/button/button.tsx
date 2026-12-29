import React from "react"
import { ActivityIndicator, Pressable, Text } from "react-native"

import { useThemeColors } from "../../hooks/use-theme-colors"
import { continuousCorner } from "../../theme/styles"

import {
  CONTAINER_CLASSES,
  DISABLED_CONTAINER,
  DISABLED_LABEL,
  ICON_COLOR_TOKENS,
  LABEL_CLASSES,
  LABEL_SIZE_CLASSES,
  SIZE_CLASSES,
} from "./consts"
import { ButtonProps } from "./types"

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  icon: Icon,
  loading = false,
  loadingLabel,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  testID,
  className = "",
}: ButtonProps) {
  const colors = useThemeColors()
  const inactive = disabled || loading
  const iconColor = disabled ? colors["text-tertiary"] : colors[ICON_COLOR_TOKENS[variant]]
  const shownLabel = loading && loadingLabel ? loadingLabel : label

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? shownLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={continuousCorner}
      className={`flex-row items-center justify-center gap-2 active:opacity-80 ${SIZE_CLASSES[size]} ${
        disabled ? DISABLED_CONTAINER : CONTAINER_CLASSES[variant]
      } ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={iconColor} />
      ) : (
        Icon && <Icon size={20} color={iconColor} accessible={false} />
      )}
      <Text
        className={`font-semibold text-center ${LABEL_SIZE_CLASSES[size]} ${
          disabled ? DISABLED_LABEL : LABEL_CLASSES[variant]
        }`}
      >
        {shownLabel}
      </Text>
    </Pressable>
  )
}
