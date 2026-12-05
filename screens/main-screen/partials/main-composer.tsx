import React, { ComponentRef, RefObject } from "react"
import { Text, TextInput, View } from "react-native"

import { AppleSignInButton } from "../../../components/apple-sign-in-button/apple-sign-in-button"
import { Button } from "../../../components/button/button"
import { StatusBanner } from "../../../components/status-banner/status-banner"
import { TextField } from "../../../components/text-field/text-field"
import { useAccessibleAnnouncement } from "../../../hooks/use-accessible-announcement"
import { useStackedLayout } from "../../../hooks/use-stacked-layout"
import { Mic, Sparkles, Square } from "../../../theme/icons"
import { UntangleStatus } from "../types"
import { composerBanner } from "../utils"

interface MainComposerProps {
  inputRef: RefObject<ComponentRef<typeof TextInput> | null>
  text: string
  onChangeText: (text: string) => void
  status: UntangleStatus
  emptyError: boolean
  canSubmit: boolean
  isRecording: boolean
  isTranscribing: boolean
  onStartRecording: () => void
  onStopRecording: () => void
  onSubmit: () => void
  signedIn: boolean
  canSignIn: boolean
  onSignIn: () => void
  appleSignInAvailable: boolean
  onSignInWithApple: () => void
}

export function MainComposer({
  inputRef,
  text,
  onChangeText,
  status,
  emptyError,
  canSubmit,
  isRecording,
  isTranscribing,
  onStartRecording,
  onStopRecording,
  onSubmit,
  signedIn,
  canSignIn,
  onSignIn,
  appleSignInAvailable,
  onSignInWithApple,
}: MainComposerProps) {
  const untangling = status.state === "untangling"
  const banner = composerBanner(status, signedIn)
  const stacked = useStackedLayout()
  const signInAction = banner?.action === "sign-in"
  useAccessibleAnnouncement(isRecording ? "Listening. Tap Stop when you're done." : "")

  return (
    <View className="bg-surface rounded-2xl p-4 gap-4">
      <TextField
        ref={inputRef}
        label="What's on your mind?"
        helper="Dump everything, messy is fine. Hira turns it into small next steps."
        error={emptyError ? "Type or speak a few thoughts first." : undefined}
        placeholder="Call dentist, renew insurance, finish slides…"
        value={text}
        onChangeText={onChangeText}
        editable={!untangling}
        multiline
      />

      {isRecording ? (
        <View className="flex-row items-center gap-2" accessibilityLiveRegion="polite">
          <View className="w-2.5 h-2.5 rounded-full bg-danger" accessible={false} />
          <Text className="text-subhead text-text-secondary">
            Listening… tap Stop when you’re done.
          </Text>
        </View>
      ) : null}

      <View className={stacked ? "gap-3" : "flex-row gap-3"}>
        <Button
          label={isRecording ? "Stop" : "Speak"}
          loadingLabel="Transcribing…"
          accessibilityHint={isRecording ? undefined : "Record your thoughts instead of typing"}
          icon={isRecording ? Square : Mic}
          variant="secondary"
          size="lg"
          loading={isTranscribing}
          disabled={untangling}
          onPress={isRecording ? onStopRecording : onStartRecording}
        />
        <Button
          label="Break it down"
          loadingLabel="Breaking it down…"
          accessibilityHint="Turns your thoughts into small next steps"
          icon={Sparkles}
          size="lg"
          loading={untangling}
          disabled={!canSubmit || isRecording || isTranscribing}
          onPress={onSubmit}
          className={stacked ? "" : "flex-1"}
        />
      </View>

      {banner ? (
        <>
          {signInAction && appleSignInAvailable ? (
            <AppleSignInButton onPress={onSignInWithApple} />
          ) : null}
          <StatusBanner
            tone={banner.tone}
            title={banner.title}
            message={banner.message}
            actionLabel={signInAction ? (canSignIn ? "Sign in with Google" : undefined) : "Try again"}
            onAction={signInAction ? onSignIn : onSubmit}
          />
        </>
      ) : null}
    </View>
  )
}
