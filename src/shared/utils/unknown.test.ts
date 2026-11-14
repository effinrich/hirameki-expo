import { describe, expect, test } from "bun:test"

import {
  asArray,
  asRecord,
  errorStatus,
  isRecord,
  matchLiteral,
  optionalNumber,
  optionalString,
  pickLiteral,
  stringOr,
} from "./unknown"

describe("unknown helpers", () => {
  test("isRecord accepts plain objects and rejects null, arrays, and primitives", () => {
    expect(isRecord({ a: 1 })).toBe(true)
    expect(isRecord(null)).toBe(false)
    expect(isRecord([1])).toBe(false)
    expect(isRecord("x")).toBe(false)
  })

  test("asRecord returns the object or an empty record", () => {
    const value = { a: 1 }
    expect(asRecord(value)).toBe(value)
    expect(asRecord(null)).toEqual({})
    expect(asRecord([1])).toEqual({})
  })

  test("asArray returns arrays and otherwise an empty list", () => {
    expect(asArray([1, "a"])).toEqual([1, "a"])
    expect(asArray({ length: 1 })).toEqual([])
  })

  test("stringOr and optionalString distinguish empty strings", () => {
    expect(stringOr("ok", "fallback")).toBe("ok")
    expect(stringOr("", "fallback")).toBe("fallback")
    expect(stringOr(1, "fallback")).toBe("fallback")
    expect(optionalString("")).toBe("")
    expect(optionalString(1)).toBeUndefined()
  })

  test("optionalNumber keeps finite numbers only", () => {
    expect(optionalNumber(3)).toBe(3)
    expect(optionalNumber(Number.NaN)).toBeUndefined()
    expect(optionalNumber("3")).toBeUndefined()
  })

  test("pickLiteral and matchLiteral narrow string unions without asserting", () => {
    const allowed = ["low", "medium", "high"] as const
    expect(pickLiteral("high", allowed, "medium")).toBe("high")
    expect(pickLiteral("nope", allowed, "medium")).toBe("medium")
    expect(matchLiteral("low", allowed)).toBe("low")
    expect(matchLiteral("nope", allowed)).toBeUndefined()
  })

  test("errorStatus reads a numeric status off an unknown error", () => {
    expect(errorStatus(Object.assign(new Error("x"), { status: 503 }))).toBe(503)
    expect(errorStatus(new Error("x"))).toBeUndefined()
    expect(errorStatus(null)).toBeUndefined()
  })
})
