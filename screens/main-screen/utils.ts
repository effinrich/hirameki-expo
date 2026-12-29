import { caseWhen, eq, type lower } from "@tanstack/db"

import { MicroTask } from "../../services/api"
import { isUntouchedSeed } from "../../services/db/seed-tasks"

import {
  ALL_AREAS,
  ENERGY_ORDER,
  MANUAL_STEP_DEFAULTS,
  PRIORITY_ORDER,
  MANUAL_TITLE_MAX,
  SORT_OPTIONS,
  UNDO_MS,
  UNDO_SCREEN_READER_MS,
} from "./consts"
import { ComposerBannerContent, Greeting, SortType, TaskListRow, UntangleStatus } from "./types"

type QueryExpression = Parameters<typeof lower>[0]

export function energyRank(energyLevel: QueryExpression) {
  return caseWhen(
    eq(energyLevel, "low"),
    ENERGY_ORDER.low,
    eq(energyLevel, "medium"),
    ENERGY_ORDER.medium,
    ENERGY_ORDER.high,
  )
}

export function priorityRank(priority: QueryExpression) {
  return caseWhen(
    eq(priority, "high"),
    PRIORITY_ORDER.high,
    eq(priority, "low"),
    PRIORITY_ORDER.low,
    PRIORITY_ORDER.medium,
  )
}

export function resolveSortType(value: unknown): SortType {
  if (value === "energy-desc") return "energy-desc"
  return "energy-asc"
}

export function areasFor(tasks: MicroTask[]): string[] {
  return [ALL_AREAS, ...new Set(tasks.map((t) => t.category))]
}

export function countOpen(tasks: MicroTask[]): number {
  return tasks.filter((task) => !task.completed).length
}

export function doneTasksIn(tasks: MicroTask[], area: string): MicroTask[] {
  const wanted = area.toLowerCase()
  return tasks.filter(
    (task) => task.completed && (area === ALL_AREAS || task.category.toLowerCase() === wanted),
  )
}

// Signing in is the way forward for a guest, so that case is guidance rather than a failure,
// and retrying it would only repeat the same message.
export function composerBanner(
  status: UntangleStatus,
  signedIn: boolean,
): ComposerBannerContent | null {
  if (status.state !== "error") return null
  switch (status.kind) {
    case "sign-in":
      return signedIn
        ? null
        : {
            tone: "info",
            title: status.message,
            message: "Hira's AI needs an account. Your text is still here.",
            action: "sign-in",
          }
    case "offline":
      return {
        tone: "offline",
        title: "You're offline",
        message: `${status.message} Your text is still here.`,
        action: "retry",
      }
    case "server":
    case "bad-response":
    case "rate-limited":
    case "unknown":
      return {
        tone: "error",
        title: "Couldn't sort that out",
        message: `${status.message} Your text is still here.`,
        action: "retry",
      }
    default: {
      const unhandled: never = status.kind
      return unhandled
    }
  }
}

export function viewSummary(sortBy: string, area: string): string {
  const resolved = resolveSortType(sortBy)
  const sortLabel = SORT_OPTIONS.find((o) => o.id === resolved)?.label ?? ""
  return `${sortLabel} · ${area}`
}

// The greeting is decided by what the list looked like on arrival, not by launch count:
// untouched samples stay explained for as long as they survive, and a synced account
// greets as returning.
export function arrivalGreetingFor(tasks: MicroTask[]): Greeting {
  const open = tasks.filter((task) => !task.completed)
  if (open.length === 0) return null
  return open.every(isUntouchedSeed) ? "samples" : "returning"
}

// Hermes has no structuredClone; tasks are plain JSON data.
export function snapshotTask(task: MicroTask): MicroTask {
  return JSON.parse(JSON.stringify(task))
}

export function undoDurationMs(screenReaderOn: boolean): number {
  return screenReaderOn ? UNDO_SCREEN_READER_MS : UNDO_MS
}

export function deletedAnnouncement(task: MicroTask): string {
  return `Deleted ${task.title}. Undo is available at the bottom of the screen.`
}

// Stuck sits after the third open step, or after the open list when there are fewer than three.
export function buildTaskListRows(
  openTasks: MicroTask[],
  doneTasks: MicroTask[],
  showDone: boolean,
  showStuck: boolean,
  includeEmptyOpen: boolean,
): TaskListRow[] {
  const rows: TaskListRow[] = []

  if (openTasks.length === 0) {
    if (includeEmptyOpen) {
      rows.push({ kind: "empty-open", id: "empty-open", doneCount: doneTasks.length })
    }
    if (showStuck) rows.push({ kind: "stuck", id: "stuck" })
  } else {
    openTasks.forEach((task, index) => {
      rows.push({ kind: "task", id: task.id, task })
      if (showStuck && index === 2) rows.push({ kind: "stuck", id: "stuck" })
    })
    if (showStuck && openTasks.length < 3) rows.push({ kind: "stuck", id: "stuck" })
  }

  if (doneTasks.length > 0) {
    rows.push({
      kind: "done-toggle",
      id: "done-toggle",
      count: doneTasks.length,
      expanded: showDone,
    })
    if (showDone) {
      for (const task of doneTasks) {
        rows.push({ kind: "done-task", id: `done-${task.id}`, task })
      }
    }
  }

  return rows
}

// The typed step is its own first physical action. The id is a placeholder: addTasks assigns
// the stored id.
export function buildManualTask(text: string, now = new Date()): MicroTask {
  const title = text.trim().slice(0, MANUAL_TITLE_MAX)
  return {
    id: `manual_${now.getTime()}`,
    title,
    firstPhysicalStep: title,
    ...MANUAL_STEP_DEFAULTS,
    whyItMatters: "",
    substeps: [],
    completed: false,
    createdAt: now.toISOString(),
  }
}

export interface MomentumAreaStat {
  area: string
  completed: number
  total: number
  percent: number
}

export interface MomentumStats {
  completedCount: number
  totalCount: number
  areas: MomentumAreaStat[]
}

export function momentumStats(tasks: MicroTask[]): MomentumStats {
  const counts = new Map<string, { completed: number; total: number }>()
  let completedCount = 0

  for (const task of tasks) {
    const area = task.category.trim() || "Personal"
    const entry = counts.get(area) ?? { completed: 0, total: 0 }
    entry.total += 1
    if (task.completed) {
      entry.completed += 1
      completedCount += 1
    }
    counts.set(area, entry)
  }

  const areas = [...counts.entries()].map(([area, { completed, total }]) => ({
    area,
    completed,
    total,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
  }))
  // Hermes does not implement Array.prototype.toSorted; areas is freshly allocated above.
  areas.sort((a, b) => b.total - a.total || a.area.localeCompare(b.area))

  return { completedCount, totalCount: tasks.length, areas }
}
