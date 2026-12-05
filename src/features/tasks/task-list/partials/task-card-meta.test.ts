import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const source = readFileSync(
  join(process.cwd(), "src/features/tasks/task-list/partials/task-card-meta.tsx"),
  "utf8",
)

describe("TaskCardMeta", () => {
  test("step UI no longer renders a duration", () => {
    expect(source).not.toContain("estimatedMinutes")
    expect(source).not.toMatch(/\bmin\b/)
    expect(source).not.toMatch(/minute/i)
  })

  test("always mounts the category menu, even for an empty area", () => {
    expect(source).toContain("<TaskCardCategoryMenu")
    expect(source).not.toMatch(/category\s*\?/)
  })
})
