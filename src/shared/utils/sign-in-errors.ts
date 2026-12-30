import { isRecord, optionalString } from "./unknown"

export const GOOGLE_SIGN_IN_FAILED =
  "Couldn't sign in with Google. You can keep using Hira as a guest."

export const APPLE_SIGN_IN_FAILED =
  "Couldn't sign in with Apple. You can keep using Hira as a guest."

export const SIGN_IN_UNAVAILABLE =
  "Sign-in isn't available right now. You can keep using Hira as a guest."

export function isSignInCanceled(error: unknown): boolean {
  if (!isRecord(error)) return false
  const code = String(error.code ?? "")
  if (code === "ERR_REQUEST_CANCELED" || code === "SIGN_IN_CANCELLED" || code === "-5") {
    return true
  }
  const type = optionalString(error.type)
  return type === "cancel" || type === "dismiss"
}

function firstClerkCode(error: Record<string, unknown>): string | null {
  if (!Array.isArray(error.errors) || error.errors.length === 0) return null
  const first = error.errors[0]
  if (!isRecord(first)) return null
  return optionalString(first.code) ?? optionalString(first.message) ?? null
}

export function signInErrorDetail(error: unknown): string | null {
  if (isRecord(error)) {
    const clerkCode = firstClerkCode(error)
    if (clerkCode) return clerkCode.slice(0, 80)
    if (typeof error.status === "number") {
      const kind = optionalString(error.kind)
      return kind ? `${kind}:${error.status}` : `http:${error.status}`
    }
    const code = optionalString(error.code)
    if (code) return code.slice(0, 80)
    const message = optionalString(error.message)
    if (message) return message.slice(0, 80)
  }
  if (error instanceof Error && error.message) return error.message.slice(0, 80)
  return null
}

export function formatSignInError(base: string, error: unknown): string {
  const detail = signInErrorDetail(error)
  if (!detail || detail.includes("EXPO_PUBLIC_")) return base
  return `${base} [${detail}]`
}
