import { Platform } from "react-native"
import Constants from "expo-constants"
import firebaseConfig from "../firebase-applet-config.json"

/** Web OAuth client from Firebase / Google Cloud (works with Firebase Auth id tokens). */
export const googleWebClientId = firebaseConfig.oAuthClientId

export const googleIosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim() || undefined

export const googleAndroidClientId =
  process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID?.trim() || undefined

/** Expo Go cannot complete Google OAuth: redirects are `exp://…`, which Google rejects. */
export const isExpoGo = Constants.appOwnership === "expo"

/**
 * Google iOS OAuth clients expect redirect
 * `com.googleusercontent.apps.<CLIENT_ID_PREFIX>:/oauthredirect`
 * and that reverse scheme must be listed in app config `scheme`.
 */
export function googleReversedIosScheme(clientId: string): string {
  const prefix = clientId.replace(/\.apps\.googleusercontent\.com$/i, "")
  return `com.googleusercontent.apps.${prefix}`
}

export function googleNativeRedirectUri(): string | undefined {
  if (Platform.OS === "ios" && googleIosClientId) {
    return `${googleReversedIosScheme(googleIosClientId)}:/oauthredirect`
  }
  if (Platform.OS === "android") {
    const packageName =
      Constants.expoConfig?.android?.package ?? "app.gethira.android"
    return `${packageName}:/oauthredirect`
  }
  return undefined
}

export function googleSignInBlocker(): string | null {
  if (isExpoGo) {
    return "Google sign-in isn't available in Expo Go (Google blocks exp:// redirects). Use an iOS development build instead."
  }
  if (Platform.OS === "ios" && !googleIosClientId) {
    return "Missing EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID. Create an iOS OAuth client (bundle app.gethira.ios) and set it before signing in."
  }
  if (Platform.OS === "android" && !googleAndroidClientId) {
    return "Missing EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID. Create an Android OAuth client (package app.gethira.android) and set it before signing in."
  }
  return null
}
