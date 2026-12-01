import AsyncStorage from "@react-native-async-storage/async-storage"

import { logWarn } from "../src/shared/utils/logger"

export const STORAGE_KEYS = {
  onboardingComplete: "untangle.onboarding-complete.v1",
} as const

export async function loadJson(key: string, fallback: unknown): Promise<unknown> {
  try {
    const raw = await AsyncStorage.getItem(key)
    if (raw == null) return fallback
    const value: unknown = JSON.parse(raw)
    return value
  } catch (error) {
    logWarn(`Failed to read ${key}:`, error)
    return fallback
  }
}

export async function saveJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    logWarn(`Failed to write ${key}:`, error)
  }
}
