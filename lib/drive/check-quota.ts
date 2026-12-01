import { getDriveClient } from "./client";
import { isDriveAuthError } from "./auth-error";
import type { DriveQuota } from "./types";

export async function checkQuota(workspaceId: string): Promise<DriveQuota> {
  const { drive, handleAuthError } = await getDriveClient(workspaceId);
  try {
    const res = await drive.about.get({ fields: "storageQuota" });
    const quota = res.data.storageQuota;
    return {
      limit: quota?.limit ? Number(quota.limit) : undefined,
      usage: quota?.usage ? Number(quota.usage) : undefined,
    };
  } catch (error) {
    if (isDriveAuthError(error)) await handleAuthError(error);
    throw error;
  }
}
