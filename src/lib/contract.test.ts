import { describe, it, expect } from "vitest";
import { checkAvailability } from "./validation";
import type { Booking, Room } from "./types";

const CURRENT_TIME = 600; // 10:00, simulated

function makeRoom(blocked = false): Room {
  return {
    id: "r1",
    name: "Aurora Hall 101",
    building: "North Wing",
    capacity: 30,
    blocked,
  };
}

function makeBookings(): Booking[] {
  return [
    { id: "b1", roomId: "r1", start: 540, end: 600, title: "Intro to Algorithms" },
    { id: "b2", roomId: "r1", start: 720, end: 780, title: "Faculty Sync" },
  ];
}

describe("Common functional contract — T1–T8", () => {
  it("T1: valid free interval 10:30–11:30 → available", () => {
    const result = checkAvailability(
      { start: 630, end: 690 },
      makeRoom(false),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(true);
    expect(result.reasonCode).toBe("available");
  });

  it("T2: overlapping booking 12:30–13:30 → overlap", () => {
    const result = checkAvailability(
      { start: 750, end: 810 },
      makeRoom(false),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
    if (!result.available) {
      expect(result.reasonCode).toBe("overlap");
      expect(result.reason).toContain("Faculty Sync");
      expect(result.reason).toContain("12:00–13:00");
    }
  });

  it("T3: blocked room → blocked (flag configurable, fixture untouched)", () => {
    const room = makeRoom(false);
    const result = checkAvailability(
      { start: 630, end: 690 },
      { ...room, blocked: true },
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
    if (!result.available) {
      expect(result.reasonCode).toBe("blocked");
      expect(result.reason).toBe("This room is currently blocked.");
    }
    expect(room.blocked).toBe(false);
  });

  it("T4: duration = 0 (start == end) → invalid_interval", () => {
    const result = checkAvailability(
      { start: 660, end: 660 },
      makeRoom(false),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
    if (!result.available) {
      expect(result.reasonCode).toBe("invalid_interval");
    }
  });

  it("T5: duration = 121 minutes → too_long", () => {
    const result = checkAvailability(
      { start: 630, end: 751 },
      makeRoom(false),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
    if (!result.available) {
      expect(result.reasonCode).toBe("too_long");
      expect(result.reason).toBe("Bookings cannot exceed 120 minutes. Please enter a duration between 1 and 120 minutes.");
    }
  });

  it("T6: past start time 09:30–10:00 → start_in_past", () => {
    const result = checkAvailability(
      { start: 570, end: 600 },
      makeRoom(false),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
    if (!result.available) {
      expect(result.reasonCode).toBe("start_in_past");
      expect(result.reason).toBe("Start time must be after the current time.");
    }
  });

  it("T7: adjacent non-overlapping interval 11:00–12:00 → available", () => {
    const result = checkAvailability(
      { start: 660, end: 720 },
      makeRoom(false),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(true);
    expect(result.reasonCode).toBe("available");
  });

  it("T8: booking data unchanged after checks (available + overlap)", () => {
    const bookings = makeBookings();
    const original = structuredClone(bookings);

    const availableResult = checkAvailability(
      { start: 630, end: 690 },
      makeRoom(false),
      bookings,
      CURRENT_TIME
    );
    expect(availableResult.available).toBe(true);
    expect(bookings).toStrictEqual(original);

    const overlapResult = checkAvailability(
      { start: 750, end: 810 },
      makeRoom(false),
      bookings,
      CURRENT_TIME
    );
    expect(overlapResult.available).toBe(false);
    expect(bookings).toStrictEqual(original);
  });
});

describe("End-of-day and duration reason-code regressions", () => {
  it("R1: interval ending exactly at 24:00 (end=1440) is valid", () => {
    // 22:00–24:00, 120 min, no overlap with b1/b2
    const result = checkAvailability(
      { start: 1320, end: 1440 },
      makeRoom(false),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(true);
    expect(result.reasonCode).toBe("available");
  });

  it("R2: interval ending after 24:00 (end=1441) → invalid_interval", () => {
    const result = checkAvailability(
      { start: 1380, end: 1441 },
      makeRoom(false),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
    if (!result.available) {
      expect(result.reasonCode).toBe("invalid_interval");
      expect(result.reason).toBe("Interval must satisfy 0 \u2264 start < end \u2264 1440.");
    }
  });

  it("R3: start 1320, duration 130 → end 1450 > 1440 → invalid_interval", () => {
    const result = checkAvailability(
      { start: 1320, end: 1450 },
      makeRoom(false),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
    if (!result.available) {
      expect(result.reasonCode).toBe("invalid_interval");
    }
  });

  it("R4: duration 0 (start == end) → invalid_interval, not too_long", () => {
    const result = checkAvailability(
      { start: 660, end: 660 },
      makeRoom(false),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
    if (!result.available) {
      expect(result.reasonCode).toBe("invalid_interval");
    }
  });

  it("R5: duration 121 → too_long, not invalid_interval", () => {
    const result = checkAvailability(
      { start: 630, end: 751 },
      makeRoom(false),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
    if (!result.available) {
      expect(result.reasonCode).toBe("too_long");
      expect(result.reason).toBe("Bookings cannot exceed 120 minutes. Please enter a duration between 1 and 120 minutes.");
    }
  });

  it("R6: invalid_interval takes priority over too_long (end > 1440 and > 120)", () => {
    // start 630, end 2000 → both end>1440 and duration>120; interval check fires first
    const result = checkAvailability(
      { start: 630, end: 2000 },
      makeRoom(false),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
    if (!result.available) {
      expect(result.reasonCode).toBe("invalid_interval");
    }
  });
});
