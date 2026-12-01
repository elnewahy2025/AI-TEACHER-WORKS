export type AiTask = "digest" | "plan" | "mapping" | "regenerateField";

export type AiFile = {
  mimeType: string;
  data: string;
};

export type GenerateInput = {
  task: AiTask;
  input: string;
  files?: AiFile[];
  jsonSchema: Record<string, unknown>;
  workspaceId?: string;
  estimateMicros?: number;
};

export type AiUsage = {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
};

export type GenerateResult<T> = {
  data: T;
  usage: AiUsage;
};

export type AiAdapter = {
  generate: <T>(input: GenerateInput) => Promise<GenerateResult<T>>;
};
