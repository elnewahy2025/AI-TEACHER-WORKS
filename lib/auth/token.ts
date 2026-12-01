import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { connections } from "@/lib/db/schema";

export async function getGoogleConnection(workspaceId: string) {
  const [row] = await db
    .select({
      id: connections.id,
      status: connections.status,
      secretCiphertext: connections.secretCiphertext,
      secretHint: connections.secretHint,
    })
    .from(connections)
    .where(
      and(
        eq(connections.workspaceId, workspaceId),
        eq(connections.kind, "google_drive"),
        eq(connections.provider, "google"),
      ),
    )
    .limit(1);
  return row ?? null;
}
