import { cookies } from "next/headers";
import { getSetupState } from "@/lib/setup/state";
import { checkAiKey } from "./check-ai-key";
import { checkDb } from "./check-db";
import { checkDriveConnection } from "./check-drive";
import { checkDriveTree } from "./check-drive-tree";
import { checkEncryption } from "./check-encryption";

type CheckResult = { ok: boolean; message: string };
const skipped = (message: string): CheckResult => ({ ok: true, message });

export async function runHealthChecks() {
  const db = await checkDb();
  const storedWorkspaceId = cookies().get("setup_workspace")?.value ?? null;
  let workspaceId = storedWorkspaceId;

  if (db.ok) {
    const setup = await getSetupState().catch(() => null);
    if (setup?.workspaceId) workspaceId = setup.workspaceId;
  }

  const drive = db.ok
    ? await checkDriveConnection(workspaceId)
    : skipped("تم تخطي الفحص بسبب قاعدة البيانات.");
  const tree = drive.ok
    ? await checkDriveTree(workspaceId)
    : skipped("تم تخطي الفحص بسبب اتصال Drive.");
  const ai = db.ok
    ? await checkAiKey(workspaceId)
    : skipped("تم تخطي الفحص بسبب قاعدة البيانات.");
  const enc = await checkEncryption();

  return [
    { id: "db", label: "قاعدة البيانات", ...db },
    { id: "drive", label: "اتصال Drive", ...drive },
    { id: "tree", label: "مجلدات Drive", ...tree },
    { id: "ai", label: "مفتاح AI", ...ai },
    { id: "enc", label: "مفتاح التشفير", ...enc },
  ];
}
