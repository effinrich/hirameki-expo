import { Platform } from "react-native"
import Constants from "expo-constants"

export type ApiErrorKind = "offline" | "server" | "bad-response"

const FRIENDLY_MESSAGES: Record<ApiErrorKind, string> = {
  offline: "Can't reach Hira right now. Check your connection and try again.",
  server: "Hira hit a snag on its side. Try again in a moment.",
  "bad-response": "Hira got an unexpected reply from the server. Try again in a moment.",
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number

  constructor(kind: ApiErrorKind, detail: string, status?: number) {
    // Rate-limit / overload copy comes from the API `details` field — keep it visible.
    const message =
      status === 429 || status === 503 ? detail : FRIENDLY_MESSAGES[kind]
    super(message)
    this.name = "ApiError"
    this.kind = kind
    this.status = status
    this.cause = detail
  }
}

export function friendlyErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : FRIENDLY_MESSAGES["bad-response"]
}

// Dev builds talk to the Expo dev server's API routes (app/api/*) on the machine running Metro.
// EXPO_PUBLIC_API_BASE_URL is for release / staging only — if it wins in __DEV__, native hits a
// remote that may 401 while local Gemini routes never run (see voice transcription failures).
// Web calls /api on its own origin (empty base).
function resolveApiBaseUrl(): string {
  const hostUri = Constants.expoConfig?.hostUri
  if (__DEV__ && hostUri) return `http://${hostUri.split("/")[0]}`

  const override = process.env.EXPO_PUBLIC_API_BASE_URL
  if (override) return override.replace(/\/$/, "")

  const configured = Constants.expoConfig?.extra?.apiBaseUrl
  if (typeof configured === "string" && configured) return configured.replace(/\/$/, "")
  if (!__DEV__ && Platform.OS !== "web") {
    throw new Error("Set EXPO_PUBLIC_API_BASE_URL or app.json extra.apiBaseUrl for release builds.")
  }
  return ""
}

export const API_BASE_URL = resolveApiBaseUrl()

export async function postJson<T>(path: string, body: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    })
  } catch (error) {
    throw new ApiError("offline", error instanceof Error ? error.message : String(error))
  }

  const contentType = response.headers.get("content-type") ?? ""
  if (!response.ok) {
    let body = ""
    try {
      body = await response.text()
    } catch {
      body = ""
    }
    let details = `${path} responded ${response.status}`
    try {
      const parsed = JSON.parse(body) as { details?: string; error?: string }
      if (parsed.details) details = parsed.details
      else if (parsed.error) details = parsed.error
    } catch {
      /* keep details */
    }
    throw new ApiError("server", details, response.status)
  }
  if (!contentType.includes("application/json")) {
    throw new ApiError(
      "bad-response",
      `${path} returned ${contentType || "no content-type"} from ${response.url}`,
      response.status,
    )
  }

  try {
    return (await response.json()) as T
  } catch (error) {
    throw new ApiError("bad-response", error instanceof Error ? error.message : String(error))
  }
}
