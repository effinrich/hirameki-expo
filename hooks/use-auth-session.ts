import { useEffect, useRef, useState } from "react"
import { useAuth, useClerk } from "@clerk/expo"
import { useSignInWithApple } from "@clerk/expo/apple"
import { useSignInWithGoogle } from "@clerk/expo/google"
import * as AppleAuthentication from "expo-apple-authentication"
import { User, onAuthStateChanged } from "firebase/auth"
import { Platform } from "react-native"

import { exchangeClerkSession } from "../services/clerk-firebase"
import { auth, signOutFirebase } from "../services/firebase"
import {
  activateClerkSessionThenMint,
  isAppleSignInPlatform,
  remintIfNeeded,
  signOutClerkThenFirebase,
} from "../src/shared/utils/clerk-firebase-session"
import { logError, logWarn } from "../src/shared/utils/logger"
import {
  APPLE_SIGN_IN_FAILED,
  GOOGLE_SIGN_IN_FAILED,
  SIGN_IN_UNAVAILABLE,
  formatSignInError,
  isSignInCanceled,
} from "../src/shared/utils/sign-in-errors"

export function useAuthSession() {
  const { isLoaded, isSignedIn, getToken } = useAuth()
  const clerk = useClerk()
  const { startGoogleAuthenticationFlow } = useSignInWithGoogle()
  const { startAppleAuthenticationFlow } = useSignInWithApple()
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [signInError, setSignInError] = useState<string | null>(null)
  const [appleSignInAvailable, setAppleSignInAvailable] = useState(false)
  const signingOut = useRef(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (next) => {
      setUser(next)
      setAuthReady(true)
    })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (!isAppleSignInPlatform(Platform.OS)) return
    AppleAuthentication.isAvailableAsync()
      .then(setAppleSignInAvailable)
      .catch(() => setAppleSignInAvailable(false))
  }, [])

  useEffect(() => {
    let cancelled = false
    const sync = async () => {
      try {
        await remintIfNeeded({
          clerkLoaded: isLoaded,
          clerkSignedIn: Boolean(isSignedIn),
          hasFirebaseUser: Boolean(user),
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
        if (__DEV__) logWarn("Couldn't exchange Clerk session:", error)
        setSignInError(formatSignInError(SIGN_IN_UNAVAILABLE, error))
      }
    }
    void sync()
    return () => {
      cancelled = true
    }
  }, [isLoaded, isSignedIn, getToken, user])

  const freshToken = async (options?: { skipCache?: boolean }) => {
    const active = clerk.session
    if (active) {
      const fromSession = await active.getToken(options)
      if (fromSession) return fromSession
    }
    return getToken(options)
  }

  const activateClerkSession = async (createdSessionId: string | null, setActive?: unknown) =>
    activateClerkSessionThenMint({
      createdSessionId,
      setActive,
      getToken: freshToken,
      exchange: exchangeClerkSession,
      sessionActive: Boolean(clerk.session),
      signingOut,
    })

  const signIn = () => {
    setSignInError(null)
    startGoogleAuthenticationFlow()
      .then(({ createdSessionId, setActive }) => activateClerkSession(createdSessionId, setActive))
      .catch((error: unknown) => {
        if (isSignInCanceled(error)) return
        if (__DEV__) logWarn("Google sign-in failed:", error)
        setSignInError(formatSignInError(GOOGLE_SIGN_IN_FAILED, error))
      })
  }

  const signInWithApple = () => {
    if (!isAppleSignInPlatform(Platform.OS)) return
    setSignInError(null)
    startAppleAuthenticationFlow()
      .then(({ createdSessionId, setActive }) => activateClerkSession(createdSessionId, setActive))
      .catch((error: unknown) => {
        if (isSignInCanceled(error)) return
        if (__DEV__) logWarn("Apple sign-in failed:", error)
        setSignInError(formatSignInError(APPLE_SIGN_IN_FAILED, error))
      })
  }

  const signOut = async () => {
    try {
      await signOutClerkThenFirebase({
        signingOut,
        clerkSignOut: () => clerk.signOut(),
        firebaseSignOut: signOutFirebase,
      })
    } catch (error) {
      logError("Sign out error:", error)
    }
  }

  return {
    user,
    authReady,
    canSignIn: isLoaded,
    signIn,
    signInWithApple,
    appleSignInAvailable,
    signOut,
    signInError,
    clearSignInError: () => setSignInError(null),
  }
}
