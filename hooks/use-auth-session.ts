import { useEffect, useState } from "react"
import { useAuth, useClerk } from "@clerk/expo"
import { useSignInWithApple } from "@clerk/expo/apple"
import { useSignInWithGoogle } from "@clerk/expo/google"
import * as AppleAuthentication from "expo-apple-authentication"
import { User, onAuthStateChanged } from "firebase/auth"
import { Platform } from "react-native"

import { exchangeClerkSession } from "../services/clerk-firebase"
import { auth, signOutFirebase } from "../services/firebase"
import {
  APPLE_SIGN_IN_FAILED,
  GOOGLE_SIGN_IN_FAILED,
  SIGN_IN_UNAVAILABLE,
  isSignInCanceled,
} from "../services/sign-in-errors"
import { logWarn } from "../src/shared/utils/logger"

export function useAuthSession() {
  const { isLoaded, isSignedIn, getToken } = useAuth()
  const clerk = useClerk()
  const { startGoogleAuthenticationFlow } = useSignInWithGoogle()
  const { startAppleAuthenticationFlow } = useSignInWithApple()
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [signInError, setSignInError] = useState<string | null>(null)
  const [appleSignInAvailable, setAppleSignInAvailable] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (next) => {
      setUser(next)
      setAuthReady(true)
    })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (Platform.OS !== "ios") return
    AppleAuthentication.isAvailableAsync()
      .then(setAppleSignInAvailable)
      .catch(() => setAppleSignInAvailable(false))
  }, [])

  useEffect(() => {
    if (!isLoaded || !isSignedIn || user) return
    let cancelled = false
    const sync = async () => {
      try {
        const token = await getToken()
        if (!token || cancelled) return
        await exchangeClerkSession(token)
      } catch (error) {
        if (cancelled) return
        if (__DEV__) logWarn("Couldn't exchange Clerk session:", error)
        setSignInError(SIGN_IN_UNAVAILABLE)
      }
    }
    void sync()
    return () => {
      cancelled = true
    }
  }, [isLoaded, isSignedIn, getToken, user])

  const activateClerkSession = async (createdSessionId: string | null, setActive?: unknown) => {
    if (!createdSessionId) return false
    if (typeof setActive === "function") {
      await setActive({ session: createdSessionId })
    }
    const token = await getToken()
    if (!token) throw new Error("Clerk session did not return a token")
    await exchangeClerkSession(token)
    return true
  }

  const signIn = () => {
    setSignInError(null)
    startGoogleAuthenticationFlow()
      .then(({ createdSessionId, setActive }) => activateClerkSession(createdSessionId, setActive))
      .catch((error: unknown) => {
        if (isSignInCanceled(error)) return
        if (__DEV__) logWarn("Google sign-in failed:", error)
        setSignInError(GOOGLE_SIGN_IN_FAILED)
      })
  }

  const signInWithApple = () => {
    if (Platform.OS !== "ios") return
    setSignInError(null)
    startAppleAuthenticationFlow()
      .then(({ createdSessionId, setActive }) => activateClerkSession(createdSessionId, setActive))
      .catch((error: unknown) => {
        if (isSignInCanceled(error)) return
        if (__DEV__) logWarn("Apple sign-in failed:", error)
        setSignInError(APPLE_SIGN_IN_FAILED)
      })
  }

  const signOut = async () => {
    await clerk.signOut()
    await signOutFirebase()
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
