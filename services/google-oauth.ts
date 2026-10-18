import appConfig from "../app.json"
import firebaseConfig from "../firebase-applet-config.json"
import { asArray, asRecord } from "../src/shared/utils/unknown"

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
    const schemes = asArray(expo.scheme).filter(
      (entry): entry is string => typeof entry === "string",
    )
    return schemes.find((scheme) => scheme.includes(".")) ?? ""
  }

  /**
   * Registered native Google redirect. SDK 52 `Google.ts` uses
   * `makeRedirectUri({ native: "${Application.applicationId}:/oauthredirect" })`
   * and leaves `com.googleusercontent.apps.${guid}:/oauthredirect` commented out.
   * The OAuth scheme is `app.untangle.adhd` (see `expo.scheme`).
   */
  static nativeRedirectUri(): string {
    return `${GoogleOAuth.nativeScheme()}:/oauthredirect`
  }
}
