import React from "react"

import { Button } from "../../../components/button/button"
import { Check } from "../../../theme/icons"

interface FocusFinishProps {
  quiet: boolean
  onClaim: () => void
}

export function FocusFinish({ quiet, onClaim }: FocusFinishProps) {
  if (quiet) {
    return (
      <Button
        testID="focus-claim-quiet"
        label="Already done? Mark it finished"
        variant="ghost"
        onPress={onClaim}
        accessibilityHint="Marks the step done. Undo is available for a few seconds."
      />
    )
  }

  return (
    <Button
      testID="focus-claim-win"
      label="I finished this. Claim the win"
      accessibilityHint="Marks the step done. Undo is available for a few seconds."
      icon={Check}
      variant="success"
      size="lg"
      onPress={onClaim}
    />
  )
}
