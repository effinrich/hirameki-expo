import React from "react"
import { Stack } from "expo-router"
import { User as FirebaseUser } from "firebase/auth"
import { Alert, Pressable, Text, View } from "react-native"

import colors from "../../../theme/colors"
import { User } from "../../../theme/icons"
import { ACCOUNT_BUTTON_HIT_TARGET_PT } from "../consts"

interface MainAccountButtonProps {
  user: FirebaseUser | null
  onPromptSignIn: () => void
  onSignOut: () => Promise<void>
  hasUnsyncedChanges: () => boolean
}

const hitTargetStyle = {
  minWidth: ACCOUNT_BUTTON_HIT_TARGET_PT,
  minHeight: ACCOUNT_BUTTON_HIT_TARGET_PT,
  width: ACCOUNT_BUTTON_HIT_TARGET_PT,
  height: ACCOUNT_BUTTON_HIT_TARGET_PT,
  alignItems: "center" as const,
  justifyContent: "center" as const,
}

export function MainAccountButton({
  user,
  onPromptSignIn,
  onSignOut,
  hasUnsyncedChanges,
}: MainAccountButtonProps) {
  if (!user) {
    return (
      <Pressable
        onPress={() => {
          Keyboard.dismiss()
          onPromptSignIn()
        }}
        accessibilityRole="button"
        accessibilityLabel="Sign in"
        accessibilityHint="Shows Apple and Google sign-in in the composer"
        style={hitTargetStyle}
      >
        <User size={22} color={colors["text-primary"]} accessible={false} />
      </Pressable>
    )
  }

  const name = user.displayName || user.email || "your account"
  const confirmSignOut = () =>
    Alert.alert(
      `Signed in as ${name}`,
      hasUnsyncedChanges()
        ? "Some changes haven’t synced yet. Signing out removes them from this device."
        : "Your steps sync to this account.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Sign out", style: "destructive", onPress: () => void onSignOut() },
      ],
    )

  return (
    <Pressable
      onPress={confirmSignOut}
      accessibilityRole="button"
      accessibilityLabel={`Account, signed in as ${name}`}
      style={hitTargetStyle}
    >
      <View className="w-9 h-9 rounded-full bg-selected items-center justify-center">
        <Text className="text-body font-semibold text-text-primary">
          {name.charAt(0).toUpperCase()}
        </Text>
      </View>
    </Pressable>
  )
}
