import { Platform } from "react-native"
import Constants from "expo-constants"
import firebaseConfig from "../firebase-applet-config.json"
import { logWarn } from "../src/shared/utils/logger"
import { googleSignInBlockerCopy, warnGoogleSignInSetupDetail } from "./google-sign-in-blocker"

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

function currentGoogleSignInBlockerCopy() {
  return googleSignInBlockerCopy({
    isExpoGo,
    platform: Platform.OS,
    hasIosClientId: Boolean(googleIosClientId),
    hasAndroidClientId: Boolean(googleAndroidClientId),
    isDev: __DEV__,
  })
}

/** User-facing blocker copy. Safe to call during render: no console side effects. */
export function googleSignInBlocker(): string | null {
  return currentGoogleSignInBlockerCopy()?.userMessage ?? null
}

/** Env/setup detail for developers. No-op in release builds. */
export function warnGoogleSignInSetup(): void {
  if (!__DEV__) return
  warnGoogleSignInSetupDetail(currentGoogleSignInBlockerCopy()?.setupDetail ?? null, logWarn)
}
