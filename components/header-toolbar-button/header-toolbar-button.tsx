import React from "react"
import { Stack } from "expo-router"
import type { LucideIcon } from "lucide-react-native"
import { Platform } from "react-native"

import { IconButton } from "../icon-button/icon-button"

interface HeaderToolbarButtonProps {
  iosIcon: "xmark" | "person.crop.circle"
  icon: LucideIcon
  accessibilityLabel: string
  accessibilityHint?: string
  onPress: () => void
}

// Native SF Symbol on iOS so the system tints the item inside the glass capsule.
// Android and web get a 44pt icon on a custom view that opts out of the shared glass.
export function HeaderToolbarButton({
  iosIcon,
  icon,
  accessibilityLabel,
  accessibilityHint,
  onPress,
}: HeaderToolbarButtonProps) {
  if (Platform.OS === "ios") {
    return (
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon={iosIcon}
          onPress={onPress}
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={accessibilityHint}
        >
          {accessibilityLabel}
        </Stack.Toolbar.Button>
      </Stack.Toolbar>
    )
  }

  return (
    <Stack.Toolbar placement="right">
      <Stack.Toolbar.View hidesSharedBackground>
        <IconButton
          icon={icon}
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={accessibilityHint}
          onPress={onPress}
        />
      </Stack.Toolbar.View>
    </Stack.Toolbar>
  )
}
