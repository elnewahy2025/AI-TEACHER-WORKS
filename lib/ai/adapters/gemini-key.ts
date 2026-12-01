import { and, eq } from "drizzle-orm";
import { decrypt } from "@/lib/crypto";
import { db } from "@/lib/db/client";
import { connections } from "@/lib/db/schema";
import { getOrCreateWorkspace } from "@/lib/setup/workspace";

export async function getGeminiApiKey(): Promise<string> {
  const workspaceId = await getOrCreateWorkspace();
  const [row] = await db
    .select({
      ciphertext: connections.secretCiphertext,
      status: connections.status,
    })
    .from(connections)
    .where(
      and(
        eq(connections.workspaceId, workspaceId),
        eq(connections.kind, "ai_provider"),
        eq(connections.provider, "gemini"),
      ),
    )
    .limit(1);

  if (!row || row.status !== "connected") {
    throw new Error("AI_KEY_NOT_CONFIGURED");
  }
  return decrypt(row.ciphertext);
}
