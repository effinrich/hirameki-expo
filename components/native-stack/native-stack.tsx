import React from "react"
import { Stack } from "expo-router"
import { View } from "react-native"

import { CompleteUndoHost } from "../complete-undo-host/complete-undo-host"

import { useThemeColors } from "../../hooks/use-theme-colors"

export function NativeStack() {
  const colors = useThemeColors()

  return (
    <View className="flex-1">
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.canvas },
          headerTintColor: colors["text-primary"],
          headerTitleStyle: { fontWeight: "600" },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.canvas },
          animation: "default",
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: "Hira",
            headerLargeTitle: true,
            headerLargeStyle: { backgroundColor: colors.canvas },
            headerLargeTitleShadowVisible: false,
          }}
        />
        <Stack.Screen
          name="onboarding"
          options={{ headerShown: false, gestureEnabled: false, animation: "fade" }}
        />
        <Stack.Screen
          name="focus"
          options={{
            title: "Focus",
            presentation: "modal",
          }}
        />
        <Stack.Screen
          name="unstick"
          options={{
            title: "Get unstuck",
            presentation: "modal",
          }}
        />
        <Stack.Screen
          name="sign-in"
          options={{
            title: "Sign in",
            presentation: "modal",
          }}
        />
      </Stack>
      <CompleteUndoHost />
    </View>
  )
}
