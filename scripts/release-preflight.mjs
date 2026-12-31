import { spawnSync } from "node:child_process"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..")

const REQUIRED_CLERK_KEYS = [
  "EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY",
  "EXPO_PUBLIC_CLERK_GOOGLE_WEB_CLIENT_ID",
  "EXPO_PUBLIC_CLERK_GOOGLE_IOS_CLIENT_ID",
  "EXPO_PUBLIC_CLERK_GOOGLE_IOS_URL_SCHEME",
  "EXPO_PUBLIC_CLERK_GOOGLE_ANDROID_CLIENT_ID",
]

const KNOWN_EXTRA_KEYS = ["EXPO_TOKEN", "EXPO_PUBLIC_API_BASE_URL", "EXPO_PUBLIC_APP_URL"]
const GOOGLE_SUFFIX = ".apps.googleusercontent.com"
const REVERSED_PREFIX = "com.googleusercontent.apps."
const DOTLESS_ENV_PATTERN = /^env(\.(local|development|preview|production))?$/
const LEGACY_PREFIXES = ["EXPO_PUBLIC_SUPABASE_", "EXPO_PUBLIC_GOOGLE_"]

export function parseEnvFile(text) {
  const result = {}
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith("#")) continue
    const cleaned = line.startsWith("export ") ? line.slice(7).trim() : line
    const eq = cleaned.indexOf("=")
    if (eq <= 0) continue
    const key = cleaned.slice(0, eq).trim()
    let val = cleaned.slice(eq + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    if (key) result[key] = val
  }
  return result
}

export function findDotlessEnvFiles(entries) {
  return entries.filter((name) => DOTLESS_ENV_PATTERN.test(name))
}

function editDistance(a, b) {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0]
    prev[0] = i
    for (let j = 1; j <= b.length; j++) {
      const temp = prev[j]
      prev[j] =
        a[i - 1] === b[j - 1] ? diag : 1 + Math.min(diag, prev[j], prev[j - 1])
      diag = temp
    }
  }
  return prev[b.length]
}

export function detectKeyTypos(keys, canonicalKeys) {
  const canonicalSet = new Set(canonicalKeys)
  const hits = []
  for (const key of keys) {
    if (canonicalSet.has(key)) continue
    const missingId = `${key}_ID`
    if (canonicalSet.has(missingId)) {
      hits.push({ key, suggestion: missingId })
      continue
    }
    const match = canonicalKeys.find(
      (target) => Math.abs(target.length - key.length) <= 2 && editDistance(key, target) <= 2,
    )
    if (match) hits.push({ key, suggestion: match })
  }
  return hits
}

export function checkClerkPrefix(envName, value) {
  if (!value) return { level: "fail", message: `${envName}: EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY is missing` }
  const expected = envName === "production" ? "pk_live_" : "pk_test_"
  if (value.startsWith(expected)) {
    return { level: "pass", message: `${envName}: Clerk key prefix matches ${expected}*` }
  }
  const actual = value.slice(0, 8)
  return {
    level: envName === "production" || envName === "preview" ? "fail" : "warn",
    message: `${envName}: Clerk key starts with "${actual}..." (expected ${expected}*)`,
  }
}

export function expectedIosUrlScheme(iosClientId) {
  if (!iosClientId || !iosClientId.endsWith(GOOGLE_SUFFIX)) return null
  return `${REVERSED_PREFIX}${iosClientId.slice(0, -GOOGLE_SUFFIX.length)}`
}

export function checkIosGoogleScheme(envName, iosClientId, iosUrlScheme) {
  if (!iosClientId && !iosUrlScheme) return null
  if (!iosClientId) {
    return { level: "warn", message: `${envName}: IOS_URL_SCHEME set without IOS_CLIENT_ID` }
  }
  const expected = expectedIosUrlScheme(iosClientId)
  if (!expected) {
    return {
      level: "fail",
      message: `${envName}: IOS_CLIENT_ID does not end with ${GOOGLE_SUFFIX}`,
    }
  }
  if (!iosUrlScheme) {
    return {
      level: "warn",
      message: `${envName}: IOS_URL_SCHEME missing (app.config.js will derive it from IOS_CLIENT_ID)`,
    }
  }
  if (iosUrlScheme === expected) {
    return { level: "pass", message: `${envName}: IOS_CLIENT_ID and IOS_URL_SCHEME match` }
  }
  return {
    level: "fail",
    message: `${envName}: IOS_URL_SCHEME (...${iosUrlScheme.slice(-6)}) does not match IOS_CLIENT_ID (...${expected.slice(-6)})`,
  }
}

export function checkAppJsonSchemes(appJson, expectedScheme) {
  const findings = []
  const urlTypes = appJson?.expo?.ios?.infoPlist?.CFBundleURLTypes
  if (Array.isArray(urlTypes) && urlTypes.length > 0) {
    findings.push({
      level: "warn",
      message:
        "app.json: ios.infoPlist.CFBundleURLTypes overrides app.config.js dynamic scheme",
    })
    const schemes = urlTypes.flatMap((entry) => entry?.CFBundleURLSchemes ?? [])
    const googleSchemes = schemes.filter((s) => typeof s === "string" && s.startsWith(REVERSED_PREFIX))
    if (expectedScheme && googleSchemes.some((s) => s !== expectedScheme)) {
      findings.push({
        level: "fail",
        message: "app.json: hardcoded CFBundleURLTypes Google scheme does not match active IOS_CLIENT_ID",
      })
    }
  } else {
    findings.push({
      level: "pass",
      message: "app.json: no hardcoded CFBundleURLTypes overriding app.config.js",
    })
  }
  return findings
}

export function checkProductionApiUrl(easJson, prodClerkKey) {
  const url = easJson?.build?.production?.env?.EXPO_PUBLIC_API_BASE_URL ?? ""
  if (url.includes(".workers.dev") && prodClerkKey?.startsWith("pk_live_")) {
    return {
      level: "warn",
      message: `eas.json: production EXPO_PUBLIC_API_BASE_URL (${url}) uses *.workers.dev with pk_live_ — verify Worker JWKS matches production Clerk`,
    }
  }
  return null
}

export function parseEasEnvList(stdout) {
  const vars = []
  let current = null
  for (const raw of stdout.split(/\r?\n/)) {
    const match = raw.match(/^(Name|Visibility|Environments|Value)\s+(.*)$/)
    if (!match) continue
    const [, field, rest] = match
    if (field === "Name") {
      current = { name: rest.trim(), visibility: "", environments: "", value: "" }
      vars.push(current)
    } else if (current) {
      current[field.toLowerCase()] = rest.trim()
    }
  }
  return vars
}

export function committedClerkEnv(config, envName) {
  const settings = config?.[envName === "production" ? "production" : "development"] ?? {}
  const values = {
    EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY: settings.publishableKey,
    EXPO_PUBLIC_CLERK_GOOGLE_WEB_CLIENT_ID: settings.googleWebClientId,
    EXPO_PUBLIC_CLERK_GOOGLE_IOS_CLIENT_ID: settings.googleIosClientId,
    EXPO_PUBLIC_CLERK_GOOGLE_IOS_URL_SCHEME: expectedIosUrlScheme(settings.googleIosClientId),
    EXPO_PUBLIC_CLERK_GOOGLE_ANDROID_CLIENT_ID: settings.googleAndroidClientId,
  }
  return Object.fromEntries(Object.entries(values).filter(([, value]) => Boolean(value)))
}

function readJsonIfExists(filePath) {
  if (!existsSync(filePath)) return null
  return JSON.parse(readFileSync(filePath, "utf8"))
}

function fetchEasEnv(envName) {
  const res = spawnSync("eas", ["env:list", "--environment", envName, "--format", "long"], {
    cwd: rootDir,
    encoding: "utf8",
  })
  if (res.status !== 0) {
    return { error: res.stderr?.trim() || res.stdout?.trim() || `exit ${res.status}` }
  }
  return { vars: parseEasEnvList(res.stdout ?? "") }
}

function checkEnvMap(label, map, canonicalKeys, results, { strictClerk = false } = {}) {
  for (const typo of detectKeyTypos(Object.keys(map), canonicalKeys)) {
    results.push({
      level: "fail",
      message: `${label}: possible typo "${typo.key}" (did you mean "${typo.suggestion}"?)`,
    })
  }
  const legacy = Object.keys(map).filter((k) => LEGACY_PREFIXES.some((p) => k.startsWith(p)))
  if (legacy.length > 0) {
    results.push({
      level: "warn",
      message: `${label}: legacy var(s) present: ${legacy.join(", ")}`,
    })
  }
  if (strictClerk) {
    for (const key of REQUIRED_CLERK_KEYS) {
      if (!map[key]) results.push({ level: "fail", message: `${label}: missing ${key}` })
    }
  }
  if (map.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY || strictClerk) {
    results.push(checkClerkPrefix(label, map.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY))
  }
  const iosCheck = checkIosGoogleScheme(
    label,
    map.EXPO_PUBLIC_CLERK_GOOGLE_IOS_CLIENT_ID,
    map.EXPO_PUBLIC_CLERK_GOOGLE_IOS_URL_SCHEME,
  )
  if (iosCheck) results.push(iosCheck)
}

export function runPreflight({ root = rootDir, offline = false } = {}) {
  const results = []
  const entries = readdirSync(root)
  const exampleEnv = existsSync(join(root, ".env.example"))
    ? parseEnvFile(readFileSync(join(root, ".env.example"), "utf8"))
    : {}
  const canonicalKeys = [...new Set([...REQUIRED_CLERK_KEYS, ...KNOWN_EXTRA_KEYS, ...Object.keys(exampleEnv)])]

  for (const name of findDotlessEnvFiles(entries)) {
    results.push({
      level: "warn",
      message: `local: dotless file "${name}" is ignored by Expo (use ".${name}")`,
    })
  }

  const hasDotEnv = existsSync(join(root, ".env"))
  const hasDotEnvLocal = existsSync(join(root, ".env.local"))
  const dotEnv = hasDotEnv ? parseEnvFile(readFileSync(join(root, ".env"), "utf8")) : {}
  const dotEnvLocal = hasDotEnvLocal ? parseEnvFile(readFileSync(join(root, ".env.local"), "utf8")) : {}

  if (hasDotEnv) checkEnvMap(".env", dotEnv, canonicalKeys, results)
  if (hasDotEnvLocal) checkEnvMap(".env.local", dotEnvLocal, canonicalKeys, results)
  if (hasDotEnv && hasDotEnvLocal && dotEnv.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY && dotEnvLocal.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    results.push({
      level: "warn",
      message: "local: .env.local overrides EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY from .env",
    })
  }

  const appJson = readJsonIfExists(join(root, "app.json"))
  const easJson = readJsonIfExists(join(root, "eas.json"))
  const clerkConfig = readJsonIfExists(join(root, "clerk-public-config.json"))
  const localIosExpected = expectedIosUrlScheme(
    dotEnvLocal.EXPO_PUBLIC_CLERK_GOOGLE_IOS_CLIENT_ID ?? dotEnv.EXPO_PUBLIC_CLERK_GOOGLE_IOS_CLIENT_ID,
  )
  results.push(...checkAppJsonSchemes(appJson, localIosExpected))

  const plugins = appJson?.expo?.plugins ?? []
  const usesAppleAuth =
    appJson?.expo?.ios?.usesAppleSignIn === true ||
    plugins.some((p) => p === "expo-apple-authentication" || (Array.isArray(p) && p[0] === "expo-apple-authentication"))
  if (usesAppleAuth) {
    results.push({
      level: "pass",
      message:
        "app.json: Sign in with Apple enabled — ensure capability is checked on iOS App ID before regenerating profiles",
    })
  }

  let prodKey = dotEnvLocal.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? ""
  if (!offline) {
    for (const envName of ["preview", "production"]) {
      const fetched = fetchEasEnv(envName)
      if (fetched.error) {
        results.push({ level: "warn", message: `eas ${envName}: skipped (${fetched.error})` })
        continue
      }
      const map = {
        ...Object.fromEntries(fetched.vars.map((v) => [v.name, v.value])),
        ...committedClerkEnv(clerkConfig, envName),
      }
      if (envName === "production") prodKey = map.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? prodKey
      checkEnvMap(envName, map, canonicalKeys, results, { strictClerk: true })
    }
  }

  const apiWarning = checkProductionApiUrl(easJson, prodKey)
  if (apiWarning) results.push(apiWarning)

  const failed = results.filter((r) => r.level === "fail").length
  const warned = results.filter((r) => r.level === "warn").length
  return { results, failed, warned }
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url)
if (isMain) {
  const offline = process.argv.includes("--offline")
  const asJson = process.argv.includes("--json")
  const report = runPreflight({ offline })
  if (asJson) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`)
  } else {
    const tag = { pass: "PASS", warn: "WARN", fail: "FAIL" }
    for (const r of report.results) process.stdout.write(`[${tag[r.level]}] ${r.message}\n`)
    process.stdout.write(`\nSummary: ${report.failed} fail, ${report.warned} warn\n`)
  }
  process.exit(report.failed > 0 ? 1 : 0)
}
