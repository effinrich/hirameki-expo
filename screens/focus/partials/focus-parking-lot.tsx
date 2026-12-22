import React from "react"
import { Pressable, Text, View } from "react-native"

import { PARKING_LOT_LABEL } from "../consts"

import { Button } from "../../../components/button/button"
import { TextField } from "../../../components/text-field/text-field"
import { useThemeColors } from "../../../hooks/use-theme-colors"
import type { ParkedThought } from "../../../services/db/types"
import { ChevronDown, X } from "../../../theme/icons"
import { continuousCorner } from "../../../theme/styles"

interface FocusParkingLotProps {
  open: boolean
  onToggle: () => void
  draft: string
  onChangeDraft: (text: string) => void
  thoughts: ParkedThought[]
  onPark: () => void
  onRemove: (id: string) => void
}

// Progressive disclosure: collapsed by default so parking never competes with the spark.
export function FocusParkingLot({
  open,
  onToggle,
  draft,
  onChangeDraft,
  thoughts,
  onPark,
  onRemove,
}: FocusParkingLotProps) {
  const colors = useThemeColors()

  return (
    <View style={continuousCorner} className="rounded-2xl bg-surface overflow-hidden">
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${PARKING_LOT_LABEL}, ${thoughts.length} parked`}
        accessibilityHint={
          open ? "Hides the parking lot" : "Opens a place to park distracting thoughts"
        }
        className="min-h-touch flex-row items-center justify-between gap-3 px-4 py-3 active:opacity-80"
      >
        <Text className="flex-1 text-body font-semibold text-text-primary">
          {PARKING_LOT_LABEL}
          {thoughts.length > 0 ? ` (${thoughts.length})` : ""}
        </Text>
        <ChevronDown
          size={20}
          color={colors["text-secondary"]}
          accessible={false}
          style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}
        />
      </Pressable>

      {open ? (
        <View className="gap-4 px-4 pb-4 border-t border-divider">
          <Text className="text-footnote text-text-secondary pt-3">
            Park it and return to your step. Review later.
          </Text>
          <TextField
            label="Park a distracting thought"
            helper="Get it out of your head. It'll be here later."
            placeholder="Remember to buy eggs…"
            value={draft}
            onChangeText={onChangeDraft}
            onSubmitEditing={onPark}
            returnKeyType="done"
            submitBehavior="submit"
          />
          <Button label="Park it" variant="secondary" onPress={onPark} disabled={!draft.trim()} />

          {thoughts.length === 0 ? (
            <Text className="text-footnote text-text-secondary">Nothing parked yet.</Text>
          ) : (
            thoughts.map((thought) => (
              <View
                key={thought.id}
                className="flex-row items-center gap-2 pl-4 rounded-xl bg-raised"
              >
                <Text selectable className="flex-1 py-3 text-body text-text-primary">
                  {thought.text}
                </Text>
                <Pressable
                  onPress={() => onRemove(thought.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove "${thought.text}"`}
                  className="w-11 h-11 items-center justify-center active:opacity-70"
                >
                  <X size={18} color={colors["text-secondary"]} accessible={false} />
                </Pressable>
              </View>
            ))
          )}
        </View>
      ) : null}
    </View>
  )
}
