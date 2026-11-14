const { getDefaultConfig } = require("expo/metro-config")
const { withNativeWind } = require("nativewind/metro")

// NativeWind defaults inlineRem to 14, which renders every rem class at 87.5% on native.
const config = withNativeWind(getDefaultConfig(__dirname), { input: "./global.css", inlineRem: 16 })

// Web renders the DOM app (Tailwind v4, cascade layers); NativeWind's unlayered v3 CSS would override it.
const resolveRequest = config.resolver.resolveRequest
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === "web" && moduleName.endsWith("/global.css")) return { type: "empty" }
  // Native-only modules: Expo Router's web require.context still lists *.native.tsx files.
  // Platform resolution plus these stubs keep them out of the web JS.
  if (
    platform === "web" &&
    (moduleName === "expo-av" ||
      moduleName === "expo-notifications" ||
      moduleName === "expo-speech-recognition" ||
      moduleName.startsWith("expo-av/") ||
      moduleName.startsWith("expo-notifications/") ||
      moduleName.startsWith("expo-speech-recognition/"))
  ) {
    return { type: "empty" }
  }
  // @tanstack/db requires pacer-lite subpaths that only exist in its package "exports" map.
  const scoped = moduleName.startsWith("@tanstack/pacer-lite/")
    ? { ...context, unstable_enablePackageExports: true }
    : context
  return (resolveRequest ?? context.resolveRequest)(scoped, moduleName, platform)
}

module.exports = config
