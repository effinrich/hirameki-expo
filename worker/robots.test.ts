import { describe, expect, test } from "bun:test"

import { ROBOTS_TAG, withRobotsTag } from "./robots"

describe("withRobotsTag", () => {
  test("sets X-Robots-Tag without changing status or body", async () => {
    const response = withRobotsTag(Response.json({ error: "Not Found" }, { status: 404 }))
    expect(response.status).toBe(404)
    expect(response.headers.get("X-Robots-Tag")).toBe(ROBOTS_TAG)
    expect(await response.json()).toEqual({ error: "Not Found" })
  })

  test("keeps existing headers", () => {
    const original = new Response("ok", {
      status: 200,
      headers: { "Access-Control-Allow-Origin": "*" },
    })
    const response = withRobotsTag(original)
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*")
    expect(response.headers.get("X-Robots-Tag")).toBe(ROBOTS_TAG)
  })
})
