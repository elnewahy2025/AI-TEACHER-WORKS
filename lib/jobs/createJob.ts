import { jobConfig } from "./config";
import { JobError } from "./errors";
import { sendRunEvent } from "./sendEvents";
import {
  findJobByKey,
  insertJob,
  type JobStatus,
  type JobType,
} from "./store";

export type CreateJobInput = {
  workspaceId: string;
  idempotencyKey: string;
  type: JobType;
  itemId?: string | null;
  provider?: string | null;
  model?: string | null;
  estimatedCostMicros?: number | null;
};

export type CreateJobResult = {
  jobId: string;
  status: JobStatus;
  created: boolean;
};

export async function createJob(input: CreateJobInput): Promise<CreateJobResult> {
  const key = input.idempotencyKey?.trim();
  if (!key) throw new JobError("IDEMPOTENCY_KEY_REQUIRED");
  if (key.length > 128) throw new JobError("IDEMPOTENCY_KEY_TOO_LONG");

  const estimate = input.estimatedCostMicros ?? 0;
  const status: JobStatus =
    estimate > jobConfig.approvalThresholdMicros ? "awaiting_approval" : "queued";

  const job = await insertJob({
    workspaceId: input.workspaceId,
    type: input.type,
    status,
    idempotencyKey: key,
    itemId: input.itemId ?? null,
    provider: input.provider ?? null,
    model: input.model ?? null,
    estimatedCostMicros: input.estimatedCostMicros ?? null,
  });

  if (!job) {
    const existing = await findJobByKey(input.workspaceId, key);
    if (!existing) throw new JobError("JOB_CREATE_FAILED");
    return { jobId: existing.id, status: existing.status, created: false };
  }

  if (status === "queued") {
    await sendRunEvent({ jobId: job.id, workspaceId: input.workspaceId, type: job.type });
  }
  return { jobId: job.id, status, created: true };
}
