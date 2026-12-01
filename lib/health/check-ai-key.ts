import { and, eq } from "drizzle-orm";
import { decrypt } from "@/lib/crypto";
import { db } from "@/lib/db/client";
import { connections } from "@/lib/db/schema";
import { validateGeminiKey } from "@/lib/setup/validate-gemini-key";
import { isEncryptionKeyConfigured } from "./check-encryption";

export async function checkAiKey(workspaceId: string | null) {
  if (!workspaceId) return { ok: false, message: "لم يتم إعداد مساحة العمل بعد." };
  if (!isEncryptionKeyConfigured()) {
    return { ok: true, message: "لم يتم فحص المفتاح؛ راجع مفتاح التشفير." };
  }
  try {
    const [row] = await db
      .select({ ciphertext: connections.secretCiphertext, status: connections.status })
      .from(connections)
      .where(
        and(
          eq(connections.workspaceId, workspaceId),
          eq(connections.kind, "ai_provider"),
          eq(connections.provider, "gemini"),
        ),
      )
      .limit(1);
    if (!row) return { ok: false, message: "مفتاح الذكاء الاصطناعي غير موجود." };
    if (row.status !== "connected") {
      return { ok: false, message: "مفتاح الذكاء الاصطناعي يحتاج مراجعة." };
    }
    const valid = await validateGeminiKey(decrypt(row.ciphertext)).catch(() => false);
    return valid
      ? { ok: true, message: "مفتاح الذكاء الاصطناعي صالح." }
      : { ok: false, message: "مفتاح الذكاء الاصطناعي غير صالح." };
  } catch {
    return { ok: false, message: "تعذر التحقق من مفتاح الذكاء الاصطناعي." };
  }
}
