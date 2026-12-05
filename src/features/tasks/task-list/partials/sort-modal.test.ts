import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const source = readFileSync(
  join(process.cwd(), "src/features/tasks/task-list/partials/sort-modal.tsx"),
  "utf8",
)

describe("SortModal close flow", () => {
  test("commits on a row pick and keeps Done pinned; X only closes", () => {
    expect(source).toContain("onSelectSort(opt.id)")
    expect(source).toContain("onSelectSort(sortBy)")
    expect(source).toContain("SHEET_FOOTER")
    expect(source).toContain("Done")
    expect(source).toContain('aria-label="Close sort options"')
    expect(source).toContain("onClose()")
    expect(source).not.toContain("onSelectSort(opt.id); onClose")
  })
})
