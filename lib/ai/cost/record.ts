import { and, eq } from "drizzle-orm";
import type { AiUsage } from "@/lib/ai/types";
import { db } from "@/lib/db/client";
import { jobs } from "@/lib/db/schema";
import { calculateCostMicros } from "./estimate";

export type RecordCostInput = {
  workspaceId: string;
  jobId: string;
  model: string;
  usage: AiUsage;
};

export async function recordCost({
  workspaceId,
  jobId,
  model,
  usage,
}: RecordCostInput): Promise<number> {
  const actualCostMicros = calculateCostMicros(
    model,
    usage.inputTokens,
    usage.outputTokens,
  );
  await db
    .update(jobs)
    .set({ actualCostMicros })
    .where(
      and(eq(jobs.id, jobId), eq(jobs.workspaceId, workspaceId)),
    );
  return actualCostMicros;
}
