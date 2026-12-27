import { isRecord, optionalString } from "../src/shared/utils/unknown"

export const GOOGLE_SIGN_IN_FAILED =
  "Couldn't sign in with Google. You can keep using Hira as a guest."

export const APPLE_SIGN_IN_FAILED =
  "Couldn't sign in with Apple. You can keep using Hira as a guest."

export const SIGN_IN_UNAVAILABLE = "Sign-in isn't available right now. You can keep using Hira as a guest."

export function isSignInCanceled(error: unknown): boolean {
  if (!isRecord(error)) return false
  const code = String(error.code ?? "")
  if (code === "ERR_REQUEST_CANCELED" || code === "SIGN_IN_CANCELLED" || code === "-5") {
    return true
  }
  const type = optionalString(error.type)
  return type === "cancel" || type === "dismiss"
}
