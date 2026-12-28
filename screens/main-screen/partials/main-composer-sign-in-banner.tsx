import React from "react"

import { AppleSignInButton } from "../../../components/apple-sign-in-button/apple-sign-in-button"
import { StatusBanner } from "../../../components/status-banner/status-banner"
import type { StatusBannerTone } from "../../../components/status-banner/types"

interface MainComposerSignInBannerProps {
  tone: StatusBannerTone
  title: string
  message: string
  canSignIn: boolean
  appleSignInAvailable: boolean
  onSignIn: () => void
  onSignInWithApple: () => void
}

export function MainComposerSignInBanner({
  tone,
  title,
  message,
  canSignIn,
  appleSignInAvailable,
  onSignIn,
  onSignInWithApple,
}: MainComposerSignInBannerProps) {
  return (
    <>
      {appleSignInAvailable ? <AppleSignInButton compact onPress={onSignInWithApple} /> : null}
      <StatusBanner
        tone={tone}
        compact
        title={title}
        message={message}
        actionLabel={canSignIn ? "Sign in with Google" : undefined}
        onAction={onSignIn}
      />
    </>
  )
}
