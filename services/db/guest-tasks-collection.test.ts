import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test"

import type { StorageApi, StorageEventApi } from "@tanstack/db"

import { INITIAL_SEED_TASKS } from "../../src/data/seed-data"

const store = new Map<string, string>()

const STORAGE_KEYS = {
  guestTasks: "untangle.guest.tasks.v1",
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

// Imported after mock.module so the real expo-sqlite and expo-crypto modules never load.
const { ensureGuestSeeded, guestTasksCollection } = await import("./guest-tasks-collection")

describe("ensureGuestSeeded", () => {
  const originalStructuredClone = globalThis.structuredClone

  beforeEach(() => {
    // Hermes, the iOS/Android JS engine, has no structuredClone.
    Reflect.deleteProperty(globalThis, "structuredClone")
  })

  afterEach(() => {
    globalThis.structuredClone = originalStructuredClone
  })

  test("seeds the sample tasks without structuredClone and leaves the source data untouched", async () => {
    const originalSeeds = JSON.stringify(INITIAL_SEED_TASKS)

    await ensureGuestSeeded()

    expect(guestTasksCollection.size).toBe(INITIAL_SEED_TASKS.length)
    expect(store.get(STORAGE_KEYS.guestSeeded)).toBe("1")

    const seeded = guestTasksCollection.get(INITIAL_SEED_TASKS[0].id)
    expect(seeded?.title).toBe(INITIAL_SEED_TASKS[0].title)
    expect(seeded?.substeps).toEqual(INITIAL_SEED_TASKS[0].substeps)
    expect(seeded?.substeps).not.toBe(INITIAL_SEED_TASKS[0].substeps)
    expect(JSON.stringify(INITIAL_SEED_TASKS)).toBe(originalSeeds)
  })
})

describe("restoring a deleted guest task", () => {
  test("re-inserting the snapshot brings back the same task in the same place", async () => {
    await ensureGuestSeeded()
    const byNewest = () =>
      guestTasksCollection.toArray
        .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id))
        .map((task) => task.id)
    const before = byNewest()
    const target = guestTasksCollection.get(before[1])
    if (!target) throw new Error("seed task missing")
    const snapshot: typeof target = JSON.parse(JSON.stringify(target))

    await guestTasksCollection.delete(target.id).isPersisted.promise
    expect(guestTasksCollection.has(target.id)).toBe(false)

    await guestTasksCollection.insert(snapshot).isPersisted.promise
    expect(guestTasksCollection.get(target.id)).toEqual(snapshot)
    expect(byNewest()).toEqual(before)
  })
})
