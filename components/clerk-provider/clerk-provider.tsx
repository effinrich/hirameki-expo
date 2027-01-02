import React, { ReactNode } from "react"
import { ClerkProvider as ExpoClerkProvider } from "@clerk/expo"
import { tokenCache } from "@clerk/expo/token-cache"

import { hiraEnvironment, resolveClerkPublishableKey } from "../../src/shared/utils/clerk-config"

interface HiraClerkProviderProps {
  children: ReactNode
}

export function HiraClerkProvider({ children }: HiraClerkProviderProps) {
  const publishableKey = resolveClerkPublishableKey(
    hiraEnvironment(process.env.EXPO_PUBLIC_HIRA_ENV),
    process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY,
  )
  return (
    <ExpoClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      {children}
    </ExpoClerkProvider>
  )
}
