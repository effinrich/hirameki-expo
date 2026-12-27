export interface RateLimitNamespace {
  idFromName(name: string): unknown
  get(id: unknown): { fetch(input: Request): Promise<Response> }
}

export interface WorkerEnv {
  RATE_LIMIT: RateLimitNamespace
  ASSETS?: { fetch(input: Request): Promise<Response> }
  GEMINI_API_KEY?: string
  CLERK_SECRET_KEY?: string
  CLERK_JWKS_URL?: string
  CLERK_ISSUER?: string
  CLERK_AUTHORIZED_PARTIES?: string
  FIREBASE_SERVICE_ACCOUNT_CLIENT_EMAIL?: string
  FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY?: string
  FIREBASE_SERVICE_ACCOUNT_PROJECT_ID?: string
}
