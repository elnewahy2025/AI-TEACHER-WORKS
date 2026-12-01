import { getDriveClient } from "./client";
import { isDriveAuthError, isDriveMissingError } from "./auth-error";
import { markDriveItemMissing } from "./mark-item-missing";

export async function download(workspaceId: string, fileId: string): Promise<Buffer> {
  const { drive, handleAuthError } = await getDriveClient(workspaceId);
  try {
    const res = await drive.files.get(
      { fileId, alt: "media", supportsAllDrives: false },
      { responseType: "arraybuffer" },
    );
    return Buffer.from(res.data as ArrayBuffer);
  } catch (error) {
    if (isDriveAuthError(error)) await handleAuthError(error);
    if (isDriveMissingError(error)) await markDriveItemMissing(workspaceId, fileId);
    throw error;
  }
}
