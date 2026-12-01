import { useServerDocumentContext } from "expo-router/html"
import type { PropsWithChildren } from "react"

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
        className={[
          "bg-neutral-950 text-neutral-100 antialiased selection:bg-amber-400 selection:text-neutral-950 font-sans",
          bodyAttributes?.className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {children}
        {bodyNodes}
      </body>
    </html>
  )
}
