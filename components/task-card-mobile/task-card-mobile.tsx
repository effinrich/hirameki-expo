import React, { memo, useState } from "react"
import { Pressable, Text, View } from "react-native"

import { useStackedLayout } from "../../hooks/use-stacked-layout"
import { useThemeColors } from "../../hooks/use-theme-colors"
import { MicroTask } from "../../services/api"
import { SpoonCount } from "../../src/shared/utils/spoons"
import { ChevronRight } from "../../theme/icons"
import { continuousCorner } from "../../theme/styles"
import { distinctFirstStep } from "../../utils/first-step"
import * as Haptics from "../../utils/haptics"

import { STACKED_TITLE_LINES } from "./consts"
import { SpoonPickerSheet } from "./partials/spoon-picker-sheet"
import { SwipeToDelete } from "./partials/swipe-to-delete"
import { TaskCheckbox } from "./partials/task-checkbox"
import { TaskSpoonBadge } from "./partials/task-spoon-badge"
import { cardAccessibilityLabel } from "./utils"

interface TaskCardMobileProps {
  task: MicroTask
  onSetCompleted: (id: string, completed: boolean) => void
  onSetSpoons: (id: string, spoons: SpoonCount) => void
  onStartFocus: (task: MicroTask) => void
  onDelete: (task: MicroTask) => void
}

const DELETE_ACTION = [{ name: "delete", label: "Delete" }]

export const TaskCardMobile = memo(function TaskCardMobile({
  task,
  onSetCompleted,
  onSetSpoons,
  onStartFocus,
  onDelete,
}: TaskCardMobileProps) {
  const colors = useThemeColors()
  const stacked = useStackedLayout()
  const firstStep = distinctFirstStep(task)
  const [spoonSheetOpen, setSpoonSheetOpen] = useState(false)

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

  const checkbox = <TaskCheckbox title={task.title} checked={task.completed} onToggle={toggle} />

  const details = (
    <View className="flex-1 gap-0.5">
      <Text
        selectable
        numberOfLines={stacked ? STACKED_TITLE_LINES : 1}
        ellipsizeMode="tail"
        className={`text-subhead font-semibold ${
          task.completed ? "text-text-tertiary line-through" : "text-text-primary"
        }`}
      >
        {task.title}
      </Text>
      {!task.completed && (
        <View className="flex-row items-center gap-1.5">
          {firstStep ? (
            <View className="w-0.5 h-3.5 rounded-full bg-emphasis" accessible={false} />
          ) : null}
          <Text
            className="flex-1 text-footnote text-text-secondary"
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {firstStep || task.category}
          </Text>
        </View>
      )}
    </View>
  )

  return (
    <>
      <SwipeToDelete onDelete={deleteNow}>
        <View
          testID={`task-card-${task.id}`}
          style={continuousCorner}
          className={`flex-row items-center gap-1 px-2 py-1 rounded-2xl ${
            task.completed ? "bg-canvas border border-divider" : "bg-surface"
          }`}
        >
          {checkbox}

          {task.completed ? (
            <View
              accessible
              accessibilityLabel={cardAccessibilityLabel(task)}
              accessibilityActions={DELETE_ACTION}
              onAccessibilityAction={deleteNow}
              className="flex-1 py-2 pr-2"
            >
              {details}
            </View>
          ) : (
            <View className="flex-1 flex-row items-center gap-1">
              <Pressable
                testID={`task-card-focus-${task.id}`}
                onPress={startFocus}
                accessibilityRole="button"
                accessibilityLabel={cardAccessibilityLabel(task)}
                accessibilityHint="Starts focus on this step"
                accessibilityActions={DELETE_ACTION}
                onAccessibilityAction={deleteNow}
                className="flex-1 flex-row items-center gap-2 py-1.5 active:opacity-70"
              >
                {details}
              </Pressable>
              <TaskSpoonBadge
                testID={`task-card-spoons-${task.id}`}
                value={task.spoons}
                energyLevel={task.energyLevel}
                onPress={() => setSpoonSheetOpen(true)}
              />
              <Pressable
                onPress={startFocus}
                hitSlop={8}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                className="py-2 pr-1 active:opacity-70"
              >
                <ChevronRight size={18} color={colors["text-tertiary"]} />
              </Pressable>
            </View>
          )}
        </View>
      </SwipeToDelete>

      {!task.completed && spoonSheetOpen ? (
        <SpoonPickerSheet
          visible={spoonSheetOpen}
          title={task.title}
          value={task.spoons}
          energyLevel={task.energyLevel}
          onSelect={setSpoons}
          onClose={() => setSpoonSheetOpen(false)}
        />
      ) : null}
    </>
  )
})
