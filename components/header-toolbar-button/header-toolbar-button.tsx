import { Stack } from "expo-router"
import type { LucideIcon } from "lucide-react-native"
import React from "react"
import { Platform, Pressable } from "react-native"

import colors from "../../theme/colors"
import { IconButton } from "../icon-button/icon-button"
import { TOOLBAR_BUTTON_HIT_SLOP, TOOLBAR_BUTTON_VISUAL_PT } from "./consts"

interface HeaderToolbarButtonProps {
  iosIcon: "xmark" | "person.crop.circle"
  icon: LucideIcon
  accessibilityLabel: string
  accessibilityHint?: string
  onPress: () => void
}

// iOS keeps the 36pt glass-capsule glyph and expands the hit target with hitSlop.
// Android and web get a 44pt icon on a custom view that opts out of the shared glass.
export function HeaderToolbarButton({
  iosIcon,
  icon: Icon,
  accessibilityLabel,
  accessibilityHint,
  onPress,
}: HeaderToolbarButtonProps) {
  if (Platform.OS === "ios") {
    return (
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.View>
          <Pressable
            nativeID={iosIcon}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            accessibilityHint={accessibilityHint}
            hitSlop={TOOLBAR_BUTTON_HIT_SLOP}
            style={{
              width: TOOLBAR_BUTTON_VISUAL_PT,
              height: TOOLBAR_BUTTON_VISUAL_PT,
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
