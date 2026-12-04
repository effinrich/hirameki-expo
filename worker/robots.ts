export const ROBOTS_TAG = "noindex, nofollow"

export function withRobotsTag(response: Response): Response {
  const headers = new Headers(response.headers)
  headers.set("X-Robots-Tag", ROBOTS_TAG)
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}
