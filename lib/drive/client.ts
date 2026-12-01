import { google } from "googleapis";
import { decrypt } from "@/lib/crypto";
import { getGoogleConnection } from "@/lib/auth/token";
import { isDriveAuthError } from "./auth-error";
import { markGoogleConnectionNeedsReconnect } from "./mark-connection";

export async function getDriveClient(workspaceId: string) {
  const conn = await getGoogleConnection(workspaceId);
  if (!conn || conn.status !== "connected") {
    throw new Error("DRIVE_NOT_CONNECTED");
  }
  const refreshToken = decrypt(conn.secretCiphertext);
  const oauth2 = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
  );
  oauth2.setCredentials({ refresh_token: refreshToken });

  oauth2.on("tokens", (tokens) => {
    if (tokens.refresh_token) {
      // Refresh token rotation handled by auth flow; avoid logging token data.
    }
  });

  const drive = google.drive({ version: "v3", auth: oauth2 });
  return {
    drive,
    async handleAuthError(error: unknown) {
      if (isDriveAuthError(error)) {
        await markGoogleConnectionNeedsReconnect(workspaceId);
      }
    },
  };
}
