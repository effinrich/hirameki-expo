"use dom"

import { StrictMode, useSyncExternalStore } from "react"
import { ClerkProvider } from "@clerk/expo"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import type { DOMProps } from "expo/dom"

import {
  hiraEnvironmentForHost,
  resolveClerkPublishableKey,
} from "../src/shared/utils/clerk-config"
import App from "../src/web-app/app"

import "../src/index.css"

const queryClient = new QueryClient()

interface WebAppProps {
  dom?: DOMProps
}

const subscribe = () => () => {}
const clientMounted = () => true
const serverMounted = () => false

export default function WebApp(_props: WebAppProps) {
  const mounted = useSyncExternalStore(subscribe, clientMounted, serverMounted)
  if (!mounted) return null

  const publishableKey = resolveClerkPublishableKey(
    hiraEnvironmentForHost(window.location.hostname),
    process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY,
  )

  return (
    <StrictMode>
      <ClerkProvider publishableKey={publishableKey}>
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      </ClerkProvider>
    </StrictMode>
  )
}
