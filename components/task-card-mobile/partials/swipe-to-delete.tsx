import React, { ReactNode, useState } from "react"
import { Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native"

import { DELETE_ACTION_GAP, DELETE_ACTION_WIDTH } from "../consts"

import { useThemeColors } from "../../../hooks/use-theme-colors"
import { Trash2 } from "../../../theme/icons"
import { continuousCorner } from "../../../theme/styles"

interface SwipeToDeleteProps {
  children: ReactNode
  onDelete: () => void
}

// A paging horizontal ScrollView gives native swipe physics and direction locking inside the
// vertical list without a gesture library. The revealed button is hidden from VoiceOver;
// the card exposes Delete as an accessibility action instead.
export function SwipeToDelete({ children, onDelete }: SwipeToDeleteProps) {
  const colors = useThemeColors()
  const window = useWindowDimensions()
  const [width, setWidth] = useState(window.width - 32)

  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <ScrollView
        horizontal
        bounces={false}
        directionalLockEnabled
        showsHorizontalScrollIndicator={false}
        snapToOffsets={[0, DELETE_ACTION_WIDTH + DELETE_ACTION_GAP]}
        decelerationRate="fast"
      >
        <View style={{ width }}>{children}</View>
        <Pressable
          onPress={onDelete}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[{ width: DELETE_ACTION_WIDTH, marginLeft: DELETE_ACTION_GAP }, continuousCorner]}
          className="items-center justify-center gap-1 rounded-2xl bg-danger active:opacity-80"
        >
          <Trash2 size={20} color={colors["on-danger"]} />
          <Text className="text-footnote font-semibold text-on-danger">Delete</Text>
        </Pressable>
      </ScrollView>
    </View>
  )
}
