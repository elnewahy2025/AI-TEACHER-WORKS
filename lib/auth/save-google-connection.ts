import { and, eq } from "drizzle-orm";
import { log } from "@/lib/audit";
import { encrypt, maskSecret } from "@/lib/crypto";
import { db } from "@/lib/db/client";
import { appUsers, connections, workspaces } from "@/lib/db/schema";

const WORKSPACE_NAME = "AI Teacher Hub";

export async function saveGoogleConnection(email: string, refreshToken: string) {
  const normalized = email.trim().toLowerCase();
  let [workspace] = await db
    .select({ id: workspaces.id })
    .from(workspaces)
    .where(eq(workspaces.name, WORKSPACE_NAME))
    .limit(1);

  if (!workspace) {
    [workspace] = await db
      .insert(workspaces)
      .values({ name: WORKSPACE_NAME })
      .returning({ id: workspaces.id });
  }

  let [user] = await db
    .select({ id: appUsers.id })
    .from(appUsers)
    .where(and(eq(appUsers.workspaceId, workspace.id), eq(appUsers.email, normalized)))
    .limit(1);

  if (!user) {
    [user] = await db
      .insert(appUsers)
      .values({ workspaceId: workspace.id, email: normalized, role: "teacher" })
      .returning({ id: appUsers.id });
  }

  const secretCiphertext = encrypt(refreshToken);
  const secretHint = maskSecret(refreshToken);
  const [conn] = await db
    .insert(connections)
    .values({
      workspaceId: workspace.id,
      userId: user.id,
      kind: "google_drive",
      provider: "google",
      secretCiphertext,
      secretHint,
      status: "connected",
      lastCheckedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [connections.workspaceId, connections.kind, connections.provider],
      set: {
        userId: user.id,
        secretCiphertext,
        secretHint,
        status: "connected",
        lastCheckedAt: new Date(),
      },
    })
    .returning({ id: connections.id });

  await log({
    workspaceId: workspace.id,
    userId: user.id,
    action: "connection.connected",
    entity: "connections",
    entityId: conn.id,
    meta: { kind: "google_drive", provider: "google" },
  }).catch(() => undefined);
}
