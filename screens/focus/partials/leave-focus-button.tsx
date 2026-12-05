import React from "react"

import { Button } from "../../../components/button/button"

interface LeaveFocusButtonProps {
  onPress: () => void
}

export function LeaveFocusButton({ onPress }: LeaveFocusButtonProps) {
  return (
    <Button
      label="Leave focus"
      variant="ghost"
      onPress={onPress}
      accessibilityHint="Leaves without marking the step done"
    />
  )
}
