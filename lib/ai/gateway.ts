import { geminiAdapter } from "./adapters/gemini";
import { AI_PROVIDER } from "./provider.config";
import type { AiAdapter } from "./types";

const adapters: Record<typeof AI_PROVIDER, AiAdapter> = {
  gemini: geminiAdapter,
};

export const generate = adapters[AI_PROVIDER].generate;
