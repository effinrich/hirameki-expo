import React from "react"
import { Modal, Platform, ScrollView, Text, View } from "react-native"

import { SORT_OPTIONS } from "../consts"
import { useFilterSheetDraft } from "../hooks"
import { SortType } from "../types"

import { Button } from "../../../components/button/button"
import { FilterChip } from "../../../components/filter-chip/filter-chip"
import { IconButton } from "../../../components/icon-button/icon-button"
import { SegmentedControl } from "../../../components/segmented-control/segmented-control"
import { SheetFooter } from "../../../components/sheet-footer/sheet-footer"
import { X } from "../../../theme/icons"

interface MainFilterSheetProps {
  visible: boolean
  onClose: () => void
  sortBy: SortType
  onSelectSort: (sort: SortType) => void
  area: string
  areas: string[]
  onSelectArea: (area: string) => void
}

const selectedSort = (sortBy: SortType) =>
  SORT_OPTIONS.find((option) => option.id === sortBy) ?? SORT_OPTIONS[0]

// Two single-selects on one sheet, so this does not auto-close on a pick.
// Draft until Done; X / swipe discards.
export function MainFilterSheet({
  visible,
  onClose,
  sortBy,
  onSelectSort,
  area,
  areas,
  onSelectArea,
}: MainFilterSheetProps) {
  const draft = useFilterSheetDraft(sortBy, area)

  const commit = () => {
    onSelectSort(draft.draftSort)
    onSelectArea(draft.draftArea)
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
            Sort & filter
          </Text>
          <IconButton testID="filter-sheet-close" icon={X} accessibilityLabel="Close" onPress={onClose} />
        </View>
        <ScrollView
          className="flex-1"
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={{ padding: 16, paddingBottom: 24, gap: 32 }}
        >
          <View className="gap-3" accessibilityLabel="Sort by spoons">
            <Text className="text-body font-semibold text-text-primary">Match your spoons</Text>
            <SegmentedControl
              options={SORT_OPTIONS}
              value={draft.draftSort}
              onChange={draft.setDraftSort}
              accessibilityLabel="Sort by spoons"
            />
            <Text className="text-subhead text-text-secondary">
              {selectedSort(draft.draftSort).description}
            </Text>
          </View>
          <View className="gap-3" accessibilityRole="radiogroup" accessibilityLabel="Life area">
            <Text className="text-body font-semibold text-text-primary">Life area</Text>
            <View className="flex-row flex-wrap gap-2">
              {areas.map((option) => (
                <FilterChip
                  key={option}
                  label={option}
                  selected={draft.draftArea === option}
                  onSelect={() => draft.setDraftArea(option)}
                />
              ))}
            </View>
          </View>
        </ScrollView>
        <SheetFooter>
          <Button testID="filter-sheet-done" label="Done" size="lg" onPress={commit} />
        </SheetFooter>
      </View>
    </Modal>
  )
}
