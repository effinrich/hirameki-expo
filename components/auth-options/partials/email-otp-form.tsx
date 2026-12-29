import React from "react"
import { Text, View } from "react-native"

import { Button } from "../../button/button"
import { StatusBanner } from "../../status-banner/status-banner"
import { TextField } from "../../text-field/text-field"

import { useEmailOtpAuth } from "../../../hooks/use-email-otp-auth"

interface EmailOtpFormProps {
  onCancel: () => void
  onComplete?: () => void
}

export function EmailOtpForm({ onCancel, onComplete }: EmailOtpFormProps) {
  const {
    step,
    email,
    setEmail,
    code,
    setCode,
    busy,
    error,
    clearError,
    backToEmail,
    sendCode,
    verifyCode,
    resendCode,
  } = useEmailOtpAuth(onComplete)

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
            setEmail(next)
            if (error) clearError()
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          autoCorrect={false}
          returnKeyType="send"
          onSubmitEditing={() => {
            void sendCode()
          }}
        />
        {error ? (
          <StatusBanner
            tone="info"
            compact
            title="Check your email"
            message={error}
            actionLabel="Dismiss"
            onAction={clearError}
          />
        ) : null}
        <Button
          testID="auth-send-code-button"
          label="Send code"
          loadingLabel="Sending…"
          size="lg"
          loading={busy}
          disabled={busy || !email.trim()}
          onPress={() => {
            void sendCode()
          }}
        />
        <Button label="Back" variant="ghost" disabled={busy} onPress={onCancel} />
      </View>
    )
  }

  return (
    <View className="gap-3">
      <Text className="text-subhead text-text-secondary">
        Enter the 6-digit code sent to{" "}
        <Text className="text-text-primary font-semibold">{email}</Text>.
      </Text>
      <TextField
        testID="auth-code-input"
        label="Verification code"
        placeholder="123456"
        value={code}
        onChangeText={(next) => {
          setCode(next.replaceAll(/\D/g, "").slice(0, 6))
          if (error) clearError()
        }}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={6}
        returnKeyType="done"
        onSubmitEditing={() => {
          void verifyCode()
        }}
      />
      {error ? (
        <StatusBanner
          tone="info"
          compact
          title="Couldn't verify code"
          message={error}
          actionLabel="Dismiss"
          onAction={clearError}
        />
      ) : null}
      <Button
        testID="auth-verify-code-button"
        label="Verify code"
        loadingLabel="Verifying…"
        size="lg"
        loading={busy}
        disabled={busy || code.trim().length < 4}
        onPress={() => {
          void verifyCode()
        }}
      />
      <View className="flex-row justify-between gap-2">
        <Button label="Change email" variant="ghost" disabled={busy} onPress={backToEmail} />
        <Button
          label="Resend code"
          variant="ghost"
          disabled={busy}
          onPress={() => {
            void resendCode()
          }}
        />
      </View>
    </View>
  )
}
