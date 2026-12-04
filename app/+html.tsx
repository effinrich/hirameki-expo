import { ScrollViewStyleReset, useServerDocumentContext } from "expo-router/html"
import type { PropsWithChildren } from "react"

const TITLE = "Hira"
const DESCRIPTION =
  "Turn chaotic thoughts and ADHD brain dumps into short, bite-sized steps with energy levels, dopamine rewards, and one-thing-at-a-time focus."

// Web-only root HTML for server/static rendering (Node). Scripts and head
// tags from Expo land via useServerDocumentContext — omit them and the
// client bundle never hydrates (SDK 58+).
export default function Root({ children }: PropsWithChildren) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext()

  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="icon" type="image/png" href="/favicon.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="application-name" content="Hira" />
        <meta name="apple-mobile-web-app-title" content="Hira" />
        <meta name="theme-color" content="#0a0a0a" />
        <meta property="og:site_name" content="Hira" />
        <meta property="og:title" content={TITLE} />
        <meta name="twitter:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="/og-image.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="/og-image.png" />
        {headNodes}
      </head>
      <body
        {...bodyAttributes}
        className="bg-neutral-950 text-neutral-100 antialiased selection:bg-amber-400 selection:text-neutral-950 font-sans"
      >
        {children}
        {bodyNodes}
      </body>
    </html>
  )
}
