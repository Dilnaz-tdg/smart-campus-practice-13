# Project

Smart Campus room availability checker from Practice #08.

The project already contains a pure availability function:
checkAvailability in src/lib/validation.ts.

# Existing structure

- Main UI: src/App.tsx
- Feedback: src/components/DecisionBanner.tsx
- Timeline: src/components/Timeline.tsx
- Room list: src/components/RoomList.tsx
- Availability rules: src/lib/validation.ts
- Fixtures: src/lib/sampleData.ts
- Tests: src/lib/validation.test.ts

# Scope

Perform one small maintainability refactor:
centralize existing shared booking constants and duration presets.

Do not re-extract the existing pure availability function.
Do not introduce Adapter, Strategy, classes or unnecessary abstractions.
Do not combine this task with time-helper restructuring or lint cleanup.

The assignment describes one room, while the inherited project contains
five rooms. Preserve existing fixtures and UI during this refactor.
Record this discrepancy in the report.

Do not add a backend, login, database or saved booking creation.
Do not redesign the UI.

# Acceptance criteria

- AC1: Reject start >= end and requests in the past.
- AC2: Reject durations longer than 120 minutes.
- AC3: Reject a blocked room.
- AC4: Reject overlaps; allow touching endpoints.
- AC5: Do not mutate booking data.
- AC6: Preserve clear desktop and mobile feedback.

Preserve the fixed current time, validation order, existing boundary
semantics and user-facing messages.

# Engineering rules

- Preserve existing constant values.
- Use a small shared constants module.
- Avoid circular dependencies.
- Preserve existing test assertions.
- Add focused regression tests only where coverage is missing.
- Do not claim that unexecuted checks passed.

# Commands

The package.json scripts identified during inspection are:

- Development: npm run dev
- Tests: npm test
- Build: npm run build
- Lint: npm run lint
- Type checking: npm run typecheck

Check the project lockfile before running commands and use the
corresponding package manager if it is not npm.

# Verification

Run existing tests before and after refactoring.
Record exact commands, actual output and passing/failing counts.

Check coverage for:
- Past requests.
- Equal and reversed intervals.
- 121-minute rejection.
- 120-minute acceptance without other conflicts.
- Blocked rooms.
- Overlaps.
- Touching endpoints in both directions.
- Unchanged fixtures.

Manually inspect desktop and narrow mobile feedback.

# Separate issue

A possible UI conversion issue involving an end time of 1440 / 24:00
was reported during inspection.

Reproduce and document it separately.
Do not silently change this behavior within the constants refactor.

# Completion report

Report changed files, rationale, actual verification results,
desktop/mobile checks and remaining limitations.