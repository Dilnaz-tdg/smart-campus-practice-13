import type { AvailabilityResult, Booking, Interval, Room } from "./types";
import { DAY_LENGTH, MAX_BOOKING_MINUTES } from "./bookingRules";

export function intervalsOverlap(a: Interval, b: Interval): boolean {
  return a.start < b.end && b.start < a.end;
}

export function checkAvailability(
  interval: Interval,
  room: Room | null,
  bookings: Booking[],
  currentTime: number
): AvailabilityResult {
  if (!room) {
    return {
      available: false,
      reasonCode: "no_room",
      reason: "Please select a room.",
    };
  }

  const { start, end } = interval;

  // AC1: 0 <= start < end <= 1440, and start must be after currentTime
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    end > DAY_LENGTH ||
    start >= end
  ) {
    return {
      available: false,
      reasonCode: "invalid_interval",
      reason: "Interval must satisfy 0 \u2264 start < end \u2264 1440.",
    };
  }
  if (start <= currentTime) {
    return {
      available: false,
      reasonCode: "start_in_past",
      reason: "Start time must be after the current time.",
    };
  }

  // AC2: max 120 minutes
  if (end - start > MAX_BOOKING_MINUTES) {
    return {
      available: false,
      reasonCode: "too_long",
      reason: "Bookings cannot exceed 120 minutes. Please enter a duration between 1 and 120 minutes.",
    };
  }

  // AC3: blocked room
  if (room.blocked) {
    return {
      available: false,
      reasonCode: "blocked",
      reason: "This room is currently blocked.",
    };
  }

  // AC4: no overlap with existing bookings (touching endpoints allowed)
  const roomBookings = bookings.filter((b) => b.roomId === room.id);
  const clash = roomBookings.find((b) =>
    intervalsOverlap({ start, end }, { start: b.start, end: b.end })
  );
  if (clash) {
    return {
      available: false,
      reasonCode: "overlap",
      reason: `Overlaps with \u201c${clash.title}\u201d (${formatTime(clash.start)}\u2013${formatTime(clash.end)}).`,
    };
  }

  // AC5: available (does not mutate bookings)
  return { available: true, reasonCode: "available" };
}

export function formatTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const hh = String(h).padStart(2, "0");
  const mm = String(m).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function timeToMinutes(timeStr: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(timeStr.trim());
  if (!match) return null;
  const h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}
