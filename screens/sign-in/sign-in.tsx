import React, { useCallback, useEffect } from "react"
import { Stack, useRouter } from "expo-router"
import { Image, KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native"

import { AuthOptions } from "../../components/auth-options/auth-options"
import { IconButton } from "../../components/icon-button/icon-button"
import { StatusBanner } from "../../components/status-banner/status-banner"
import { useAppState } from "../../hooks/app-context"
import { X } from "../../theme/icons"

export default function SignInScreen() {
  const router = useRouter()
  const {
    user,
    canSignIn,
    appleSignInAvailable,
    signIn,
    signInWithApple,
    signInError,
    clearSignInError,
  } = useAppState()

  const close = useCallback(() => {
    if (router.canGoBack()) router.back()
    else router.replace("/")
  }, [router])

  const renderHeaderRight = useCallback(
    () => (
      <IconButton
        testID="sign-in-close"
        icon={X}
        accessibilityLabel="Close"
        circular
        onPress={close}
      />
    ),
    [close],
  )

  useEffect(() => {
    if (user) close()
  }, [close, user])

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-canvas"
    >
      <Stack.Screen options={{ title: "Sign in", headerRight: renderHeaderRight }} />
      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 24, paddingBottom: 40, gap: 24 }}
      >
        <View className="items-center gap-3 pt-4">
          <Image
            source={require("../../assets/icon.png")}
            accessibilityIgnoresInvertColors
            accessible={false}
            style={{ width: 64, height: 64, borderRadius: 16 }}
          />
          <Text className="text-title1 font-bold text-text-primary text-center">
            Sign in to Hira
          </Text>
          <Text className="text-body text-text-secondary text-center">
            Sync your steps across devices and unlock AI breakdown. No passwords needed.
          </Text>
        </View>

        {signInError ? (
          <StatusBanner
            tone="info"
            compact
            title="Sign-in didn't work"
            message={signInError}
            actionLabel="Dismiss"
            onAction={clearSignInError}
          />
        ) : null}

        <AuthOptions
          canSignIn={canSignIn}
          appleSignInAvailable={appleSignInAvailable}
          onApple={signInWithApple}
          onGoogle={signIn}
          onGuest={close}
          guestLabel="Keep going as guest"
          onSignedIn={close}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
