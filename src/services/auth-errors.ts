import { isSignInCanceled } from "../shared/utils/sign-in-errors"

export function friendlySignInError(err: unknown): string {
  if (isSignInCanceled(err)) return "Google sign-in was cancelled."
  return "Google sign-in was cancelled or failed."
}
