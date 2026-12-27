import React from "react"

import { AppleSignInButton } from "../../../components/apple-sign-in-button/apple-sign-in-button"
import { Button } from "../../../components/button/button"

interface OnboardingSignInActionsProps {
  canSignIn: boolean
  appleSignInAvailable: boolean
  onGuest: () => void
  onGoogle: () => void
  onApple: () => void
}

export function OnboardingSignInActions({
  canSignIn,
  appleSignInAvailable,
  onGuest,
  onGoogle,
  onApple,
}: OnboardingSignInActionsProps) {
  return (
    <>
      <Button label="Start as guest" size="lg" onPress={onGuest} />
      {appleSignInAvailable ? <AppleSignInButton onPress={onApple} /> : null}
      <Button
        label="Sign in with Google"
        variant="secondary"
        size="lg"
        disabled={!canSignIn}
        accessibilityHint="Syncs your steps across devices"
        onPress={onGoogle}
      />
    </>
  )
}
