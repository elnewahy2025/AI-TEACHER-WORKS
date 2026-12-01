import { jobConfig } from "./config";
import { JobError } from "./errors";

const NON_RETRIABLE = new Set(["JOB_CANCELLED", "JOB_NOT_APPROVED"]);

export type RetrySleep = (ms: number, attempt: number) => Promise<void>;

export function errorCodeFrom(error: unknown): string {
  if (error instanceof JobError) return error.code;
  if (error instanceof Error && /^[A-Z][A-Z0-9_]*$/.test(error.message)) {
    return error.message;
  }
  return "JOB_FAILED";
}

export function backoffMs(attempt: number): number {
  const last = jobConfig.backoffMs.length - 1;
  const index = Math.min(Math.max(attempt - 1, 0), last);
  return jobConfig.backoffMs[index] ?? 1_000;
}

export function canRetry(attempt: number): boolean {
  return attempt < jobConfig.maxAttempts;
}

export async function withRetry<T>(
  call: (attempt: number) => Promise<T>,
  sleep: RetrySleep,
  onFailure?: (attempt: number, code: string) => Promise<void>,
): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await call(attempt);
    } catch (error) {
      const code = errorCodeFrom(error);
      if (NON_RETRIABLE.has(code)) throw new JobError(code);
      if (onFailure) await onFailure(attempt, code);
      if (!canRetry(attempt)) throw new JobError(code);
      await sleep(backoffMs(attempt), attempt);
    }
  }
}
