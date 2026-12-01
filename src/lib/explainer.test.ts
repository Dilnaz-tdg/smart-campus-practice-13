import { describe, it, expect } from "vitest";
import {
  explainAvailability,
  mockLlmExplain,
  ruleBasedExplanation,
  validateExplanationInput,
  validateExplanationOutput,
} from "./explainer";
import type { ExplanationInput, ExplanationOutput } from "./types";

function makeInput(overrides: Partial<ExplanationInput> = {}): ExplanationInput {
  return {
    roomLabel: "Aurora Hall 101",
    startTime: "10:30",
    endTime: "11:30",
    available: true,
    reasonCode: "available",
    ...overrides,
  };
}

describe("validateExplanationInput", () => {
  it("accepts a well-formed input", () => {
    expect(validateExplanationInput(makeInput())).toBe(true);
  });

  it("rejects a non-object", () => {
    expect(validateExplanationInput(null)).toBe(false);
    expect(validateExplanationInput("x")).toBe(false);
  });

  it("rejects a blank room label", () => {
    expect(validateExplanationInput(makeInput({ roomLabel: "   " }))).toBe(false);
  });

  it("rejects malformed times", () => {
    expect(validateExplanationInput(makeInput({ startTime: "10:3" }))).toBe(false);
    expect(validateExplanationInput(makeInput({ endTime: "10-30" }))).toBe(false);
  });

  it("rejects an unknown reason code", () => {
    expect(
      validateExplanationInput(makeInput({ reasonCode: "bogus" as never }))
    ).toBe(false);
  });

  it("accepts a room label of exactly 120 characters", () => {
    expect(
      validateExplanationInput(makeInput({ roomLabel: "x".repeat(120) }))
    ).toBe(true);
  });

  it("rejects a room label of 121 characters", () => {
    expect(
      validateExplanationInput(makeInput({ roomLabel: "x".repeat(121) }))
    ).toBe(false);
  });
});

describe("validateExplanationOutput", () => {
  it("accepts a string explanation of one or two sentences", () => {
    expect(validateExplanationOutput({ explanation: "Room is free. Go ahead." })).toBe(true);
  });

  it("rejects more than two sentences", () => {
    expect(
      validateExplanationOutput({
        explanation: "A. B. C.",
      })
    ).toBe(false);
  });

  it("rejects a non-string or empty explanation", () => {
    expect(validateExplanationOutput({ explanation: "" })).toBe(false);
    expect(validateExplanationOutput({ explanation: 42 })).toBe(false);
  });

  it("rejects a missing explanation field", () => {
    expect(validateExplanationOutput({})).toBe(false);
  });
});

describe("mockLlmExplain", () => {
  it("returns a single-sentence explanation for an available slot", async () => {
    const out = await mockLlmExplain(makeInput(), { latencyMs: 0 });
    expect(out.explanation).toContain("Aurora Hall 101");
    expect(out.explanation).toContain("10:30\u201311:30");
  });

  it("mentions the room and window for an overlap", async () => {
    const out = await mockLlmExplain(
      makeInput({ available: false, reasonCode: "overlap" }),
      { latencyMs: 0 }
    );
    expect(out.explanation).toContain("Aurora Hall 101");
    expect(out.explanation).toContain("overlaps");
  });

  it("rejects on timeout", async () => {
    await expect(
      mockLlmExplain(makeInput(), { latencyMs: 100, timeoutMs: 1 })
    ).rejects.toThrow("adapter timeout");
  });
});

describe("ruleBasedExplanation", () => {
  it("produces at most two sentences and stays on-facts", () => {
    const out = ruleBasedExplanation(makeInput());
    const sentences = out.explanation.split(/(?<=[.!?])\s+/).filter(Boolean);
    expect(sentences.length).toBeLessThanOrEqual(2);
    expect(out.explanation).toContain("Aurora Hall 101");
    expect(out.explanation).toContain("10:30\u201311:30");
  });

  it("covers each reason code without throwing", () => {
    const codes = [
      "no_room",
      "invalid_interval",
      "start_in_past",
      "too_long",
      "blocked",
      "overlap",
    ] as const;
    for (const reasonCode of codes) {
      const out = ruleBasedExplanation(
        makeInput({ available: false, reasonCode })
      );
      expect(out.explanation.length).toBeGreaterThan(0);
    }
  });
});

describe("explainAvailability (orchestrator)", () => {
  it("returns mock source on a successful valid call", async () => {
    const adapter = async (): Promise<ExplanationOutput> => ({
      explanation: "Aurora Hall 101 is free.",
    });
    const outcome = await explainAvailability(makeInput(), adapter);
    expect(outcome.source).toBe("mock");
    expect(outcome.output.explanation).toBe("Aurora Hall 101 is free.");
  });

  it("falls back when the adapter throws", async () => {
    const adapter = async (): Promise<ExplanationOutput> => {
      throw new Error("boom");
    };
    const outcome = await explainAvailability(makeInput(), adapter);
    expect(outcome.source).toBe("fallback");
    expect(outcome.output.explanation).toContain("Aurora Hall 101");
  });

  it("falls back when the adapter returns invalid output", async () => {
    const adapter = async (): Promise<ExplanationOutput> => ({
      explanation: "A. B. C. D.",
    });
    const outcome = await explainAvailability(makeInput(), adapter);
    expect(outcome.source).toBe("fallback");
  });

  it("falls back when the adapter returns a non-string explanation", async () => {
    const adapter = async (): Promise<ExplanationOutput> => ({
      explanation: "" as unknown as string,
    });
    const outcome = await explainAvailability(makeInput(), adapter);
    expect(outcome.source).toBe("fallback");
  });

  it("throws on invalid input", async () => {
    await expect(explainAvailability({ bad: true })).rejects.toThrow(
      "invalid explanation input"
    );
  });

  it("falls back to a checker-consistent explanation on adapter timeout", async () => {
    const input = makeInput({
      roomLabel: "Aurora Hall 101",
      startTime: "10:30",
      endTime: "11:30",
      available: false,
      reasonCode: "overlap",
    });
    const timeoutAdapter = (i: ExplanationInput) =>
      mockLlmExplain(i, { latencyMs: 100, timeoutMs: 1 });

    const outcome = await explainAvailability(input, timeoutAdapter);

    expect(outcome.source).toBe("fallback");
    const expected = ruleBasedExplanation(input).explanation;
    expect(outcome.output.explanation).toBe(expected);
    expect(outcome.output.explanation).toContain("Aurora Hall 101");
    expect(outcome.output.explanation).toContain("10:30\u201311:30");
  });
});
