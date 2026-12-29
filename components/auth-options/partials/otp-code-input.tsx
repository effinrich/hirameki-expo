import React, { useRef, useState } from "react"
import { Pressable, Text, TextInput, View } from "react-native"

import { continuousCorner } from "../../../theme/styles"

const DIGIT_SLOTS = [0, 1, 2, 3, 4, 5] as const

interface OtpCodeInputProps {
  testID?: string
  label: string
  helper?: string
  value: string
  onChangeText: (next: string) => void
  onSubmitEditing?: () => void
}

export function OtpCodeInput({
  testID,
  label,
  helper,
  value,
  onChangeText,
  onSubmitEditing,
}: OtpCodeInputProps) {
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null)
  const [focused, setFocused] = useState(false)
  const activeIndex = Math.min(value.length, DIGIT_SLOTS.length - 1)

  return (
    <View className="gap-2">
      <Text className="text-footnote font-semibold text-text-secondary">{label}</Text>
      <Pressable
        onPress={() => inputRef.current?.focus()}
        accessibilityRole="none"
        className="relative"
      >
        <View className="flex-row gap-2" importantForAccessibility="no-hide-descendants">
          {DIGIT_SLOTS.map((slot) => {
            const digit = value[slot] ?? ""
            const isActive = focused && slot === activeIndex
            const borderClass = isActive
              ? "border-2 border-focus-ring"
              : digit
                ? "border border-border-field"
                : "border border-border-control"

            return (
              <View
                key={slot}
                style={continuousCorner}
                className={`flex-1 min-h-cta rounded-2xl bg-field items-center justify-center ${borderClass}`}
              >
                <Text
                  className="text-title2 font-bold text-text-primary"
                  style={{ fontVariant: ["tabular-nums"] }}
                >
                  {digit}
                </Text>
              </View>
            )
          })}
        </View>
        <TextInput
          ref={inputRef}
          testID={testID}
          value={value}
          onChangeText={(next) => onChangeText(next.replaceAll(/\D/g, "").slice(0, 6))}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSubmitEditing={onSubmitEditing}
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          maxLength={6}
          returnKeyType="done"
          caretHidden
          accessibilityLabel={label}
          accessibilityHint="Enter the 6-digit verification code"
          style={{ position: "absolute", inset: 0, opacity: 0.01 }}
        />
      </Pressable>
      {helper ? <Text className="text-footnote text-text-tertiary">{helper}</Text> : null}
    </View>
  )
}
