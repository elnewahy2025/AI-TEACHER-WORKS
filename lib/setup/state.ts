import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { appSettings, connections, workspaces } from "@/lib/db/schema";

export async function getSetupState() {
  const [ws] = await db
    .select({ id: workspaces.id })
    .from(workspaces)
    .where(eq(workspaces.name, "AI Teacher Hub"))
    .limit(1);
  if (!ws) {
    return {
      workspaceId: null,
      googleConnected: false,
      aiConnected: false,
      monthlyCapMicros: null as number | null,
      enabledModules: [] as string[],
      setupCompleted: false,
    };
  }
  const [settings] = await db
    .select({
      setupCompleted: appSettings.setupCompleted,
      monthlyCapMicros: appSettings.monthlyCapMicros,
      enabledModules: appSettings.enabledModules,
    })
    .from(appSettings)
    .where(eq(appSettings.workspaceId, ws.id))
    .limit(1);
  const conns = await db
    .select({ kind: connections.kind, status: connections.status, hint: connections.secretHint })
    .from(connections)
    .where(and(eq(connections.workspaceId, ws.id), eq(connections.status, "connected")));
  const modules = Array.isArray(settings?.enabledModules)
    ? settings.enabledModules.filter((m): m is string => typeof m === "string")
    : [];
  return {
    workspaceId: ws.id,
    googleConnected: conns.some((c) => c.kind === "google_drive"),
    aiConnected: conns.some((c) => c.kind === "ai_provider"),
    aiHint: conns.find((c) => c.kind === "ai_provider")?.hint ?? null,
    monthlyCapMicros: settings?.monthlyCapMicros ?? null,
    enabledModules: modules,
    setupCompleted: settings?.setupCompleted ?? false,
  };
}
