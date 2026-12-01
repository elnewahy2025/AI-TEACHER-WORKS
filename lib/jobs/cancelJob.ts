import { sendCancelEvent } from "./sendEvents";
import { getJob, updateJob, type JobStatus } from "./store";

type JobActionInput = { workspaceId: string; jobId: string };
type JobActionResult = { status: JobStatus; errorCode?: string };

const TERMINAL: JobStatus[] = ["succeeded", "failed", "cancelled"];

export async function cancelJob(input: JobActionInput): Promise<JobActionResult> {
  const job = await getJob(input.workspaceId, input.jobId);
  if (!job) return { status: "failed", errorCode: "JOB_NOT_FOUND" };
  if (TERMINAL.includes(job.status)) return { status: job.status };

  await updateJob(input.workspaceId, input.jobId, {
    status: "cancelled",
    finishedAt: new Date(),
  });
  await sendCancelEvent({
    jobId: job.id,
    workspaceId: job.workspaceId,
    type: job.type,
  });
  return { status: "cancelled" };
}
