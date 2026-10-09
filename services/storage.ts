import AsyncStorage from "@react-native-async-storage/async-storage"
import { logWarn } from "../src/shared/utils/logger"

import { logWarn } from "../src/shared/utils/logger"

export const STORAGE_KEYS = {
  onboardingComplete: "untangle.onboarding-complete.v1",
} as const

export async function loadJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key)
    return raw == null ? fallback : (JSON.parse(raw) as T)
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
