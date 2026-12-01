import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getJob: vi.fn(),
  updateJob: vi.fn(),
  sendRunEvent: vi.fn(),
  sendCancelEvent: vi.fn(),
}));

vi.mock("./store", () => ({
  getJob: mocks.getJob,
  updateJob: mocks.updateJob,
}));

vi.mock("./sendEvents", () => ({
  sendRunEvent: mocks.sendRunEvent,
  sendCancelEvent: mocks.sendCancelEvent,
}));

import { approveJob } from "./approveJob";
import { cancelJob } from "./cancelJob";

const input = { workspaceId: "ws-1", jobId: "job-1" };
const job = {
  id: "job-1",
  workspaceId: "ws-1",
  type: "digest",
  status: "awaiting_approval",
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("approveJob", () => {
  it("queues an awaited job and sends a run event", async () => {
    mocks.getJob.mockResolvedValue(job);

    const result = await approveJob(input);

    expect(result).toEqual({ status: "queued" });
    expect(mocks.updateJob).toHaveBeenCalledWith("ws-1", "job-1", {
      status: "queued",
      errorCode: null,
    });
    expect(mocks.sendRunEvent).toHaveBeenCalledWith({
      jobId: "job-1",
      workspaceId: "ws-1",
      type: "digest",
    });
  });

  it("rejects a job that is not awaiting approval", async () => {
    mocks.getJob.mockResolvedValue({ ...job, status: "running" });

    await expect(approveJob(input)).rejects.toThrow("JOB_NOT_APPROVABLE");
    expect(mocks.updateJob).not.toHaveBeenCalled();
  });
});

describe("cancelJob", () => {
  it("cancels a running job and sends a cancel event", async () => {
    mocks.getJob.mockResolvedValue({ ...job, status: "running" });

    const result = await cancelJob(input);

    expect(result).toEqual({ status: "cancelled" });
    expect(mocks.updateJob).toHaveBeenCalledWith("ws-1", "job-1", {
      status: "cancelled",
      finishedAt: expect.any(Date),
    });
    expect(mocks.sendCancelEvent).toHaveBeenCalledWith({
      jobId: "job-1",
      workspaceId: "ws-1",
      type: "digest",
    });
  });

  it("does nothing for an already cancelled job", async () => {
    mocks.getJob.mockResolvedValue({ ...job, status: "cancelled" });

    expect(await cancelJob(input)).toEqual({ status: "cancelled" });
    expect(mocks.updateJob).not.toHaveBeenCalled();
    expect(mocks.sendCancelEvent).not.toHaveBeenCalled();
  });
});
