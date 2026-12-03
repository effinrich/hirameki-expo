import React from "react"
import { Alert, Pressable, Text, View } from "react-native"
import { User } from "firebase/auth"
import { Button } from "../../../components/button/button"

interface MainAccountButtonProps {
  user: User | null
  canSignIn: boolean
  onSignIn: () => void
  onSignOut: () => Promise<void>
  hasUnsyncedChanges: () => boolean
}

export function MainAccountButton({
  user,
  canSignIn,
  onSignIn,
  onSignOut,
  hasUnsyncedChanges,
}: MainAccountButtonProps) {
  if (!user) {
    // Filled accent pill; parent uses Stack.Toolbar.View hidesSharedBackground so iOS 26 glass stays off.
    return (
      <Button
        label="Sign in"
        onPress={onSignIn}
        disabled={!canSignIn}
        accessibilityLabel="Sign in with Google"
        accessibilityHint="Syncs your steps across devices"
      />
    )
  }

  const name = user.displayName || user.email || "your account"
  const confirmSignOut = () =>
    Alert.alert(
      `Signed in as ${name}`,
      hasUnsyncedChanges()
        ? "Some changes haven’t synced yet. Signing out removes them from this device."
        : "Your steps sync to this Google account.",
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
        <Text className="text-callout font-bold text-on-accent">{name.charAt(0).toUpperCase()}</Text>
      </View>
    </Pressable>
  )
}
