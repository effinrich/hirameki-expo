"use dom"

import { StrictMode, useSyncExternalStore } from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import type { DOMProps } from "expo/dom"

import App from "../src/web-app/app"

import "../src/index.css"

const queryClient = new QueryClient()

interface WebAppProps {
  dom?: DOMProps
}

const subscribeToNothing = () => () => {}

export default function WebApp(_props: WebAppProps) {
  // src/ reads localStorage during render, so it must skip the server render pass.
  const mounted = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  )
  if (!mounted) return null

  return (
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </StrictMode>
  )
}
