import { useEffect, useRef, useState } from "react"
import { useAuth as useClerkAuth, useClerk } from "@clerk/expo"
import { useSSO } from "@clerk/expo/experimental"
import { User, onAuthStateChanged } from "firebase/auth"

import { friendlySignInError, signOutUser } from "../services/auth"
import { exchangeClerkSession } from "../services/clerk-firebase"
import { auth, testFirestoreConnection } from "../services/firebase"

import {
  activateClerkSessionThenMint,
  remintIfNeeded,
  signOutClerkThenFirebase,
} from "../shared/utils/clerk-firebase-session"
import { logError, logWarn } from "../shared/utils/logger"
import { isSignInCanceled } from "../shared/utils/sign-in-errors"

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
  const signingOut = useRef(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user)
      setAuthLoading(false)
    })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    let cancelled = false
    const sync = async () => {
      try {
        await remintIfNeeded({
          clerkLoaded: isLoaded,
          clerkSignedIn: Boolean(isSignedIn),
          hasFirebaseUser: Boolean(currentUser),
          signingOut,
          getToken: async (options) => {
            if (cancelled || signingOut.current) return null
            return getToken(options)
          },
          exchange: async (token) => {
            if (cancelled || signingOut.current) return
            await exchangeClerkSession(token)
          },
        })
      } catch (error) {
        if (cancelled || signingOut.current) return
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
      const { createdSessionId } = await startSSOFlow({ strategy: "oauth_google" })
      await activateClerkSessionThenMint({
        createdSessionId,
        setActive: clerk.setActive,
        getToken,
        exchange: exchangeClerkSession,
        sessionActive: Boolean(clerk.session),
        signingOut,
      })
    } catch (err) {
      if (isSignInCanceled(err)) return
      logError("Google sign in error:", err)
      setAuthError(friendlySignInError(err))
    }
  }

  const handleSignOut = async () => {
    try {
      await signOutClerkThenFirebase({
        signingOut,
        clerkSignOut: () => clerk.signOut(),
        firebaseSignOut: signOutUser,
      })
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
