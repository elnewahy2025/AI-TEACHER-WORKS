import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { connections } from "@/lib/db/schema";

export async function checkDriveConnection(workspaceId: string | null) {
  if (!workspaceId) return { ok: false, message: "لم يتم إعداد مساحة العمل بعد." };
  try {
    const [row] = await db
      .select({ status: connections.status })
      .from(connections)
      .where(
        and(
          eq(connections.workspaceId, workspaceId),
          eq(connections.kind, "google_drive"),
          eq(connections.provider, "google"),
        ),
      )
      .limit(1);
    if (!row) return { ok: false, message: "اتصال Google Drive غير موجود." };
    if (row.status !== "connected") {
      return { ok: false, message: "اتصال Google Drive يحتاج إعادة ربط." };
    }
    return { ok: true, message: "اتصال Google Drive يعمل." };
  } catch {
    return { ok: false, message: "تعذر التحقق من اتصال Google Drive." };
  }
}
