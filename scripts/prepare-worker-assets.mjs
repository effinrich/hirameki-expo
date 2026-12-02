import { copyFile, readdir } from "node:fs/promises"
import { join } from "node:path"

const serverDir = "dist/server"
const clientDir = "dist/client"
const publicDir = "public"

const names = await readdir(serverDir)
const htmlFiles = names.filter(
  (name) =>
    name.endsWith(".html") &&
    !name.startsWith("_") &&
    !name.startsWith("+") &&
    !name.startsWith("["),
)

if (htmlFiles.length === 0) {
  throw new Error("No prerendered HTML in dist/server. Run bun run build first.")
}

await Promise.all(
  htmlFiles.map(async (name) => {
    await copyFile(join(serverDir, name), join(clientDir, name))
    process.stdout.write(`copied ${name} -> dist/client/${name}\n`)
  }),
)

const notFoundName = names.includes("+not-found.html")
  ? "+not-found.html"
  : names.includes("404.html")
    ? "404.html"
    : null

if (!notFoundName) {
  throw new Error("No +not-found.html in dist/server. Add app/+not-found.tsx and rebuild.")
}

await copyFile(join(serverDir, notFoundName), join(clientDir, "404.html"))
process.stdout.write(`copied ${notFoundName} -> dist/client/404.html\n`)

await Promise.all(
  ["_headers", "robots.txt"].map(async (name) => {
    await copyFile(join(publicDir, name), join(clientDir, name))
    process.stdout.write(`copied public/${name} -> dist/client/${name}\n`)
  }),
)
