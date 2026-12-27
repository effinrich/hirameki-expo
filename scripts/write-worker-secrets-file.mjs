import { writeFileSync } from "node:fs"

const NAMES = [
  "GEMINI_API_KEY",
  "CLERK_SECRET_KEY",
  "CLERK_JWKS_URL",
  "CLERK_ISSUER",
  "CLERK_AUTHORIZED_PARTIES",
  "FIREBASE_SERVICE_ACCOUNT_CLIENT_EMAIL",
  "FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY",
  "FIREBASE_SERVICE_ACCOUNT_PROJECT_ID",
]

const out = process.argv[2]
if (!out) {
  console.error("usage: node scripts/write-worker-secrets-file.mjs <path>")
  process.exit(1)
}

const secrets = {}
for (const name of NAMES) {
  const value = process.env[name]
  if (value) secrets[name] = value
}

writeFileSync(out, JSON.stringify(secrets), { mode: 0o600 })
