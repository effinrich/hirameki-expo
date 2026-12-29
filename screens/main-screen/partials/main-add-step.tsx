import React, { ComponentRef, useEffect, useRef, useState } from "react"
import { AccessibilityInfo, TextInput, View } from "react-native"

import { MANUAL_TITLE_MAX } from "../consts"

import { Button } from "../../../components/button/button"
import { TextField } from "../../../components/text-field/text-field"
import { useStackedLayout } from "../../../hooks/use-stacked-layout"
import { Plus } from "../../../theme/icons"
import * as Haptics from "../../../utils/haptics"

interface MainAddStepProps {
  open: boolean
  onClose: () => void
  onAdd: (text: string) => void
}

// Works without AI or an account, so guests always have a way to add a step.
export function MainAddStep({ open, onClose, onAdd }: MainAddStepProps) {
  const stacked = useStackedLayout()
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null)
  const [text, setText] = useState("")
  const [emptyError, setEmptyError] = useState(false)

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  if (!open && (text !== "" || emptyError)) {
    setText("")
    setEmptyError(false)
  }

  if (!open) return null

  const close = () => {
    setText("")
    setEmptyError(false)
    onClose()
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

  return (
    <View className="gap-3">
      <TextField
        ref={inputRef}
        testID="add-step-input"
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
        onSubmitEditing={submit}
      />
      <View className={stacked ? "gap-3" : "flex-row gap-3"}>
        <Button label="Cancel" variant="ghost" onPress={close} />
        <Button
          testID="add-step-submit"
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
