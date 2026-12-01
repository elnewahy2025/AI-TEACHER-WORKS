import { jobConfig } from "./config";
import { JobError } from "./errors";
import { errorCodeFrom, withRetry } from "./retry";
import { getJob, updateJob, type JobRow, type JobType } from "./store";

export type JobExecution = {
  jobId: string;
  workspaceId: string;
  type: JobType;
  itemId: string | null;
  provider: string | null;
  model: string | null;
  attempt: number;
};

// Handlers may return only metadata. Content belongs in Drive, not here.
export type JobExecutionResult = { actualCostMicros?: number | null };
export type JobExecutor = (input: JobExecution) => Promise<JobExecutionResult>;

export type RunJobInput = { workspaceId: string; jobId: string };
export type RunJobDeps = {
  executor: JobExecutor;
  sleep?: (ms: number, attempt: number) => Promise<void>;
};

export type RunJobResult = {
  status: JobRow["status"];
  errorCode?: string;
};

const defaultSleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function runJob(
  input: RunJobInput,
  deps: RunJobDeps,
): Promise<RunJobResult> {
  const job = await getJob(input.workspaceId, input.jobId);
  if (!job) return { status: "failed", errorCode: "JOB_NOT_FOUND" };
  if (job.status === "cancelled") return { status: "cancelled" };
  if (job.status === "succeeded") return { status: "succeeded" };
  if (job.status === "awaiting_approval") {
    return { status: "awaiting_approval", errorCode: "JOB_NOT_APPROVED" };
  }
  if (job.status === "failed" && job.attempts >= jobConfig.maxAttempts) {
    return { status: "failed", errorCode: job.errorCode ?? "RETRY_EXHAUSTED" };
  }

  await updateJob(input.workspaceId, input.jobId, {
    status: "running",
    errorCode: null,
  });

  try {
    const result = await withRetry(
      async (attempt) => {
        const current = await getJob(input.workspaceId, input.jobId);
        if (!current) throw new JobError("JOB_NOT_FOUND");
        if (current.status === "cancelled") throw new JobError("JOB_CANCELLED");
        if (current.status === "awaiting_approval") {
          throw new JobError("JOB_NOT_APPROVED");
        }
        await updateJob(input.workspaceId, input.jobId, {
          status: "running",
          attempts: attempt,
          errorCode: null,
        });
        return deps.executor({
          jobId: current.id,
          workspaceId: current.workspaceId,
          type: current.type,
          itemId: current.itemId,
          provider: current.provider,
          model: current.model,
          attempt,
        });
      },
      deps.sleep ?? defaultSleep,
      async (_attempt, code) => {
        await updateJob(input.workspaceId, input.jobId, { errorCode: code });
      },
    );

    await updateJob(input.workspaceId, input.jobId, {
      status: "succeeded",
      actualCostMicros: result.actualCostMicros ?? null,
      errorCode: null,
      finishedAt: new Date(),
    });
    return { status: "succeeded" };
  } catch (error) {
    const code = errorCodeFrom(error);
    if (code === "JOB_CANCELLED") return { status: "cancelled" };
    if (code === "JOB_NOT_APPROVED") {
      return { status: "awaiting_approval", errorCode: code };
    }
    await updateJob(input.workspaceId, input.jobId, {
      status: "failed",
      errorCode: code,
      finishedAt: new Date(),
    });
    return { status: "failed", errorCode: code };
  }
}
