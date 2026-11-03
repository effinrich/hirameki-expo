import { streamText } from "ai"

const model = process.env.AI_GATEWAY_MODEL ?? "openai/gpt-6-astra"

const { textStream } = streamText({
  model,
  prompt: "In one sentence, say what streaming text generation is.",
})

for await (const textPart of textStream) {
  process.stdout.write(textPart)
}

process.stdout.write("\n")
