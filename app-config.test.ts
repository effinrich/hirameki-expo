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
  extends?: string
  environment?: string
  developmentClient?: boolean
  distribution?: string
  ios?: { simulator?: boolean; buildConfiguration?: string }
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

  test("preview-simulator embeds JS for iOS Simulator via the preview env, with Bun/Node pins", () => {
    const profile = easConfig.build?.["preview-simulator"]
    expect(profile?.extends).toBe("preview")
    expect(profile?.bun).toBe("1.4.2")
    expect(profile?.node).toBe("22.14.0")
    expect(profile?.environment).toBe("preview")
    expect(profile?.ios?.simulator).toBe(true)
    expect(profile?.ios?.buildConfiguration).not.toBe("Debug")
    expect(profile?.developmentClient).not.toBe(true)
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
