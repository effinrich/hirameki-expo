import Constants from "expo-constants"
import { Platform } from "react-native"

import { auth } from "./firebase"

export type ApiErrorKind = "offline" | "server" | "bad-response" | "sign-in" | "rate-limited"

export const SIGN_IN_TO_USE_AI = "Sign in to use AI"

const FRIENDLY_MESSAGES: Record<ApiErrorKind, string> = {
  offline: "Can't reach Untangle right now. Check your connection and try again.",
  server: "Untangle hit a snag on its side. Try again in a moment.",
  "bad-response": "Untangle got an unexpected reply from the server. Try again in a moment.",
  "sign-in": SIGN_IN_TO_USE_AI,
  "rate-limited": "Too many AI requests. Please wait a few minutes before trying again.",
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number

  constructor(kind: ApiErrorKind, detail: string, status?: number) {
    super(FRIENDLY_MESSAGES[kind])
    this.name = "ApiError"
    this.kind = kind
    this.status = status
    this.cause = detail
  }
}

export function friendlyErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : FRIENDLY_MESSAGES["bad-response"]
}

// Dev builds talk to the Expo dev server's API routes (app/api/*) on the machine running Metro;
// native release builds require EXPO_PUBLIC_API_BASE_URL or app.json extra.apiBaseUrl.
// Web bundles this module too (native screens share its routes) and calls /api on its own origin.
function resolveApiBaseUrl(): string {
  const override = process.env.EXPO_PUBLIC_API_BASE_URL
  if (override) return override.replace(/\/$/, "")

  const hostUri = Constants.expoConfig?.hostUri
  if (__DEV__ && hostUri) return `http://${hostUri.split("/")[0]}`

  const configured = Constants.expoConfig?.extra?.apiBaseUrl
  if (typeof configured === "string" && configured) return configured.replace(/\/$/, "")
  if (!__DEV__ && Platform.OS !== "web") {
    throw new Error("Set EXPO_PUBLIC_API_BASE_URL or app.json extra.apiBaseUrl for release builds.")
  }
  return ""
}

export const API_BASE_URL = resolveApiBaseUrl()

export async function postJson(path: string, body: unknown): Promise<unknown> {
  const user = auth.currentUser
  if (!user) {
    throw new ApiError("sign-in", SIGN_IN_TO_USE_AI, 401)
  }

  let response: Response
  try {
    const token = await user.getIdToken()
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    })
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError("offline", error instanceof Error ? error.message : String(error))
  }

  const contentType = response.headers.get("content-type") ?? ""
  if (!response.ok) {
    if (response.status === 401) {
      throw new ApiError("sign-in", SIGN_IN_TO_USE_AI, 401)
    }
    if (response.status === 429) {
      throw new ApiError("rate-limited", "Too many AI requests", 429)
    }
    throw new ApiError("server", `${path} responded ${response.status}`, response.status)
  }
  if (!contentType.includes("application/json")) {
    throw new ApiError(
      "bad-response",
      `${path} returned ${contentType || "no content-type"} from ${response.url}`,
      response.status,
    )
  }

  try {
    const data: unknown = await response.json()
    return data
  } catch (error) {
    throw new ApiError("bad-response", error instanceof Error ? error.message : String(error))
  }
}
