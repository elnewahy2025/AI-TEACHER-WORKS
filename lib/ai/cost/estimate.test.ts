import { describe, expect, it } from "vitest";
import { calculateCostMicros, estimateCostMicros } from "./estimate";

describe("cost estimate", () => {
  it("calculates cost from input and output tokens", () => {
    expect(calculateCostMicros("gemini-4-hydrogen", 1_000_000, 100_000)).toBe(
      2_250_000,
    );
  });

  it("estimates input tokens from page count", () => {
    expect(
      estimateCostMicros({ model: "gemini-4-hydrogen", pages: 10, outputTokens: 0 }),
    ).toBe(11_250);
  });

  it("prefers explicit input tokens over pages", () => {
    expect(
      estimateCostMicros({
        model: "gemini-4-hydrogen",
        pages: 10,
        inputTokens: 1_000,
        outputTokens: 0,
      }),
    ).toBe(1_500);
  });

  it("rounds up to whole micro-USD", () => {
    expect(
      estimateCostMicros({
        model: "gemini-4-hydrogen",
        inputTokens: 1,
        outputTokens: 0,
      }),
    ).toBe(2);
  });

  it("throws when the model has no price", () => {
    expect(() => estimateCostMicros({ model: "unknown-model" })).toThrow(
      "PRICE_NOT_CONFIGURED",
    );
  });
});
