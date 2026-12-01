import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  insertJob: vi.fn(),
  findJobByKey: vi.fn(),
  sendRunEvent: vi.fn(),
}));

vi.mock("./store", () => ({
  insertJob: mocks.insertJob,
  findJobByKey: mocks.findJobByKey,
}));

vi.mock("./sendEvents", () => ({ sendRunEvent: mocks.sendRunEvent }));

import { createJob } from "./createJob";

const base = {
  workspaceId: "ws-1",
  idempotencyKey: "idem-1",
  type: "digest" as const,
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createJob", () => {
  it("does not create a second job for a duplicate idempotency key", async () => {
    mocks.insertJob.mockResolvedValue(null);
    mocks.findJobByKey.mockResolvedValue({
      id: "job-existing",
      status: "queued",
      type: "digest",
    });

    const result = await createJob(base);

    expect(result).toEqual({
      jobId: "job-existing",
      status: "queued",
      created: false,
    });
    expect(mocks.sendRunEvent).not.toHaveBeenCalled();
  });

  it("waits for approval when the estimate is above the threshold", async () => {
    mocks.insertJob.mockResolvedValue({
      id: "job-high",
      status: "awaiting_approval",
      type: "digest",
    });

    const result = await createJob({ ...base, estimatedCostMicros: 2_000_001 });

    expect(result.status).toBe("awaiting_approval");
    expect(mocks.sendRunEvent).not.toHaveBeenCalled();
  });

  it("queues a low-cost job and sends only IDs in the event", async () => {
    mocks.insertJob.mockResolvedValue({
      id: "job-low",
      status: "queued",
      type: "digest",
    });

    const result = await createJob({ ...base, estimatedCostMicros: 1_000 });

    expect(result.status).toBe("queued");
    expect(mocks.sendRunEvent).toHaveBeenCalledWith({
      jobId: "job-low",
      workspaceId: "ws-1",
      type: "digest",
    });
  });

  it("requires an idempotency key", async () => {
    await expect(createJob({ ...base, idempotencyKey: "  " })).rejects.toThrow(
      "IDEMPOTENCY_KEY_REQUIRED",
    );
    expect(mocks.insertJob).not.toHaveBeenCalled();
  });
});
