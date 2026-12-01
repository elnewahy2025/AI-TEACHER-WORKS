import { getDriveClient } from "./client";
import { isDriveAuthError, isDriveMissingError } from "./auth-error";
import { markDriveItemMissing } from "./mark-item-missing";

export async function exists(workspaceId: string, fileId: string): Promise<boolean> {
  const { drive, handleAuthError } = await getDriveClient(workspaceId);
  try {
    await drive.files.get({
      fileId,
      fields: "id,trashed",
      supportsAllDrives: false,
    });
    return true;
  } catch (error) {
    if (isDriveAuthError(error)) await handleAuthError(error);
    if (isDriveMissingError(error)) {
      await markDriveItemMissing(workspaceId, fileId);
      return false;
    }
    throw error;
  }
}
