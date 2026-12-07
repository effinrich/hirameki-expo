import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const pkg = JSON.parse(readFileSync(join(process.cwd(), "package.json"), "utf8")) as {
  scripts: Record<string, string>
}

describe("package.json web deploy scripts", () => {
  test("keeps the Expo web export and Worker asset pipeline", () => {
    expect(pkg.scripts.build).toBe("expo export -p web")
    expect(pkg.scripts["worker:assets"]).toBe(
      "bun run build && bun ./scripts/prepare-worker-assets.mjs",
    )
    expect(pkg.scripts["worker:dev"]).toBe("wrangler dev")
    expect(pkg.scripts["worker:dry-run"]).toContain("wrangler deploy --dry-run")
    expect(pkg.scripts["worker:staging"]).toBe(
      "bun run worker:assets && wrangler preview --name staging",
    )
    expect(pkg.scripts["worker:deploy"]).toBe("bun run worker:assets && wrangler deploy")
  })
})
