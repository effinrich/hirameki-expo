import { useEffect, useState } from "react"
import { useAuth as useClerkAuth, useClerk } from "@clerk/expo"
import { useSSO } from "@clerk/expo/experimental"
import { User, onAuthStateChanged } from "firebase/auth"

import { isSignInCanceled } from "../../services/sign-in-errors"
import { friendlySignInError, signOutUser } from "../services/auth"
import { exchangeClerkSession } from "../services/clerk-firebase"
import { auth, testFirestoreConnection } from "../services/firebase"
import { logError, logWarn } from "../shared/utils/logger"

export function useFirestoreConnectionTest() {
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    void testFirestoreConnection()
      .then((isConnected) => {
        setConnected(isConnected)
      })
      .catch((err) => logError("Firestore connection test failed:", err))
  }, [])

  return connected
}

export function useAuth() {
  const { isLoaded, isSignedIn, getToken } = useClerkAuth()
  const clerk = useClerk()
  const { startSSOFlow } = useSSO()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user)
      setAuthLoading(false)
    })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (!isLoaded || !isSignedIn || currentUser) return
    let cancelled = false
    const sync = async () => {
      try {
        const token = await getToken()
        if (!token || cancelled) return
        await exchangeClerkSession(token)
      } catch (error) {
        if (cancelled) return
        logWarn("Couldn't exchange Clerk session:", error)
        setAuthError(friendlySignInError(error))
      }
    }
    void sync()
    return () => {
      cancelled = true
    }
  }, [isLoaded, isSignedIn, getToken, currentUser])

  const handleGoogleSignIn = async () => {
    setAuthError(null)
    try {
      await startSSOFlow({ strategy: "oauth_google" })
      const token = await getToken()
      if (token) await exchangeClerkSession(token)
    } catch (err) {
      if (isSignInCanceled(err)) return
      logError("Google sign in error:", err)
      setAuthError(friendlySignInError(err))
    }
  }

  const handleSignOut = async () => {
    try {
      await clerk.signOut()
      await signOutUser()
    } catch (err) {
      logError("Sign out error:", err)
    }
  }

  return {
    currentUser,
    authLoading: authLoading || !isLoaded,
    authError,
    dismissAuthError: () => setAuthError(null),
    handleGoogleSignIn,
    handleSignOut,
  }
}
