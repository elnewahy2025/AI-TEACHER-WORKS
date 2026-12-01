import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  update: vi.fn(),
  set: vi.fn(),
  where: vi.fn(),
}));

vi.mock("@/lib/db/client", () => ({
  db: {
    update: (...args: unknown[]) => mocks.update(...args),
  },
}));

import { recordCost } from "./record";

describe("recordCost", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.update.mockImplementation(() => ({ set: mocks.set }));
    mocks.set.mockImplementation(() => ({ where: mocks.where }));
    mocks.where.mockResolvedValue(undefined);
  });

  it("writes actual cost from usage to the workspace-scoped job row", async () => {
    const cost = await recordCost({
      workspaceId: "ws-1",
      jobId: "job-1",
      model: "gemini-4-hydrogen",
      usage: {
        inputTokens: 1_000_000,
        outputTokens: 100_000,
        totalTokens: 1_100_000,
      },
    });

    expect(cost).toBe(2_250_000);
    expect(mocks.set).toHaveBeenCalledWith({ actualCostMicros: 2_250_000 });
    expect(mocks.where).toHaveBeenCalledOnce();
  });
});
