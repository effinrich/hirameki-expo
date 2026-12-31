import { describe, expect, test } from "bun:test"

import {
  clerkIssuerFromKey,
  clerkSettings,
  hiraEnvironment,
  hiraEnvironmentForHost,
  resolveClerkPublishableKey,
} from "./clerk-config"

const blank = { publishableKey: "", authorizedParties: [] }

describe("clerk public config", () => {
  test("ships a production key for clerk.gethira.app", () => {
    const { publishableKey, authorizedParties } = clerkSettings("production")
    expect(publishableKey).toStartWith("pk_live_")
    expect(clerkIssuerFromKey(publishableKey)).toBe("https://clerk.gethira.app")
    expect(authorizedParties).toContain("https://app.gethira.app")
  })

  test("never ships a live key for development", () => {
    expect(clerkSettings("development").publishableKey).not.toStartWith("pk_live_")
  })

  test("only the exact value selects production", () => {
    expect(hiraEnvironment("production")).toBe("production")
    expect(hiraEnvironment("preview")).toBe("development")
    expect(hiraEnvironment(undefined)).toBe("development")
  })

  test("web picks the environment from the hostname", () => {
    expect(hiraEnvironmentForHost("app.gethira.app")).toBe("production")
    expect(hiraEnvironmentForHost("staging-untangle.effinrich-e13.workers.dev")).toBe("development")
    expect(hiraEnvironmentForHost("evilgethira.app")).toBe("development")
  })

  test("the file wins, a variable fills a blank, and neither leaves guest mode usable", () => {
    const config = { production: { ...blank, publishableKey: "pk_file" }, development: blank }
    expect(resolveClerkPublishableKey("production", "pk_env", config)).toBe("pk_file")
    expect(resolveClerkPublishableKey("development", "pk_env", config)).toBe("pk_env")
    expect(resolveClerkPublishableKey("development", "", config)).toBe("")
  })

  test("rejects keys it cannot decode", () => {
    expect(clerkIssuerFromKey("")).toBeNull()
    expect(clerkIssuerFromKey("pk_live_!!!")).toBeNull()
  })
})
