import type { Room, Booking } from "./types";

export const ROOMS: Room[] = [
  { id: "r1", name: "Aurora Hall 101", building: "North Wing", capacity: 30, blocked: false },
  { id: "r2", name: "Beacon Lab 220", building: "Tech Block", capacity: 24, blocked: false },
  { id: "r3", name: "Cascade Room 340", building: "South Wing", capacity: 18, blocked: true },
  { id: "r4", name: "Driftwood Studio 105", building: "Arts Center", capacity: 12, blocked: false },
  { id: "r5", name: "Evergreen Auditorium 500", building: "Main Building", capacity: 120, blocked: false },
];

export const INITIAL_BOOKINGS: Booking[] = [
  { id: "b1", roomId: "r1", start: 540, end: 600, title: "Intro to Algorithms" },
  { id: "b2", roomId: "r1", start: 720, end: 780, title: "Faculty Sync" },
  { id: "b3", roomId: "r2", start: 600, end: 660, title: "Robotics Lab" },
  { id: "b4", roomId: "r2", start: 900, end: 960, title: "Project Review" },
  { id: "b5", roomId: "r4", start: 480, end: 540, title: "Painting Workshop" },
  { id: "b6", roomId: "r5", start: 840, end: 960, title: "Guest Lecture Series" },
];

export const ROOM_R1: Room = ROOMS[0];

export const BOOKINGS_R1: Booking[] = INITIAL_BOOKINGS.filter(
  (b) => b.roomId === "r1"
);
