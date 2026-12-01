import { GoogleGenAI } from "@google/genai";
import { models } from "../models.config";
import type {
  AiAdapter,
  AiFile,
  AiUsage,
  GenerateInput,
  GenerateResult,
} from "../types";
import { getGeminiApiKey } from "./gemini-key";

type GeminiContent =
  | { type: "document"; data: string; mime_type: string }
  | { type: "text"; text: string };

function buildInput(input: string, files: AiFile[]): string | GeminiContent[] {
  if (files.length === 0) return input;
  return [
    ...files.map((file) => ({
      type: "document" as const,
      data: file.data,
      mime_type: file.mimeType,
    })),
    { type: "text" as const, text: input },
  ];
}

function readUsage(usage: unknown): AiUsage {
  const value = (usage ?? {}) as {
    total_input_tokens?: number;
    total_output_tokens?: number;
    total_tokens?: number;
  };
  return {
    inputTokens: value.total_input_tokens ?? 0,
    outputTokens: value.total_output_tokens ?? 0,
    totalTokens: value.total_tokens ?? 0,
  };
}

async function generate<T>({
  task,
  input,
  files = [],
  jsonSchema,
}: GenerateInput): Promise<GenerateResult<T>> {
  const apiKey = await getGeminiApiKey();
  const ai = new GoogleGenAI({ apiKey });
  const interaction = await ai.interactions.create({
    model: models[task],
    input: buildInput(input, files) as never,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: jsonSchema,
    },
  });

  const text = interaction.output_text;
  if (!text) throw new Error("AI_EMPTY_RESPONSE");
  return {
    data: JSON.parse(text) as T,
    usage: readUsage(interaction.usage),
  };
}

export const geminiAdapter: AiAdapter = { generate };
