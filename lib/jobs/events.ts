import type { jobType } from "@/lib/db/schema";

export const JOB_RUN_EVENT = "ai-teacher/job.run";
export const JOB_CANCEL_EVENT = "ai-teacher/job.cancel";

export type JobEventData = {
  jobId: string;
  workspaceId: string;
  type: (typeof jobType.enumValues)[number];
};
