import { describe, expect, test } from "bun:test"

import {
  checkAppJsonSchemes,
  checkClerkPrefix,
  checkIosGoogleScheme,
  checkProductionApiUrl,
  detectKeyTypos,
  findDotlessEnvFiles,
  parseEasEnvList,
  parseEnvFile,
} from "./release-preflight.mjs"

describe("release-preflight helpers", () => {
  test("parseEnvFile handles comments, quotes, and export prefix", () => {
    const parsed = parseEnvFile(`
      # comment
      export FOO="bar"
      BAZ='qux'
      PLAIN=123
    `)
    expect(parsed).toEqual({ FOO: "bar", BAZ: "qux", PLAIN: "123" })
  })

  test("findDotlessEnvFiles flags bare env files but ignores env.eas-simulator", () => {
    expect(findDotlessEnvFiles(["env", "env.local", ".env", "env.eas-simulator", "README.md"])).toEqual([
      "env",
      "env.local",
    ])
  })

  test("detectKeyTypos catches missing _ID and single-char typos", () => {
    const canonical = ["EXPO_PUBLIC_CLERK_GOOGLE_ANDROID_CLIENT_ID", "EXPO_TOKEN"]
    expect(
      detectKeyTypos(["EXPO_PUBLIC_CLERK_GOOGLE_ANDROID_CLIENT", "EXPO_TOKENl", "EXPO_TOKEN"], canonical),
    ).toEqual([
      {
        key: "EXPO_PUBLIC_CLERK_GOOGLE_ANDROID_CLIENT",
        suggestion: "EXPO_PUBLIC_CLERK_GOOGLE_ANDROID_CLIENT_ID",
      },
      { key: "EXPO_TOKENl", suggestion: "EXPO_TOKEN" },
    ])
  })

  test("checkClerkPrefix enforces pk_live_ on production and pk_test_ on preview", () => {
    expect(checkClerkPrefix("production", "pk_live_abc").level).toBe("pass")
    expect(checkClerkPrefix("production", "pk_test_abc").level).toBe("fail")
    expect(checkClerkPrefix("preview", "pk_test_abc").level).toBe("pass")
    expect(checkClerkPrefix("preview", "pk_live_abc").level).toBe("fail")
  })

  test("checkIosGoogleScheme validates exact reversed client ID", () => {
    expect(
      checkIosGoogleScheme(
        "preview",
        "123-abc.apps.googleusercontent.com",
        "com.googleusercontent.apps.123-abc",
      )?.level,
    ).toBe("pass")
    expect(
      checkIosGoogleScheme(
        "preview",
        "123-abc.apps.googleusercontent.com",
        "com.googleusercontent.apps.123-xyz",
      )?.level,
    ).toBe("fail")
  })

  test("checkAppJsonSchemes flags hardcoded CFBundleURLTypes and mismatch", () => {
    expect(checkAppJsonSchemes({ expo: { ios: { infoPlist: {} } } }, "com.googleusercontent.apps.123-abc")[0].level).toBe(
      "pass",
    )
    const findings = checkAppJsonSchemes(
      {
        expo: {
          ios: {
            infoPlist: {
              CFBundleURLTypes: [{ CFBundleURLSchemes: ["com.googleusercontent.apps.123-old"] }],
            },
          },
        },
      },
      "com.googleusercontent.apps.123-abc",
    )
    expect(findings.some((f) => f.level === "warn")).toBe(true)
    expect(findings.some((f) => f.level === "fail")).toBe(true)
  })

  test("checkProductionApiUrl warns when workers.dev pairs with pk_live_", () => {
    const warning = checkProductionApiUrl(
      { build: { production: { env: { EXPO_PUBLIC_API_BASE_URL: "https://x.workers.dev" } } } },
      "pk_live_abc",
    )
    expect(warning?.level).toBe("warn")
  })

  test("parseEasEnvList parses long-format output", () => {
    const parsed = parseEasEnvList(`
Name          EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY
Value         pk_test_123
Visibility    PUBLIC
Environments  preview
`)
    expect(parsed).toEqual([
      {
        name: "EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY",
        value: "pk_test_123",
        visibility: "PUBLIC",
        environments: "preview",
      },
    ])
  })
})
