import React, { ReactNode } from "react"
import { ClerkProvider as ExpoClerkProvider } from "@clerk/expo"
import { tokenCache } from "@clerk/expo/token-cache"

interface HiraClerkProviderProps {
  children: ReactNode
}

export function HiraClerkProvider({ children }: HiraClerkProviderProps) {
  const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? ""
  return (
    <ExpoClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      {children}
    </ExpoClerkProvider>
  )
}
