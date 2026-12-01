import { describe, it, expect } from "vitest";
import { checkAvailability } from "./validation";
import { INITIAL_BOOKINGS, ROOMS } from "./sampleData";
import type { Booking, Room } from "./types";

function makeRoom(): Room {
  return {
    id: "r1",
    name: "Test Room",
    building: "Main",
    capacity: 20,
    blocked: false,
  };
}

function makeBookings(): Booking[] {
  return [
    {
      id: "b1",
      roomId: "r1",
      start: 600,
      end: 660,
      title: "Existing booking",
    },
  ];
}

const CURRENT_TIME = 540;

describe("checkAvailability", () => {
  it("T01: 660–720 is available (AC4)", () => {
    const result = checkAvailability(
      { start: 660, end: 720 },
      makeRoom(),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(true);
  });

  it("T02: 540–570 is unavailable (AC1)", () => {
    const result = checkAvailability(
      { start: 540, end: 570 },
      makeRoom(),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
  });

  it("T03: 720–720 is unavailable (AC1)", () => {
    const result = checkAvailability(
      { start: 720, end: 720 },
      makeRoom(),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
  });

  it("T04: 750–720 is unavailable (AC1)", () => {
    const result = checkAvailability(
      { start: 750, end: 720 },
      makeRoom(),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
  });

  it("T05: 1380–1441 is unavailable (AC1)", () => {
    const result = checkAvailability(
      { start: 1380, end: 1441 },
      makeRoom(),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
  });

  it("T06: 720–840 is available (AC2)", () => {
    const result = checkAvailability(
      { start: 720, end: 840 },
      makeRoom(),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(true);
  });

  it("T07: 720–841 is unavailable (AC2)", () => {
    const result = checkAvailability(
      { start: 720, end: 841 },
      makeRoom(),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
  });

  it("T08: 570–600 is available (AC4)", () => {
    const result = checkAvailability(
      { start: 570, end: 600 },
      makeRoom(),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(true);
  });

  it("T09: 630–690 is unavailable (AC4)", () => {
    const result = checkAvailability(
      { start: 630, end: 690 },
      makeRoom(),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
  });

  it("T10: 570–690 is unavailable (AC4)", () => {
    const result = checkAvailability(
      { start: 570, end: 690 },
      makeRoom(),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
  });

  it("T11: 615–645 is unavailable (AC4)", () => {
    const result = checkAvailability(
      { start: 615, end: 645 },
      makeRoom(),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
  });

  it("T12: 600–660 is unavailable (AC4)", () => {
    const result = checkAvailability(
      { start: 600, end: 660 },
      makeRoom(),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
  });

  it("T13: 660–720 with blocked room is unavailable (AC3)", () => {
    const room = makeRoom();
    room.blocked = true;
    const result = checkAvailability(
      { start: 660, end: 720 },
      room,
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
  });

  it("T14: 630–690 with no bookings is available (AC4)", () => {
    const result = checkAvailability(
      { start: 630, end: 690 },
      makeRoom(),
      [],
      CURRENT_TIME
    );
    expect(result.available).toBe(true);
  });

  it("T15: does not mutate bookings (AC5)", () => {
    const bookings = makeBookings();
    const original = structuredClone(bookings);

    const availableResult = checkAvailability(
      { start: 660, end: 720 },
      makeRoom(),
      bookings,
      CURRENT_TIME
    );
    expect(availableResult.available).toBe(true);
    expect(bookings).toStrictEqual(original);

    const unavailableResult = checkAvailability(
      { start: 630, end: 690 },
      makeRoom(),
      bookings,
      CURRENT_TIME
    );
    expect(unavailableResult.available).toBe(false);
    expect(bookings).toStrictEqual(original);
  });

  it("T16: 539–569 is unavailable (AC1)", () => {
    const result = checkAvailability(
      { start: 539, end: 569 },
      makeRoom(),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
  });

  it("T17: 541–570 is available (AC1)", () => {
    const result = checkAvailability(
      { start: 541, end: 570 },
      makeRoom(),
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(true);
  });

  it("T18: no room selected is unavailable", () => {
    const result = checkAvailability(
      { start: 660, end: 720 },
      null,
      makeBookings(),
      CURRENT_TIME
    );
    expect(result.available).toBe(false);
    if (!result.available) {
      expect(result.reason).toBe("Please select a room.");
    }
  });

  it("T19: booking for another room does not block (AC4)", () => {
    const bookings = makeBookings();
    bookings[0].roomId = "r2";
    const result = checkAvailability(
      { start: 630, end: 690 },
      makeRoom(),
      bookings,
      CURRENT_TIME
    );
    expect(result.available).toBe(true);
  });

  it("T20: sample fixtures are not mutated by checkAvailability (AC5)", () => {
    const originalRooms = structuredClone(ROOMS);
    const originalBookings = structuredClone(INITIAL_BOOKINGS);

    checkAvailability({ start: 900, end: 960 }, ROOMS[0], INITIAL_BOOKINGS, CURRENT_TIME);
    checkAvailability({ start: 630, end: 690 }, ROOMS[0], INITIAL_BOOKINGS, CURRENT_TIME);

    expect(INITIAL_BOOKINGS).toStrictEqual(originalBookings);
    expect(ROOMS).toStrictEqual(originalRooms);
  });
});
describe("Regression test for improved duration feedback", () => {
  it("T21: rejects a 121-minute request with actionable feedback and preserves booking data", () => {
    const bookings = makeBookings();
    const originalBookings = structuredClone(bookings);

    const result = checkAvailability(
      { start: 720, end: 841 },
      makeRoom(),
      bookings,
      CURRENT_TIME
    );

    expect(result.available).toBe(false);
    expect(result.reasonCode).toBe("too_long");

    if (!result.available) {
      expect(result.reason).toBe(
        "Bookings cannot exceed 120 minutes. Please enter a duration between 1 and 120 minutes."
      );
    }

    expect(bookings).toStrictEqual(originalBookings);
  });
});
