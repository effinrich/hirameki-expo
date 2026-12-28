import fs from "node:fs"
import path from "node:path"

import { defineMain } from "@storybook/react-native-web-vite/node"

export default defineMain({
  stories: [
    "../src/**/*.stories.tsx",
    "../screens/**/*.stories.tsx",
    "../components/**/*.stories.tsx",
  ],
  addons: ["@storybook/addon-a11y", "@storybook/addon-docs", "@storybook/addon-vitest"],
  framework: {
    name: "@storybook/react-native-web-vite",
    options: {
      pluginReactOptions: {
        jsxImportSource: "nativewind",
        babel: {
          presets: ["nativewind/babel"],
        },
      },
    },
  },
  async viteFinal(config) {
    config.resolve = config.resolve ?? {}
    const alias = Array.isArray(config.resolve.alias)
      ? config.resolve.alias
      : Object.entries(config.resolve.alias ?? {}).map(([find, replacement]) => ({
          find,
          replacement,
        }))
    alias.push(
      {
        find: "expo-apple-authentication",
        replacement: path.resolve(import.meta.dirname, "stubs/expo-apple-authentication.tsx"),
      },
      {
        find: "@react-native/assets-registry/registry",
        replacement: path.resolve(import.meta.dirname, "stubs/assets-registry.ts"),
      },
    )
    config.resolve.alias = alias
    config.css = {
      ...config.css,
      postcss: path.resolve(import.meta.dirname, "postcss.config.cjs"),
    }
    const include = new Set(config.optimizeDeps?.include ?? [])
    include.add("react-native-css-interop/jsx-runtime")
    include.add("react-native-css-interop")
    include.add("nativewind")
    config.optimizeDeps = {
      ...config.optimizeDeps,
      include: [...include],
    }
    config.plugins = [
      {
        name: "palettes-cjs-named-exports",
        enforce: "pre",
        load(id: string) {
          const file = id.split("?")[0]?.replaceAll("\\", "/") ?? id
          if (!file.endsWith("/theme/palettes.js")) return
          const code = fs.readFileSync(file, "utf8")
          if (!code.includes("module.exports = { palettes, dark, light }")) return
          return code.replace(
            "module.exports = { palettes, dark, light }",
            "export { palettes, dark, light }",
          )
        },
      },
      ...(config.plugins ?? []),
    ]
    return config
  },
})
