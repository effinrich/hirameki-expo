import React from "react"
import { Modal, ScrollView, Text, View } from "react-native"

import { SORT_OPTIONS } from "../consts"
import { SortType } from "../types"

import { FilterChip } from "../../../components/filter-chip/filter-chip"
import { IconButton } from "../../../components/icon-button/icon-button"
import { SegmentedControl } from "../../../components/segmented-control/segmented-control"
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

// Native page sheet: swipe down or tap Done to dismiss.
export function MainFilterSheet({
  visible,
  onClose,
  sortBy,
  onSelectSort,
  area,
  areas,
  onSelectArea,
}: MainFilterSheetProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-canvas">
        <View className="flex-row items-center justify-between px-4 pt-4 pb-2">
          <Text className="text-title2 font-semibold text-text-primary" accessibilityRole="header">
            Sort & filter
          </Text>
          <IconButton icon={X} accessibilityLabel="Done" onPress={onClose} />
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 32 }}>
          <View className="gap-3" accessibilityLabel="Sort by spoons">
            <Text className="text-body font-semibold text-text-primary">Match your spoons</Text>
            <SegmentedControl
              options={SORT_OPTIONS}
              value={sortBy}
              onChange={onSelectSort}
              accessibilityLabel="Sort by spoons"
            />
            <Text className="text-subhead text-text-secondary">
              {selectedSort(sortBy).description}
            </Text>
          </View>
          <View className="gap-3" accessibilityRole="radiogroup" accessibilityLabel="Life area">
            <Text className="text-body font-semibold text-text-primary">Life area</Text>
            <View className="flex-row flex-wrap gap-2">
              {areas.map((option) => (
                <FilterChip
                  key={option}
                  label={option}
                  selected={area === option}
                  onSelect={() => onSelectArea(option)}
                />
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  )
}
