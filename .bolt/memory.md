# Project memory

## Product intent & audience

- **Smart Campus Room Availability Checker** — tool to check campus room availability for booking requests against existing bookings and blocked status.
- Audience: campus staff/students selecting rooms for time slots; assumes fictional/sample booking data in repo.

## Brand personality & voice

- Production-quality, non-cookie-cutter UI; emphasis on clarity and usability.
- Clear decision feedback via a decision banner; understandable validation messages for invalid input.

## Visual design & UX direction

- React + TypeScript + Vite + Tailwind CSS stack; icons from `lucide-react`.
- Components/modules use `@/` path alias mapping to `src/`.
- Key UI features: visual timeline, decision banner, blocked-room toggle, duration presets, end-of-day handling.
- Results must be clear without mutating existing bookings.

## Decisions, constraints & rationale

- Source of truth for documentation is existing `package.json` and source files; do not invent details.
- Hard constraint: do not modify application source code, booking rules, validation messages, test files, dependencies, or fictional booking data.
- README.md is the only documentation artifact created this turn.
- Commands in use: `npm ci`, `npm run dev`, `npm test`, `npm run build`, `npm run typecheck`, `npm run lint`.
- Testing framework: Vitest (inferred from `npm test` availability and stack).

## Open questions & assumptions

- Exact file structure and module names inferred from README summary; verify against actual `src/` tree if deeper changes are needed.
- Acceptance criteria (AC1–AC6) are treated as authoritative booking/validation rules:
  - AC1: Start time must be in the future.
  - AC2: Duration > 0 and ≤ 120 minutes.
  - AC3: Overlapping bookings make a room unavailable.
  - AC4: A blocked room is unavailable.
  - AC5: Result is clear; existing bookings remain unchanged.
  - AC6: Invalid inputs produce understandable feedback.