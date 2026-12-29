import React, { useState } from "react"
import { Modal, Platform, Pressable, ScrollView, Text, View } from "react-native"

import { IconButton } from "../../../components/icon-button/icon-button"
import { StatusBanner } from "../../../components/status-banner/status-banner"
import { useThemeColors } from "../../../hooks/use-theme-colors"
import type { AuthUserPreview } from "../../../src/shared/types/auth-user"
import { LogOut, X } from "../../../theme/icons"
import { continuousCorner } from "../../../theme/styles"

interface AccountSheetProps {
  visible: boolean
  user: AuthUserPreview
  hasUnsynced: boolean
  onSignOut: () => Promise<void>
  onClose: () => void
}

export function AccountSheet({
  visible,
  user,
  hasUnsynced,
  onSignOut,
  onClose,
}: AccountSheetProps) {
  const colors = useThemeColors()
  const [signingOut, setSigningOut] = useState(false)
  const name = user.displayName || user.email || "Your account"
  const initial = name.charAt(0).toUpperCase()

  const handleSignOut = async () => {
    if (signingOut) return
    setSigningOut(true)
    try {
      await onSignOut()
      onClose()
    } finally {
      setSigningOut(false)
    }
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
          <Text className="text-title2 font-bold text-text-primary" accessibilityRole="header">
            Account
          </Text>
          <IconButton
            testID="account-sheet-close"
            icon={X}
            accessibilityLabel="Close"
            circular
            onPress={onClose}
          />
        </View>

        <ScrollView
          className="flex-1"
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 20 }}
        >
          <View
            style={continuousCorner}
            className="flex-row items-center gap-3.5 p-4 rounded-2xl bg-surface border border-divider"
          >
            <View
              className="w-12 h-12 rounded-full bg-raised border border-border-control items-center justify-center"
              accessible={false}
            >
              <Text className="text-title3 font-bold text-text-primary">{initial}</Text>
            </View>
            <View className="flex-1 gap-0.5">
              <Text className="text-body font-semibold text-text-primary" numberOfLines={1}>
                {name}
              </Text>
              {user.email && user.displayName ? (
                <Text className="text-footnote text-text-secondary" numberOfLines={1}>
                  {user.email}
                </Text>
              ) : null}
            </View>
            <View className="flex-row items-center gap-1.5 px-2.5 py-1 rounded-full bg-raised border border-border-control">
              <View
                className={`w-2 h-2 rounded-full ${hasUnsynced ? "bg-emphasis" : "bg-success"}`}
                accessible={false}
              />
              <Text className="text-footnote font-semibold text-text-primary">
                {hasUnsynced ? "Syncing" : "Synced"}
              </Text>
            </View>
          </View>

          {hasUnsynced ? (
            <StatusBanner
              tone="info"
              compact
              title="Changes waiting to sync"
              message="Some steps haven’t finished syncing yet. Signing out removes unsynced changes from this device."
            />
          ) : null}

          <Pressable
            testID="account-sign-out-button"
            disabled={signingOut}
            onPress={() => {
              void handleSignOut()
            }}
            accessibilityRole="button"
            accessibilityLabel={signingOut ? "Signing out" : "Sign out"}
            style={continuousCorner}
            className={`min-h-cta flex-row items-center justify-center gap-2 px-5 rounded-2xl bg-danger-muted border border-danger active:opacity-75 ${
              signingOut ? "opacity-60" : ""
            }`}
          >
            <LogOut size={18} color={colors["danger-text"]} accessible={false} />
            <Text className="text-body font-semibold text-danger-text">
              {signingOut ? "Signing out…" : "Sign out"}
            </Text>
          </Pressable>

          <Text className="text-footnote text-text-tertiary text-center">
            Hira · Your steps sync automatically across devices
          </Text>
        </ScrollView>
      </View>
    </Modal>
  )
}
