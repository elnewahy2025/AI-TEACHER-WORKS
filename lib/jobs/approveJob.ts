import { JobError } from "./errors";
import { sendRunEvent } from "./sendEvents";
import { getJob, updateJob, type JobStatus } from "./store";

export type JobActionInput = { workspaceId: string; jobId: string };
export type JobActionResult = { status: JobStatus; errorCode?: string };

export async function approveJob(input: JobActionInput): Promise<JobActionResult> {
  const job = await getJob(input.workspaceId, input.jobId);
  if (!job) return { status: "failed", errorCode: "JOB_NOT_FOUND" };
  if (job.status !== "awaiting_approval") {
    throw new JobError("JOB_NOT_APPROVABLE");
  }

  await updateJob(input.workspaceId, input.jobId, { status: "queued", errorCode: null });
  await sendRunEvent({
    jobId: job.id,
    workspaceId: job.workspaceId,
    type: job.type,
  });
  return { status: "queued" };
}
