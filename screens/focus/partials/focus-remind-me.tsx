import React from "react"
import { Modal, Pressable, Text, View } from "react-native"

import { REMINDER_PRESET_OPTIONS } from "../consts"
import { ReminderPreset } from "../types"

import { Button } from "../../../components/button/button"
import { IconButton } from "../../../components/icon-button/icon-button"
import { OptionRow } from "../../../components/option-row/option-row"
import { SheetFooter } from "../../../components/sheet-footer/sheet-footer"
import colors from "../../../theme/colors"
import { AlarmClock, X } from "../../../theme/icons"

interface FocusRemindMeProps {
  chipLabel: string | null
  selectedPreset: ReminderPreset | null
  canClear: boolean
  sheetOpen: boolean
  onOpen: () => void
  onClose: () => void
  onSelectPreset: (preset: ReminderPreset) => void
  onClear: () => void
}

export function FocusRemindMe({
  chipLabel,
  selectedPreset,
  canClear,
  sheetOpen,
  onOpen,
  onClose,
  onSelectPreset,
  onClear,
}: FocusRemindMeProps) {
  const rowLabel = chipLabel ?? "Remind me later"

  return (
    <>
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={rowLabel}
        accessibilityHint="Opens reminder times for this step"
        className="min-h-touch flex-row items-center gap-3 rounded-2xl bg-surface px-4 py-3 active:opacity-80"
      >
        <AlarmClock size={20} color={colors["emphasis-text"]} accessible={false} />
        <Text className="flex-1 text-body font-semibold text-text-primary">{rowLabel}</Text>
      </Pressable>

      <Modal
        visible={sheetOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={onClose}
      >
        <View className="flex-1 bg-canvas">
          <View className="flex-row items-center justify-between px-4 pt-4 pb-2">
            <Text
              className="text-title2 font-semibold text-text-primary"
              accessibilityRole="header"
            >
              Remind me later
            </Text>
            <IconButton icon={X} accessibilityLabel="Close" onPress={onClose} />
          </View>
          <View className="flex-1 gap-2 px-4 pt-2">
            {REMINDER_PRESET_OPTIONS.map((option) => (
              <OptionRow
                key={option.id}
                label={option.label}
                description={option.description}
                selected={selectedPreset === option.id}
                onSelect={() => onSelectPreset(option.id)}
              />
            ))}
          </View>
          {canClear ? (
            <SheetFooter>
              <Button label="Clear reminder" variant="ghost" onPress={onClear} />
            </SheetFooter>
          ) : null}
        </View>
      </Modal>
    </>
  )
}
