import type { StorageApi, StorageEventApi } from "@tanstack/db"
import { describe, expect, mock, test } from "bun:test"

import { INITIAL_SEED_TASKS } from "../../src/data/seed-data"

const store = new Map<string, string>()

const STORAGE_KEYS = {
  guestTasks: "untangle.guest.tasks.v1",
  guestParkingLot: "untangle.guest.parking-lot.v1",
  guestSeeded: "untangle.guest.seeded.v1",
} as const

const deviceStorage: StorageApi = {
  getItem: (key) => store.get(key) ?? null,
  setItem: (key, value) => {
    store.set(key, value)
  },
  removeItem: (key) => {
    store.delete(key)
  },
}

const noStorageEvents: StorageEventApi = {
  addEventListener: () => {},
  removeEventListener: () => {},
}

void mock.module("./polyfills", () => ({}))
void mock.module("./storage", () => ({ STORAGE_KEYS, deviceStorage, noStorageEvents }))

const { ensureGuestSeeded, guestTasksCollection } = await import("./guest-tasks-collection")
const { guestParkingLotCollection } = await import("./guest-parking-lot-collection")
const { clearGuestData } = await import("./clear-guest-data")

describe("clearGuestData", () => {
  test("deletes guest tasks and parking-lot thoughts instead of copying them", async () => {
    await ensureGuestSeeded()
    expect(guestTasksCollection.size).toBe(INITIAL_SEED_TASKS.length)
    await guestParkingLotCollection.insert({
      id: "thought-1",
      text: "park this",
      createdAt: "2026-01-01T00:00:00.000Z",
    }).isPersisted.promise
    expect(guestParkingLotCollection.size).toBe(1)

    await clearGuestData()

    expect(guestTasksCollection.size).toBe(0)
    expect(guestParkingLotCollection.size).toBe(0)
    expect(guestTasksCollection.toArray).toEqual([])
    expect(guestParkingLotCollection.toArray).toEqual([])
  })
})
