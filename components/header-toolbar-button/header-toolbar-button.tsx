import React from "react"
import { Stack } from "expo-router"
import type { LucideIcon } from "lucide-react-native"
import { Platform, Pressable } from "react-native"

import { IconButton } from "../icon-button/icon-button"

import { useThemeColors } from "../../hooks/use-theme-colors"

import { TOOLBAR_BUTTON_HIT_TARGET_PT } from "./consts"

interface HeaderToolbarButtonProps {
  iosIcon: "xmark"
  icon: LucideIcon
  accessibilityLabel: string
  accessibilityHint?: string
  onPress: () => void
}

// iOS uses a 44pt Pressable with the glyph centered. hitSlop cannot grow past
// Stack.Toolbar.View, so the touchable box itself must be 44pt.
// Android and web get a 44pt icon on a custom view that opts out of the shared glass.
export function HeaderToolbarButton({
  iosIcon,
  icon: Icon,
  accessibilityLabel,
  accessibilityHint,
  onPress,
}: HeaderToolbarButtonProps) {
  const colors = useThemeColors()

  if (process.env.EXPO_OS === "ios" || Platform.OS === "ios") {
    return (
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.View>
          <Pressable
            nativeID={iosIcon}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            accessibilityHint={accessibilityHint}
            style={{
              minWidth: TOOLBAR_BUTTON_HIT_TARGET_PT,
              minHeight: TOOLBAR_BUTTON_HIT_TARGET_PT,
              width: TOOLBAR_BUTTON_HIT_TARGET_PT,
              height: TOOLBAR_BUTTON_HIT_TARGET_PT,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon size={22} color={colors["text-primary"]} accessible={false} />
          </Pressable>
        </Stack.Toolbar.View>
      </Stack.Toolbar>
    )
  }

  return (
    <Stack.Toolbar placement="right">
      <Stack.Toolbar.View hidesSharedBackground>
        <IconButton
          icon={Icon}
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={accessibilityHint}
          onPress={onPress}
        />
      </Stack.Toolbar.View>
    </Stack.Toolbar>
  )
}
