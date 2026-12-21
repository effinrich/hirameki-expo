import { afterEach, describe, expect, mock, test } from "bun:test"

const kv = new Map<string, string>()

void mock.module("expo-sqlite/kv-store", () => ({
  SQLiteStorage: class {
    getItemSync(key: string) {
      return kv.get(key) ?? null
    }
    setItemSync(key: string, value: string) {
      kv.set(key, value)
    }
    removeItemSync(key: string) {
      kv.delete(key)
    }
    getAllKeysSync() {
      return [...kv.keys()]
    }
    getItemAsync(key: string) {
      return Promise.resolve(kv.get(key) ?? null)
    }
    setItemAsync(key: string, value: string) {
      kv.set(key, value)
      return Promise.resolve()
    }
    removeItemAsync(key: string) {
      kv.delete(key)
      return Promise.resolve()
    }
    getAllKeysAsync() {
      return Promise.resolve([...kv.keys()])
    }
  },
}))

const {
  getReminder,
  getReminders,
  reloadRemindersFromStorage,
  removeReminder,
  subscribeReminders,
  upsertReminder,
} = await import("./store")

describe("reminders store", () => {
  afterEach(() => {
    kv.clear()
    reloadRemindersFromStorage()
  })

  test("round-trips a reminder for a guest or signed-in task id", () => {
    upsertReminder("task_guest", { fireAt: 1_800_000_000_000, notificationId: "n1" })
    expect(getReminder("task_guest")).toEqual({
      fireAt: 1_800_000_000_000,
      notificationId: "n1",
    })
    expect(kv.get("untangle.reminders.v1")).toContain("task_guest")
  })

  test("overwrites the same task id and removes it", () => {
    upsertReminder("step_1", { fireAt: 10, notificationId: "a" })
    upsertReminder("step_1", { fireAt: 20, notificationId: null })
    expect(getReminder("step_1")).toEqual({ fireAt: 20, notificationId: null })
    removeReminder("step_1")
    expect(getReminder("step_1")).toBeUndefined()
    expect(getReminders()).toEqual({})
  })

  test("notifies subscribers on write", () => {
    let ticks = 0
    const stop = subscribeReminders(() => {
      ticks += 1
    })
    upsertReminder("t", { fireAt: 1, notificationId: "n" })
    removeReminder("t")
    stop()
    upsertReminder("t", { fireAt: 2, notificationId: "n" })
    expect(ticks).toBe(2)
  })

  test("ignores corrupt storage instead of throwing", () => {
    kv.set("untangle.reminders.v1", "{not-json")
    reloadRemindersFromStorage()
    expect(getReminders()).toEqual({})

    kv.set("untangle.reminders.v1", JSON.stringify({ bad: { fireAt: "soon" } }))
    reloadRemindersFromStorage()
    expect(getReminders()).toEqual({})
  })
})
