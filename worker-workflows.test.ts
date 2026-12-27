import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const readWorkflow = (name: string) =>
  readFileSync(join(process.cwd(), ".github/workflows", name), "utf8")

const wranglerText = readFileSync(join(process.cwd(), "wrangler.jsonc"), "utf8")

function productionHostnameFromWrangler(): string {
  const routes = wranglerText.match(/"routes"\s*:\s*\[[\s\S]*?\]/)
  const pattern = routes?.[0].match(/"pattern"\s*:\s*"([^"]+)"/)
  if (!pattern) throw new Error("wrangler.jsonc is missing routes[0].pattern")
  return pattern[1]
}

describe("Cloudflare Worker workflows", () => {
  test("production Custom Domain is one wrangler route, previews off", () => {
    const hostname = productionHostnameFromWrangler()
    expect(hostname.length).toBeGreaterThan(0)
    expect(hostname).not.toBe("gethira.app")
    expect(wranglerText).toContain('"custom_domain": true')
    expect(wranglerText).toContain('"previews_enabled": false')
    expect(wranglerText).toContain('"workers_dev": true')
  })

  test("Promote Worker default hostname matches the wrangler route", () => {
    const hostname = productionHostnameFromWrangler()
    const yml = readWorkflow("deploy-worker.yml")
    expect(yml).toContain(`|| '${hostname}'`)
    expect(yml).toContain("WORKER_PRODUCTION_HOSTNAME")
  })

  test("push to main stages a Worker Preview and uploads a version", () => {
    const yml = readWorkflow("staging-worker.yml")
    expect(yml).toContain("branches:")
    expect(yml).toContain("- main")
    expect(yml).toContain("versions upload")
    expect(yml).toContain("Existing version tag")
    expect(yml).toContain("versions?deployable=true")
    expect(yml).not.toContain("bunx wrangler versions list")
    expect(yml).toContain("preview --name staging")
    expect(yml).not.toContain("command: deploy")
    expect(yml).not.toContain("triggers deploy")
    expect(yml).not.toContain("environment: production")
  })

  test("production promote is manual and does not run on push", () => {
    const yml = readWorkflow("deploy-worker.yml")
    expect(yml).toContain("workflow_dispatch:")
    expect(yml).not.toMatch(/push:\s*\n\s*branches:/)
    expect(yml).toContain("environment: production")
    expect(yml).toContain("oven-sh/setup-bun@v2")
    expect(yml).toContain("packageManager: bun")
    expect(yml).toContain("versions deploy")
    expect(yml).toContain("triggers deploy")
    expect(yml).toContain("--version-tag")
    expect(yml).toContain("git rev-parse")
    expect(yml).toContain("fetch-depth: 0")
    expect(yml).not.toContain("command: deploy")
    expect(yml).not.toContain("worker:assets")
    const placeholder = yml.indexOf("mkdir -p dist/client")
    const attach = yml.indexOf("command: triggers deploy")
    expect(placeholder).toBeGreaterThan(-1)
    expect(placeholder).toBeLessThan(attach)
  })

  test("PR previews stay on wrangler preview and never promote", () => {
    const yml = readWorkflow("preview-worker.yml")
    expect(yml).toContain("pull_request:")
    expect(yml).toContain("preview --name pr-")
    expect(yml).not.toContain("command: deploy")
    expect(yml).not.toContain("versions deploy")
    expect(yml).not.toContain("triggers deploy")
  })
})
