// Micro-USD per 1,000,000 tokens. Edit values here only.
// Source: https://ai.google.dev/gemini-api/docs/pricing (checked 2026-12-01).
// Gemini 3.8 Flash price changes on 2027-01-01; update then.
export type ModelPrice = {
  inputMicrosPerMillion: number;
  outputMicrosPerMillion: number;
};

export const pricing: Record<string, ModelPrice> = {
  "gemini-4-hydrogen": {
    inputMicrosPerMillion: 1_500_000,
    outputMicrosPerMillion: 7_500_000,
  },
  "gemini-4-carbon": {
    inputMicrosPerMillion: 4_000_000,
    outputMicrosPerMillion: 20_000_000,
  },
  "gemini-4-neon": {
    inputMicrosPerMillion: 3_000_000,
    outputMicrosPerMillion: 15_000_000,
  },
  "gemini-3.8-flash": {
    inputMicrosPerMillion: 750_000,
    outputMicrosPerMillion: 3_750_000,
  },
};
