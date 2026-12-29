import React from "react"
import { Modal, Platform, Text, View } from "react-native"

import { IconButton } from "../../icon-button/icon-button"
import { SheetFooter } from "../../sheet-footer/sheet-footer"
import { Button } from "../../button/button"
import { SpoonCount, parseSpoons, spoonsLabel } from "../../../src/shared/utils/spoons"
import { X } from "../../../theme/icons"

import { TaskSpoons } from "./task-spoons"

interface SpoonPickerSheetProps {
  visible: boolean
  title: string
  value: unknown
  energyLevel?: unknown
  onSelect: (spoons: SpoonCount) => void
  onClose: () => void
}

export function SpoonPickerSheet({
  visible,
  title,
  value,
  energyLevel,
  onSelect,
  onClose,
}: SpoonPickerSheetProps) {
  const current = parseSpoons({ spoons: value, energyLevel })

  const handleSelect = (spoons: SpoonCount) => {
    onSelect(spoons)
    onClose()
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle={Platform.OS === "ios" ? "formSheet" : "pageSheet"}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-canvas">
        <View className="flex-row items-center justify-between px-4 pt-4 pb-2">
          <Text className="text-title2 font-semibold text-text-primary" accessibilityRole="header">
            Energy cost
          </Text>
          <IconButton testID="spoon-sheet-close" icon={X} accessibilityLabel="Close" onPress={onClose} />
        </View>
        <View className="flex-1 px-4 py-6 gap-4">
          <Text className="text-body font-semibold text-text-primary" numberOfLines={2}>
            {title}
          </Text>
          <Text className="text-subhead text-text-secondary">
            Currently {spoonsLabel(current)}. Tap to change how much energy this step takes.
          </Text>
          <View className="self-start rounded-2xl bg-surface px-3 py-2">
            <TaskSpoons value={value} energyLevel={energyLevel} onChange={handleSelect} />
          </View>
        </View>
        <SheetFooter>
          <Button testID="spoon-sheet-done" label="Done" size="lg" variant="secondary" onPress={onClose} />
        </SheetFooter>
      </View>
    </Modal>
  )
}
