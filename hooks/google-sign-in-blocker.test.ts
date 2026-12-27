import { describe, expect, test } from "bun:test"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

import {
  GOOGLE_SIGN_IN_FAILED,
  SIGN_IN_UNAVAILABLE,
} from "../services/sign-in-errors"

const root = process.cwd()

describe("sign-in unavailable copy", () => {
  test("user-facing messages do not name env vars", () => {
    expect(GOOGLE_SIGN_IN_FAILED).not.toContain("EXPO_PUBLIC_")
    expect(SIGN_IN_UNAVAILABLE).not.toContain("EXPO_PUBLIC_")
    expect(GOOGLE_SIGN_IN_FAILED).toBe(
      "Couldn't sign in with Google. You can keep using Hira as a guest.",
    )
    expect(SIGN_IN_UNAVAILABLE).toBe(
      "Sign-in isn't available right now. You can keep using Hira as a guest.",
    )
  })

  test("the Firebase Google sign-in blocker is gone; Clerk copy lives in sign-in-errors", () => {
    expect(existsSync(join(root, "hooks/google-sign-in-blocker.ts"))).toBe(false)
    const docs = readFileSync(join(root, "docs/clerk-auth.md"), "utf8")
    expect(docs).toContain("Expo Go cannot load `@clerk/expo-google-signin`")
  })
})
