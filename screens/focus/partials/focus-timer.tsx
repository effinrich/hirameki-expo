import React from "react"
import { Text, View } from "react-native"

import { formatTimer, spokenTime } from "../utils"

import { Button } from "../../../components/button/button"
import { useAccessibleAnnouncement } from "../../../hooks/use-accessible-announcement"
import {
  FOCUS_ADJUST_MINUTES,
  canAdjustFocusMinutes,
} from "../../../src/shared/utils/focus-minutes"
import { Pause, Play } from "../../../theme/icons"

interface FocusTimerProps {
  secondsRemaining: number
  totalSeconds: number
  isRunning: boolean
  onToggleRunning: () => void
  onAddMinutes: (mins: number) => void
}

// Quiet cockpit timer: cue + progress, never louder than the spark. Pause is secondary to Claim.
export function FocusTimer({
  secondsRemaining,
  totalSeconds,
  isRunning,
  onToggleRunning,
  onAddMinutes,
}: FocusTimerProps) {
  const timeUp = secondsRemaining <= 0
  const progress =
    totalSeconds > 0 ? Math.min(1, Math.max(0, 1 - secondsRemaining / totalSeconds)) : 1
  const status = timeUp
    ? "Time's up. Keep going or finish when you're ready."
    : isRunning
      ? "Focusing on one thing"
      : "Paused — resume when ready"
  useAccessibleAnnouncement(status)

  return (
    <View className="gap-4">
      <View className="items-center gap-2">
        <Text
          accessibilityRole="timer"
          accessibilityLabel={spokenTime(secondsRemaining)}
          maxFontSizeMultiplier={1.4}
          adjustsFontSizeToFit
          numberOfLines={1}
          className="text-title1 font-bold text-text-secondary"
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {formatTimer(Math.max(secondsRemaining, 0))}
        </Text>
        <Text className="text-subhead text-text-secondary" accessibilityLiveRegion="polite">
          {status}
        </Text>
        <View
          className="w-full h-2 rounded-full bg-raised overflow-hidden"
          accessible
          accessibilityRole="progressbar"
          accessibilityValue={{
            min: 0,
            max: 100,
            now: Math.round(progress * 100),
          }}
        >
          <View
            className="w-full h-full bg-emphasis"
            style={{ transformOrigin: "left", transform: [{ scaleX: progress }] }}
          />
        </View>
      </View>

      {!timeUp ? (
        <View className="gap-3">
          <Button
            label={isRunning ? "Pause" : "Resume"}
            icon={isRunning ? Pause : Play}
            variant="secondary"
            size="lg"
            onPress={onToggleRunning}
          />
          <View className="flex-row gap-3">
            <Button
              label={`-${FOCUS_ADJUST_MINUTES} min`}
              variant="ghost"
              size="lg"
              disabled={!canAdjustFocusMinutes(secondsRemaining, -FOCUS_ADJUST_MINUTES)}
              onPress={() => onAddMinutes(-FOCUS_ADJUST_MINUTES)}
              accessibilityHint="Shortens the remaining sprint"
              className="flex-1"
            />
            <Button
              label={`+${FOCUS_ADJUST_MINUTES} min`}
              variant="ghost"
              size="lg"
              onPress={() => onAddMinutes(FOCUS_ADJUST_MINUTES)}
              accessibilityHint="Extends the remaining sprint"
              className="flex-1"
            />
          </View>
        </View>
      ) : null}
    </View>
  )
}
