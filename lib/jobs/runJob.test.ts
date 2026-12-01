import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getJob: vi.fn(),
  updateJob: vi.fn(),
}));

vi.mock("./store", () => ({
  getJob: mocks.getJob,
  updateJob: mocks.updateJob,
}));

import { runJob } from "./runJob";

const input = { workspaceId: "ws-1", jobId: "job-1" };
const job = {
  id: "job-1",
  workspaceId: "ws-1",
  itemId: null,
  type: "digest",
  status: "queued",
  provider: "gemini",
  model: "gemini-4-hydrogen",
  estimatedCostMicros: 1_000,
  attempts: 0,
  errorCode: null,
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getJob.mockResolvedValue(job);
  mocks.updateJob.mockResolvedValue(undefined);
});

describe("runJob", () => {
  it("stops without calling the executor when the job is cancelled", async () => {
    mocks.getJob
      .mockResolvedValueOnce(job)
      .mockResolvedValueOnce({ ...job, status: "cancelled" });
    const executor = vi.fn().mockResolvedValue({});
    const sleep = vi.fn().mockResolvedValue(undefined);

    const result = await runJob(input, { executor, sleep });

    expect(result).toEqual({ status: "cancelled" });
    expect(executor).not.toHaveBeenCalled();
    expect(sleep).not.toHaveBeenCalled();
  });

  it("retries three times then fails with an error code", async () => {
    const executor = vi.fn().mockRejectedValue(new Error("PROVIDER_TIMEOUT"));
    const sleep = vi.fn().mockResolvedValue(undefined);

    const result = await runJob(input, { executor, sleep });

    expect(result).toEqual({ status: "failed", errorCode: "PROVIDER_TIMEOUT" });
    expect(executor).toHaveBeenCalledTimes(3);
    expect(sleep).toHaveBeenCalledTimes(2);
    const lastUpdate = mocks.updateJob.mock.calls[
      mocks.updateJob.mock.calls.length - 1
    ][2];
    expect(lastUpdate).toEqual({
      status: "failed",
      errorCode: "PROVIDER_TIMEOUT",
      finishedAt: expect.any(Date),
    });
  });

  it("records only cost metadata on success", async () => {
    const executor = vi.fn().mockResolvedValue({ actualCostMicros: 900 });

    const result = await runJob(input, { executor });

    expect(result).toEqual({ status: "succeeded" });
    const lastUpdate = mocks.updateJob.mock.calls[
      mocks.updateJob.mock.calls.length - 1
    ][2];
    expect(lastUpdate).toEqual({
      status: "succeeded",
      actualCostMicros: 900,
      errorCode: null,
      finishedAt: expect.any(Date),
    });
  });
});
