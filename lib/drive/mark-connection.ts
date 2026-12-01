import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { connections } from "@/lib/db/schema";

export async function markGoogleConnectionNeedsReconnect(workspaceId: string) {
  await db
    .update(connections)
    .set({ status: "needs_reconnect", lastCheckedAt: new Date() })
    .where(
      and(
        eq(connections.workspaceId, workspaceId),
        eq(connections.kind, "google_drive"),
        eq(connections.provider, "google"),
      ),
    );
}
