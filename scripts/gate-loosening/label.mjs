import { spawnSync } from "node:child_process"
import { readFileSync } from "node:fs"

import { APPROVAL_LABEL } from "./consts.mjs"

const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/

export function labelsFromEvent(event) {
  const labels = event?.pull_request?.labels ?? event?.issue?.labels ?? []
  if (!Array.isArray(labels)) return []
  return labels
    .map((label) => (typeof label === "string" ? label : label?.name))
    .filter((name) => typeof name === "string" && name.length > 0)
}

export function hasApprovalLabel(event) {
  return labelsFromEvent(event).includes(APPROVAL_LABEL)
}

export function readEvent(eventPath) {
  if (!eventPath) return null
  try {
    return JSON.parse(readFileSync(eventPath, "utf8"))
  } catch {
    return null
  }
}

export function prNumberFrom(event, env = {}) {
  const fromEvent = event?.pull_request?.number ?? event?.issue?.number
  if (typeof fromEvent === "number" && Number.isInteger(fromEvent) && fromEvent > 0) {
    return fromEvent
  }
  const raw = env.GITHUB_PR_NUMBER
  if (typeof raw === "string" && /^\d+$/.test(raw)) return Number(raw)
  const ref = typeof env.GITHUB_REF === "string" ? env.GITHUB_REF : ""
  const match = ref.match(/^refs\/pull\/(\d+)\//)
  return match ? Number(match[1]) : null
}

export function getGithubJson(url, env = process.env) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "hirameki-gate-loosening",
  }
  if (env.GITHUB_TOKEN) headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`
  const result = spawnSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `const res = await fetch(process.argv[1], { headers: JSON.parse(process.env.GATE_LOOSENING_HEADERS) });
if (!res.ok) process.exit(1);
process.stdout.write(await res.text());`,
      url,
    ],
    {
      encoding: "utf8",
      timeout: 15_000,
      env: { ...env, GATE_LOOSENING_HEADERS: JSON.stringify(headers) },
    },
  )
  if (result.status !== 0) return null
  try {
    return JSON.parse(result.stdout)
  } catch {
    return null
  }
}

export function fetchLiveLabelNames(event, env = process.env, getJson = getGithubJson) {
  const repo = env.GITHUB_REPOSITORY
  const number = prNumberFrom(event, env)
  if (typeof repo !== "string" || !REPO_RE.test(repo) || !number) return null
  const data = getJson(
    `https://api.github.com/repos/${repo}/issues/${number}/labels?per_page=100`,
    env,
  )
  if (!Array.isArray(data)) return null
  return data
    .map((label) => (typeof label === "string" ? label : label?.name))
    .filter((name) => typeof name === "string" && name.length > 0)
}

export function isApproved(event, env = process.env, getJson = getGithubJson) {
  const live = fetchLiveLabelNames(event, env, getJson)
  if (live !== null) return live.includes(APPROVAL_LABEL)
  return hasApprovalLabel(event)
}
