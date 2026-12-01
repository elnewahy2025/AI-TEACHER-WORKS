import { inngest } from "./client";
import {
  JOB_CANCEL_EVENT,
  JOB_RUN_EVENT,
  type JobEventData,
} from "./events";

export async function sendRunEvent(data: JobEventData) {
  await inngest.send({ name: JOB_RUN_EVENT, data });
}

export async function sendCancelEvent(data: JobEventData) {
  await inngest.send({ name: JOB_CANCEL_EVENT, data });
}
