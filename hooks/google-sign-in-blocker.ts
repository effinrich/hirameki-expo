export const GOOGLE_SIGN_IN_UNAVAILABLE = "Google sign-in isn't available right now."

export const EXPO_GO_SIGN_IN_BLOCKER =
  "Google sign-in isn't available in Expo Go (Google blocks exp:// redirects). Use an iOS development build instead."

export const IOS_CLIENT_SETUP_DETAIL =
  "Missing EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID. Create an iOS OAuth client (bundle app.gethira.ios) and set it before signing in."

export const ANDROID_CLIENT_SETUP_DETAIL =
  "Missing EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID. Create an Android OAuth client (package app.gethira.android) and set it before signing in."

export interface GoogleSignInBlockerCopyInput {
  isExpoGo: boolean
  platform: string
  hasIosClientId: boolean
  hasAndroidClientId: boolean
  isDev: boolean
}

export interface GoogleSignInBlockerCopy {
  userMessage: string
  setupDetail: string | null
}

export function googleSignInBlockerCopy(
  input: GoogleSignInBlockerCopyInput,
): GoogleSignInBlockerCopy | null {
  if (input.isExpoGo) {
    return {
      userMessage: input.isDev ? EXPO_GO_SIGN_IN_BLOCKER : GOOGLE_SIGN_IN_UNAVAILABLE,
      setupDetail: null,
    }
  }
  if (input.platform === "ios" && !input.hasIosClientId) {
    return {
      userMessage: GOOGLE_SIGN_IN_UNAVAILABLE,
      setupDetail: input.isDev ? IOS_CLIENT_SETUP_DETAIL : null,
    }
  }
  if (input.platform === "android" && !input.hasAndroidClientId) {
    return {
      userMessage: GOOGLE_SIGN_IN_UNAVAILABLE,
      setupDetail: input.isDev ? ANDROID_CLIENT_SETUP_DETAIL : null,
    }
  }
  return null
}

export function warnGoogleSignInSetupDetail(
  setupDetail: string | null,
  warn: (message: string) => void,
): void {
  if (!setupDetail) return
  warn(setupDetail)
}
