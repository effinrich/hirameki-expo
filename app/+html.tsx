import type { PropsWithChildren } from "react"
import { useServerDocumentContext } from "expo-router/html"

// Expo SSR injects CSS/JS via ServerDocument headNodes/bodyNodes. A custom
// +html that omits them serves markup with no client bundle — blank screen.
export default function Root({ children }: PropsWithChildren) {
  const { bodyAttributes, bodyNodes, htmlAttributes, headNodes } = useServerDocumentContext()

  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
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
