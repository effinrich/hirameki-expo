import { useState } from "react"
import { useSignIn, useSignUp } from "@clerk/expo"

export type EmailOtpStep = "idle" | "email" | "code"
type AuthMode = "sign-in" | "sign-up"

function firstClerkError(error: unknown, fallback: string): string {
  if (!error || typeof error !== "object") return fallback
  const record = error as { longMessage?: string; message?: string; code?: string }
  if (record.code === "form_code_incorrect") return "That code didn't match. Check it and try again."
  if (record.code === "verification_expired") return "That code expired. Send a fresh one."
  if (record.code === "form_param_format_invalid") return "Enter a valid email address."
  return record.longMessage || record.message || fallback
}

function isNotFoundError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false
  return (error as { code?: string }).code === "form_identifier_not_found"
}

export function useEmailOtpAuth(onComplete?: () => void) {
  const { signIn } = useSignIn()
  const { signUp } = useSignUp()
  const [step, setStep] = useState<EmailOtpStep>("idle")
  const [mode, setMode] = useState<AuthMode>("sign-in")
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const openEmail = () => {
    setError(null)
    setStep("email")
  }

  const backToEmail = () => {
    setError(null)
    setCode("")
    setStep("email")
  }

  const reset = () => {
    setError(null)
    setCode("")
    setStep("idle")
  }

  const sendCode = async () => {
    const trimmed = email.trim()
    if (!trimmed || !trimmed.includes("@")) {
      setError("Enter a valid email address.")
      return
    }
    setBusy(true)
    setError(null)
    try {
      const signInResult = await signIn.emailCode.sendCode({ emailAddress: trimmed })
      if (!signInResult.error) {
        setMode("sign-in")
        setCode("")
        setStep("code")
        return
      }
      if (!isNotFoundError(signInResult.error)) {
        setError(firstClerkError(signInResult.error, "Couldn't send a code. Try again."))
        return
      }

      const createResult = await signUp.create({ emailAddress: trimmed })
      if (createResult.error) {
        setError(firstClerkError(createResult.error, "Couldn't start sign-up. Try again."))
        return
      }
      const verifySend = await signUp.verifications.sendEmailCode()
      if (verifySend.error) {
        setError(firstClerkError(verifySend.error, "Couldn't send a code. Try again."))
        return
      }
      setMode("sign-up")
      setCode("")
      setStep("code")
    } catch {
      setError("Couldn't send a code right now. Check your connection and try again.")
    } finally {
      setBusy(false)
    }
  }

  const verifyCode = async () => {
    const trimmed = code.trim()
    if (trimmed.length < 4) {
      setError("Enter the 6-digit code from your email.")
      return
    }
    setBusy(true)
    setError(null)
    try {
      if (mode === "sign-in") {
        const result = await signIn.emailCode.verifyCode({ code: trimmed })
        if (result.error) {
          setError(firstClerkError(result.error, "Couldn't verify that code. Try again."))
          return
        }
        const finalized = await signIn.finalize()
        if (finalized.error) {
          setError(firstClerkError(finalized.error, "Couldn't finish signing in. Try again."))
          return
        }
      } else {
        const result = await signUp.verifications.verifyEmailCode({ code: trimmed })
        if (result.error) {
          setError(firstClerkError(result.error, "Couldn't verify that code. Try again."))
          return
        }
        const finalized = await signUp.finalize()
        if (finalized.error) {
          setError(firstClerkError(finalized.error, "Couldn't finish signing up. Try again."))
          return
        }
      }
      onComplete?.()
    } catch {
      setError("Couldn't verify that code right now. Try again.")
    } finally {
      setBusy(false)
    }
  }

  const resendCode = async () => {
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      const result =
        mode === "sign-in"
          ? await signIn.emailCode.sendCode()
          : await signUp.verifications.sendEmailCode()
      if (result.error) {
        setError(firstClerkError(result.error, "Couldn't resend the code. Try again."))
      }
    } catch {
      setError("Couldn't resend the code right now.")
    } finally {
      setBusy(false)
    }
  }

  return {
    step,
    email,
    setEmail,
    code,
    setCode,
    busy,
    error,
    clearError: () => setError(null),
    openEmail,
    backToEmail,
    reset,
    sendCode,
    verifyCode,
    resendCode,
  }
}
