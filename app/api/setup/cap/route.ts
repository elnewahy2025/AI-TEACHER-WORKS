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
  const body = (await request.json().catch(() => null)) as { monthlyCapMicros?: number } | null;
  const cap = body?.monthlyCapMicros;
  if (typeof cap !== "number" || !Number.isFinite(cap) || cap <= 0) {
    return NextResponse.json({ ok: false, error: "قيمة الحد غير صالحة" }, { status: 400 });
  }

  const [ws] = await db
    .select({ id: workspaces.id })
    .from(workspaces)
    .where(eq(workspaces.name, "AI Teacher Hub"))
    .limit(1);
  if (!ws) return NextResponse.json({ ok: false, error: "لم يتم العثور على مساحة العمل" }, { status: 400 });

  await db
    .insert(appSettings)
    .values({ workspaceId: ws.id, monthlyCapMicros: Math.round(cap) })
    .onConflictDoUpdate({
      target: appSettings.workspaceId,
      set: { monthlyCapMicros: Math.round(cap), updatedAt: new Date() },
    });

  return NextResponse.json({ ok: true });
}
