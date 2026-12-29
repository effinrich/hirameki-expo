import React from "react"
import * as AppleAuthentication from "expo-apple-authentication"
import { StyleSheet, useColorScheme } from "react-native"

interface AppleSignInButtonProps {
  onPress: () => void
  compact?: boolean
}

export function AppleSignInButton({ onPress, compact = false }: AppleSignInButtonProps) {
  const isDark = useColorScheme() !== "light"
  return (
    <AppleAuthentication.AppleAuthenticationButton
      buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
      buttonStyle={
        isDark
          ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
          : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
      }
      cornerRadius={compact ? 12 : 16}
      style={compact ? styles.compact : styles.full}
      onPress={onPress}
    />
  )
}

const styles = StyleSheet.create({
  full: { width: "100%", height: 56 },
  compact: { width: "100%", height: 48 },
})
