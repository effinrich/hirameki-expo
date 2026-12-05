import { describe, expect, test } from "bun:test"

import { joinMeta } from "./meta"

describe("joinMeta", () => {
  test("joins present parts with a middle dot", () => {
    expect(joinMeta(["Health", "Low energy"])).toBe("Health · Low energy")
  })

  test("drops empty, blank, and missing parts so no stray dash remains", () => {
    expect(joinMeta(["", "Low energy"])).toBe("Low energy")
    expect(joinMeta(["  ", null, undefined, "Low energy"])).toBe("Low energy")
    expect(joinMeta([""])).toBe("")
  })
})
