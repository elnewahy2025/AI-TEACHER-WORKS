import { getOrCreateWorkspace } from "@/lib/setup/workspace";
import { enforceCap } from "./cost/checkCap";
import { geminiAdapter } from "./adapters/gemini";
import { AI_PROVIDER } from "./provider.config";
import type { AiAdapter, GenerateInput, GenerateResult } from "./types";

const adapters: Record<typeof AI_PROVIDER, AiAdapter> = {
  gemini: geminiAdapter,
};

async function generate<T>(input: GenerateInput): Promise<GenerateResult<T>> {
  const call = () => adapters[AI_PROVIDER].generate<T>(input);
  if (input.estimateMicros === undefined) return call();
  const workspaceId = input.workspaceId ?? (await getOrCreateWorkspace());
  return enforceCap(workspaceId, input.estimateMicros, call);
}

export { generate };
