import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

// Regression: ISSUE-007 — parking input is 14px (iOS zoom) and the delete target is 36px
// Found by /qa on 2026-12-17
// Report: .gstack/qa-reports/run-20261217T231500Z/

const source = readFileSync(
  join(process.cwd(), "src/features/focus/focus/partials/focus-parking-lot.tsx"),
  "utf8",
)
const voice = readFileSync(
  join(
    process.cwd(),
    "src/features/braindump/brain-dump-input/partials/brain-dump-voice-button.tsx",
  ),
  "utf8",
)
const actions = readFileSync(
  join(process.cwd(), "src/features/tasks/task-list/partials/task-card-actions.tsx"),
  "utf8",
)
const nav = readFileSync(join(process.cwd(), "src/web-app/partials/app-nav.tsx"), "utf8")

describe("tap targets and iOS zoom", () => {
  test("parking input is 16px and delete is at least 44px", () => {
    expect(source).toContain("text-base")
    expect(source).toContain("w-11 h-11")
    expect(source).not.toContain("text-sm text-neutral-100")
    expect(source).not.toContain("w-9 h-9")
  })

  test("voice and task-card action rows are at least 44px", () => {
    expect(voice).toContain("min-h-11")
    expect(voice).toContain("min-w-11")
    expect(actions).toContain("min-h-11")
    expect(actions).not.toContain("min-h-9")
    expect(nav).toContain("min-h-11")
  })
})
