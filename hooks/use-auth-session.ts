import * as Google from "expo-auth-session/providers/google"
import * as WebBrowser from "expo-web-browser"
import { onAuthStateChanged, User } from "firebase/auth"
import { useEffect, useState } from "react"

import { auth, signInWithGoogleCredential, signOutUser } from "../services/firebase"
import {
  googleAndroidClientId,
  googleIosClientId,
  googleNativeRedirectUri,
  googleSignInBlocker,
  googleWebClientId,
  warnGoogleSignInSetup,
} from "./google-oauth"

// Dismiss the auth browser/sheet when the redirect returns into the app.
WebBrowser.maybeCompleteAuthSession()

export function useAuthSession() {
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [signInError, setSignInError] = useState<string | null>(null)

  const nativeRedirectUri = googleNativeRedirectUri()

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    // Platform hooks prefer iosClientId / androidClientId / webClientId; clientId is fallback only.
    webClientId: googleWebClientId,
    iosClientId: googleIosClientId,
    androidClientId: googleAndroidClientId,
    clientId: googleWebClientId,
    // Bypass makeRedirectUri's Expo Go / StoreClient path so Google gets a compliant native URI.
    ...(nativeRedirectUri ? { redirectUri: nativeRedirectUri } : {}),
  })

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setAuthReady(true)
    })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (response?.type !== "success") return
    const { id_token } = response.params
    if (!id_token) return
    signInWithGoogleCredential(id_token).catch(() => {
      setSignInError("Couldn't sign in with Google. You can keep using Hira as a guest.")
    })
  }, [response])

  const signIn = () => {
    setSignInError(null)
    const blocker = googleSignInBlocker()
    if (blocker) {
      warnGoogleSignInSetup()
      setSignInError(blocker)
      return
    }
    promptAsync().catch(() => {
      setSignInError("Couldn't open Google sign-in. Try again in a moment.")
    })
  }

  return {
    user,
    authReady,
    // Keep tappable when blocked so signIn() can surface the Expo Go / missing-client message.
    canSignIn: !!request || !!googleSignInBlocker(),
    signIn,
    signOut: signOutUser,
    signInError,
    clearSignInError: () => setSignInError(null),
  }
}
