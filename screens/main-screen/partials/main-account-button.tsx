import { User } from "firebase/auth"
import React from "react"
import { Alert, Pressable, Text, View } from "react-native"

import { AppleSignInButton } from "../../../components/apple-sign-in-button/apple-sign-in-button"
import { Button } from "../../../components/button/button"

interface MainAccountButtonProps {
  user: User | null
  canSignIn: boolean
  onSignIn: () => void
  appleSignInAvailable: boolean
  onSignInWithApple: () => void
  onSignOut: () => Promise<void>
  hasUnsyncedChanges: () => boolean
}

export function MainAccountButton({
  user,
  canSignIn,
  onSignIn,
  appleSignInAvailable,
  onSignInWithApple,
  onSignOut,
  hasUnsyncedChanges,
}: MainAccountButtonProps) {
  if (!user) {
    // Filled accent pill; parent uses Stack.Toolbar.View hidesSharedBackground so iOS 26 glass stays off.
    return (
      <View className="flex-row items-center gap-2">
        {appleSignInAvailable ? <AppleSignInButton compact onPress={onSignInWithApple} /> : null}
        <Button
          label={appleSignInAvailable ? "Google" : "Sign in"}
          onPress={onSignIn}
          disabled={!canSignIn}
          accessibilityLabel="Sign in with Google"
          accessibilityHint="Syncs your steps across devices"
        />
      </View>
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
      hitSlop={8}
      className="min-h-touch min-w-touch items-center justify-center active:opacity-70"
    >
      <View className="w-9 h-9 rounded-full bg-accent items-center justify-center">
        <Text className="text-callout font-bold text-on-accent">
          {name.charAt(0).toUpperCase()}
        </Text>
      </View>
    </Pressable>
  )
}
