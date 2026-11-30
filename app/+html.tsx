import { ScrollViewStyleReset, useServerDocumentContext } from "expo-router/html"
import type { PropsWithChildren } from "react"

// Web-only root HTML for server/static rendering (Node). Scripts and head
// tags from Expo land via useServerDocumentContext — omit them and the
// client bundle never hydrates (SDK 58+).
export default function Root({ children }: PropsWithChildren) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext()

  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <ScrollViewStyleReset />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,300..800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        {headNodes}
      </head>
      <body
        className="bg-neutral-950 text-neutral-100 antialiased selection:bg-amber-400 selection:text-neutral-950 font-sans"
        {...bodyAttributes}
      >
        {children}
        {bodyNodes}
      </body>
    </html>
  )
}
