import { Readable } from "node:stream";
import { getDriveClient } from "./client";
import { isDriveAuthError } from "./auth-error";
import type { DriveUploadInput } from "./types";

export async function upload(workspaceId: string, input: DriveUploadInput) {
  const { drive, handleAuthError } = await getDriveClient(workspaceId);
  try {
    const body = typeof input.body === "string" ? Buffer.from(input.body) : input.body;
    const res = await drive.files.create({
      requestBody: {
        name: input.name,
        mimeType: input.mimeType,
        parents: input.parentId ? [input.parentId] : undefined,
      },
      media: { mimeType: input.mimeType, body: Readable.from(body) },
      fields: "id,name,mimeType,parents",
      supportsAllDrives: false,
    });
    return {
      id: res.data.id ?? "",
      name: res.data.name ?? input.name,
      mimeType: res.data.mimeType ?? input.mimeType,
      parents: res.data.parents ?? undefined,
    };
  } catch (error) {
    if (isDriveAuthError(error)) await handleAuthError(error);
    throw error;
  }
}
