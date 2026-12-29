import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const signInScreen = readFileSync(join(process.cwd(), "screens/sign-in/sign-in.tsx"), "utf8")
const emailForm = readFileSync(
  join(process.cwd(), "components/auth-options/partials/email-otp-form.tsx"),
  "utf8",
)
const otpCodeInput = readFileSync(
  join(process.cwd(), "components/auth-options/partials/otp-code-input.tsx"),
  "utf8",
)
const otpHook = readFileSync(join(process.cwd(), "hooks/use-email-otp-auth.ts"), "utf8")
const mainScreen = readFileSync(join(process.cwd(), "screens/main-screen/main-screen.tsx"), "utf8")
const mainAccountButton = readFileSync(
  join(process.cwd(), "screens/main-screen/partials/main-account-button.tsx"),
  "utf8",
)
const accountSheet = readFileSync(
  join(process.cwd(), "screens/main-screen/partials/account-sheet.tsx"),
  "utf8",
)

describe("Standardized sign-in flow", () => {
  test("SignInScreen uses shared AuthOptions, circular close chrome, and closes on auth", () => {
    expect(signInScreen).toContain("AuthOptions")
    expect(signInScreen).toContain('guestLabel="Keep going as guest"')
    expect(signInScreen).toContain("if (user) close()")
    expect(signInScreen).toContain("circular")
  })

  test("Email OTP flow supports both sign-in and sign-up with segmented 6-cell OTP and resend cooldown", () => {
    expect(otpHook).toContain("signIn.emailCode.sendCode")
    expect(otpHook).toContain("signUp.verifications.sendEmailCode")
    expect(otpHook).toContain("resendCooldown")
    expect(emailForm).toContain("OtpCodeInput")
    expect(emailForm).toContain('autoComplete="email"')
    expect(otpCodeInput).toContain('textContentType="oneTimeCode"')
    expect(otpCodeInput).toContain('autoComplete="one-time-code"')
  })

  test("Home header Sign in opens the /sign-in modal route and signed-in opens AccountSheet", () => {
    expect(mainScreen).toContain('router.push("/sign-in")')
    expect(mainAccountButton).toContain("AccountSheet")
    expect(accountSheet).toContain('"formSheet"')
    expect(accountSheet).toContain("Sign out")
  })
})
