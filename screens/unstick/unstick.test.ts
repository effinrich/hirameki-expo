import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const source = readFileSync(join(process.cwd(), "screens/unstick/unstick.tsx"), "utf8")
const modalHeader = readFileSync(
  join(process.cwd(), "components/modal-header/modal-header.tsx"),
  "utf8",
)

describe("Unstick sign-in gate", () => {
  test("opens the /sign-in modal overlay instead of embedding an inline gate", () => {
    expect(source).not.toContain("UnstickSignInGate")
    expect(source).toContain('router.push("/sign-in")')
  })
})

describe("Unstick copy", () => {
  test("does not label the spark with a duration", () => {
    expect(source).not.toContain("2-minute")
    expect(source).not.toContain("2 minutes")
  })
})

describe("Unstick close control", () => {
  test("uses inline ModalHeader with a circular IconButton instead of iOS Stack.Toolbar", () => {
    expect(source).toContain("ModalHeader")
    expect(source).not.toContain("HeaderToolbarButton")
    expect(source).not.toContain('label="Close"')
    expect(modalHeader).toContain("IconButton")
    expect(modalHeader).toContain("circular")
  })
})
