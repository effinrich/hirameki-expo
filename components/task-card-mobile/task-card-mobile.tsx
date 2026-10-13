import React from "react"
import { Alert, Pressable, Text, View, useWindowDimensions } from "react-native"

import { MicroTask } from "../../services/api"
import colors from "../../theme/colors"
import { ChevronRight } from "../../theme/icons"
import * as Haptics from "../../utils/haptics"
import { ENERGY_DOT, STACKED_FONT_SCALE } from "./consts"
import { SwipeToDelete } from "./partials/swipe-to-delete"
import { TaskCheckbox } from "./partials/task-checkbox"
import { cardAccessibilityLabel, taskMeta } from "./utils"

interface TaskCardMobileProps {
  task: MicroTask
  onSetCompleted: (id: string, completed: boolean) => void
  onStartFocus: (task: MicroTask) => void
  onDelete: (id: string) => void
}

const DELETE_ACTION = [{ name: "delete", label: "Delete" }]

export function TaskCardMobile({
  task,
  onSetCompleted,
  onStartFocus,
  onDelete,
}: TaskCardMobileProps) {
  const stacked = useWindowDimensions().fontScale >= STACKED_FONT_SCALE

  const toggle = () => {
    if (!task.completed) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    else void Haptics.selectionAsync()
    onSetCompleted(task.id, !task.completed)
  }

  const deleteNow = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    onDelete(task.id)
  }

  const confirmDelete = () =>
    Alert.alert("Delete this step?", task.title, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => onDelete(task.id) },
    ])

  const startFocus = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    onStartFocus(task)
  }

  const details = (
    <View className="flex-1 gap-1">
      <Text
        className={`text-body font-semibold ${
          task.completed ? "text-text-tertiary line-through" : "text-text-primary"
        }`}
      >
        {task.title}
      </Text>
      {!task.completed && (
        <>
          <View className="flex-row items-center gap-2">
            <View className={`w-2 h-2 rounded-full ${ENERGY_DOT[task.energyLevel]}`} />
            <Text
              className="text-footnote text-text-secondary shrink"
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {taskMeta(task)}
            </Text>
          </View>
          <Text className="text-subhead text-text-secondary" numberOfLines={2}>
            <Text className="font-semibold text-accent-text">First step: </Text>
            {task.firstPhysicalStep}
          </Text>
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
        <TaskCheckbox title={task.title} checked={task.completed} onToggle={toggle} />

        {task.completed ? (
          <View
            accessible
            accessibilityLabel={cardAccessibilityLabel(task)}
            accessibilityActions={DELETE_ACTION}
            onAccessibilityAction={confirmDelete}
            className="flex-1 py-2.5 pr-2"
          >
            {details}
          </View>
        ) : (
          <Pressable
            onPress={startFocus}
            accessibilityRole="button"
            accessibilityLabel={cardAccessibilityLabel(task)}
            accessibilityHint="Starts focus on this step"
            accessibilityActions={DELETE_ACTION}
            onAccessibilityAction={confirmDelete}
            className="flex-1 flex-row items-center gap-2 py-2.5 pr-1 active:opacity-70"
          >
            {details}
            <ChevronRight size={20} color={colors["text-tertiary"]} accessible={false} />
          </Pressable>
        )}
      </View>
    </SwipeToDelete>
  )
}
