export interface RateLimitNamespace {
  idFromName(name: string): unknown
  get(id: unknown): { fetch(input: Request): Promise<Response> }
}

export interface WorkerEnv {
  RATE_LIMIT: RateLimitNamespace
  ASSETS?: { fetch(input: Request): Promise<Response> }
  GEMINI_API_KEY?: string
}
