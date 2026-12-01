import { describe, expect, it, vi } from "vitest";

const values = vi.fn();
vi.mock("@/lib/db/client", () => ({
  db: { insert: () => ({ values }) },
}));
vi.mock("@/lib/db/schema", () => ({ auditLog: { table: "audit_log" } }));

import { log } from "./log";

describe("audit log", () => {
  it("rejects oversized meta", async () => {
    const meta = { text: "x".repeat(201) };
    await expect(
      log({ workspaceId: "ws", action: "test.action", meta }),
    ).rejects.toThrow("AUDIT_META_TOO_LARGE");
    expect(values).not.toHaveBeenCalled();
  });
});
