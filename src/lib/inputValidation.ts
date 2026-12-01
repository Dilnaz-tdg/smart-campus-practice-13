import { DAY_LENGTH } from "./bookingRules";
import { timeToMinutes } from "./validation";

export interface EndComputation {
  end: number;
  /** Display string honoring the 24:00 convention for end-of-day. */
  display: string;
  /** True when end exceeds 1440 (24:00); the interval is invalid. */
  beyondDay: boolean;
}

/**
 * Parse a duration text field. Empty / non-numeric / non-integer / negative
 * values are surfaced as null so the UI can show validation feedback. Zero and
 * values over 120 are returned as-is so the availability checker can produce
 * the correct contract reason codes (invalid_interval / too_long).
 */
export function parseDuration(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n)) return null;
  if (!Number.isInteger(n)) return null;
  if (n < 0) return null;
  return n;
}

/**
 * Compute the end minute (start + duration) without clamping. An end that
 * exceeds 1440 (24:00) is flagged via `beyondDay` so the caller can reject it
 * as invalid_interval — the requested duration is never shortened.
 */
export function computeEnd(start: number, duration: number): EndComputation {
  const end = start + duration;
  return {
    end,
    display: formatDisplayTime(end),
    beyondDay: end > DAY_LENGTH,
  };
}

/**
 * Format minutes-of-day as "HH:MM", with 1440 rendered as "24:00" — the only
 * valid 24:00, representing the end-of-day boundary. Values past 1440 show
 * their raw hour (e.g. 1500 → "25:00") so the user can see the overflow.
 */
export function formatDisplayTime(totalMinutes: number): string {
  if (totalMinutes === DAY_LENGTH) return "24:00";
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export interface ValidationResult {
  ok: boolean;
  start: number | null;
  duration: number | null;
  error: string | null;
}

/**
 * Validate that the start time and duration fields are parseable. Malformed or
 * empty inputs are caught here with explicit feedback. Boundary values (0, >120,
 * end past 24:00) are intentionally NOT rejected here — they flow through to
 * checkAvailability so the contract reason codes (invalid_interval, too_long)
 * are produced and shown in the decision banner.
 */
export function validateStartAndDuration(
  startRaw: string,
  durationRaw: string
): ValidationResult {
  const start = timeToMinutes(startRaw);
  const duration = parseDuration(durationRaw);

  if (start === null) {
    return {
      ok: false,
      start: null,
      duration,
      error: "Enter a start time as HH:MM (e.g. 10:30).",
    };
  }
  if (duration === null) {
    return {
      ok: false,
      start,
      duration: null,
      error: "Enter a duration in whole minutes (e.g. 60).",
    };
  }
  return { ok: true, start, duration, error: null };
}
