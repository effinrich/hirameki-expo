import { Stack } from "expo-router"
import { User as FirebaseUser } from "firebase/auth"
import React from "react"
import { Alert, Keyboard, Pressable, Text, View } from "react-native"

import { HeaderToolbarButton } from "../../../components/header-toolbar-button/header-toolbar-button"
import { User } from "../../../theme/icons"

interface MainAccountButtonProps {
  user: FirebaseUser | null
  onPromptSignIn: () => void
  onSignOut: () => Promise<void>
  hasUnsyncedChanges: () => boolean
}

export function MainAccountButton({
  user,
  onPromptSignIn,
  onSignOut,
  hasUnsyncedChanges,
}: MainAccountButtonProps) {
  if (!user) {
    return (
      <HeaderToolbarButton
        iosIcon="person.crop.circle"
        icon={User}
        accessibilityLabel="Sign in"
        accessibilityHint="Shows Apple and Google sign-in in the composer"
        onPress={() => {
          Keyboard.dismiss()
          onPromptSignIn()
        }}
      />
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
    <Stack.Toolbar placement="right">
      <Stack.Toolbar.View hidesSharedBackground>
        <Pressable
          onPress={confirmSignOut}
          accessibilityRole="button"
          accessibilityLabel={`Account, signed in as ${name}`}
          hitSlop={8}
          className="min-h-touch min-w-touch items-center justify-center active:opacity-70"
        >
          <View className="w-9 h-9 rounded-full bg-accent items-center justify-center">
            <Text className="text-body font-semibold text-on-accent">
              {name.charAt(0).toUpperCase()}
            </Text>
          </View>
        </Pressable>
      </Stack.Toolbar.View>
    </Stack.Toolbar>
  )
}
