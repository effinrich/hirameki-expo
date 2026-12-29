import React from "react"
import { Text, View } from "react-native"

import { Button } from "../../button/button"
import { StatusBanner } from "../../status-banner/status-banner"
import { TextField } from "../../text-field/text-field"

import type { EmailOtpStep } from "../../../hooks/use-email-otp-auth"

interface EmailOtpFormProps {
  step: Exclude<EmailOtpStep, "idle">
  email: string
  onChangeEmail: (next: string) => void
  code: string
  onChangeCode: (next: string) => void
  busy: boolean
  error: string | null
  onClearError: () => void
  onSendCode: () => void
  onVerifyCode: () => void
  onResendCode: () => void
  onBack: () => void
}

export function EmailOtpForm({
  step,
  email,
  onChangeEmail,
  code,
  onChangeCode,
  busy,
  error,
  onClearError,
  onSendCode,
  onVerifyCode,
  onResendCode,
  onBack,
}: EmailOtpFormProps) {
  if (step === "email") {
    return (
      <View className="gap-3">
        <TextField
          testID="auth-email-input"
          label="Email address"
          helper="We'll send a 6-digit code — no password needed."
          placeholder="you@example.com"
          value={email}
          onChangeText={(next) => {
            onChangeEmail(next)
            if (error) onClearError()
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          autoCorrect={false}
          returnKeyType="send"
          onSubmitEditing={onSendCode}
        />
        {error ? (
          <StatusBanner
            tone="info"
            compact
            title="Check your email"
            message={error}
            actionLabel="Dismiss"
            onAction={onClearError}
          />
        ) : null}
        <Button
          testID="auth-send-code-button"
          label="Send code"
          loadingLabel="Sending…"
          size="lg"
          loading={busy}
          disabled={busy || !email.trim()}
          onPress={onSendCode}
        />
        <Button label="Back" variant="ghost" disabled={busy} onPress={onBack} />
      </View>
    )
  }

  return (
    <View className="gap-3">
      <Text className="text-subhead text-text-secondary">
        Enter the 6-digit code sent to <Text className="text-text-primary font-semibold">{email}</Text>.
      </Text>
      <TextField
        testID="auth-code-input"
        label="Verification code"
        placeholder="123456"
        value={code}
        onChangeText={(next) => {
          onChangeCode(next.replaceAll(/\D/g, "").slice(0, 6))
          if (error) onClearError()
        }}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={6}
        returnKeyType="done"
        onSubmitEditing={onVerifyCode}
      />
      {error ? (
        <StatusBanner
          tone="info"
          compact
          title="Couldn't verify code"
          message={error}
          actionLabel="Dismiss"
          onAction={onClearError}
        />
      ) : null}
      <Button
        testID="auth-verify-code-button"
        label="Verify code"
        loadingLabel="Verifying…"
        size="lg"
        loading={busy}
        disabled={busy || code.trim().length < 4}
        onPress={onVerifyCode}
      />
      <View className="flex-row justify-between gap-2">
        <Button label="Change email" variant="ghost" disabled={busy} onPress={onBack} />
        <Button label="Resend code" variant="ghost" disabled={busy} onPress={onResendCode} />
      </View>
    </View>
  )
}
