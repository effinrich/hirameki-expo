import { useEffect, useState } from "react"

import { loadJson, saveJson, STORAGE_KEYS } from "../services/storage"

// null while loading from storage
export function useOnboardingFlag() {
  const [onboardingComplete, setOnboardingComplete] = useState<boolean | null>(null)

  useEffect(() => {
    let cancelled = false
    void loadJson(STORAGE_KEYS.onboardingComplete, false)
      .then((value) => {
        if (!cancelled) setOnboardingComplete(value === true)
      })
      .catch(() => {
        if (!cancelled) setOnboardingComplete(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const completeOnboarding = () => {
    setOnboardingComplete(true)
    void saveJson(STORAGE_KEYS.onboardingComplete, true)
  }

  return { onboardingComplete, completeOnboarding }
}
