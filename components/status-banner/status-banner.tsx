import React from "react"
import { Pressable, Text, View } from "react-native"

import { useAccessibleAnnouncement } from "../../hooks/use-accessible-announcement"
import { TONE_STYLES } from "./consts"
import { StatusBannerTone } from "./types"

interface StatusBannerProps {
  title: string
  message: string
  tone?: StatusBannerTone
  actionLabel?: string
  onAction?: () => void
}

export function StatusBanner({
  title,
  message,
  tone = "error",
  actionLabel,
  onAction,
}: StatusBannerProps) {
  const style = TONE_STYLES[tone]
  const Icon = style.icon
  useAccessibleAnnouncement(`${title}. ${message}`)

  return (
    <View
      accessibilityRole={style.urgent ? "alert" : undefined}
      accessibilityLiveRegion={style.urgent ? "assertive" : "polite"}
      className={`flex-row gap-3 p-4 rounded-2xl border ${style.container}`}
    >
      <Icon size={22} color={style.iconColor} accessible={false} />
      <View className="flex-1 gap-1">
        <Text className="text-callout font-semibold text-text-primary">{title}</Text>
        <Text className={`text-subhead ${style.message}`}>{message}</Text>
        {actionLabel && onAction ? (
          <Pressable
            onPress={onAction}
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            hitSlop={8}
            className="self-start min-h-touch justify-center active:opacity-70"
          >
            <Text
              className={`text-callout font-semibold underline ${
                style.urgent ? "text-text-primary" : "text-accent-text"
              }`}
            >
              {actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  )
}
