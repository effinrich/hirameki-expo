import clerkPublicConfig from "../../../clerk-public-config.json"

import { logError } from "./logger"

export type HiraEnvironment = "production" | "development"

export interface ClerkPublicSettings {
  publishableKey: string
  authorizedParties: string[]
}

export type ClerkPublicConfig = Record<HiraEnvironment, ClerkPublicSettings>

const PRODUCTION_ROOT_DOMAIN = "gethira.app"

export function hiraEnvironment(value: string | undefined): HiraEnvironment {
  return value?.trim() === "production" ? "production" : "development"
}

// Staging and production serve the same web bundle, so the web app picks its
// Clerk instance from the hostname at runtime instead of a build variable.
export function hiraEnvironmentForHost(hostname: string): HiraEnvironment {
  const isProduction =
    hostname === PRODUCTION_ROOT_DOMAIN || hostname.endsWith(`.${PRODUCTION_ROOT_DOMAIN}`)
  return isProduction ? "production" : "development"
}

export function clerkSettings(environment: HiraEnvironment): ClerkPublicSettings {
  return clerkPublicConfig[environment]
}

// The committed file wins. The environment variable only fills a blank.
// With neither, sign-in cannot work but guest mode still can, so report it
// instead of throwing. EAS builds fail earlier, in app.config.js.
export function resolveClerkPublishableKey(
  environment: HiraEnvironment,
  fallback: string | undefined,
  config: ClerkPublicConfig = clerkPublicConfig,
): string {
  const key = config[environment].publishableKey || fallback?.trim()
  if (!key) {
    logError(
      `No Clerk publishable key for ${environment}: sign-in is disabled. Set ${environment}.publishableKey in clerk-public-config.json.`,
    )
    return ""
  }
  return key
}

// A publishable key is `pk_<live|test>_` + base64("<frontend API host>$").
export function clerkIssuerFromKey(publishableKey: string): string | null {
  const encoded = /^pk_(?:live|test)_(.+)$/.exec(publishableKey)?.[1]
  if (!encoded) return null
  try {
    const host = atob(encoded)
    return host.endsWith("$") ? `https://${host.slice(0, -1)}` : null
  } catch {
    return null
  }
}
