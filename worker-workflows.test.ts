import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const readWorkflow = (name: string) =>
  readFileSync(join(process.cwd(), ".github/workflows", name), "utf8")

describe("Cloudflare Worker workflows", () => {
  test("push to main stages a Worker Preview and uploads a version", () => {
    const yml = readWorkflow("staging-worker.yml")
    expect(yml).toContain("branches:")
    expect(yml).toContain("- main")
    expect(yml).toContain("versions upload")
    expect(yml).toContain("preview --name staging")
    expect(yml).not.toContain("command: deploy")
    expect(yml).not.toContain("environment: production")
  })

  test("production promote is manual and does not run on push", () => {
    const yml = readWorkflow("deploy-worker.yml")
    expect(yml).toContain("workflow_dispatch:")
    expect(yml).not.toMatch(/push:\s*\n\s*branches:/)
    expect(yml).toContain("environment: production")
    expect(yml).toContain("versions deploy")
    expect(yml).toContain("--version-tag")
    expect(yml).not.toContain("command: deploy")
  })

  test("PR previews stay on wrangler preview and never promote", () => {
    const yml = readWorkflow("preview-worker.yml")
    expect(yml).toContain("pull_request:")
    expect(yml).toContain("preview --name pr-")
    expect(yml).not.toContain("command: deploy")
    expect(yml).not.toContain("versions deploy")
  })
})
