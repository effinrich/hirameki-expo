// Dynamic Expo config so OAuth / deep-link URL schemes are registered at
// prebuild / EAS build time. Expo requires `scheme` to be a string or string[].
const appJson = require("./app.json")

const DEFAULT_SCHEME = "hira"

function googleReversedIosScheme(clientId) {
  if (!clientId || typeof clientId !== "string") return null
  const prefix = clientId.trim().replace(/\.apps\.googleusercontent\.com$/i, "")
  if (!prefix || prefix === clientId.trim()) return null
  return `com.googleusercontent.apps.${prefix}`
}

function asSchemeList(value) {
  if (Array.isArray(value)) return value.filter((s) => typeof s === "string" && s.length > 0)
  if (typeof value === "string" && value.length > 0) return [value]
  return []
}

const googleScheme = googleReversedIosScheme(process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID)
// Primary: hira:// — keep untangle:// as a working alias (branding migration §3).
const baseScheme = appJson.expo.scheme
const legacyAlias = "untangle"
// Android OAuth redirect is `${android.package}:/oauthredirect` (hooks/google-oauth.ts).
// Must stay registered as a scheme; use the same fallback the redirect helper uses.
const DEFAULT_ANDROID_PACKAGE = "app.gethira.android"
const androidPackage =
  appJson.expo?.android?.package || DEFAULT_ANDROID_PACKAGE

const primary = asSchemeList(baseScheme)
const schemes = [
  ...(primary.length > 0 ? primary : [DEFAULT_SCHEME]),
  ...(legacyAlias ? [legacyAlias] : []),
  androidPackage,
  ...(googleScheme ? [googleScheme] : []),
]

const uniqueSchemes = [...new Set(schemes)]

module.exports = {
  expo: {
    ...appJson.expo,
    scheme: uniqueSchemes.length === 1 ? uniqueSchemes[0] : uniqueSchemes,
  },
}
