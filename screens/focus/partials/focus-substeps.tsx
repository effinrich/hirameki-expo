import React from "react"
import { Pressable, Text, View } from "react-native"

import { MICRO_STEPS_LABEL } from "../consts"

import { Button } from "../../../components/button/button"
import { StatusBanner } from "../../../components/status-banner/status-banner"
import { useThemeColors } from "../../../hooks/use-theme-colors"
import type { MicroTask } from "../../../services/api"
import { Check, ChevronDown, Sparkles } from "../../../theme/icons"
import { continuousCorner } from "../../../theme/styles"

interface FocusSubstepsProps {
  open: boolean
  onToggleOpen: () => void
  substeps: MicroTask["substeps"]
  onToggleSubstep: (substepId: string) => void
  isBreakingDown: boolean
  breakdownError: string | null
  onDismissError: () => void
  onBreakdownFurther: () => void
}

export function FocusSubsteps({
  open,
  onToggleOpen,
  substeps,
  onToggleSubstep,
  isBreakingDown,
  breakdownError,
  onDismissError,
  onBreakdownFurther,
}: FocusSubstepsProps) {
  const colors = useThemeColors()
  const completedCount = substeps.filter((step) => step.completed).length
  const totalCount = substeps.length
  const summary =
    totalCount > 0 ? `${MICRO_STEPS_LABEL} (${completedCount}/${totalCount})` : MICRO_STEPS_LABEL

  return (
    <View style={continuousCorner} className="rounded-2xl bg-surface overflow-hidden">
      <Pressable
        testID="focus-substeps-toggle"
        onPress={onToggleOpen}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={
          totalCount > 0
            ? `${MICRO_STEPS_LABEL}, ${completedCount} of ${totalCount} done`
            : `${MICRO_STEPS_LABEL}, none yet`
        }
        accessibilityHint={open ? "Hides micro-steps" : "Shows micro-steps and break down option"}
        className="min-h-touch flex-row items-center justify-between gap-3 px-4 py-3 active:opacity-80"
      >
        <Text className="flex-1 text-body font-semibold text-text-primary">{summary}</Text>
        <ChevronDown
          size={20}
          color={colors["text-secondary"]}
          accessible={false}
          style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}
        />
      </Pressable>

      {open ? (
        <View className="gap-3 px-4 pb-4 border-t border-divider pt-3">
          {totalCount === 0 ? (
            <Text className="text-footnote text-text-secondary">
              Still feels too big? Break it into tiny, low-friction moves.
            </Text>
          ) : (
            substeps.map((step) => (
              <Pressable
                key={step.id}
                testID={`focus-substep-${step.id}`}
                onPress={() => onToggleSubstep(step.id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: step.completed }}
                accessibilityLabel={step.text}
                className="min-h-touch flex-row items-center gap-3 py-1 active:opacity-70"
              >
                <View
                  accessible={false}
                  style={continuousCorner}
                  className={`w-6 h-6 rounded-md items-center justify-center border-2 ${
                    step.completed
                      ? "bg-success border-success"
                      : "bg-transparent border-border-control"
                  }`}
                >
                  {step.completed ? (
                    <Check size={14} color={colors["on-success"]} strokeWidth={3} />
                  ) : null}
                </View>
                <Text
                  className={`flex-1 text-body ${
                    step.completed ? "text-text-tertiary line-through" : "text-text-primary"
                  }`}
                >
                  {step.text}
                </Text>
              </Pressable>
            ))
          )}

          {breakdownError ? (
            <StatusBanner
              tone="info"
              compact
              title="Couldn't break this down"
              message={breakdownError}
              actionLabel="Dismiss"
              onAction={onDismissError}
            />
          ) : null}

          <Button
            testID="focus-breakdown-button"
            label="Break down further"
            loadingLabel="Breaking it down…"
            icon={Sparkles}
            variant="secondary"
            loading={isBreakingDown}
            disabled={isBreakingDown}
            onPress={onBreakdownFurther}
          />
        </View>
      ) : null}
    </View>
  )
}
