const UNAUTHORIZED_DOMAIN =
  "This site isn't approved for Google sign-in yet. Add localhost and the production domain under Firebase Authentication → Settings → Authorized domains."

export function friendlySignInError(err: unknown): string {
  const code = typeof err === "object" && err && "code" in err ? String(err.code) : ""
  const message = err instanceof Error ? err.message : ""
  if (code === "auth/unauthorized-domain" || message.includes("auth/unauthorized-domain")) {
    return UNAUTHORIZED_DOMAIN
  }
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
    return "Google sign-in was cancelled."
  }
  return "Google sign-in was cancelled or failed."
}
