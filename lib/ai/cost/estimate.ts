import { pricing } from "./pricing.config";

const TOKENS_PER_PAGE = 750;
const DEFAULT_OUTPUT_TOKENS = 1_000;

export type EstimateInput = {
  model: string;
  pages?: number;
  inputTokens?: number;
  outputTokens?: number;
};

export function calculateCostMicros(
  model: string,
  inputTokens: number,
  outputTokens: number,
): number {
  const price = pricing[model];
  if (!price) throw new Error("PRICE_NOT_CONFIGURED");
  const micros =
    (inputTokens * price.inputMicrosPerMillion +
      outputTokens * price.outputMicrosPerMillion) /
    1_000_000;
  return Math.ceil(micros);
}

export function estimateCostMicros({
  model,
  pages,
  inputTokens,
  outputTokens = DEFAULT_OUTPUT_TOKENS,
}: EstimateInput): number {
  const promptTokens =
    inputTokens ?? (pages === undefined ? 0 : pages * TOKENS_PER_PAGE);
  return calculateCostMicros(model, promptTokens, outputTokens);
}
