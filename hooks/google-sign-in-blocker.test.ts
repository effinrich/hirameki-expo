import { describe, expect, mock, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

import {
  ANDROID_CLIENT_SETUP_DETAIL,
  EXPO_GO_SIGN_IN_BLOCKER,
  GOOGLE_SIGN_IN_UNAVAILABLE,
  IOS_CLIENT_SETUP_DETAIL,
  googleSignInBlockerCopy,
  warnGoogleSignInSetupDetail,
} from "./google-sign-in-blocker"

const missingAndroid = {
  isExpoGo: false,
  platform: "android",
  hasIosClientId: false,
  hasAndroidClientId: false,
}

describe("googleSignInBlockerCopy", () => {
  test("preview and release builds never surface env-var setup text", () => {
    const copy = googleSignInBlockerCopy({ ...missingAndroid, isDev: false })
    expect(copy).toEqual({
      userMessage: GOOGLE_SIGN_IN_UNAVAILABLE,
      setupDetail: null,
    })
    expect(copy?.userMessage).not.toContain("EXPO_PUBLIC_")
    expect(copy?.userMessage).toBe("Google sign-in isn't available right now.")
  })

  test("keeps the Expo Go explanation in the banner in development", () => {
    const copy = googleSignInBlockerCopy({
      isExpoGo: true,
      platform: "ios",
      hasIosClientId: false,
      hasAndroidClientId: false,
      isDev: true,
    })
    expect(copy).toEqual({
      userMessage: EXPO_GO_SIGN_IN_BLOCKER,
      setupDetail: null,
    })
  })

  test("hides the Expo Go explanation in release builds", () => {
    const copy = googleSignInBlockerCopy({
      isExpoGo: true,
      platform: "ios",
      hasIosClientId: false,
      hasAndroidClientId: false,
      isDev: false,
    })
    expect(copy?.userMessage).toBe(GOOGLE_SIGN_IN_UNAVAILABLE)
    expect(copy?.setupDetail).toBeNull()
  })

  test("sends missing Android client setup to the developer in development only", () => {
    const dev = googleSignInBlockerCopy({ ...missingAndroid, isDev: true })
    expect(dev?.userMessage).toBe(GOOGLE_SIGN_IN_UNAVAILABLE)
    expect(dev?.setupDetail).toBe(ANDROID_CLIENT_SETUP_DETAIL)
    expect(dev?.userMessage).not.toContain("EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID")
  })

  test("sends missing iOS client setup to the developer in development only", () => {
    const dev = googleSignInBlockerCopy({
      isExpoGo: false,
      platform: "ios",
      hasIosClientId: false,
      hasAndroidClientId: true,
      isDev: true,
    })
    expect(dev?.userMessage).toBe(GOOGLE_SIGN_IN_UNAVAILABLE)
    expect(dev?.setupDetail).toBe(IOS_CLIENT_SETUP_DETAIL)

    const release = googleSignInBlockerCopy({
      isExpoGo: false,
      platform: "ios",
      hasIosClientId: false,
      hasAndroidClientId: true,
      isDev: false,
    })
    expect(release?.userMessage).toBe(GOOGLE_SIGN_IN_UNAVAILABLE)
    expect(release?.setupDetail).toBeNull()
  })

  test("does not block when the platform client id is present", () => {
    expect(
      googleSignInBlockerCopy({
        isExpoGo: false,
        platform: "android",
        hasIosClientId: false,
        hasAndroidClientId: true,
        isDev: true,
      }),
    ).toBeNull()
    expect(
      googleSignInBlockerCopy({
        isExpoGo: false,
        platform: "ios",
        hasIosClientId: true,
        hasAndroidClientId: false,
        isDev: true,
      }),
    ).toBeNull()
  })
})

describe("warnGoogleSignInSetupDetail", () => {
  test("writes setup detail with the provided warn function", () => {
    const warn = mock(() => {})
    warnGoogleSignInSetupDetail(ANDROID_CLIENT_SETUP_DETAIL, warn)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(ANDROID_CLIENT_SETUP_DETAIL)
  })

  test("does not warn when there is no setup detail", () => {
    const warn = mock(() => {})
    warnGoogleSignInSetupDetail(null, warn)
    expect(warn).not.toHaveBeenCalled()
  })
})

describe("googleSignInBlocker wiring", () => {
  test("logs setup detail with logWarn only under __DEV__", () => {
    const source = readFileSync(join(process.cwd(), "hooks/google-oauth.ts"), "utf8")
    expect(source).toContain("warnGoogleSignInSetupDetail")
    expect(source).toContain("logWarn")
    expect(source).toContain("if (!__DEV__) return")
    expect(source).not.toContain("console.warn")
    expect(source).not.toContain("oxlint-disable")
    expect(source).not.toMatch(/return ["']Missing EXPO_PUBLIC/)
  })
})
