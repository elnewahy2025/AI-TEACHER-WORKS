import { and, eq } from "drizzle-orm";
import { log } from "@/lib/audit";
import { db } from "@/lib/db/client";
import { appUsers, workspaces } from "@/lib/db/schema";

export async function logSignIn(email: string) {
  const normalized = email.trim().toLowerCase();
  let [workspace] = await db
    .select({ id: workspaces.id })
    .from(workspaces)
    .where(eq(workspaces.name, "AI Teacher Hub"))
    .limit(1);
  if (!workspace) {
    [workspace] = await db
      .insert(workspaces)
      .values({ name: "AI Teacher Hub" })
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

  await log({
    workspaceId: workspace.id,
    userId: user.id,
    action: "user.signed_in",
    entity: "app_users",
    entityId: user.id,
    meta: { provider: "google" },
  });
}
