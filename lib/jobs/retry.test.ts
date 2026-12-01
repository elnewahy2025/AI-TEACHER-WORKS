import { describe, expect, it, vi } from "vitest";
import { JobError } from "./errors";
import { backoffMs, canRetry, errorCodeFrom, withRetry } from "./retry";

describe("job retry policy", () => {
  it("uses bounded backoff and a three-attempt limit", () => {
    expect(backoffMs(1)).toBe(1_000);
    expect(backoffMs(2)).toBe(4_000);
    expect(backoffMs(3)).toBe(4_000);
    expect(canRetry(1)).toBe(true);
    expect(canRetry(2)).toBe(true);
    expect(canRetry(3)).toBe(false);
  });

  it("keeps only error codes, never message text", () => {
    expect(errorCodeFrom(new Error("PROVIDER_TIMEOUT"))).toBe("PROVIDER_TIMEOUT");
    expect(errorCodeFrom(new Error("secret prompt text"))).toBe("JOB_FAILED");
    expect(errorCodeFrom(new JobError("CAP_BLOCKED"))).toBe("CAP_BLOCKED");
  });

  it("retries twice then throws the final code", async () => {
    const call = vi.fn().mockRejectedValue(new Error("PROVIDER_TIMEOUT"));
    const sleep = vi.fn().mockResolvedValue(undefined);
    const failures = vi.fn().mockResolvedValue(undefined);

    await expect(withRetry(call, sleep, failures)).rejects.toThrow(
      "PROVIDER_TIMEOUT",
    );
    expect(call).toHaveBeenCalledTimes(3);
    expect(sleep).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenNthCalledWith(1, 1_000, 1);
    expect(sleep).toHaveBeenNthCalledWith(2, 4_000, 2);
    expect(failures).toHaveBeenCalledTimes(3);
  });

  it("does not retry a cancelled job", async () => {
    const call = vi.fn().mockRejectedValue(new JobError("JOB_CANCELLED"));
    const sleep = vi.fn().mockResolvedValue(undefined);

    await expect(withRetry(call, sleep)).rejects.toThrow("JOB_CANCELLED");
    expect(call).toHaveBeenCalledOnce();
    expect(sleep).not.toHaveBeenCalled();
  });
});
