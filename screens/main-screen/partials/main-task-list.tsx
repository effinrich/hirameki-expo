import React, { ReactNode, useCallback } from "react"
import { FlatList, ListRenderItemInfo, Pressable, Text } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { TaskListRow } from "../types"
import { buildTaskListRows } from "../utils"

import { TaskCardMobile } from "../../../components/task-card-mobile/task-card-mobile"
import { useThemeColors } from "../../../hooks/use-theme-colors"
import { MicroTask } from "../../../services/api"
import { SpoonCount } from "../../../src/shared/utils/spoons"
import { ChevronDown, ChevronUp } from "../../../theme/icons"

import { ListRowGap } from "./list-row-gap"
import { MainTaskListHeader } from "./main-task-list-header"

interface MainTaskListProps {
  header: ReactNode
  footer?: ReactNode
  openTasks: MicroTask[]
  doneTasks: MicroTask[]
  showDone: boolean
  showStuck: boolean
  stuckCard: ReactNode
  onToggleDone: () => void
  onSetCompleted: (id: string, completed: boolean) => void
  onSetSpoons: (id: string, spoons: SpoonCount) => void
  onStartFocus: (task: MicroTask) => void
  onDelete: (task: MicroTask) => void
  bottomOffset?: number
}

function rowKey(row: TaskListRow): string {
  return row.id
}

export function MainTaskList({
  header,
  footer,
  openTasks,
  doneTasks,
  showDone,
  showStuck,
  stuckCard,
  onToggleDone,
  onSetCompleted,
  onSetSpoons,
  onStartFocus,
  onDelete,
  bottomOffset = 0,
}: MainTaskListProps) {
  const colors = useThemeColors()
  const insets = useSafeAreaInsets()
  const includeEmptyOpen = openTasks.length > 0 || doneTasks.length > 0 || showStuck
  const rows = buildTaskListRows(openTasks, doneTasks, showDone, showStuck, includeEmptyOpen)
  const DoneChevron = showDone ? ChevronUp : ChevronDown

  const renderRow = useCallback(
    ({ item: row }: ListRenderItemInfo<TaskListRow>) => {
      switch (row.kind) {
        case "empty-open":
          return (
            <Text className="px-4 py-6 text-center text-subhead text-text-secondary">
              {row.doneCount > 0
                ? "Everything in this view is done. Nice."
                : "No steps match this view. Try a different sort or area."}
            </Text>
          )
        case "task":
        case "done-task":
          return (
            <TaskCardMobile
              task={row.task}
              onSetCompleted={onSetCompleted}
              onSetSpoons={onSetSpoons}
              onStartFocus={onStartFocus}
              onDelete={onDelete}
            />
          )
        case "stuck":
          return stuckCard
        case "done-toggle":
          return (
            <Pressable
              testID="main-done-toggle"
              onPress={onToggleDone}
              accessibilityRole="button"
              accessibilityLabel={`Done, ${row.count} ${row.count === 1 ? "step" : "steps"}`}
              accessibilityState={{ expanded: row.expanded }}
              className="min-h-control flex-row items-center justify-between px-1 active:opacity-70"
            >
              <Text className="text-subhead font-semibold text-text-secondary">
                Done ({row.count})
              </Text>
              <DoneChevron size={20} color={colors["text-secondary"]} accessible={false} />
            </Pressable>
          )
        default: {
          const unhandled: never = row
          return unhandled
        }
      }
    },
    [
      DoneChevron,
      colors,
      onDelete,
      onSetCompleted,
      onSetSpoons,
      onStartFocus,
      onToggleDone,
      stuckCard,
    ],
  )

  return (
    <FlatList
      testID="main-task-list"
      className="flex-1 bg-canvas"
      data={rows}
      keyExtractor={rowKey}
      renderItem={renderRow}
      ListHeaderComponent={<MainTaskListHeader>{header}</MainTaskListHeader>}
      ListFooterComponent={footer ? <>{footer}</> : undefined}
      ItemSeparatorComponent={ListRowGap}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: bottomOffset > 0 ? bottomOffset : insets.bottom + 32,
      }}
    />
  )
}
