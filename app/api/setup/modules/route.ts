import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { appSettings, workspaces } from "@/lib/db/schema";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as { enabledModules?: unknown } | null;
  const modules = Array.isArray(body?.enabledModules)
    ? body.enabledModules.filter((m): m is string => typeof m === "string")
    : [];
  if (modules.length === 0) {
    return NextResponse.json({ ok: false, error: "اختر وحدة واحدة على الأقل" }, { status: 400 });
  }

  const [ws] = await db
    .select({ id: workspaces.id })
    .from(workspaces)
    .where(eq(workspaces.name, "AI Teacher Hub"))
    .limit(1);
  if (!ws) return NextResponse.json({ ok: false, error: "لم يتم العثور على مساحة العمل" }, { status: 400 });

  await db
    .insert(appSettings)
    .values({ workspaceId: ws.id, enabledModules: modules, setupCompleted: true })
    .onConflictDoUpdate({
      target: appSettings.workspaceId,
      set: { enabledModules: modules, setupCompleted: true, updatedAt: new Date() },
    });

  const res = NextResponse.json({ ok: true });
  res.cookies.set("setup_completed", ws.id, { path: "/", httpOnly: false, sameSite: "lax" });
  res.cookies.set("setup_workspace", ws.id, { path: "/", httpOnly: false, sameSite: "lax" });
  return res;
}
