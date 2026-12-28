import { describe, expect, test } from "bun:test"

import { API_PATHS, handleApiRequest } from "./router"

function request(path: string, init: RequestInit = {}): Request {
  return new Request(`https://untangle.example${path}`, init)
}

const handlers = {
  "/api/untangle": async () => Response.json({ ok: true }),
}

describe("handleApiRequest", () => {
  test("lists the AI routes and the Firebase session mint", () => {
    expect([...API_PATHS]).toEqual([
      "/api/untangle",
      "/api/unstick-me",
      "/api/breakdown-task",
      "/api/transcribe-audio",
      "/api/firebase-session",
    ])
  })

  test("returns 404 for an unknown API path", async () => {
    const response = await handleApiRequest(request("/api/nope", { method: "POST" }), handlers)
    expect(response.status).toBe(404)
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*")
    expect(await response.json()).toEqual({ error: "Not Found" })
  })

  test("returns 404 for a non-API path", async () => {
    const response = await handleApiRequest(request("/", { method: "GET" }), handlers)
    expect(response.status).toBe(404)
  })

  test("returns 405 for a known path with the wrong method", async () => {
    const response = await handleApiRequest(request("/api/untangle", { method: "GET" }), handlers)
    expect(response.status).toBe(405)
    expect(response.headers.get("Allow")).toBe("POST, OPTIONS")
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*")
  })

  test("returns 204 CORS headers for an OPTIONS preflight", async () => {
    const response = await handleApiRequest(
      request("/api/untangle", {
        method: "OPTIONS",
        headers: {
          Origin: "https://app.example",
          "Access-Control-Request-Method": "POST",
          "Access-Control-Request-Headers": "authorization,content-type",
        },
      }),
      handlers,
    )
    expect(response.status).toBe(204)
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*")
    expect(response.headers.get("Access-Control-Allow-Headers")).toContain("Authorization")
    expect(response.headers.get("Access-Control-Allow-Methods")).toContain("POST")
  })

  test("dispatches POST to the matching handler and adds CORS", async () => {
    const response = await handleApiRequest(request("/api/untangle", { method: "POST" }), handlers)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*")
  })
})
