import React, { useCallback, useEffect } from "react"
import { useRouter } from "expo-router"
import { Image, KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { AuthOptions } from "../../components/auth-options/auth-options"
import { IconButton } from "../../components/icon-button/icon-button"
import { StatusBanner } from "../../components/status-banner/status-banner"
import { useAppState } from "../../hooks/app-context"
import { X } from "../../theme/icons"
import { continuousCorner } from "../../theme/styles"

export default function SignInScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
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

  useEffect(() => {
    if (user) close()
  }, [close, user])

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-canvas"
    >
      <View
        className="flex-row items-center justify-between px-4 pb-2"
        style={{ paddingTop: Platform.OS === "ios" ? 16 : insets.top + 12 }}
      >
        <Text className="text-body font-semibold text-text-secondary" accessibilityRole="header">
          Sign in
        </Text>
        <IconButton
          testID="sign-in-close"
          icon={X}
          circular
          accessibilityLabel="Close"
          onPress={close}
        />
      </View>

      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "space-between",
          paddingHorizontal: 24,
          paddingTop: 24,
          paddingBottom: Math.max(insets.bottom, 24) + 12,
          gap: 24,
        }}
      >
        <View className="items-center gap-3 pt-4">
          <View
            style={continuousCorner}
            className="rounded-2xl border border-emphasis-border overflow-hidden"
          >
            <Image
              source={require("../../assets/icon.png")}
              accessibilityIgnoresInvertColors
              accessible={false}
              style={{ width: 68, height: 68 }}
            />
          </View>
          <Text className="text-title1 font-bold text-text-primary text-center">
            Sign in to Hira
          </Text>
          <Text className="text-subhead text-text-secondary text-center">
            Sync your steps across devices and unlock AI breakdown. No passwords needed.
          </Text>
        </View>

        <View className="gap-4">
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
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
