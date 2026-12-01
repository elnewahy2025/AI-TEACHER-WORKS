import type { drive_v3 } from "googleapis";

function escapeQuery(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

export async function findDriveFolder(
  drive: drive_v3.Drive,
  name: string,
  parentId?: string,
): Promise<string | null> {
  const parent = parentId ? `'${escapeQuery(parentId)}' in parents and ` : "";
  const q = `${parent}mimeType='application/vnd.google-apps.folder' and name='${escapeQuery(name)}' and trashed=false`;
  const res = await drive.files.list({
    q,
    fields: "files(id,name)",
    spaces: "drive",
    supportsAllDrives: false,
  });
  return res.data.files?.[0]?.id ?? null;
}
