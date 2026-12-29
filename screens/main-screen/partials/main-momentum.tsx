import React, { useMemo, useState } from "react"
import { Pressable, Text, View } from "react-native"

import { momentumStats } from "../utils"

import { useThemeColors } from "../../../hooks/use-theme-colors"
import type { MicroTask } from "../../../services/api"
import { ChevronDown } from "../../../theme/icons"

interface MainMomentumProps {
  tasks: MicroTask[]
}

// Calm, guilt-free wins ledger matching web's DopamineTracker — data, not tiles or streaks.
export function MainMomentum({ tasks }: MainMomentumProps) {
  const colors = useThemeColors()
  const [open, setOpen] = useState(false)
  const stats = useMemo(() => momentumStats(tasks), [tasks])

  if (stats.totalCount === 0) return null

  return (
    <View className="mt-6 pt-4 border-t border-divider gap-2">
      <Pressable
        testID="main-momentum-toggle"
        onPress={() => setOpen((prev) => !prev)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`Momentum, ${stats.completedCount} done`}
        accessibilityHint={open ? "Hides progress by area" : "Shows progress by area"}
        className="min-h-touch flex-row items-center justify-between gap-3 active:opacity-75"
      >
        <View className="flex-row items-baseline gap-2 flex-1">
          <Text className="text-body font-semibold text-text-primary">Momentum</Text>
          <Text
            className="text-subhead text-text-secondary"
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {stats.completedCount} done
          </Text>
        </View>
        <ChevronDown
          size={18}
          color={colors["text-secondary"]}
          accessible={false}
          style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}
        />
      </Pressable>

      {open ? (
        <View className="gap-2 pb-2">
          <Text className="text-footnote text-text-secondary">By area</Text>
          {stats.areas.map(({ area, completed, total, percent }) => (
            <View key={area} className="flex-row items-center gap-3">
              <Text className="text-subhead text-text-primary flex-1" numberOfLines={1}>
                {area}
              </Text>
              <View className="flex-1 h-px bg-divider" accessible={false} />
              <Text
                className="text-subhead text-text-secondary"
                style={{ fontVariant: ["tabular-nums"] }}
              >
                {completed}/{total} ({percent}%)
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  )
}
