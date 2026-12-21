import { describe, expect, test } from "bun:test"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

const root = process.cwd()

function read(path: string): string {
  return readFileSync(join(root, path), "utf8")
}

describe("native design skills", () => {
  test("vendors appllama-app-design-skill where agents in this repo load skills", () => {
    expect(existsSync(join(root, ".agents/skills/appllama-app-design-skill/SKILL.md"))).toBe(true)
    expect(
      existsSync(
        join(root, ".agents/skills/appllama-app-design-skill/references/native-controls.md"),
      ),
    ).toBe(true)
    expect(existsSync(join(root, ".cursor/skills/appllama-app-design-skill/SKILL.md"))).toBe(true)
    expect(existsSync(join(root, ".claude/skills/appllama-app-design-skill/SKILL.md"))).toBe(true)
  })

  test("vendors Callstack react-native-best-practices alongside it", () => {
    expect(existsSync(join(root, ".agents/skills/react-native-best-practices/SKILL.md"))).toBe(true)
    expect(
      existsSync(
        join(
          root,
          ".agents/skills/react-native-best-practices/references/js-lists-flatlist-flashlist.md",
        ),
      ),
    ).toBe(true)
    expect(existsSync(join(root, ".cursor/skills/react-native-best-practices/SKILL.md"))).toBe(true)
  })

  test("native iOS verify docs use Expo Simulators start, not the removed CLI", () => {
    const docs = read("docs/eas-simulator.md")
    expect(docs).toContain("eas simulator:start")
    expect(docs).toContain("/v2/device-run-sessions")
    expect(docs).toContain("EXPO_TOKEN")
    expect(docs).toMatch(/removed `eas simulator --platform ios`/)
    expect(read("AGENTS.md")).toContain("simulator:start")
    expect(read(".env.example")).toContain("EXPO_TOKEN")
  })

  test("AGENTS.md and the native-design rule point at the vendored skills", () => {
    const agents = read("AGENTS.md")
    expect(agents).toContain(".agents/skills/appllama-app-design-skill/SKILL.md")
    expect(agents).toContain(".agents/skills/react-native-best-practices/SKILL.md")
    const rule = read(".cursor/rules/40-native-app-design.mdc")
    expect(rule).toContain("appllama-app-design-skill")
    expect(rule).toContain("react-native-best-practices")
  })
})
