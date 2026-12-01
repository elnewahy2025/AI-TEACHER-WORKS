import { sql } from "drizzle-orm";
import { db } from "@/lib/db/client";

export async function checkDb() {
  try {
    await db.execute(sql`select 1`);
    return { ok: true, message: "قاعدة البيانات متصلة." };
  } catch {
    return { ok: false, message: "تعذر الاتصال بقاعدة البيانات." };
  }
}
