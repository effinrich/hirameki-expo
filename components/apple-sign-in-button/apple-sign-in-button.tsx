import * as AppleAuthentication from "expo-apple-authentication"
import React from "react"
import { StyleSheet } from "react-native"

interface AppleSignInButtonProps {
  onPress: () => void
  compact?: boolean
}

export function AppleSignInButton({ onPress, compact = false }: AppleSignInButtonProps) {
  return (
    <AppleAuthentication.AppleAuthenticationButton
      buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
      buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
      cornerRadius={compact ? 12 : 16}
      style={compact ? styles.compact : styles.full}
      onPress={onPress}
    />
  )
}

const styles = StyleSheet.create({
  full: { width: "100%", height: 56 },
  compact: { width: 168, height: 44 },
})
