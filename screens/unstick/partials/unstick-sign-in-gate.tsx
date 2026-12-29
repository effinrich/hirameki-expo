import React from "react"
import { Text, View } from "react-native"

import { AppleSignInButton } from "../../../components/apple-sign-in-button/apple-sign-in-button"
import { Button } from "../../../components/button/button"
import { useAccessibleAnnouncement } from "../../../hooks/use-accessible-announcement"
import { useThemeColors } from "../../../hooks/use-theme-colors"
import { SIGN_IN_TO_USE_AI } from "../../../services/api-client"
import { Info } from "../../../theme/icons"
import { continuousCorner } from "../../../theme/styles"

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
  const colors = useThemeColors()
  const message = "Hira's AI needs an account to pick a step for you."
  useAccessibleAnnouncement(`${SIGN_IN_TO_USE_AI}. ${message}`)

  return (
    <View
      style={continuousCorner}
      className="gap-3 rounded-2xl border border-border-control bg-surface p-4"
    >
      <View className="flex-row items-start gap-2.5">
        <Info size={20} color={colors["emphasis-text"]} accessible={false} />
        <View className="flex-1 gap-0.5">
          <Text className="text-body font-semibold text-text-primary">{SIGN_IN_TO_USE_AI}</Text>
          <Text className="text-subhead text-text-secondary">{message}</Text>
        </View>
      </View>

      {appleSignInAvailable || canSignIn ? (
        <View className="gap-2.5 pt-1">
          {appleSignInAvailable ? <AppleSignInButton onPress={onSignInWithApple} /> : null}
          {canSignIn ? (
            <Button label="Sign in with Google" variant="secondary" size="lg" onPress={onSignIn} />
          ) : null}
        </View>
      ) : null}
    </View>
  )
}
