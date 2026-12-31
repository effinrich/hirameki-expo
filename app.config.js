// Dynamic Expo config so OAuth / deep-link URL schemes are registered at
// prebuild / EAS build time. Expo requires `scheme` to be a string or string[].
const appJson = require("./app.json")
const clerkPublicConfig = require("./clerk-public-config.json")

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

const hiraEnv = process.env.EXPO_PUBLIC_HIRA_ENV === "production" ? "production" : "development"
const clerk = clerkPublicConfig[hiraEnv]

// clerk-public-config.json wins; EXPO_PUBLIC_CLERK_* only fills what it leaves blank.
const publishableKey = clerk.publishableKey || process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY
const googleWebClientId =
  clerk.googleWebClientId || process.env.EXPO_PUBLIC_CLERK_GOOGLE_WEB_CLIENT_ID
const googleIosClientId =
  clerk.googleIosClientId || process.env.EXPO_PUBLIC_CLERK_GOOGLE_IOS_CLIENT_ID
const googleAndroidClientId =
  clerk.googleAndroidClientId || process.env.EXPO_PUBLIC_CLERK_GOOGLE_ANDROID_CLIENT_ID
const googleScheme =
  googleReversedIosScheme(googleIosClientId) || process.env.EXPO_PUBLIC_CLERK_GOOGLE_IOS_URL_SCHEME

// Set on EAS builders only, so local work and CI exports still run without keys.
function assertClerkConfiguredForBuild() {
  if (process.env.EAS_BUILD !== "true" || process.env.EAS_BUILD_PROFILE === "development") return
  const required = { publishableKey, googleWebClientId }
  if (process.env.EAS_BUILD_PLATFORM === "ios") required.googleIosClientId = googleIosClientId
  if (process.env.EAS_BUILD_PLATFORM === "android") {
    required.googleAndroidClientId = googleAndroidClientId
  }
  const missing = Object.keys(required).filter((name) => !required[name])
  if (missing.length === 0) return
  throw new Error(
    `Clerk config missing for ${hiraEnv}: ${missing.join(", ")}. Set it in clerk-public-config.json.`,
  )
}

assertClerkConfiguredForBuild()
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
      EXPO_PUBLIC_CLERK_GOOGLE_WEB_CLIENT_ID: googleWebClientId,
      EXPO_PUBLIC_CLERK_GOOGLE_IOS_CLIENT_ID: googleIosClientId,
      EXPO_PUBLIC_CLERK_GOOGLE_ANDROID_CLIENT_ID: googleAndroidClientId,
      EXPO_PUBLIC_CLERK_GOOGLE_IOS_URL_SCHEME: googleScheme,
    },
  },
}
