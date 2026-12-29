import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const signInScreen = readFileSync(join(process.cwd(), "screens/sign-in/sign-in.tsx"), "utf8")
const emailForm = readFileSync(
  join(process.cwd(), "components/auth-options/partials/email-otp-form.tsx"),
  "utf8",
)
const otpHook = readFileSync(join(process.cwd(), "hooks/use-email-otp-auth.ts"), "utf8")
const mainScreen = readFileSync(join(process.cwd(), "screens/main-screen/main-screen.tsx"), "utf8")

describe("Standardized sign-in flow", () => {
  test("SignInScreen uses shared AuthOptions and closes on auth", () => {
    expect(signInScreen).toContain("AuthOptions")
    expect(signInScreen).toContain('guestLabel="Keep going as guest"')
    expect(signInScreen).toContain("if (user) close()")
  })

  test("Email OTP flow supports both sign-in and sign-up with one-time-code hints", () => {
    expect(otpHook).toContain("signIn.emailCode.sendCode")
    expect(otpHook).toContain("signUp.verifications.sendEmailCode")
    expect(emailForm).toContain('textContentType="oneTimeCode"')
    expect(emailForm).toContain('autoComplete="email"')
  })

  test("Home header Sign in opens the /sign-in modal route", () => {
    expect(mainScreen).toContain('router.push("/sign-in")')
  })
})
