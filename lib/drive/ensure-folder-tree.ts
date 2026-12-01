import type { drive_v3 } from "googleapis";
import { getDriveClient } from "./client";
import { isDriveAuthError } from "./auth-error";

type FolderMap = Record<string, string>;
type DriveApi = drive_v3.Drive;

const ROOT = "AI Teacher Hub";
const CHILDREN = [
  "Lessons", "Templates", "Plans", "Images", "Videos", "Games", "Exams", "Classes", "Exports",
];

async function findFolder(drive: DriveApi, name: string, parentId?: string): Promise<string | null> {
  const parentClause = parentId ? `'${parentId}' in parents and ` : "";
  const q = `${parentClause}mimeType='application/vnd.google-apps.folder' and name='${name}' and trashed=false`;
  const res = await drive.files.list({
    q,
    fields: "files(id,name)",
    spaces: "drive",
    supportsAllDrives: false,
  });
  return res.data.files?.[0]?.id ?? null;
}

async function ensureFolder(drive: DriveApi, name: string, parentId?: string): Promise<string> {
  const existing = await findFolder(drive, name, parentId);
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
