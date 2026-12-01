import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { jobs, jobStatus, jobType } from "@/lib/db/schema";

export type JobStatus = (typeof jobStatus.enumValues)[number];
export type JobType = (typeof jobType.enumValues)[number];

export type JobRow = {
  id: string;
  workspaceId: string;
  itemId: string | null;
  type: JobType;
  status: JobStatus;
  provider: string | null;
  model: string | null;
  estimatedCostMicros: number | null;
  attempts: number;
  errorCode: string | null;
};

export type NewJob = {
  workspaceId: string;
  type: JobType;
  status: JobStatus;
  idempotencyKey: string;
  itemId?: string | null;
  provider?: string | null;
  model?: string | null;
  estimatedCostMicros?: number | null;
};

export type JobPatch = Partial<{
  status: JobStatus;
  attempts: number;
  errorCode: string | null;
  finishedAt: Date | null;
  actualCostMicros: number | null;
}>;

const fields = {
  id: jobs.id,
  workspaceId: jobs.workspaceId,
  itemId: jobs.itemId,
  type: jobs.type,
  status: jobs.status,
  provider: jobs.provider,
  model: jobs.model,
  estimatedCostMicros: jobs.estimatedCostMicros,
  attempts: jobs.attempts,
  errorCode: jobs.errorCode,
};

export async function insertJob(values: NewJob): Promise<JobRow | null> {
  const [row] = await db
    .insert(jobs)
    .values(values)
    .onConflictDoNothing({ target: [jobs.workspaceId, jobs.idempotencyKey] })
    .returning(fields);
  return row ?? null;
}

export async function findJobByKey(
  workspaceId: string,
  idempotencyKey: string,
): Promise<JobRow | null> {
  const [row] = await db
    .select(fields)
    .from(jobs)
    .where(
      and(
        eq(jobs.workspaceId, workspaceId),
        eq(jobs.idempotencyKey, idempotencyKey),
      ),
    )
    .limit(1);
  return row ?? null;
}

export async function getJob(
  workspaceId: string,
  jobId: string,
): Promise<JobRow | null> {
  const [row] = await db
    .select(fields)
    .from(jobs)
    .where(and(eq(jobs.workspaceId, workspaceId), eq(jobs.id, jobId)))
    .limit(1);
  return row ?? null;
}

export async function updateJob(
  workspaceId: string,
  jobId: string,
  patch: JobPatch,
): Promise<void> {
  await db
    .update(jobs)
    .set(patch)
    .where(and(eq(jobs.workspaceId, workspaceId), eq(jobs.id, jobId)));
}
