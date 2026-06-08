import type { ChatMessage } from "./virtuals-client";

export interface CodeGenParams {
  model: string;
  messages: ChatMessage[];
  maxTokens: number;
  temperature: number;
}

export function generatePython(params: CodeGenParams): string {
  const { model, messages, maxTokens, temperature } = params;
  const messagesStr = JSON.stringify(messages, null, 4)
    .split("\n")
    .map((line, i) => (i === 0 ? line : "    " + line))
    .join("\n");

  return `from openai import OpenAI
import os

client = OpenAI(
    api_key=os.environ["VIRTUALS_API_KEY"],
    base_url="https://compute.virtuals.io/v1",
)

response = client.chat.completions.create(
    model="${model}",
    messages=${messagesStr},
    max_tokens=${maxTokens},
    temperature=${temperature},
)

print(response.choices[0].message.content)`;
}

export function generateCurl(params: CodeGenParams): string {
  const { model, messages, maxTokens, temperature } = params;
  const body = JSON.stringify(
    { model, messages, max_tokens: maxTokens, temperature },
    null,
    2
  );
  // Escape single quotes so the shell -d '...' wrapper is always safe
  const safeBody = body.replace(/'/g, "'\\''");

  return `curl https://compute.virtuals.io/v1/chat/completions \\
  -H "Authorization: Bearer $VIRTUALS_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '${safeBody}'`;
}

export function generateJS(params: CodeGenParams): string {
  const { model, messages, maxTokens, temperature } = params;
  const messagesStr = JSON.stringify(messages, null, 2)
    .split("\n")
    .map((line, i) => (i === 0 ? line : "  " + line))
    .join("\n");

  return `// npm install openai
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.VIRTUALS_API_KEY,
  baseURL: "https://compute.virtuals.io/v1",
});

const response = await client.chat.completions.create({
  model: "${model}",
  messages: ${messagesStr},
  max_tokens: ${maxTokens},
  temperature: ${temperature},
});

console.log(response.choices[0].message.content);`;
}
