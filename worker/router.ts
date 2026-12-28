import { corsHeaders, withCors } from "./cors"

export type ApiHandler = (request: Request) => Response | Promise<Response>

export const API_PATHS = [
  "/api/untangle",
  "/api/unstick-me",
  "/api/breakdown-task",
  "/api/transcribe-audio",
  "/api/firebase-session",
] as const

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1)
  return pathname
}

export async function handleApiRequest(
  request: Request,
  handlers: Record<string, ApiHandler>,
): Promise<Response> {
  const path = normalizePath(new URL(request.url).pathname)

  if (!path.startsWith("/api/") && path !== "/api") {
    return new Response("Not Found", { status: 404 })
  }

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders() })
  }

  const handler = handlers[path]
  if (!handler) {
    return withCors(Response.json({ error: "Not Found" }, { status: 404 }))
  }

  if (request.method !== "POST") {
    const response = new Response("Method Not Allowed", { status: 405 })
    response.headers.set("Allow", "POST, OPTIONS")
    return withCors(response)
  }

  return withCors(await handler(request))
}
