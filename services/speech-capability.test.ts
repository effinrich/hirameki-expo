import { describe, expect, test } from "bun:test"

import { canUseOnDevice } from "./speech-capability"

describe("canUseOnDevice", () => {
  test("uses on-device recognition only when the service and on-device engine are both present", () => {
    expect(canUseOnDevice({ recognitionAvailable: true, onDeviceSupported: true })).toBe(true)
  })

  test("falls back when the device has no recognition service", () => {
    expect(canUseOnDevice({ recognitionAvailable: false, onDeviceSupported: true })).toBe(false)
  })

  test("falls back when recognition exists but on-device is unsupported", () => {
    expect(canUseOnDevice({ recognitionAvailable: true, onDeviceSupported: false })).toBe(false)
  })

  test("falls back when neither capability is present", () => {
    expect(canUseOnDevice({ recognitionAvailable: false, onDeviceSupported: false })).toBe(false)
  })
})
