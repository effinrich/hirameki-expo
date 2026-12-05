import React, { ReactNode } from "react"
import { Pressable, Text, View } from "react-native"
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from "react-native-reanimated"

import { TaskCardMobile } from "../../../components/task-card-mobile/task-card-mobile"
import { MicroTask } from "../../../services/api"
import { SpoonCount } from "../../../src/shared/utils/spoons"
import colors from "../../../theme/colors"
import { ChevronDown, ChevronUp } from "../../../theme/icons"

interface MainTaskListProps {
  openTasks: MicroTask[]
  doneTasks: MicroTask[]
  showDone: boolean
  stuckCard?: ReactNode
  onToggleDone: () => void
  onSetCompleted: (id: string, completed: boolean) => void
  onSetSpoons: (id: string, spoons: SpoonCount) => void
  onStartFocus: (task: MicroTask) => void
  onDelete: (task: MicroTask) => void
}

export function MainTaskList({
  openTasks,
  doneTasks,
  showDone,
  stuckCard,
  onToggleDone,
  onSetCompleted,
  onSetSpoons,
  onStartFocus,
  onDelete,
}: MainTaskListProps) {
  const DoneChevron = showDone ? ChevronUp : ChevronDown

  return (
    <View className="gap-3">
      {openTasks.length === 0 ? (
        <>
          <Text className="px-4 py-6 text-center text-subhead text-text-secondary">
            {doneTasks.length > 0
              ? "Everything in this view is done. Nice."
              : "No steps match this view. Try a different sort or area."}
          </Text>
          {stuckCard}
        </>
      ) : (
        openTasks.map((task, index) => (
          <React.Fragment key={task.id}>
            <Animated.View
              entering={FadeInDown.delay(Math.min(index, 5) * 40)}
              exiting={FadeOut}
              layout={LinearTransition}
            >
              <TaskCardMobile
                task={task}
                onSetCompleted={onSetCompleted}
                onSetSpoons={onSetSpoons}
                onStartFocus={onStartFocus}
                onDelete={onDelete}
              />
            </Animated.View>
            {index === 2 ? stuckCard : null}
          </React.Fragment>
        ))
      )}
      {openTasks.length > 0 && openTasks.length < 3 ? stuckCard : null}

      {doneTasks.length > 0 ? (
        <Pressable
          onPress={onToggleDone}
          accessibilityRole="button"
          accessibilityLabel={`Done, ${doneTasks.length} ${doneTasks.length === 1 ? "step" : "steps"}`}
          accessibilityState={{ expanded: showDone }}
          className="min-h-control flex-row items-center justify-between px-1 active:opacity-70"
        >
          <Text className="text-subhead font-semibold text-text-secondary">
            Done ({doneTasks.length})
          </Text>
          <DoneChevron size={20} color={colors["text-secondary"]} accessible={false} />
        </Pressable>
      ) : null}

      {showDone
        ? doneTasks.map((task) => (
            <Animated.View key={task.id} entering={FadeIn} layout={LinearTransition}>
              <TaskCardMobile
                task={task}
                onSetCompleted={onSetCompleted}
                onSetSpoons={onSetSpoons}
                onStartFocus={onStartFocus}
                onDelete={onDelete}
              />
            </Animated.View>
          ))
        : null}
    </View>
  )
}
