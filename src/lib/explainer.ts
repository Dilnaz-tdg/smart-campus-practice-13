import type { ExplanationInput, ExplanationOutput } from "./types";

/**
 * Maximum sentences allowed in a returned explanation. Anything longer is
 * treated as invalid output and replaced with the rule-based fallback.
 */
const MAX_SENTENCES = 2;
const MAX_ROOM_LABEL = 120;
/** Simulated adapter latency window (ms), chosen for a mock. */
const ADAPTER_LATENCY_MS = 120;
const ADAPTER_TIMEOUT_MS = 2000;

const REASON_CODE_VALUES = [
  "no_room",
  "invalid_interval",
  "start_in_past",
  "too_long",
  "blocked",
  "overlap",
  "available",
] as const;

function isReasonCode(value: unknown): boolean {
  return (
    typeof value === "string" &&
    (REASON_CODE_VALUES as readonly string[]).includes(value)
  );
}

/** Validate the facts the UI gathered before calling the adapter. */
export function validateExplanationInput(
  input: unknown
): input is ExplanationInput {
  if (typeof input !== "object" || input === null) return false;
  const v = input as Record<string, unknown>;
  return (
    typeof v.roomLabel === "string" &&
    v.roomLabel.trim().length > 0 &&
    v.roomLabel.length <= MAX_ROOM_LABEL &&
    typeof v.startTime === "string" &&
    /^\d{2}:\d{2}$/.test(v.startTime) &&
    typeof v.endTime === "string" &&
    /^\d{2}:\d{2}$/.test(v.endTime) &&
    typeof v.available === "boolean" &&
    isReasonCode(v.reasonCode)
  );
}

/** Validate the adapter's output shape (an object with a string explanation). */
export function validateExplanationOutput(
  output: unknown
): output is ExplanationOutput {
  if (typeof output !== "object" || output === null) return false;
  const v = output as Record<string, unknown>;
  if (typeof v.explanation !== "string" || v.explanation.trim().length === 0) {
    return false;
  }
  const sentences = v.explanation
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter((s) => s.length > 0);
  return sentences.length <= MAX_SENTENCES;
}

/**
 * A deterministic, in-process stand-in for an LLM. Builds a single-sentence
 * explanation from only the supplied facts, then introduces a short delay so
 * the UI can exercise loading/timeout behavior without a network.
 */
export async function mockLlmExplain(
  input: ExplanationInput,
  opts: { timeoutMs?: number; latencyMs?: number } = {}
): Promise<ExplanationOutput> {
  const latency = opts.latencyMs ?? ADAPTER_LATENCY_MS;
  const timeoutMs = opts.timeoutMs ?? ADAPTER_TIMEOUT_MS;

  const sentence = buildAdapterSentence(input);

  const work = new Promise<void>((resolve) => setTimeout(resolve, latency));
  const watchdog = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error("adapter timeout")), timeoutMs)
  );
  await Promise.race([work, watchdog]);

  return { explanation: sentence };
}

function buildAdapterSentence(input: ExplanationInput): string {
  const { roomLabel, startTime, endTime, available, reasonCode } = input;
  const window = `${startTime}\u2013${endTime}`;
  if (available) {
    return `${roomLabel} is free during ${window} and satisfies every booking rule.`;
  }
  switch (reasonCode) {
    case "no_room":
      return `No room was selected, so the ${window} request could not be checked.`;
    case "invalid_interval":
      return `The requested ${window} window is not a valid interval for ${roomLabel}.`;
    case "start_in_past":
      return `${roomLabel} cannot be booked for ${window} because the start time has already passed.`;
    case "too_long":
      return `The ${window} request for ${roomLabel} exceeds the maximum booking length.`;
    case "blocked":
      return `${roomLabel} is blocked, so ${window} is not bookable.`;
    case "overlap":
      return `${roomLabel} already has a booking that overlaps ${window}.`;
    default:
      return `${roomLabel} is unavailable for ${window}.`;
  }
}

/**
 * Rule-based fallback derived only from the checker result. Used when the mock
 * adapter times out, rejects, or returns invalid output.
 */
export function ruleBasedExplanation(input: ExplanationInput): ExplanationOutput {
  const { roomLabel, startTime, endTime, available, reasonCode } = input;
  const window = `${startTime}\u2013${endTime}`;
  if (available) {
    return {
      explanation: `${roomLabel} is available for ${window}. No booking rules are violated.`,
    };
  }
  switch (reasonCode) {
    case "no_room":
      return {
        explanation: `Select a room to check availability for ${window}.`,
      };
    case "invalid_interval":
      return {
        explanation: `The ${window} interval is invalid. Intervals must satisfy 0 \u2264 start < end \u2264 1440.`,
      };
    case "start_in_past":
      return {
        explanation: `The start of ${window} is not after the current time. Pick a later start for ${roomLabel}.`,
      };
    case "too_long":
      return {
        explanation: `The ${window} slot is longer than 120 minutes. Shorten it to book ${roomLabel}.`,
      };
    case "blocked":
      return {
        explanation: `${roomLabel} is currently blocked. Choose a different room for ${window}.`,
      };
    case "overlap":
      return {
        explanation: `${roomLabel} has an existing booking overlapping ${window}. Choose another time or room.`,
      };
    default:
      return {
        explanation: `${roomLabel} is unavailable for ${window}.`,
      };
  }
}

export interface ExplainerOutcome {
  source: "mock" | "fallback";
  output: ExplanationOutput;
}

/**
 * Orchestrator: validate input, call the mock adapter, and fall back to the
 * rule-based explanation on timeout, failure, or invalid output.
 */
export async function explainAvailability(
  rawInput: unknown,
  adapter: (
    input: ExplanationInput
  ) => Promise<ExplanationOutput> = mockLlmExplain
): Promise<ExplainerOutcome> {
  if (!validateExplanationInput(rawInput)) {
    throw new Error("invalid explanation input");
  }

  try {
    const output = await adapter(rawInput);
    if (validateExplanationOutput(output)) {
      return { source: "mock", output };
    }
  } catch {
    // fall through to rule-based explanation
  }

  return { source: "fallback", output: ruleBasedExplanation(rawInput) };
}
