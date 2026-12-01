import { and, eq, gte } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { appSettings, jobs } from "@/lib/db/schema";

export type CapStatus = "allow" | "warn" | "block";

const WARN_RATIO = 0.8;

function startOfMonth(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

export async function checkCap(
  workspaceId: string,
  estimateMicros: number,
): Promise<CapStatus> {
  const [settings] = await db
    .select({ monthlyCapMicros: appSettings.monthlyCapMicros })
    .from(appSettings)
    .where(eq(appSettings.workspaceId, workspaceId))
    .limit(1);
  const cap = settings?.monthlyCapMicros;
  if (cap === null || cap === undefined) return "allow";

  const rows = await db
    .select({ actualCostMicros: jobs.actualCostMicros })
    .from(jobs)
    .where(
      and(
        eq(jobs.workspaceId, workspaceId),
        gte(jobs.createdAt, startOfMonth()),
      ),
    );
  const spent = rows.reduce(
    (total, row) => total + (row.actualCostMicros ?? 0),
    0,
  );
  const projected = spent + estimateMicros;
  if (projected > cap) return "block";
  if (projected >= cap * WARN_RATIO) return "warn";
  return "allow";
}

export async function enforceCap<T>(
  workspaceId: string,
  estimateMicros: number,
  call: () => Promise<T>,
): Promise<T> {
  if ((await checkCap(workspaceId, estimateMicros)) === "block") {
    throw new Error("CAP_BLOCKED");
  }
  return call();
}
