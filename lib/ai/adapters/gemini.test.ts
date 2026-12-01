import { beforeEach, describe, expect, it, vi } from "vitest";
import { models } from "../models.config";
import { geminiAdapter } from "./gemini";

const { create } = vi.hoisted(() => ({ create: vi.fn() }));

vi.mock("@google/genai", () => ({
  GoogleGenAI: vi.fn().mockImplementation(() => ({
    interactions: { create },
  })),
}));

vi.mock("./gemini-key", () => ({
  getGeminiApiKey: vi.fn().mockResolvedValue("test-key"),
}));

describe("gemini adapter", () => {
  beforeEach(() => {
    create.mockReset();
  });

  it("returns valid JSON and mapped usage", async () => {
    create.mockResolvedValue({
      output_text: JSON.stringify({ ok: true }),
      usage: {
        total_input_tokens: 10,
        total_output_tokens: 5,
        total_tokens: 15,
      },
    });

    const result = await geminiAdapter.generate<{ ok: boolean }>({
      task: "digest",
      input: "test",
      jsonSchema: { type: "object" },
    });

    expect(result.data).toEqual({ ok: true });
    expect(result.usage).toEqual({
      inputTokens: 10,
      outputTokens: 5,
      totalTokens: 15,
    });
  });

  it("uses the configured model for the task", async () => {
    create.mockResolvedValue({ output_text: "{}", usage: {} });

    await geminiAdapter.generate({
      task: "plan",
      input: "test",
      jsonSchema: { type: "object" },
    });

    const firstCall = create.mock.calls[0]?.[0] as { model: string };
    expect(firstCall.model).toBe(models.plan);
  });

  it("sends files as document blocks before the prompt", async () => {
    create.mockResolvedValue({ output_text: "{}", usage: {} });

    await geminiAdapter.generate({
      task: "digest",
      input: "prompt",
      files: [{ mimeType: "application/pdf", data: "BASE64" }],
      jsonSchema: { type: "object" },
    });

    const firstCall = create.mock.calls[0]?.[0] as {
      input: Array<{ type: string }>;
    };
    expect(firstCall.input.map((item) => item.type)).toEqual([
      "document",
      "text",
    ]);
  });
});
