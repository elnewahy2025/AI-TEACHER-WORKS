import { JobError } from "./errors";
import type { JobExecutor } from "./runJob";
import type { JobType } from "./store";

const handlers = new Map<JobType, JobExecutor>();

export function registerJobHandler(type: JobType, executor: JobExecutor) {
  handlers.set(type, executor);
}

export function getJobHandler(type: JobType): JobExecutor {
  const handler = handlers.get(type);
  if (!handler) throw new JobError("JOB_TYPE_UNSUPPORTED");
  return handler;
}
