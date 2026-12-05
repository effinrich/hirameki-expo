import * as AppleAuthentication from "expo-apple-authentication"
import * as Crypto from "expo-crypto"
import { type OAuthCredential, OAuthProvider } from "firebase/auth"

import { isRecord } from "../src/shared/utils/unknown"

export const APPLE_SIGN_IN_CANCELED = "ERR_REQUEST_CANCELED"

export const APPLE_SIGN_IN_FAILED =
  "Couldn't sign in with Apple. You can keep using Hira as a guest."

export const APPLE_SIGN_IN_MISSING_TOKEN = "Apple sign-in did not return an identity token."

export async function createAppleSignInNonce(): Promise<{ rawNonce: string; hashedNonce: string }> {
  const rawNonce = Crypto.randomUUID()
  const hashedNonce = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    rawNonce,
    {
      encoding: Crypto.CryptoEncoding.HEX,
    },
  )
  return { rawNonce, hashedNonce }
}

export function appleFirebaseCredential(idToken: string, rawNonce: string): OAuthCredential {
  return new OAuthProvider("apple.com").credential({ idToken, rawNonce })
}

export function isAppleSignInCanceled(error: unknown): boolean {
  return isRecord(error) && error.code === APPLE_SIGN_IN_CANCELED
}

export async function requestAppleIdToken(): Promise<{ idToken: string; rawNonce: string }> {
  const { rawNonce, hashedNonce } = await createAppleSignInNonce()
  const apple = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
    nonce: hashedNonce,
  })
  if (!apple.identityToken) {
    throw new Error(APPLE_SIGN_IN_MISSING_TOKEN)
  }
  return { idToken: apple.identityToken, rawNonce }
}
