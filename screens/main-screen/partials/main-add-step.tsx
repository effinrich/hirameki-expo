import React, { ComponentRef, useRef, useState } from "react"
import { AccessibilityInfo, TextInput, View } from "react-native"

import { Button } from "../../../components/button/button"
import { TextField } from "../../../components/text-field/text-field"
import { useStackedLayout } from "../../../hooks/use-stacked-layout"
import { Plus } from "../../../theme/icons"
import * as Haptics from "../../../utils/haptics"
import { MANUAL_TITLE_MAX } from "../consts"

interface MainAddStepProps {
  onAdd: (text: string) => void
}

// Works without AI or an account, so guests always have a way to add a step.
export function MainAddStep({ onAdd }: MainAddStepProps) {
  const stacked = useStackedLayout()
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState("")
  const [emptyError, setEmptyError] = useState(false)
  const focusOnMount = useRef(false)

  const close = () => {
    setOpen(false)
    setText("")
    setEmptyError(false)
  }

  const submit = () => {
    const title = text.trim()
    if (!title) {
      setEmptyError(true)
      inputRef.current?.focus()
      return
    }
    onAdd(title)
    close()
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    AccessibilityInfo.announceForAccessibility(`Added ${title}`)
  }

  if (!open) {
    return (
      <Button
        label="Add a step yourself"
        icon={Plus}
        variant="ghost"
        accessibilityHint="Type one step without using AI"
        onPress={() => {
          focusOnMount.current = true
          setOpen(true)
        }}
        className="self-start"
      />
    )
  }

  return (
    <View className="bg-surface rounded-2xl p-4 gap-4">
      <TextField
        ref={inputRef}
        label="Add a step"
        helper="One small thing you can start on. It goes straight to your list."
        error={emptyError ? "Type a step first." : undefined}
        placeholder="Call the pharmacy"
        value={text}
        onChangeText={(next) => {
          setText(next)
          if (next.trim()) setEmptyError(false)
        }}
        maxLength={MANUAL_TITLE_MAX}
        returnKeyType="done"
        // The field only appears because the user asked for it, so it takes focus once it exists.
        onLayout={() => {
          if (!focusOnMount.current) return
          focusOnMount.current = false
          inputRef.current?.focus()
        }}
        onSubmitEditing={submit}
      />
      <View className={stacked ? "gap-3" : "flex-row gap-3"}>
        <Button label="Cancel" variant="ghost" onPress={close} />
        <Button
          label="Add step"
          icon={Plus}
          variant="secondary"
          onPress={submit}
          className={stacked ? "" : "flex-1"}
        />
      </View>
    </View>
  )
}
