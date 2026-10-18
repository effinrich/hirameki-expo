import appConfig from "../app.json"
import firebaseConfig from "../firebase-applet-config.json"
import { asRecord, optionalString } from "../src/shared/utils/unknown"

type GoogleIdTokenAuthRequestConfig = {
  clientId: string
  webClientId: string
  androidClientId: string
  iosClientId: string
}

export class GoogleOAuth {
  static webClientId(): string {
    return firebaseConfig.oAuthClientId
  }

  static androidClientId(): string {
    return firebaseConfig.androidClientId
  }

  static iosClientId(): string {
    return firebaseConfig.iosClientId
  }

  static idTokenAuthRequestConfig(): GoogleIdTokenAuthRequestConfig {
    const webClientId = GoogleOAuth.webClientId()
    return {
      clientId: webClientId,
      webClientId,
      androidClientId: GoogleOAuth.androidClientId(),
      iosClientId: GoogleOAuth.iosClientId(),
    }
  }

  static nativeScheme(): string {
    const expo = asRecord(appConfig.expo)
    const ios = asRecord(expo.ios)
    const android = asRecord(expo.android)
    return optionalString(ios.bundleIdentifier) ?? optionalString(android.package) ?? ""
  }

  /**
   * Redirect URI expo-auth-session's Google provider sends on iOS and Android
   * standalone/bare builds. SDK 52 `Google.ts` uses
   * `makeRedirectUri({ native: "${Application.applicationId}:/oauthredirect" })`
   * and leaves `com.googleusercontent.apps.${guid}:/oauthredirect` commented out.
   * `Application.applicationId` is `app.untangle.adhd` (bundle ID / package).
   */
  static nativeRedirectUri(): string {
    return `${GoogleOAuth.nativeScheme()}:/oauthredirect`
  }
}
