// Browser same-origin calls on app.gethira.app and workers.dev do not need
// CORS. `*` is for native / Expo Go. Do not pin Access-Control-Allow-Origin
// to the Custom Domain — that would break workers.dev and PR previews.
const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
  "Access-Control-Max-Age": "86400",
}

export function corsHeaders(): Headers {
  return new Headers(CORS_HEADERS)
}

export function withCors(response: Response): Response {
  const headers = new Headers(response.headers)
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    headers.set(key, value)
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}
