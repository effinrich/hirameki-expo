import React from "react"

import { AppleSignInButton } from "../../../components/apple-sign-in-button/apple-sign-in-button"
import { StatusBanner } from "../../../components/status-banner/status-banner"
import { SIGN_IN_TO_USE_AI } from "../../../services/api-client"

interface UnstickSignInGateProps {
  canSignIn: boolean
  appleSignInAvailable: boolean
  onSignIn: () => void
  onSignInWithApple: () => void
}

export function UnstickSignInGate({
  canSignIn,
  appleSignInAvailable,
  onSignIn,
  onSignInWithApple,
}: UnstickSignInGateProps) {
  return (
    <>
      {appleSignInAvailable ? <AppleSignInButton onPress={onSignInWithApple} /> : null}
      <StatusBanner
        tone="info"
        title={SIGN_IN_TO_USE_AI}
        message="Hira's AI needs an account to pick a step for you."
        actionLabel={canSignIn ? "Sign in with Google" : undefined}
        onAction={onSignIn}
      />
    </>
  )
}
