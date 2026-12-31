import { afterEach, beforeEach, describe, expect, test } from "bun:test"

import { POST } from "../app/api/firebase-session+api"

import { clerkAuthorizedParties, clerkIssuer, clerkJwksUrl } from "./secrets"

const NAMES = [
  "HIRA_ENV",
  "CLERK_ISSUER",
  "CLERK_JWKS_URL",
  "CLERK_AUTHORIZED_PARTIES",
  "FIREBASE_SERVICE_ACCOUNT_CLIENT_EMAIL",
  "FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY",
]
const saved = new Map<string, string | undefined>()

function junkTokenRequest() {
  return new Request("https://app.gethira.app/api/firebase-session", {
    method: "POST",
    headers: { Authorization: "Bearer deploy-probe" },
  })
}

beforeEach(() => {
  for (const name of NAMES) {
    saved.set(name, process.env[name])
    delete process.env[name]
  }
})

afterEach(() => {
  for (const name of NAMES) {
    const value = saved.get(name)
    if (value === undefined) delete process.env[name]
    else process.env[name] = value
  }
})

describe("Worker Clerk settings", () => {
  test("production needs no CLERK_* secrets and ignores stale ones", () => {
    process.env.HIRA_ENV = "production"
    process.env.CLERK_ISSUER = "https://stale.clerk.accounts.dev"
    process.env.CLERK_JWKS_URL = "https://stale.clerk.accounts.dev/.well-known/jwks.json"
    expect(clerkIssuer()).toBe("https://clerk.gethira.app")
    expect(clerkJwksUrl()).toBe("https://clerk.gethira.app/.well-known/jwks.json")
    expect(clerkAuthorizedParties()).toEqual(["https://app.gethira.app"])
  })

  test("a junk token gets 401 once production is fully configured", async () => {
    process.env.HIRA_ENV = "production"
    process.env.FIREBASE_SERVICE_ACCOUNT_CLIENT_EMAIL = "sa@example.com"
    process.env.FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY = "key"
    expect((await POST(junkTokenRequest())).status).toBe(401)
  })

  test("a junk token gets 503 while a Firebase secret is missing", async () => {
    process.env.HIRA_ENV = "production"
    expect((await POST(junkTokenRequest())).status).toBe(503)
  })
})
