import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { appSettings, appUsers, workspaces } from "./schema";

config({ path: ".env.local" });

const WORKSPACE_NAME = "AI Teacher Hub";

async function main() {
  const url = process.env.DATABASE_URL ?? process.env.DATABASE_URL_UNPOOLED;
  const allowedEmail = process.env.ALLOWED_EMAIL?.trim().toLowerCase();
  if (!url) throw new Error("DATABASE_URL is not configured");
  if (!allowedEmail) throw new Error("ALLOWED_EMAIL is not configured");

  const db = drizzle(neon(url));

  let [workspace] = await db
    .select({ id: workspaces.id })
    .from(workspaces)
    .where(eq(workspaces.name, WORKSPACE_NAME))
    .limit(1);

  if (!workspace) {
    [workspace] = await db
      .insert(workspaces)
      .values({ name: WORKSPACE_NAME })
      .returning({ id: workspaces.id });
  }

  await db
    .insert(appUsers)
    .values({ workspaceId: workspace.id, email: allowedEmail, role: "teacher" })
    .onConflictDoNothing({ target: [appUsers.workspaceId, appUsers.email] });

  await db
    .insert(appSettings)
    .values({ workspaceId: workspace.id })
    .onConflictDoNothing({ target: appSettings.workspaceId });

  console.log("Seed completed", { workspaceId: workspace.id });
}

main().catch((error) => {
  const code = error instanceof Error ? error.name : "SEED_ERROR";
  console.error("Seed failed", { code });
  process.exit(1);
});
