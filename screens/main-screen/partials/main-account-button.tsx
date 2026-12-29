import React, { useState } from "react"
import { Keyboard, Pressable, Text, View } from "react-native"

import { ACCOUNT_BUTTON_HIT_TARGET_PT } from "../consts"

import { useThemeColors } from "../../../hooks/use-theme-colors"
import type { AuthUserPreview } from "../../../src/shared/types/auth-user"
import { User } from "../../../theme/icons"

import { AccountSheet } from "./account-sheet"

interface MainAccountButtonProps {
  user: AuthUserPreview | null
  onPromptSignIn: () => void
  onSignOut: () => Promise<void>
  hasUnsyncedChanges: () => boolean
}

const hitTargetStyle = {
  minWidth: ACCOUNT_BUTTON_HIT_TARGET_PT,
  minHeight: ACCOUNT_BUTTON_HIT_TARGET_PT,
  width: ACCOUNT_BUTTON_HIT_TARGET_PT,
  height: ACCOUNT_BUTTON_HIT_TARGET_PT,
  alignItems: "center" as const,
  justifyContent: "center" as const,
}

export function MainAccountButton({
  user,
  onPromptSignIn,
  onSignOut,
  hasUnsyncedChanges,
}: MainAccountButtonProps) {
  const colors = useThemeColors()
  const [sheetOpen, setSheetOpen] = useState(false)

  const circleStyle = {
    backgroundColor: colors.raised,
    borderColor: colors["border-control"],
    borderWidth: 1,
  }

  if (!user) {
    return (
      <Pressable
        onPress={() => {
          Keyboard.dismiss()
          onPromptSignIn()
        }}
        accessibilityRole="button"
        accessibilityLabel="Sign in"
        accessibilityHint="Opens sign-in options"
        style={hitTargetStyle}
        className="active:opacity-75"
      >
        <View style={circleStyle} className="w-9 h-9 rounded-full items-center justify-center">
          <User size={20} color={colors["text-primary"]} accessible={false} />
        </View>
      </Pressable>
    )
  }

  const name = user.displayName || user.email || "your account"

  return (
    <>
      <Pressable
        onPress={() => {
          Keyboard.dismiss()
          setSheetOpen(true)
        }}
        accessibilityRole="button"
        accessibilityLabel={`Account, signed in as ${name}`}
        accessibilityHint="Opens account and sync details"
        style={hitTargetStyle}
        className="active:opacity-75"
      >
        <View style={circleStyle} className="w-9 h-9 rounded-full items-center justify-center">
          <Text className="text-body font-semibold text-text-primary">
            {name.charAt(0).toUpperCase()}
          </Text>
        </View>
      </Pressable>

      <AccountSheet
        visible={sheetOpen}
        user={user}
        hasUnsynced={hasUnsyncedChanges()}
        onSignOut={onSignOut}
        onClose={() => setSheetOpen(false)}
      />
    </>
  )
}
