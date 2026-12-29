import React, { ReactNode, useEffect, useMemo } from "react"
import * as SplashScreen from "expo-splash-screen"
import { View } from "react-native"

import { AppContext } from "../../hooks/app-context"
import { useAppData } from "../../hooks/use-app-data"
import { useAuthSession } from "../../hooks/use-auth-session"
import { useCompleteUndo } from "../../hooks/use-complete-undo"
import { useOnboardingFlag } from "../../hooks/use-onboarding-flag"

import { SPLASH_MAX_MS } from "./consts"

// Holds the native splash until auth, stored data, and the onboarding flag are known.
export function AppProvider({ children }: { children: ReactNode }) {
  const session = useAuthSession()
  const data = useAppData(session.user, session.authReady)
  const onboarding = useOnboardingFlag()
  const completeUndo = useCompleteUndo((task) => data.setCompleted(task.id, false))

  const ready = session.authReady && data.dataReady && onboarding.onboardingComplete !== null

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {})
  }, [ready])

  useEffect(() => {
    const timeout = setTimeout(() => SplashScreen.hideAsync().catch(() => {}), SPLASH_MAX_MS)
    return () => clearTimeout(timeout)
  }, [])

  const value = useMemo(
    () => ({ ...session, ...data, ...onboarding, ...completeUndo }),
    [session, data, onboarding, completeUndo],
  )

  return (
    <AppContext.Provider value={value}>
      {ready ? <View testID="auth-loaded" style={{ width: 0, height: 0 }} /> : null}
      {children}
    </AppContext.Provider>
  )
}
