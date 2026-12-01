import type { drive_v3 } from "googleapis";
import { findDriveFolder } from "./find-folder";
import { getDriveClient } from "./client";
import { isDriveAuthError } from "./auth-error";

type FolderMap = Record<string, string>;
type DriveApi = drive_v3.Drive;

const ROOT = "AI Teacher Hub";
const CHILDREN = [
  "Lessons", "Templates", "Plans", "Images", "Videos", "Games", "Exams", "Classes", "Exports",
];

async function ensureFolder(drive: DriveApi, name: string, parentId?: string): Promise<string> {
  const existing = await findDriveFolder(drive, name, parentId);
  if (existing) return existing;
  const res = await drive.files.create({
    requestBody: {
      name,
      mimeType: "application/vnd.google-apps.folder",
      parents: parentId ? [parentId] : undefined,
    },
    fields: "id",
    supportsAllDrives: false,
  });
  return res.data.id as string;
}

export async function ensureFolderTree(workspaceId: string): Promise<FolderMap> {
  const { drive, handleAuthError } = await getDriveClient(workspaceId);
  try {
    const rootId = await ensureFolder(drive, ROOT);
    const folders: FolderMap = { root: rootId };
    for (const name of CHILDREN) {
      folders[name.toLowerCase()] = await ensureFolder(drive, name, rootId);
    }
    return folders;
  } catch (error) {
    if (isDriveAuthError(error)) await handleAuthError(error);
    throw error;
  }
}
