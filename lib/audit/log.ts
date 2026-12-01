import { db } from "@/lib/db/client";
import { auditLog } from "@/lib/db/schema";

type AuditInput = {
  userId?: string | null;
  action: string;
  entity?: string | null;
  entityId?: string | null;
  meta?: Record<string, unknown>;
};

const MAX_META_CHARS = 200;

function assertMetaSize(meta: Record<string, unknown>) {
  const raw = JSON.stringify(meta);
  if (raw.length > MAX_META_CHARS) {
    throw new Error("AUDIT_META_TOO_LARGE");
  }
}

export async function log(input: AuditInput & { workspaceId: string }) {
  const meta = input.meta ?? {};
  assertMetaSize(meta);

  await db.insert(auditLog).values({
    workspaceId: input.workspaceId,
    userId: input.userId ?? null,
    action: input.action,
    entity: input.entity ?? null,
    entityId: input.entityId ?? null,
    meta,
  });
}
