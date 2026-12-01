import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Slot } from "expo-router"
import * as SplashScreen from "expo-splash-screen"
import React from "react"
import { Platform, StatusBar } from "react-native"
import { SafeAreaProvider } from "react-native-safe-area-context"

import { AppProvider } from "../components/app-provider/app-provider"
import { NativeStack } from "../components/native-stack/native-stack"

import "../global.css"

export { RouteErrorBoundary as ErrorBoundary } from "../components/route-error-boundary/route-error-boundary"

if (Platform.OS !== "web") SplashScreen.preventAutoHideAsync().catch(() => {})

const queryClient = new QueryClient()

export default function RootLayout() {
  if (Platform.OS === "web") {
    return <Slot />
  }

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" />
        <AppProvider>
          <NativeStack />
        </AppProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  )
}
