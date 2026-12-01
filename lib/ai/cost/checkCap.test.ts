import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  cap: null as number | null | undefined,
  spent: 0,
}));

vi.mock("@/lib/db/client", () => ({
  db: {
    select: (fields: Record<string, unknown>) => {
      if ("monthlyCapMicros" in fields) {
        return {
          from: () => ({
            where: () => ({
              limit: async () => [{ monthlyCapMicros: mocks.cap }],
            }),
          }),
        };
      }
      return {
        from: () => ({
          where: async () => [{ actualCostMicros: mocks.spent }],
        }),
      };
    },
  },
}));

import { checkCap, enforceCap } from "./checkCap";

describe("checkCap", () => {
  beforeEach(() => {
    mocks.cap = 1_000_000;
    mocks.spent = 0;
  });

  it("allows a call well under the cap", async () => {
    expect(await checkCap("ws-1", 100_000)).toBe("allow");
  });

  it("warns at 80% of the cap", async () => {
    mocks.spent = 800_000;
    expect(await checkCap("ws-1", 0)).toBe("warn");
  });

  it("blocks when the estimate exceeds the cap", async () => {
    mocks.spent = 950_000;
    expect(await checkCap("ws-1", 100_000)).toBe("block");
  });

  it("allows when no cap is set", async () => {
    mocks.cap = null;
    expect(await checkCap("ws-1", 10_000_000)).toBe("allow");
  });

  it("never calls the AI provider when blocked", async () => {
    mocks.spent = 950_000;
    const provider = vi.fn().mockResolvedValue("called");

    await expect(enforceCap("ws-1", 100_000, provider)).rejects.toThrow(
      "CAP_BLOCKED",
    );
    expect(provider).not.toHaveBeenCalled();
  });

  it("calls the AI provider when allowed", async () => {
    const provider = vi.fn().mockResolvedValue("ok");
    expect(await enforceCap("ws-1", 100_000, provider)).toBe("ok");
    expect(provider).toHaveBeenCalledOnce();
  });
});
