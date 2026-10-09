import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const root = process.cwd()

const appConfig = JSON.parse(readFileSync(join(root, "app.json"), "utf8")) as {
  expo: {
    ios?: {
      bundleIdentifier?: string
      infoPlist?: Record<string, string>
    }
    android?: { package?: string; permissions?: string[] }
    extra?: { eas?: { projectId?: string } }
    plugins?: Array<string | [string, Record<string, unknown>]>
  }
}

function pluginName(plugin: string | [string, Record<string, unknown>]): string {
  return typeof plugin === "string" ? plugin : plugin[0]
}

type EasBuildProfile = {
  bun?: string
  node?: string
  developmentClient?: boolean
  distribution?: string
  env?: Record<string, string>
}

const easConfig = JSON.parse(readFileSync(join(root, "eas.json"), "utf8")) as {
  build?: Record<string, EasBuildProfile>
}

const bunLockHead = readFileSync(join(root, "bun.lock"), "utf8").slice(0, 80)

describe("native app config", () => {
  test("reuses the existing iOS bundle identifier and Android package", () => {
    expect(appConfig.expo.ios?.bundleIdentifier).toBe("com.untangle.adhd")
    expect(appConfig.expo.android?.package).toBe("com.untangle.adhd")
  })

  test("eas.json defines development and preview profiles for EAS Build", () => {
    expect(easConfig.build?.development).toBeDefined()
    expect(easConfig.build?.preview).toBeDefined()
    expect(easConfig.build?.development?.distribution).toBe("internal")
    expect(easConfig.build?.preview?.distribution).toBe("internal")
  })

  test("EAS profiles pin Bun 1.4.2 so SDK 52 images can read bun.lock lockfileVersion 2", () => {
    expect(bunLockHead).toMatch(/"lockfileVersion":\s*2/)
    for (const name of ["development", "preview", "production"] as const) {
      expect(easConfig.build?.[name]?.bun).toBe("1.4.2")
      expect(easConfig.build?.[name]?.node).toBe("22.14.0")
    }
  })

  test("EXPO_PUBLIC_API_BASE_URL lives in the Expo dashboard, not eas.json", () => {
    for (const name of ["development", "preview", "production"] as const) {
      expect(easConfig.build?.[name]?.env?.EXPO_PUBLIC_API_BASE_URL).toBeUndefined()
    }
    expect(JSON.stringify(appConfig.expo.extra ?? {})).not.toMatch(/apiBaseUrl/)
  })

  test("EAS project id matches the Expo project created by eas init", () => {
    expect(appConfig.expo.extra?.eas?.projectId).toBe("aadbbbca-4f32-452e-a2ac-5433e9d6be1f")
  })

  test("registers expo-speech-recognition with mic and speech-recognition usage strings", () => {
    const plugin = appConfig.expo.plugins?.find(
      (entry) => pluginName(entry) === "expo-speech-recognition",
    )
    expect(Array.isArray(plugin)).toBe(true)
    const config = (plugin as [string, Record<string, string>])[1]
    expect(config.microphonePermission).toMatch(/microphone/i)
    expect(config.speechRecognitionPermission).toMatch(/speech recognition/i)
    expect(appConfig.expo.ios?.infoPlist?.NSMicrophoneUsageDescription).toMatch(/microphone/i)
    expect(appConfig.expo.ios?.infoPlist?.NSSpeechRecognitionUsageDescription).toMatch(
      /speech recognition/i,
    )
    expect(appConfig.expo.android?.permissions).toContain("RECORD_AUDIO")
  })
})
