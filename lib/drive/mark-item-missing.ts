import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { driveItems } from "@/lib/db/schema";

export async function markDriveItemMissing(workspaceId: string, driveFileId: string) {
  await db
    .update(driveItems)
    .set({ status: "missing", updatedAt: new Date() })
    .where(
      and(eq(driveItems.workspaceId, workspaceId), eq(driveItems.driveFileId, driveFileId)),
    );
}
