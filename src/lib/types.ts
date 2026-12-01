export interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number;
  blocked: boolean;
}

export interface Booking {
  id: string;
  roomId: string;
  start: number; // minutes from 00:00
  end: number; // minutes from 00:00
  title: string;
}

export interface Interval {
  start: number;
  end: number;
}

/**
 * Stable reason codes emitted by checkAvailability. The "available" code is
 * only present when the slot is open; every other code accompanies a reason.
 */
export type ReasonCode =
  | "no_room"
  | "invalid_interval"
  | "start_in_past"
  | "too_long"
  | "blocked"
  | "overlap"
  | "available";

export type AvailabilityResult =
  | { available: true; reasonCode: "available" }
  | {
      available: false;
      reasonCode: Exclude<ReasonCode, "available">;
      reason: string;
    };

/** Facts handed to the mock LLM adapter for an explanation request. */
export interface ExplanationInput {
  roomLabel: string;
  startTime: string;
  endTime: string;
  available: boolean;
  reasonCode: ReasonCode;
}

/** Shape returned by the mock LLM adapter. */
export interface ExplanationOutput {
  explanation: string;
}
