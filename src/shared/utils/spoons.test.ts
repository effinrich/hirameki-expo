import { afterEach, describe, expect, mock, test } from "bun:test"

const logWarn = mock(() => {})

void mock.module("./logger", () => ({ logWarn, logError: mock(() => {}) }))

const {
  clampSpoons,
  coerceSpoons,
  energyFromSpoons,
  parseSpoons,
  spoonsFields,
  spoonsFromEnergy,
  spoonsLabel,
} = await import("./spoons")

afterEach(() => {
  logWarn.mockClear()
})

describe("spoonsFromEnergy", () => {
  test("maps the three energy levels 1:1", () => {
    expect(spoonsFromEnergy("low")).toBe(1)
    expect(spoonsFromEnergy("medium")).toBe(2)
    expect(spoonsFromEnergy("high")).toBe(3)
  })

  test("defaults unknown energy to 2 spoons", () => {
    expect(spoonsFromEnergy("nuclear")).toBe(2)
    expect(spoonsFromEnergy(undefined)).toBe(2)
  })
})

describe("energyFromSpoons", () => {
  test("maps spoons back onto energy levels", () => {
    expect(energyFromSpoons(1)).toBe("low")
    expect(energyFromSpoons(2)).toBe("medium")
    expect(energyFromSpoons(3)).toBe("high")
  })
})

describe("clampSpoons", () => {
  test("clamps to 1-3 and rounds", () => {
    expect(clampSpoons(0)).toBe(1)
    expect(clampSpoons(-4)).toBe(1)
    expect(clampSpoons(1.4)).toBe(1)
    expect(clampSpoons(2.5)).toBe(3)
    expect(clampSpoons(9)).toBe(3)
    expect(clampSpoons(Number.NaN)).toBe(2)
  })
})

describe("coerceSpoons", () => {
  test("accepts integers and numeric strings", () => {
    expect(coerceSpoons(1)).toBe(1)
    expect(coerceSpoons("3")).toBe(3)
    expect(coerceSpoons(" 2 ")).toBe(2)
    expect(coerceSpoons(4)).toBe(3)
  })

  test("rejects non-numeric values", () => {
    expect(coerceSpoons("low")).toBeUndefined()
    expect(coerceSpoons(null)).toBeUndefined()
    expect(coerceSpoons({})).toBeUndefined()
  })
})

describe("parseSpoons", () => {
  test("prefers spoons over a leftover energyLevel", () => {
    expect(parseSpoons({ spoons: 3, energyLevel: "low" })).toBe(3)
  })

  test("maps stored energy when spoons are missing", () => {
    expect(parseSpoons({ energyLevel: "low" })).toBe(1)
    expect(parseSpoons({ energyLevel: "high" })).toBe(3)
    expect(parseSpoons({})).toBe(2)
  })

  test("falls back from invalid spoons and warns", () => {
    expect(parseSpoons({ spoons: "nuclear", energyLevel: "low" })).toBe(1)
    expect(logWarn).toHaveBeenCalled()
  })

  test("warns and defaults when energyLevel is invalid and spoons are missing", () => {
    expect(parseSpoons({ energyLevel: "nuclear" })).toBe(2)
    expect(logWarn).toHaveBeenCalled()
  })
})

describe("spoonsFields", () => {
  test("keeps spoons and energy in sync", () => {
    expect(spoonsFields({ energyLevel: "high" })).toEqual({ spoons: 3, energyLevel: "high" })
    expect(spoonsFields({ spoons: 1 })).toEqual({ spoons: 1, energyLevel: "low" })
  })
})

describe("spoonsLabel", () => {
  test("names the current count of three", () => {
    expect(spoonsLabel(2)).toBe("2 of 3 spoons")
  })
})
