import { streamText } from "ai"

const model = "openai/gpt-6-astra"

const { textStream } = streamText({
  model,
  prompt: "In one sentence, say what streaming text generation is.",
})

try {
  for await (const textPart of textStream) {
    process.stdout.write(textPart)
  }
} catch (error) {
  process.stderr.write(
    "Failed to stream text. Set AI_GATEWAY_API_KEY (via `wrangler secret put AI_GATEWAY_API_KEY` or your environment) and verify the model id is valid.\n",
  )
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`)
  process.exit(1)
}

process.stdout.write("\n")
