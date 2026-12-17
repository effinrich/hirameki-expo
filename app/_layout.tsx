import React from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import * as SplashScreen from "expo-splash-screen"
import { StatusBar } from "expo-status-bar"
import { LogBox } from "react-native"
import { SafeAreaProvider } from "react-native-safe-area-context"

import { AppProvider } from "../components/app-provider/app-provider"
import { NativeStack } from "../components/native-stack/native-stack"
import { ThemeRoot } from "../components/theme-root/theme-root"

import "../global.css"

// RN LogBox is a light system toast; it fights the dark theme and duplicates StatusBanner.
LogBox.ignoreAllLogs(true)
SplashScreen.preventAutoHideAsync().catch(() => {})

const queryClient = new QueryClient()

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <ThemeRoot>
          <StatusBar style="auto" />
          <AppProvider>
            <NativeStack />
          </AppProvider>
        </ThemeRoot>
      </SafeAreaProvider>
    </QueryClientProvider>
  )
}
