import { asArray, asRecord, isRecord, optionalString } from "./unknown"

// Clerk API failures are ClerkAPIResponseError: the outer `code` is always
// "api_response_error" and the reason is in `errors[]`.
function clerkErrorEntries(error: unknown): Record<string, unknown>[] {
  if (!isRecord(error)) return []
  const nested = asArray(error.errors).filter(isRecord)
  return nested.length > 0 ? nested : [asRecord(error)]
}

export function hasClerkErrorCode(error: unknown, code: string): boolean {
  return clerkErrorEntries(error).some((entry) => entry.code === code)
}

export function firstClerkError(error: unknown, fallback: string): string {
  if (hasClerkErrorCode(error, "form_code_incorrect")) {
    return "That code didn't match. Check it and try again."
  }
  if (hasClerkErrorCode(error, "verification_expired")) {
    return "That code expired. Send a fresh one."
  }
  if (hasClerkErrorCode(error, "form_param_format_invalid")) return "Enter a valid email address."
  const [first] = clerkErrorEntries(error)
  return optionalString(first?.longMessage) || optionalString(first?.message) || fallback
}

export function isNotFoundError(error: unknown): boolean {
  return hasClerkErrorCode(error, "form_identifier_not_found")
}
