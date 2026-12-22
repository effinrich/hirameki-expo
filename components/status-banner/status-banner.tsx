import React from "react"
import { Pressable, Text, View } from "react-native"

import { IconButton } from "../icon-button/icon-button"

import { useAccessibleAnnouncement } from "../../hooks/use-accessible-announcement"
import { useThemeColors } from "../../hooks/use-theme-colors"
import { X } from "../../theme/icons"
import { continuousCorner } from "../../theme/styles"

import { TONE_STYLES } from "./consts"
import { StatusBannerTone } from "./types"

interface StatusBannerProps {
  title: string
  message: string
  tone?: StatusBannerTone
  compact?: boolean
  actionLabel?: string
  onAction?: () => void
}

export function StatusBanner({
  title,
  message,
  tone = "error",
  compact = false,
  actionLabel,
  onAction,
}: StatusBannerProps) {
  const colors = useThemeColors()
  const style = TONE_STYLES[tone]
  const Icon = style.icon
  const iconDismiss = compact && actionLabel === "Dismiss" && onAction
  const textAction = actionLabel && onAction && !iconDismiss
  useAccessibleAnnouncement(`${title}. ${message}`)

  return (
    <View
      accessibilityRole={style.urgent ? "alert" : undefined}
      accessibilityLiveRegion={style.urgent ? "assertive" : "polite"}
      style={continuousCorner}
      className={`flex-row items-start rounded-xl border ${
        compact ? "gap-2 px-3 py-2" : "gap-3 p-4 rounded-2xl"
      } ${style.container}`}
    >
      <Icon size={compact ? 18 : 22} color={colors[style.iconToken]} accessible={false} />
      <View className="flex-1 gap-0.5">
        <Text className="text-body font-semibold text-text-primary">{title}</Text>
        <Text className={`text-subhead ${style.message}`}>{message}</Text>
        {textAction ? (
          <Pressable
            onPress={onAction}
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            className="self-start min-h-touch min-w-touch justify-center active:opacity-70"
          >
            <Text className="text-body font-semibold underline text-text-primary">
              {actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {iconDismiss ? (
        <IconButton
          icon={X}
          accessibilityLabel={actionLabel}
          onPress={onAction}
          color={colors["text-secondary"]}
        />
      ) : null}
    </View>
  )
}
