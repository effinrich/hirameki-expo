import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const root = process.cwd()

const appConfig = JSON.parse(readFileSync(join(root, "app.json"), "utf8")) as {
  expo: {
    ios?: { bundleIdentifier?: string }
    android?: { package?: string }
  }
}

const easConfig = JSON.parse(readFileSync(join(root, "eas.json"), "utf8")) as {
  build?: Record<string, { developmentClient?: boolean; distribution?: string }>
}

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
})
