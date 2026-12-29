import React from "react"

import { AuthOptions } from "../../../components/auth-options/auth-options"

interface OnboardingSignInActionsProps {
  canSignIn: boolean
  appleSignInAvailable: boolean
  onGuest: () => void
  onGoogle: () => void
  onApple: () => void
  onSignedIn?: () => void
}

export function OnboardingSignInActions({
  canSignIn,
  appleSignInAvailable,
  onGuest,
  onGoogle,
  onApple,
  onSignedIn,
}: OnboardingSignInActionsProps) {
  return (
    <AuthOptions
      canSignIn={canSignIn}
      appleSignInAvailable={appleSignInAvailable}
      onApple={onApple}
      onGoogle={onGoogle}
      onGuest={onGuest}
      guestLabel="Start as guest"
      onSignedIn={onSignedIn}
    />
  )
}
