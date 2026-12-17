import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

import { isEditableTarget, matchDumpShortcut } from "./utils"

function event(
  partial: Partial<{
    key: string
    metaKey: boolean
    ctrlKey: boolean
    altKey: boolean
    isComposing: boolean
    defaultPrevented: boolean
    target: { tagName?: string; isContentEditable?: boolean } | null
  }>,
) {
  return {
    key: "a",
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    isComposing: false,
    defaultPrevented: false,
    target: null,
    ...partial,
  }
}

describe("isEditableTarget", () => {
  test("treats inputs, textareas, selects, and contenteditable as editable", () => {
    expect(isEditableTarget({ tagName: "INPUT" })).toBe(true)
    expect(isEditableTarget({ tagName: "TEXTAREA" })).toBe(true)
    expect(isEditableTarget({ tagName: "SELECT" })).toBe(true)
    expect(isEditableTarget({ isContentEditable: true })).toBe(true)
  })

  test("ignores buttons and empty targets", () => {
    expect(isEditableTarget({ tagName: "BUTTON" })).toBe(false)
    expect(isEditableTarget(null)).toBe(false)
  })
})

describe("matchDumpShortcut", () => {
  test("focuses the dump with / when not typing", () => {
    expect(matchDumpShortcut(event({ key: "/" }))).toBe("focus")
    expect(matchDumpShortcut(event({ key: "/", target: { tagName: "TEXTAREA" } }))).toBe(null)
  })

  test("focuses the dump with Cmd/Ctrl+K", () => {
    const dump = { tagName: "TEXTAREA" }
    expect(matchDumpShortcut(event({ key: "k", metaKey: true }))).toBe("focus")
    expect(matchDumpShortcut(event({ key: "K", ctrlKey: true }))).toBe("focus")
    expect(
      matchDumpShortcut(event({ key: "k", metaKey: true, target: { tagName: "INPUT" } })),
    ).toBe(null)
    expect(
      matchDumpShortcut(event({ key: "k", metaKey: true, target: dump }), { dumpTarget: dump }),
    ).toBe("focus")
  })

  test("submits with Cmd/Ctrl+Enter", () => {
    expect(matchDumpShortcut(event({ key: "Enter", metaKey: true }))).toBe("submit")
    expect(matchDumpShortcut(event({ key: "Enter", ctrlKey: true }))).toBe("submit")
    expect(matchDumpShortcut(event({ key: "Enter" }))).toBe(null)
    expect(matchDumpShortcut(event({ key: "Enter", metaKey: true, altKey: true }))).toBe(null)
  })

  test("blurs with Escape", () => {
    expect(matchDumpShortcut(event({ key: "Escape" }))).toBe("blur")
  })

  test("ignores shortcuts while a dialog is open or IME is composing", () => {
    expect(matchDumpShortcut(event({ key: "/" }), { dialogOpen: true })).toBe(null)
    expect(matchDumpShortcut(event({ key: "/", isComposing: true }))).toBe(null)
    expect(matchDumpShortcut(event({ key: "/", defaultPrevented: true }))).toBe(null)
  })

  test("ignores shortcuts while the composer is hidden", () => {
    expect(matchDumpShortcut(event({ key: "/" }), { composerVisible: false })).toBe(null)
    expect(
      matchDumpShortcut(event({ key: "Enter", metaKey: true }), { composerVisible: false }),
    ).toBe(null)
    expect(matchDumpShortcut(event({ key: "k", metaKey: true }), { composerVisible: false })).toBe(
      null,
    )
  })
})

describe("hasEnoughDumpText wiring", () => {
  test("submit guard and disabled button share hasEnoughDumpText", () => {
    const input = readFileSync(
      join(process.cwd(), "src/features/braindump/brain-dump-input/brain-dump-input.tsx"),
      "utf8",
    )
    const hooks = readFileSync(
      join(process.cwd(), "src/features/braindump/brain-dump-input/hooks.ts"),
      "utf8",
    )
    const footer = readFileSync(
      join(process.cwd(), "src/features/braindump/brain-dump-input/partials/brain-dump-footer.tsx"),
      "utf8",
    )
    expect(hooks).toContain("if (!hasEnoughDumpText(text) || isLoading) return")
    expect(input).toContain("canSubmit={hasEnoughDumpText(dump.text) && !isLoading}")
    expect(footer).toContain("disabled={!canSubmit}")
  })
})

// Regression: ISSUE-003 — dump field is named only by aria-label and a low-contrast placeholder
// Found by /qa on 2026-12-17
// Report: .gstack/qa-reports/run-20261217T231500Z/
describe("brain dump field naming", () => {
  test("the heading names the textarea and the placeholder uses 400", () => {
    const input = readFileSync(
      join(process.cwd(), "src/features/braindump/brain-dump-input/brain-dump-input.tsx"),
      "utf8",
    )
    const header = readFileSync(
      join(
        process.cwd(),
        "src/features/braindump/brain-dump-input/partials/brain-dump-header.tsx",
      ),
      "utf8",
    )
    expect(header).toContain('id="brain-dump-heading"')
    expect(input).toContain('aria-labelledby="brain-dump-heading"')
    expect(input).toContain("placeholder-neutral-400")
    expect(input).not.toContain("placeholder-neutral-500")
  })
})

