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

const googleIosClientId = process.env.EXPO_PUBLIC_CLERK_GOOGLE_IOS_CLIENT_ID
const googleScheme =
  process.env.EXPO_PUBLIC_CLERK_GOOGLE_IOS_URL_SCHEME || googleReversedIosScheme(googleIosClientId)
const baseScheme = appJson.expo.scheme
const legacyAlias = "untangle"
const DEFAULT_ANDROID_PACKAGE = "app.gethira.android"
const androidPackage = appJson.expo?.android?.package || DEFAULT_ANDROID_PACKAGE
const iosBundleId = appJson.expo?.ios?.bundleIdentifier

const primary = asSchemeList(baseScheme)
const schemes = [
  ...(primary.length > 0 ? primary : [DEFAULT_SCHEME]),
  ...(legacyAlias ? [legacyAlias] : []),
  ...(iosBundleId ? [iosBundleId] : []),
  androidPackage,
  ...(googleScheme ? [googleScheme] : []),
]

const uniqueSchemes = [...new Set(schemes)]

module.exports = {
  expo: {
    ...appJson.expo,
    scheme: uniqueSchemes.length === 1 ? uniqueSchemes[0] : uniqueSchemes,
    extra: {
      ...appJson.expo.extra,
      EXPO_PUBLIC_CLERK_GOOGLE_WEB_CLIENT_ID: process.env.EXPO_PUBLIC_CLERK_GOOGLE_WEB_CLIENT_ID,
      EXPO_PUBLIC_CLERK_GOOGLE_IOS_CLIENT_ID: googleIosClientId,
      EXPO_PUBLIC_CLERK_GOOGLE_ANDROID_CLIENT_ID:
        process.env.EXPO_PUBLIC_CLERK_GOOGLE_ANDROID_CLIENT_ID,
      EXPO_PUBLIC_CLERK_GOOGLE_IOS_URL_SCHEME: googleScheme,
    },
  },
}
