import { inngest } from "./client";
import { JOB_CANCEL_EVENT, JOB_RUN_EVENT, type JobEventData } from "./events";
import { getJobHandler } from "./handlers";
import { runJob } from "./runJob";
import { getJob, updateJob } from "./store";

export const runJobFunction = inngest.createFunction(
  {
    id: "run-job",
    triggers: { event: JOB_RUN_EVENT },
    cancelOn: [{ event: JOB_CANCEL_EVENT, match: "data.jobId" }],
    idempotency: "event.data.jobId",
    retries: 0,
    onFailure: async ({ event }) => {
      const data = event.data as Partial<JobEventData>;
      if (!data.jobId || !data.workspaceId) return;
      const job = await getJob(data.workspaceId, data.jobId);
      if (!job || job.status === "cancelled") return;
      await updateJob(data.workspaceId, data.jobId, {
        status: "failed",
        errorCode: "JOB_RUNNER_ERROR",
        finishedAt: new Date(),
      });
    },
  },
  async ({ event, step }) => {
    const data = event.data as JobEventData;
    return runJob(
      { workspaceId: data.workspaceId, jobId: data.jobId },
      {
        executor: (input) =>
          step.run(`job-attempt-${input.attempt}`, () =>
            getJobHandler(input.type)(input),
          ),
        sleep: (ms, attempt) =>
          step.sleep(`job-backoff-${attempt}`, `${ms}ms`),
      },
    );
  },
);
