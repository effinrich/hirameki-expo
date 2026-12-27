export { JSON_BODY_MAX_BYTES } from "../src/shared/consts/ai"
export const TRANSCRIBE_BODY_MAX_BYTES = 10 * 1024 * 1024
export const AI_RATE_LIMIT_MAX = 30
export const AI_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000

export const SIGN_IN_TO_USE_AI = "Sign in to use AI"
export const SIGN_IN_TO_SYNC = "Sign in to sync your account"
export const BODY_TOO_LARGE = "Request body is too large."
export const RATE_LIMITED = "Too many AI requests. Try again in a few minutes."
export const SESSION_RATE_LIMITED = "Too many sign-in attempts. Try again in a few minutes."
