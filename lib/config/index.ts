import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { appSettings } from "@/lib/db/schema";
import { clientConfig, type ClientConfig } from "./client.config";

type SettingsRow = {
  locale: string;
  enabledModules: unknown;
  monthlyCapMicros: number | null;
};

function normalizeModules(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;
  return value.filter((item): item is string => typeof item === "string");
}

export async function getConfig(workspaceId: string): Promise<ClientConfig> {
  const [row] = await db
    .select({
      locale: appSettings.locale,
      enabledModules: appSettings.enabledModules,
      monthlyCapMicros: appSettings.monthlyCapMicros,
    })
    .from(appSettings)
    .where(eq(appSettings.workspaceId, workspaceId))
    .limit(1);

  return mergeConfig(clientConfig, row);
}

export function mergeConfig(base: ClientConfig, row?: SettingsRow): ClientConfig {
  if (!row) return base;
  return {
    ...base,
    locale: row.locale === "ar" ? "ar" : base.locale,
    enabledModules: normalizeModules(row.enabledModules, base.enabledModules),
    defaultSpendingCapMicros: row.monthlyCapMicros ?? base.defaultSpendingCapMicros,
  };
}

export { clientConfig };
export type { ClientConfig };
