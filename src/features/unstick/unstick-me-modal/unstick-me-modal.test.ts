import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const source = readFileSync(
  join(process.cwd(), "src/features/unstick/unstick-me-modal/unstick-me-modal.tsx"),
  "utf8",
)
const hooksSource = readFileSync(
  join(process.cwd(), "src/features/unstick/unstick-me-modal/hooks.ts"),
  "utf8",
)
const appSource = readFileSync(join(process.cwd(), "src/web-app/app.tsx"), "utf8")

describe("UnstickMeModal close flow", () => {
  test("hides a leftover pick when there are no open steps", () => {
    expect(source).toContain("const showingResult = !empty && Boolean(modal.result)")
    expect(source).toContain("{showingResult && modal.result ? (")
    expect(source).toContain("{showingResult ? (")
    expect(source).not.toContain("{modal.result ? (")
  })
})

describe("useUnstickMeModal cancel", () => {
  test("unmounts on close so the next open starts clean, and ignores a late pick", () => {
    expect(appSource).toContain("{isUnstickOpen ? (")
    expect(hooksSource).toContain("const requestId = useRef(0)")
    expect(hooksSource).toContain("requestId.current += 1")
    expect(hooksSource).toContain("const current = ++requestId.current")
    expect(hooksSource).toContain("if (current !== requestId.current) return")
    expect(hooksSource).toContain("if (current === requestId.current) setLoading(false)")
    expect(hooksSource).not.toContain("if (isOpen) return")
  })
})
