import { User } from "firebase/auth"
import { useEffect, useState } from "react"

import { friendlySignInError, signInWithGoogle, signOutUser } from "../services/auth"
import { auth, testFirestoreConnection } from "../services/firebase"
import { resolveWebOrigin } from "../services/web-origin"
import { logError } from "../shared/utils/logger"

async function handleSignOut() {
  try {
    await signOutUser()
  } catch (err) {
    logError("Sign out error:", err)
  }
}

// Test Firestore connection on boot (required by Firebase integration skill)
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
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user)
      setAuthLoading(false)
    })
    return () => unsubscribe()
  }, [])

  const handleGoogleSignIn = async () => {
    setAuthError(null)
    try {
      await signInWithGoogle()
    } catch (err) {
      logError("Google sign in error:", err)
      setAuthError(friendlySignInError(err, resolveWebOrigin()))
    }
  }

  return {
    currentUser,
    authLoading,
    authError,
    dismissAuthError: () => setAuthError(null),
    handleGoogleSignIn,
    handleSignOut,
  }
}
