import type { DocumentData } from "firebase/firestore"

import type { MicroTask } from "../api"

import { spoonsFields } from "../../src/shared/utils/spoons"
import { asRecord, optionalString, pickLiteral, stringOr } from "../../src/shared/utils/unknown"

import type { ParkedThought } from "./types"

const PRIORITIES = ["high", "medium", "low"] as const

function substepsFrom(value: unknown): MicroTask["substeps"] {
  if (!Array.isArray(value)) return []
  return value.slice(0, 50).map((sub, index) => {
    const step = asRecord(sub)
    return {
      id: stringOr(step.id, `sub_${index}`),
      text: stringOr(step.text, ""),
      completed: step.completed === true,
    }
  })
}

// Mirrors isValidMicroTask in firestore.rules; completedAt is omitted rather than null.
export function toTaskDoc(task: MicroTask, userId: string): DocumentData {
  return {
    id: task.id,
    userId,
    title: task.title.slice(0, 300),
    firstPhysicalStep: task.firstPhysicalStep.slice(0, 500),
    ...spoonsFields(task),
    category: (task.category || "Personal").slice(0, 50),
    priority: pickLiteral(task.priority, PRIORITIES, "medium"),
    whyItMatters: (task.whyItMatters || "").slice(0, 500),
    substeps: (task.substeps || []).slice(0, 50).map(({ id, text, completed }) => ({
      id,
      text,
      completed,
    })),
    completed: task.completed,
    ...(task.completed && task.completedAt ? { completedAt: task.completedAt } : {}),
    createdAt: task.createdAt,
  }
}

export function fromTaskDoc(data: unknown): MicroTask {
  const record = asRecord(data)
  const completedAt = optionalString(record.completedAt)
  const userId = optionalString(record.userId)
  return {
    id: stringOr(record.id, ""),
    ...(userId ? { userId } : {}),
    title: stringOr(record.title, ""),
    firstPhysicalStep: stringOr(record.firstPhysicalStep, ""),
    ...spoonsFields(record),
    category: stringOr(record.category, "Personal"),
    priority: pickLiteral(record.priority, PRIORITIES, "medium"),
    whyItMatters: stringOr(record.whyItMatters, ""),
    substeps: substepsFrom(record.substeps),
    completed: record.completed === true,
    ...(completedAt ? { completedAt } : {}),
    createdAt: stringOr(record.createdAt, ""),
  }
}

export function toParkingDoc(thought: ParkedThought, userId: string): DocumentData {
  return {
    id: thought.id,
    userId,
    text: thought.text.slice(0, 500),
    createdAt: thought.createdAt,
  }
}

export function fromParkingDoc(data: unknown): ParkedThought {
  const record = asRecord(data)
  const userId = optionalString(record.userId)
  return {
    id: stringOr(record.id, ""),
    ...(userId ? { userId } : {}),
    text: stringOr(record.text, ""),
    createdAt: stringOr(record.createdAt, ""),
  }
}
