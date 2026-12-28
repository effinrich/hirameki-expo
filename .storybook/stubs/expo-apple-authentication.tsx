import React from "react"
import { Pressable, Text, type StyleProp, type ViewStyle } from "react-native"

export const AppleAuthenticationButtonType = {
  SIGN_IN: 0,
} as const

export const AppleAuthenticationButtonStyle = {
  WHITE: 0,
} as const

interface AppleAuthenticationButtonProps {
  onPress?: () => void
  style?: StyleProp<ViewStyle>
  buttonType?: number
  buttonStyle?: number
  cornerRadius?: number
}

export function AppleAuthenticationButton({ onPress, style }: AppleAuthenticationButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Sign in with Apple"
      onPress={onPress}
      style={style}
      className="bg-white items-center justify-center rounded-2xl"
    >
      <Text className="text-body font-semibold text-black">Sign in with Apple</Text>
    </Pressable>
  )
}
