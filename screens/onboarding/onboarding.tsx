import React, { useEffect } from "react"
import { useRouter } from "expo-router"
import { Image, KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { StatusBanner } from "../../components/status-banner/status-banner"
import { useAppState } from "../../hooks/app-context"
import { continuousCorner } from "../../theme/styles"

import { OnboardingSignInActions } from "./partials/onboarding-sign-in-actions"

export default function OnboardingScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const {
    user,
    completeOnboarding,
    signIn,
    canSignIn,
    appleSignInAvailable,
    signInWithApple,
    signInError,
    clearSignInError,
  } = useAppState()

  const finish = () => {
    completeOnboarding()
    router.replace("/")
  }

  useEffect(() => {
    if (user) {
      completeOnboarding()
      router.replace("/")
    }
  }, [completeOnboarding, router, user])

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-canvas"
    >
      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "space-between",
          paddingHorizontal: 24,
          paddingTop: Math.max(insets.top, 24) + 56,
          paddingBottom: Math.max(insets.bottom, 24) + 12,
          gap: 32,
        }}
      >
        <View className="items-center gap-3.5">
          <View
            style={continuousCorner}
            className="rounded-3xl border border-emphasis-border overflow-hidden"
          >
            <Image
              source={require("../../assets/icon.png")}
              accessibilityIgnoresInvertColors
              accessible={false}
              style={{ width: 84, height: 84 }}
            />
          </View>
          <Text className="text-title1 font-bold text-text-primary text-center">Hira</Text>
          <Text className="text-body text-text-secondary text-center">
            Tiny steps, spoons, and calm focus.
          </Text>
          <View className="px-3.5 py-1.5 rounded-full bg-surface border border-divider">
            <Text className="text-footnote text-text-tertiary">
              Zero streaks · Zero guilt · Passwordless
            </Text>
          </View>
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

          <OnboardingSignInActions
            canSignIn={canSignIn}
            appleSignInAvailable={appleSignInAvailable}
            onApple={signInWithApple}
            onGoogle={signIn}
            onGuest={finish}
            onSignedIn={finish}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
