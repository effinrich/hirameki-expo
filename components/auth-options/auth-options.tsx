import React, { useState } from "react"
import { Text, View } from "react-native"

import { AppleSignInButton } from "../apple-sign-in-button/apple-sign-in-button"
import { Button } from "../button/button"

import { Mail } from "../../theme/icons"

import { EmailOtpForm } from "./partials/email-otp-form"

interface AuthOptionsProps {
  canSignIn: boolean
  appleSignInAvailable: boolean
  onGoogle: () => void
  onApple: () => void
  onGuest?: () => void
  guestLabel?: string
  onSignedIn?: () => void
}

export function AuthOptions({
  canSignIn,
  appleSignInAvailable,
  onGoogle,
  onApple,
  onGuest,
  guestLabel = "Continue as guest",
  onSignedIn,
}: AuthOptionsProps) {
  const [emailOpen, setEmailOpen] = useState(false)

  if (emailOpen) {
    return <EmailOtpForm onCancel={() => setEmailOpen(false)} onComplete={onSignedIn} />
  }

  return (
    <View className="gap-3">
      {appleSignInAvailable ? <AppleSignInButton onPress={onApple} /> : null}
      <Button
        testID="auth-google-button"
        label="Sign in with Google"
        variant="secondary"
        size="lg"
        disabled={!canSignIn}
        accessibilityHint="Syncs your steps across devices"
        onPress={onGoogle}
      />
      <View className="flex-row items-center gap-3 py-1" accessible={false}>
        <View className="flex-1 h-px bg-divider" />
        <Text className="text-footnote text-text-tertiary">or</Text>
        <View className="flex-1 h-px bg-divider" />
      </View>
      <Button
        testID="auth-email-button"
        label="Continue with email"
        icon={Mail}
        variant="secondary"
        size="lg"
        disabled={!canSignIn}
        accessibilityHint="Sign in or create an account with a 6-digit code"
        onPress={() => setEmailOpen(true)}
      />
      {onGuest ? (
        <Button testID="auth-guest-button" label={guestLabel} variant="ghost" onPress={onGuest} />
      ) : null}
    </View>
  )
}
