import React from "react"

import { HeaderToolbarButton } from "../../../components/header-toolbar-button/header-toolbar-button"
import { X } from "../../../theme/icons"

interface LeaveFocusButtonProps {
  onPress: () => void
}

export function LeaveFocusButton({ onPress }: LeaveFocusButtonProps) {
  return (
    <HeaderToolbarButton
      iosIcon="xmark"
      icon={X}
      accessibilityLabel="Leave focus"
      accessibilityHint="Leaves without marking the step done"
      onPress={onPress}
    />
  )
}
