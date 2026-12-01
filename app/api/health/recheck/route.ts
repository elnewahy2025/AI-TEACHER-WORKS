import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { runHealthChecks } from "@/lib/health/run-checks";

export async function GET() {
  const session = await getSession();
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }
  const checks = await runHealthChecks();
  return NextResponse.json({ ok: true, checks });
}
