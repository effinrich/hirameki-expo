import { describe, expect, test } from "bun:test"

import worker from "./index"
import { ROBOTS_TAG } from "./robots"
import type { WorkerEnv } from "./types"

function request(path: string, init: RequestInit = {}): Request {
  return new Request(`https://untangle.example${path}`, init)
}

function env(assets?: WorkerEnv["ASSETS"]): WorkerEnv {
  return {
    RATE_LIMIT: {
      idFromName: (name: string) => name,
      get: () => ({
        fetch: async () => Response.json({ allowed: true }),
      }),
    },
    ASSETS: assets,
  }
}

const assets: NonNullable<WorkerEnv["ASSETS"]> = {
  fetch: async (input) => {
    const path = new URL(input.url).pathname
    if (path === "/" || path === "/focus") {
      return new Response("<html>ok</html>", {
        status: 200,
        headers: { "X-Robots-Tag": ROBOTS_TAG },
      })
    }
    return new Response("Not Found", {
      status: 404,
      headers: { "X-Robots-Tag": ROBOTS_TAG },
    })
  },
}

describe("worker fetch", () => {
  test("returns 200 for a known prerendered route", async () => {
    const response = await worker.fetch(request("/focus"), env(assets))
    expect(response.status).toBe(200)
    expect(await response.text()).toContain("ok")
  })

  test("returns 404 for an unknown path", async () => {
    const response = await worker.fetch(request("/does-not-exist"), env(assets))
    expect(response.status).toBe(404)
  })

  test("sets X-Robots-Tag on a worker-generated 404", async () => {
    const response = await worker.fetch(request("/does-not-exist"), env())
    expect(response.status).toBe(404)
    expect(response.headers.get("X-Robots-Tag")).toBe(ROBOTS_TAG)
  })

  test("sets X-Robots-Tag on /api/* responses", async () => {
    const response = await worker.fetch(request("/api/untangle", { method: "POST" }), env(assets))
    expect(response.status).toBe(401)
    expect(response.headers.get("X-Robots-Tag")).toBe(ROBOTS_TAG)
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*")
  })
})
