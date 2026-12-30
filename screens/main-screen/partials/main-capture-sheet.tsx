import React, { ReactNode } from "react"
import { Modal, Platform, ScrollView, Text, View } from "react-native"

import { IconButton } from "../../../components/icon-button/icon-button"
import { X } from "../../../theme/icons"

interface MainCaptureSheetProps {
  visible: boolean
  onClose: () => void
  children: ReactNode
}

export function MainCaptureSheet({ visible, onClose, children }: MainCaptureSheetProps) {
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
            Brain dump
          </Text>
          <IconButton
            testID="capture-sheet-close"
            icon={X}
            circular
            accessibilityLabel="Close"
            onPress={onClose}
          />
        </View>
        <ScrollView
          className="flex-1"
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 20 }}
        >
          {children}
        </ScrollView>
      </View>
    </Modal>
  )
}
