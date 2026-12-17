import { describe, expect, test } from "bun:test"

import { colorSchemeName } from "../theme/color-scheme"
import { palettes } from "../theme/palettes"

describe("colorSchemeName", () => {
  test("only light is light; missing and dark stay dark", () => {
    expect(colorSchemeName("light")).toBe("light")
    expect(colorSchemeName("dark")).toBe("dark")
    expect(colorSchemeName(null)).toBe("dark")
    expect(colorSchemeName(undefined)).toBe("dark")
  })

  test("both palettes expose the same token names", () => {
    expect([...Object.keys(palettes.light)].toSorted()).toEqual(
      [...Object.keys(palettes.dark)].toSorted(),
    )
  })
})
