import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

import { asArray, asRecord, isRecord, optionalString } from "./src/shared/utils/unknown"

const root = process.cwd()

function readJson(path: string): unknown {
  const value: unknown = JSON.parse(readFileSync(join(root, path), "utf8"))
  return value
}

function pluginName(plugin: unknown): string {
  if (typeof plugin === "string") return plugin
  if (Array.isArray(plugin) && typeof plugin[0] === "string") return plugin[0]
  return ""
}

const appConfig = asRecord(readJson("app.json"))
const expo = asRecord(appConfig.expo)
const ios = asRecord(expo.ios)
const android = asRecord(expo.android)
const extra = asRecord(expo.extra)
const eas = asRecord(extra.eas)
const infoPlist = asRecord(ios.infoPlist)

const easConfig = asRecord(readJson("eas.json"))
const easCli = asRecord(easConfig.cli)
const build = asRecord(easConfig.build)
const submit = asRecord(easConfig.submit)
const development = asRecord(build.development)
const preview = asRecord(build.preview)
const production = asRecord(build.production)
const previewSimulator = asRecord(build["preview-simulator"])
const previewIos = asRecord(previewSimulator.ios)
const workerApiBaseUrl = "https://untangle.effinrich-e13.workers.dev"

describe("native app config", () => {
  test("follows the system light/dark appearance", () => {
    expect(expo.userInterfaceStyle).toBe("automatic")
  })

  test("pins the iOS bundle identifier and Android package", () => {
    expect(ios.bundleIdentifier).toBe("app.gethira.ios")
    expect(android.package).toBe("app.gethira.android")
  })

  test("registers the URL schemes Clerk SSO and deep links use", () => {
    const schemes = asArray(expo.scheme)
    expect(schemes[0]).toBe("hira")
    expect(schemes).toContain("untangle")
    expect(schemes).toContain("app.untangle.adhd")

    expect(infoPlist.CFBundleURLTypes).toBeUndefined()
    const resolved = asRecord(asRecord(require("./app.config.js")).expo)
    const resolvedSchemes = asArray(resolved.scheme)
    expect(resolvedSchemes).toContain("hira")
    expect(resolvedSchemes).toContain("untangle")
    expect(resolvedSchemes).toContain("app.untangle.adhd")
    expect(resolvedSchemes).toContain("app.gethira.ios")
    expect(resolvedSchemes).toContain("app.gethira.android")

    const oauthFilter = asArray(android.intentFilters).find((entry) => {
      const filter = asRecord(entry)
      const data = asArray(filter.data)
      return data.some((item) => asRecord(item).scheme === "app.untangle.adhd")
    })
    expect(oauthFilter).toBeDefined()
    const filter = asRecord(oauthFilter)
    expect(filter.action).toBe("VIEW")
    expect(asArray(filter.category)).toEqual(["BROWSABLE", "DEFAULT"])
  })

  test("locks Clerk Expo plugins and Google extra keys", () => {
    expect(asArray(expo.plugins).some((entry) => pluginName(entry) === "@clerk/expo")).toBe(true)
    expect(
      asArray(expo.plugins).some((entry) => pluginName(entry) === "@clerk/expo-google-signin"),
    ).toBe(true)
    const overlay = readFileSync(join(root, "app.config.js"), "utf8")
    expect(overlay).toContain("EXPO_PUBLIC_CLERK_GOOGLE_WEB_CLIENT_ID")
    expect(overlay).toContain("EXPO_PUBLIC_CLERK_GOOGLE_IOS_CLIENT_ID")
    expect(overlay).toContain("EXPO_PUBLIC_CLERK_GOOGLE_ANDROID_CLIENT_ID")
    expect(overlay).toContain("EXPO_PUBLIC_CLERK_GOOGLE_IOS_URL_SCHEME")
  })

  test("eas.json defines development and preview profiles for EAS Build", () => {
    expect(development).not.toEqual({})
    expect(preview).not.toEqual({})
    expect(development.distribution).toBe("internal")
    expect(preview.distribution).toBe("internal")
    expect(asRecord(preview.android).buildType).toBe("apk")
    expect(production.android).toBeUndefined()
  })

  test("preview and production pin EAS environments and the Worker API URL", () => {
    expect(preview.environment).toBe("preview")
    expect(production.environment).toBe("production")
    expect(asRecord(preview.env).EXPO_PUBLIC_API_BASE_URL).toBe(workerApiBaseUrl)
    expect(asRecord(production.env).EXPO_PUBLIC_API_BASE_URL).toBe(workerApiBaseUrl)
  })

  test("preview-simulator embeds JS for iOS Simulator via the preview env, with Bun/Node pins", () => {
    expect(previewSimulator.extends).toBe("preview")
    expect(previewSimulator.bun).toBe("1.4.2")
    expect(previewSimulator.node).toBe("22.14.0")
    expect(previewSimulator.environment).toBe("preview")
    expect(previewIos.simulator).toBe(true)
    expect(previewIos.buildConfiguration).not.toBe("Debug")
    expect(previewSimulator.developmentClient).not.toBe(true)
    expect(previewSimulator.env).toBeUndefined()
    expect(asRecord(preview.env).EXPO_PUBLIC_API_BASE_URL).toBe(workerApiBaseUrl)
  })

  test("EAS project id matches the Expo project created by eas init", () => {
    expect(eas.projectId).toBe("aadbbbca-4f32-452e-a2ac-5433e9d6be1f")
  })

  test("production builds take the version from EAS and submit to the Hira App Store app", () => {
    expect(easCli.appVersionSource).toBe("remote")
    expect(production.autoIncrement).toBe(true)
    expect(asRecord(asRecord(submit.production).ios).ascAppId).toBe("6842955530")
  })

  test("enables Sign in with Apple on iOS via usesAppleSignIn and the config plugin", () => {
    expect(ios.usesAppleSignIn).toBe(true)
    expect(
      asArray(expo.plugins).some((entry) => pluginName(entry) === "expo-apple-authentication"),
    ).toBe(true)
    expect(android.usesAppleSignIn).toBeUndefined()
  })

  test("registers expo-audio with mic usage strings", () => {
    const plugin = asArray(expo.plugins).find((entry) => pluginName(entry) === "expo-audio")
    expect(Array.isArray(plugin)).toBe(true)
    if (!Array.isArray(plugin)) throw new Error("expected plugin config array")
    const config = plugin[1]
    expect(isRecord(config)).toBe(true)
    if (!isRecord(config)) throw new Error("expected plugin options")
    expect(optionalString(config.microphonePermission)).toMatch(/microphone|record/i)
    expect(optionalString(infoPlist.NSMicrophoneUsageDescription)).toMatch(/microphone/i)
    expect(optionalString(infoPlist.NSSpeechRecognitionUsageDescription)).toMatch(
      /speech recognition/i,
    )
    expect(optionalString(infoPlist.NSPhotoLibraryUsageDescription)).toMatch(
      /doesn't access your photos/i,
    )
    expect(infoPlist.NSPhotoLibraryAddUsageDescription).toBeUndefined()
    expect(infoPlist.NSCameraUsageDescription).toBeUndefined()
    expect(asArray(android.permissions)).toContain("RECORD_AUDIO")
  })
})

describe("Clerk environment wiring", () => {
  test("every release path names its environment", () => {
    expect(asRecord(preview.env).EXPO_PUBLIC_HIRA_ENV).toBe("development")
    expect(asRecord(production.env).EXPO_PUBLIC_HIRA_ENV).toBe("production")
    const ota = readFileSync(join(root, ".github/workflows/release-please.yml"), "utf8")
    expect(ota).toContain("EXPO_PUBLIC_HIRA_ENV: production")
  })
})
