import { describe, expect, test } from "bun:test"

import { GoogleOAuth } from "./google-oauth"

const WEB_CLIENT_ID = "81719345451-dt8098tskkth14i9a8j8k7k5uo0b4eom.apps.googleusercontent.com"
const ANDROID_CLIENT_ID = "81719345451-4jnm4sl8bpbgtdvbrcmvncor101jm463.apps.googleusercontent.com"
const IOS_CLIENT_ID = "81719345451-1vsd0h54sld1tv5l9bhqepb1cj0s3vpj.apps.googleusercontent.com"

describe("GoogleOAuth", () => {
  test("reads platform client IDs from firebase-applet-config alongside the web ID", () => {
    expect(GoogleOAuth.webClientId()).toBe(WEB_CLIENT_ID)
    expect(GoogleOAuth.androidClientId()).toBe(ANDROID_CLIENT_ID)
    expect(GoogleOAuth.iosClientId()).toBe(IOS_CLIENT_ID)
  })

  test("idTokenAuthRequestConfig keeps webClientId/clientId and passes native IDs", () => {
    expect(GoogleOAuth.idTokenAuthRequestConfig()).toEqual({
      clientId: WEB_CLIENT_ID,
      webClientId: WEB_CLIENT_ID,
      androidClientId: ANDROID_CLIENT_ID,
      iosClientId: IOS_CLIENT_ID,
    })
  })

  test("native redirect uses the app.untangle.adhd scheme, not a reversed client ID", () => {
    expect(GoogleOAuth.nativeScheme()).toBe("app.untangle.adhd")
    expect(GoogleOAuth.nativeRedirectUri()).toBe("app.untangle.adhd:/oauthredirect")
    expect(GoogleOAuth.nativeRedirectUri()).not.toContain("googleusercontent.apps")
  })
})
