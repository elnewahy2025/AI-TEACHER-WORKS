import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { appSettings, workspaces } from "@/lib/db/schema";

const WORKSPACE_NAME = "AI Teacher Hub";

export async function getOrCreateWorkspace() {
  let [ws] = await db
    .select({ id: workspaces.id })
    .from(workspaces)
    .where(eq(workspaces.name, WORKSPACE_NAME))
    .limit(1);
  if (!ws) {
    [ws] = await db
      .insert(workspaces)
      .values({ name: WORKSPACE_NAME })
      .returning({ id: workspaces.id });
  }
  return ws.id;
}

export async function getSetupState(workspaceId: string) {
  const [row] = await db
    .select({
      setupCompleted: appSettings.setupCompleted,
      monthlyCapMicros: appSettings.monthlyCapMicros,
      enabledModules: appSettings.enabledModules,
    })
    .from(appSettings)
    .where(eq(appSettings.workspaceId, workspaceId))
    .limit(1);
  return row ?? null;
}
