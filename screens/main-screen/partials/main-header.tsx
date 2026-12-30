import React from "react"
import { Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { IconButton } from "../../../components/icon-button/icon-button"
import type { AuthUserPreview } from "../../../src/shared/types/auth-user"
import { SlidersHorizontal } from "../../../theme/icons"

import { MainAccountButton } from "./main-account-button"

interface MainHeaderProps {
  user: AuthUserPreview | null
  showFilter: boolean
  filterSummary: string
  onOpenFilter: () => void
  onPromptSignIn: () => void
  onSignOut: () => Promise<void>
  hasUnsyncedChanges: () => boolean
}

export function MainHeader({
  user,
  showFilter,
  filterSummary,
  onOpenFilter,
  onPromptSignIn,
  onSignOut,
  hasUnsyncedChanges,
}: MainHeaderProps) {
  const insets = useSafeAreaInsets()

  return (
    <View
      className="flex-row items-center justify-between bg-canvas px-4 pb-2"
      style={{ paddingTop: insets.top + 8 }}
    >
      <Text className="text-title1 font-bold text-text-primary" accessibilityRole="header">
        Hira
      </Text>
      <View className="flex-row items-center gap-1">
        {showFilter ? (
          <IconButton
            testID="main-filter-chip"
            icon={SlidersHorizontal}
            circular
            accessibilityLabel={`Sort and filter. Currently ${filterSummary}`}
            onPress={onOpenFilter}
          />
        ) : null}
        <MainAccountButton
          user={user}
          onPromptSignIn={onPromptSignIn}
          onSignOut={onSignOut}
          hasUnsyncedChanges={hasUnsyncedChanges}
        />
      </View>
    </View>
  )
}
