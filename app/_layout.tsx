import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Slot } from "expo-router"
import Head from "expo-router/head"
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

const TITLE = "Hira"
const DESCRIPTION =
  "Turn chaotic thoughts and ADHD brain dumps into short, bite-sized steps with energy levels, dopamine rewards, and one-thing-at-a-time focus."

export default function RootLayout() {
  if (Platform.OS === "web") {
    return (
      <>
        <Head>
          <title>{TITLE}</title>
          <meta name="description" content={DESCRIPTION} />
          <link rel="icon" type="image/png" href="/favicon.png" />
          <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
          <meta name="application-name" content="Hira" />
          <meta name="apple-mobile-web-app-title" content="Hira" />
          <meta name="theme-color" content="#0a0a0a" />
          <meta property="og:site_name" content="Hira" />
          <meta property="og:title" content={TITLE} />
          <meta name="twitter:title" content={TITLE} />
          <meta property="og:description" content={DESCRIPTION} />
          <meta property="og:type" content="website" />
          <meta property="og:image" content="/og-image.png" />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={TITLE} />
          <meta name="twitter:image" content="/og-image.png" />
        </Head>
        <Slot />
      </>
    )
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
