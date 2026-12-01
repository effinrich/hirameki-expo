import { copyFile, readdir } from "node:fs/promises"
import { join } from "node:path"

const serverDir = "dist/server"
const clientDir = "dist/client"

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
