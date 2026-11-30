import React from "react"
import { LogBox, Platform } from "react-native"
import { Slot } from "expo-router"
import Head from "expo-router/head"
import { StatusBar } from "expo-status-bar"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import * as SplashScreen from "expo-splash-screen"
import { AppProvider } from "../components/app-provider/app-provider"
import { NativeStack } from "../components/native-stack/native-stack"
import "../global.css"

if (Platform.OS !== "web") {
  // RN LogBox is a light system toast; it fights the dark theme and duplicates StatusBanner.
  LogBox.ignoreAllLogs(true)
  SplashScreen.preventAutoHideAsync().catch(() => {})
}

const queryClient = new QueryClient()

const TITLE = "Hira - ADHD Brain Dump & Micro-Task Planner"
const DESCRIPTION =
  "Turn chaotic thoughts and ADHD brain dumps into short, bite-sized micro-tasks with energy levels, dopamine rewards, and single-task focus radar."

export default function RootLayout() {
  if (Platform.OS === "web") {
    return (
      <>
        <Head>
          <title>{TITLE}</title>
          <meta name="description" content={DESCRIPTION} />
          <meta name="application-name" content="Hira" />
          <meta name="apple-mobile-web-app-title" content="Hira" />
          <meta property="og:title" content={TITLE} />
          <meta property="og:site_name" content="Hira" />
          <meta property="og:description" content={DESCRIPTION} />
          <meta property="og:type" content="website" />
          <meta property="og:image" content="/og-image.png" />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={TITLE} />
          <meta name="twitter:image" content="/og-image.png" />
          <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        </Head>
        <Slot />
      </>
    )
  }

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <AppProvider>
          <NativeStack />
        </AppProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  )
}
