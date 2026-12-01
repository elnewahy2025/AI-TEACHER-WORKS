export const jobConfig = {
  approvalThresholdMicros: 2_000_000,
  maxAttempts: 3,
  backoffMs: [1_000, 4_000],
} as const;
