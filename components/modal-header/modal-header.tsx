import React from "react"
import { Platform, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { IconButton } from "../icon-button/icon-button"

import { X } from "../../theme/icons"

interface ModalHeaderProps {
  title: string
  onClose: () => void
  closeLabel?: string
  closeHint?: string
  closeTestID?: string
}

export function ModalHeader({
  title,
  onClose,
  closeLabel = "Close",
  closeHint,
  closeTestID,
}: ModalHeaderProps) {
  const insets = useSafeAreaInsets()

  return (
    <View
      className="flex-row items-center justify-between bg-canvas px-4 pb-2"
      style={{ paddingTop: Platform.OS === "ios" ? 16 : insets.top + 12 }}
    >
      <Text
        className="flex-1 text-title2 font-semibold text-text-primary"
        numberOfLines={1}
        accessibilityRole="header"
      >
        {title}
      </Text>
      <IconButton
        testID={closeTestID}
        icon={X}
        circular
        accessibilityLabel={closeLabel}
        accessibilityHint={closeHint}
        onPress={onClose}
      />
    </View>
  )
}
