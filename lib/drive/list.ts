import { getDriveClient } from "./client";
import { isDriveAuthError } from "./auth-error";
import type { DriveFile } from "./types";

export async function list(workspaceId: string, parentId: string): Promise<DriveFile[]> {
  const { drive, handleAuthError } = await getDriveClient(workspaceId);
  try {
    const res = await drive.files.list({
      q: `'${parentId}' in parents and trashed = false`,
      fields: "files(id,name,mimeType,parents)",
      supportsAllDrives: false,
      includeItemsFromAllDrives: false,
    });
    return (res.data.files ?? []).map((f) => ({
      id: f.id ?? "",
      name: f.name ?? "",
      mimeType: f.mimeType ?? undefined,
      parents: f.parents ?? undefined,
    }));
  } catch (error) {
    if (isDriveAuthError(error)) await handleAuthError(error);
    throw error;
  }
}
