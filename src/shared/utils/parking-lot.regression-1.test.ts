import { describe, expect, test } from "bun:test"

import { ParkingLotItem } from "../../types"

import { restoreParkingItem } from "./parking-lot"

// Regression: ISSUE-001 — parking-lot delete fires with no undo
// Found by /qa on 2026-12-17
// Report: .gstack/qa-reports/run-20261217T231500Z/

function item(id: string, text = id): ParkingLotItem {
  return { id, text, createdAt: "2026-12-17T00:00:00.000Z" }
}

describe("restoreParkingItem", () => {
  test("puts a deleted thought back at the front", () => {
    const removed = item("parking_1", "Buy milk")
    expect(restoreParkingItem([item("parking_2")], removed)).toEqual([
      removed,
      item("parking_2"),
    ])
  })

  test("does not duplicate a thought that is already present", () => {
    const kept = item("parking_1", "Buy milk")
    expect(restoreParkingItem([kept], kept)).toEqual([kept])
  })
})
