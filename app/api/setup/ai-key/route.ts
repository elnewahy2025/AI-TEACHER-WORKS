import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getSession } from "@/lib/auth/session";
import { encrypt, maskSecret } from "@/lib/crypto";
import { db } from "@/lib/db/client";
import { appSettings, appUsers, connections, workspaces } from "@/lib/db/schema";
import { validateGeminiKey } from "@/lib/setup/validate-gemini-key";

const WORKSPACE_NAME = "AI Teacher Hub";

export async function POST(request: Request) {
  const session = await getSession();
  const email = session?.user?.email?.trim().toLowerCase();
  if (!email) {
    return NextResponse.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { key?: string } | null;
  const key = body?.key?.trim();
  if (!key) {
    return NextResponse.json({ ok: false, error: "مفتاح غير صالح" }, { status: 400 });
  }

  const valid = await validateGeminiKey(key).catch(() => false);
  if (!valid) {
    return NextResponse.json(
      { ok: false, error: "المفتاح غير صحيح أو لا يمكن التحقق منه." },
      { status: 400 },
    );
  }

  let [ws] = await db
    .select({ id: workspaces.id })
    .from(workspaces)
    .where(eq(workspaces.name, WORKSPACE_NAME))
    .limit(1);
  if (!ws) {
    [ws] = await db.insert(workspaces).values({ name: WORKSPACE_NAME }).returning({ id: workspaces.id });
  }

  let [user] = await db
    .select({ id: appUsers.id })
    .from(appUsers)
    .where(and(eq(appUsers.workspaceId, ws.id), eq(appUsers.email, email)))
    .limit(1);
  if (!user) {
    [user] = await db
      .insert(appUsers)
      .values({ workspaceId: ws.id, email, role: "teacher" })
      .returning({ id: appUsers.id });
  }

  await db
    .insert(appSettings)
    .values({ workspaceId: ws.id })
    .onConflictDoNothing({ target: appSettings.workspaceId });

  const secretHint = maskSecret(key);
  await db
    .insert(connections)
    .values({
      workspaceId: ws.id,
      userId: user.id,
      kind: "ai_provider",
      provider: "gemini",
      secretCiphertext: encrypt(key),
      secretHint,
      status: "connected",
      lastCheckedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [connections.workspaceId, connections.kind, connections.provider],
      set: {
        userId: user.id,
        secretCiphertext: encrypt(key),
        secretHint,
        status: "connected",
        lastCheckedAt: new Date(),
      },
    });

  return NextResponse.json({ ok: true, hint: secretHint });
}
