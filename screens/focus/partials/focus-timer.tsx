import React from "react"
import { Text, View } from "react-native"

import { Button } from "../../../components/button/button"
import { useAccessibleAnnouncement } from "../../../hooks/use-accessible-announcement"
import { Check, Pause, Play } from "../../../theme/icons"
import { formatTimer, spokenTime, timerToggleLabel } from "../utils"

interface FocusTimerProps {
  secondsRemaining: number
  totalSeconds: number
  isRunning: boolean
  hasStarted: boolean
  needsPermission: boolean
  onToggleRunning: () => void
  onComplete: () => void
}

export function FocusTimer({
  secondsRemaining,
  totalSeconds,
  isRunning,
  hasStarted,
  needsPermission,
  onToggleRunning,
  onComplete,
}: FocusTimerProps) {
  const timeUp = secondsRemaining <= 0
  const progress = totalSeconds > 0 ? 1 - secondsRemaining / totalSeconds : 1
  const status = timeUp
    ? "Time's up. Nice work."
    : !hasStarted
      ? "Ready when you are"
      : isRunning
        ? "Focusing"
        : "Paused"
  useAccessibleAnnouncement(status)

  return (
    <View className="gap-6">
      <View className="items-center gap-2">
        <Text
          accessibilityRole="timer"
          accessibilityLabel={spokenTime(secondsRemaining)}
          maxFontSizeMultiplier={1.5}
          adjustsFontSizeToFit
          numberOfLines={1}
          className="text-display font-bold text-text-primary"
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {formatTimer(Math.max(secondsRemaining, 0))}
        </Text>
        <Text className="text-callout text-text-secondary" accessibilityLiveRegion="polite">
          {status}
        </Text>
        <View className="w-full h-2 rounded-full bg-raised overflow-hidden" accessible={false}>
          <View className="h-full bg-accent" style={{ width: `${Math.round(progress * 100)}%` }} />
        </View>
        {needsPermission ? (
          <Text className="text-footnote text-text-secondary text-center">
            When you start, Untangle asks once to send a notification, so you’ll know when time’s up
            even if you leave the app.
          </Text>
        ) : null}
      </View>

      <View className="flex-row flex-wrap gap-3">
        {!timeUp ? (
          <Button
            label={timerToggleLabel(hasStarted, isRunning)}
            icon={isRunning ? Pause : Play}
            variant={hasStarted ? "secondary" : "primary"}
            size="lg"
            onPress={onToggleRunning}
            className="flex-1 min-w-[140px]"
          />
        ) : null}
        <Button
          label="Mark done"
          accessibilityHint="Completes this step and closes focus"
          icon={Check}
          variant="success"
          size="lg"
          onPress={onComplete}
          className="flex-1 min-w-[140px]"
        />
      </View>
    </View>
  )
}
