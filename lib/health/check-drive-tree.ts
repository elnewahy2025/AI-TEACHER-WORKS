import { getDriveClient } from "@/lib/drive/client";
import { findDriveFolder } from "@/lib/drive/find-folder";
import { isDriveAuthError } from "@/lib/drive/auth-error";

const ROOT = "AI Teacher Hub";
const REQUIRED = [
  "Lessons", "Templates", "Plans", "Images", "Videos", "Games", "Exams", "Classes", "Exports",
];

export async function checkDriveTree(workspaceId: string | null) {
  if (!workspaceId) return { ok: false, message: "لم يتم إعداد مساحة العمل بعد." };
  let client;
  try {
    client = await getDriveClient(workspaceId);
  } catch {
    return { ok: false, message: "تعذر الوصول إلى Drive." };
  }
  const { drive, handleAuthError } = client;
  try {
    const rootId = await findDriveFolder(drive, ROOT);
    if (!rootId) return { ok: false, message: "المجلد الرئيسي غير موجود في Drive." };
    for (const name of REQUIRED) {
      const folderId = await findDriveFolder(drive, name, rootId);
      if (!folderId) return { ok: false, message: `مجلد ${name} غير موجود.` };
    }
    return { ok: true, message: "شجرة مجلدات Drive موجودة." };
  } catch (error) {
    if (isDriveAuthError(error)) await handleAuthError(error);
    return { ok: false, message: "تعذر التحقق من مجلدات Drive." };
  }
}
