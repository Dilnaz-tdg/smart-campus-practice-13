# Smart Campus Room Availability Checker

## Project Overview

The Smart Campus Room Availability Checker is a single-page web application for
checking whether a campus room is free for a proposed booking interval. The
user enters a start time and a duration, and the application applies a fixed
set of booking rules — interval validity, future-start enforcement, maximum
duration, room blocked status, and overlap detection against existing
bookings — and displays a clear availability decision with a plain-language
reason.

The prototype runs entirely in the browser with fictional sample data. It has
no backend, no database, and no network calls. Checking availability never
modifies the booking data.

The current time is simulated and fixed at 10:00 (600 minutes) so that test
results are reproducible.

## Main Features

- **Interval availability check** — validates a proposed start time and
  duration against all booking rules and returns a decision with a specific
  reason code (`available`, `invalid_interval`, `start_in_past`, `too_long`,
  `blocked`, `overlap`).
- **Visual day timeline** — a 00:00–24:00 timeline showing existing bookings
  as filled blocks and the proposed slot as a dashed outline, colored by
  decision.
- **Decision banner** — a prominent available / unavailable result with a
  human-readable reason message.
- **Room blocked toggle** — lets the user mark the room as blocked to see the
  blocked-room rule take effect.
- **Duration presets** — one-click buttons for 30, 60, 90, and 120 minutes.
- **Input-level validation feedback** — malformed start times or durations
  produce immediate, understandable error messages before the checker runs.
- **End-of-day handling** — an end time of 24:00 is valid; anything beyond it
  is rejected without silently shortening the requested duration.
- **Immutable booking data** — checking availability is a read-only
  operation; the existing bookings list is never modified.

## Technology Stack

- **React 18** with **TypeScript** — UI and application logic
- **Vite 5** — dev server and production build tool
- **Tailwind CSS 3** — styling
- **Lucide React** — icons
- **Vitest** — automated test runner

## Prerequisites

- **Node.js** (with npm). Any recent LTS version that supports Vite 5 is
  sufficient.

## Installation

Install the exact dependency versions from the lockfile:

```bash
npm ci
```

## Running the Application

Start the development server:

```bash
npm run dev
```

Open the printed local URL in a browser. Enter a start time and duration (or
use a duration preset) and the availability decision, timeline, and readouts
update automatically.

## Running Automated Tests

Run the full automated test suite (contract, validation, and explainer
tests):

```bash
npm test
```

The suite also covers regression cases for end-of-day boundaries and reason
code priorities.

## Building the Application

Before building, you can verify types and lint rules:

```bash
npm run typecheck
npm run lint
```

Create a production build:

```bash
npm run build
```

The build output is written to the `dist/` directory.

## Project Structure

```
├── index.html                     # Vite entry point
├── package.json                   # Scripts and dependencies
├── vite.config.ts                 # Vite configuration
├── tailwind.config.js             # Tailwind configuration
└── src/
    ├── main.tsx                   # Application bootstrap
    ├── App.tsx                    # Root component: layout, state, orchestration
    ├── index.css                  # Global styles and Tailwind layers
    ├── components/
    │   ├── DecisionBanner.tsx     # Available / unavailable result banner
    │   └── Timeline.tsx           # 00:00–24:00 visual day timeline
    └── lib/
        ├── bookingRules.ts        # Contract constants (day length, max duration)
        ├── types.ts               # Shared type definitions and reason codes
        ├── sampleData.ts          # Fictional rooms and bookings
        ├── validation.ts          # checkAvailability, overlap, time parsing
        ├── inputValidation.ts     # Input parsing, end computation, display formatting
        ├── explainer.ts           # Mock explanation adapter with rule-based fallback
        ├── contract.test.ts       # Contract-level tests (T1–T8, regressions)
        ├── validation.test.ts     # Booking rule tests
        └── explainer.test.ts      # Explanation adapter tests
```

## Acceptance Criteria

- **AC1**: Start time is in the future.
- **AC2**: Duration is greater than 0 and no more than 120 minutes.
- **AC3**: Overlapping bookings are unavailable.
- **AC4**: A blocked room is unavailable.
- **AC5**: The result is clear and bookings remain unchanged.
- **AC6**: Invalid inputs show understandable feedback.
