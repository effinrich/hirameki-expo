import React, { forwardRef, useState } from "react"
import { Text, TextInput, TextInputProps, View } from "react-native"

import { useAccessibleAnnouncement } from "../../hooks/use-accessible-announcement"
import { useThemeColors } from "../../hooks/use-theme-colors"
import { continuousCorner } from "../../theme/styles"

interface TextFieldProps extends Omit<TextInputProps, "placeholderTextColor"> {
  label: string
  helper?: string
  error?: string
}

export const TextField = forwardRef<React.ComponentRef<typeof TextInput>, TextFieldProps>(
  function TextField(
    { label, helper, error, multiline, onFocus, onBlur, className = "", ...inputProps },
    ref,
  ) {
    const colors = useThemeColors()
    const [focused, setFocused] = useState(false)
    const borderClass = error
      ? "border border-danger"
      : focused
        ? "border-focus-ring border-2"
        : "border-border-field border"
    useAccessibleAnnouncement(error ?? "")

    return (
      <View className="gap-2">
        <Text className="text-body font-semibold text-text-primary" accessible={false}>
          {label}
        </Text>
        <TextInput
          ref={ref}
          {...inputProps}
          multiline={multiline}
          accessibilityLabel={label}
          accessibilityHint={error ?? helper}
          placeholderTextColor={colors["text-tertiary"]}
          selectionColor={colors["focus-ring"]}
          cursorColor={colors["focus-ring"]}
          textAlignVertical={multiline ? "top" : "center"}
          onFocus={(event) => {
            setFocused(true)
            onFocus?.(event)
          }}
          onBlur={(event) => {
            setFocused(false)
            onBlur?.(event)
          }}
          style={continuousCorner}
          className={`bg-field rounded-2xl px-4 text-body text-text-primary ${
            multiline ? "min-h-[88px] max-h-[200px] py-3" : "min-h-control py-2"
          } ${borderClass} ${className}`}
        />
        {error ? (
          <Text className="text-footnote text-danger" accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : helper ? (
          <Text className="text-footnote text-text-secondary" accessible={false}>
            {helper}
          </Text>
        ) : null}
      </View>
    )
  },
)
