import { JSON_BODY_MAX_BYTES } from "../consts/ai"

import type { MicroTask } from "../../types"

import { parseSpoons } from "./spoons"

type UnstickTask = Pick<MicroTask, "id" | "title" | "spoons">

function utf8ByteLength(value: string): number {
  let byteLength = 0
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index)
    if (code < 0x80) byteLength += 1
    else if (code < 0x800) byteLength += 2
    else if (
      code >= 0xd800 &&
      code <= 0xdbff &&
      value.charCodeAt(index + 1) >= 0xdc00 &&
      value.charCodeAt(index + 1) <= 0xdfff
    ) {
      byteLength += 4
      index += 1
    } else byteLength += 3
  }
  return byteLength
}

export function createUnstickPayload(
  tasks: Array<Pick<MicroTask, "id" | "title"> & { spoons?: unknown; energyLevel?: unknown }>,
  currentMood: string,
) {
  const candidates: UnstickTask[] = []
  for (const task of tasks) {
    const candidate = {
      id: task.id,
      title: task.title,
      spoons: parseSpoons(task),
    }
    const body = JSON.stringify({ tasks: [...candidates, candidate], currentMood })
    if (utf8ByteLength(body) <= JSON_BODY_MAX_BYTES) {
      candidates.push(candidate)
    }
  }
  return { tasks: candidates, currentMood }
}
