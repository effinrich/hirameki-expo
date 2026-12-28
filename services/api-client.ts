import Constants from "expo-constants"
import { Platform } from "react-native"

import { clerkSessionToken } from "../src/shared/utils/clerk-session-token"

export type ApiErrorKind = "offline" | "server" | "bad-response" | "sign-in" | "rate-limited"

export const SIGN_IN_TO_USE_AI = "Sign in to use AI"

const FRIENDLY_MESSAGES: Record<ApiErrorKind, string> = {
  offline: "Can't reach Hira right now. Check your connection and try again.",
  server: "Hira hit a snag on its side. Try again in a moment.",
  "bad-response": "Hira got an unexpected reply from the server. Try again in a moment.",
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

const API_BASE_URL = resolveApiBaseUrl()

async function readJsonResponse(path: string, response: Response): Promise<unknown> {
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
    return await response.json()
  } catch (error) {
    throw new ApiError("bad-response", error instanceof Error ? error.message : String(error))
  }
}

export async function postClerkBearer(path: string, clerkToken: string): Promise<unknown> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${clerkToken}`,
      },
    })
  } catch (error) {
    throw new ApiError("offline", error instanceof Error ? error.message : String(error))
  }
  return readJsonResponse(path, response)
}

export async function postJson(path: string, body: unknown): Promise<unknown> {
  const token = await clerkSessionToken()
  if (!token) {
    throw new ApiError("sign-in", SIGN_IN_TO_USE_AI, 401)
  }

  let response: Response
  try {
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

  return readJsonResponse(path, response)
}
