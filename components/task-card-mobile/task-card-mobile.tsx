import React from "react"
import { Pressable, Text, View } from "react-native"

import { useStackedLayout } from "../../hooks/use-stacked-layout"
import { MicroTask } from "../../services/api"
import { useReminder } from "../../services/reminders/use-reminder"
import { SpoonCount } from "../../src/shared/utils/spoons"
import colors from "../../theme/colors"
import { ChevronRight } from "../../theme/icons"
import { distinctFirstStep } from "../../utils/first-step"
import * as Haptics from "../../utils/haptics"

import { STACKED_TITLE_LINES } from "./consts"
import { SwipeToDelete } from "./partials/swipe-to-delete"
import { TaskCheckbox } from "./partials/task-checkbox"
import { TaskSpoons } from "./partials/task-spoons"
import { cardAccessibilityLabel, reminderChipLabel } from "./utils"

interface TaskCardMobileProps {
  task: MicroTask
  onSetCompleted: (id: string, completed: boolean) => void
  onSetSpoons: (id: string, spoons: SpoonCount) => void
  onStartFocus: (task: MicroTask) => void
  onDelete: (task: MicroTask) => void
}

const DELETE_ACTION = [{ name: "delete", label: "Delete" }]

export function TaskCardMobile({
  task,
  onSetCompleted,
  onSetSpoons,
  onStartFocus,
  onDelete,
}: TaskCardMobileProps) {
  const stacked = useStackedLayout()
  const firstStep = distinctFirstStep(task)
  const reminder = useReminder(task.id)
  const reminderLabel = !task.completed && reminder ? reminderChipLabel(reminder.fireAt) : null

  const toggle = () => {
    if (!task.completed) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    else void Haptics.selectionAsync()
    onSetCompleted(task.id, !task.completed)
  }

  // Swipe and the VoiceOver action both delete straight away; the screen offers Undo.
  const deleteNow = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    onDelete(task)
  }

  const startFocus = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    onStartFocus(task)
  }

  const setSpoons = (spoons: SpoonCount) => {
    void Haptics.selectionAsync()
    onSetSpoons(task.id, spoons)
  }

  const spoons = !task.completed ? (
    <TaskSpoons value={task.spoons} energyLevel={task.energyLevel} onChange={setSpoons} />
  ) : null

  const meta = (
    <Text
      numberOfLines={stacked ? 1 : undefined}
      adjustsFontSizeToFit={stacked}
      minimumFontScale={0.7}
      className="text-footnote text-text-secondary shrink"
    >
      {task.category}
    </Text>
  )

  const checkbox = <TaskCheckbox title={task.title} checked={task.completed} onToggle={toggle} />

  const details = (
    <View className="flex-1 gap-1">
      <Text
        numberOfLines={stacked ? STACKED_TITLE_LINES : undefined}
        className={`text-body font-semibold ${
          task.completed ? "text-text-tertiary line-through" : "text-text-primary"
        }`}
      >
        {task.title}
      </Text>
      {!task.completed && (
        <>
          {stacked ? null : meta}
          {firstStep ? (
            <Text className="text-subhead text-text-secondary" numberOfLines={2}>
              <Text className="font-semibold text-text-primary">First step: </Text>
              {firstStep}
            </Text>
          ) : null}
          {reminderLabel ? (
            <Text className="text-footnote text-emphasis-text">{reminderLabel}</Text>
          ) : null}
        </>
      )}
    </View>
  )

  return (
    <SwipeToDelete onDelete={deleteNow}>
      <View
        className={`${stacked ? "flex-col" : "flex-row items-start"} gap-1 p-2 rounded-2xl ${
          task.completed ? "bg-canvas border border-divider" : "bg-surface"
        }`}
      >
        {/* Stacked, the meta shares the checkbox row instead of taking lines of its own. The
            card's accessibility label already reads it, so this copy is hidden. */}
        {stacked && !task.completed ? (
          <View className="flex-row items-center gap-2">
            {checkbox}
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              className="flex-1"
            >
              {meta}
            </View>
            {spoons}
          </View>
        ) : (
          checkbox
        )}

        {task.completed ? (
          <View
            accessible
            accessibilityLabel={cardAccessibilityLabel(task, reminderLabel)}
            accessibilityActions={DELETE_ACTION}
            onAccessibilityAction={deleteNow}
            className="flex-1 py-2.5 pr-2"
          >
            {details}
          </View>
        ) : (
          <View className="flex-1">
            <Pressable
              onPress={startFocus}
              accessibilityRole="button"
              accessibilityLabel={cardAccessibilityLabel(task, reminderLabel)}
              accessibilityHint="Starts focus on this step"
              accessibilityActions={DELETE_ACTION}
              onAccessibilityAction={deleteNow}
              className="flex-row items-center gap-2 py-2.5 pr-1 active:opacity-70"
            >
              {details}
              <ChevronRight size={20} color={colors["text-tertiary"]} accessible={false} />
            </Pressable>
            {stacked ? null : spoons}
          </View>
        )}
      </View>
    </SwipeToDelete>
  )
}
