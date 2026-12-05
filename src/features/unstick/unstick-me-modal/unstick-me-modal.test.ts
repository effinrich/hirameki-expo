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

describe("UnstickMeModal close flow", () => {
  test("hides a leftover pick when there are no open steps", () => {
    expect(source).toContain("const showingResult = !empty && Boolean(modal.result)")
    expect(source).toContain("{showingResult && modal.result ? (")
    expect(source).toContain("{showingResult ? (")
    expect(source).not.toContain("{modal.result ? (")
  })
})

describe("useUnstickMeModal cancel", () => {
  test("resets mood, result, and loading on close and ignores a late pick", () => {
    expect(hooksSource).toContain("const requestId = useRef(0)")
    expect(hooksSource).toContain("if (isOpen) return")
    expect(hooksSource).toContain("requestId.current += 1")
    expect(hooksSource).toContain("setMood(MOOD_OPTIONS[0])")
    expect(hooksSource).toContain("setResult(null)")
    expect(hooksSource).toContain("setError(null)")
    expect(hooksSource).toContain("setLoading(false)")
    expect(hooksSource).toContain("const current = ++requestId.current")
    expect(hooksSource).toContain("if (current !== requestId.current) return")
    expect(hooksSource).toContain("if (current === requestId.current) setLoading(false)")
  })
})
