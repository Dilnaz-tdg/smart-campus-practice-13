import { useMemo, useState } from "react";
import { CalendarClock, Building2, Lock, Unlock, Clock, Info } from "lucide-react";
import type { AvailabilityResult, Booking, Room } from "@/lib/types";
import { ROOM_R1, BOOKINGS_R1 } from "@/lib/sampleData";
import { DAY_LENGTH, DURATION_PRESETS } from "@/lib/bookingRules";
import {
  checkAvailability,
  formatTime,
  timeToMinutes,
} from "@/lib/validation";
import {
  computeEnd,
  formatDisplayTime,
  parseDuration,
  validateStartAndDuration,
} from "@/lib/inputValidation";
import Timeline from "@/components/Timeline";
import DecisionBanner from "@/components/DecisionBanner";

const CURRENT_TIME = 600; // 10:00, simulated
const nowDisplay = formatDisplayTime(CURRENT_TIME);

export default function App() {
  const [room] = useState<Room>(ROOM_R1);
  const [bookings] = useState<Booking[]>(BOOKINGS_R1);
  const [blocked, setBlocked] = useState<boolean>(false);

  const [startTimeStr, setStartTimeStr] = useState<string>("10:30");
  const [durationStr, setDurationStr] = useState<string>("60");

  const startMin = timeToMinutes(startTimeStr);
  const parsedDuration = parseDuration(durationStr);

  const checkRoom: Room = useMemo(
    () => ({ ...room, blocked }),
    [room, blocked]
  );

  const result: AvailabilityResult | null = useMemo(() => {
    if (startMin === null || parsedDuration === null) return null;
    const { end } = computeEnd(startMin, parsedDuration);
    return checkAvailability(
      { start: startMin, end },
      checkRoom,
      bookings,
      CURRENT_TIME
    );
  }, [startMin, parsedDuration, checkRoom, bookings]);

  const roomBookings = useMemo(
    () => bookings.sort((a, b) => a.start - b.start),
    [bookings]
  );

  const v = validateStartAndDuration(startTimeStr, durationStr);
  const endInfo =
    v.ok && v.start !== null && v.duration !== null
      ? computeEnd(v.start, v.duration)
      : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-sky-50 text-slate-900">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        {/* Header */}
        <header className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              Smart Campus Room Checker
            </h1>
            <p className="text-sm text-slate-500">
              Check if Aurora Hall 101 is free for your time slot.
            </p>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          {/* Left: room + blocked + current time */}
          <section className="space-y-4">
            {/* Room card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="mb-3 font-semibold text-slate-700">Room</h2>
              <div
                className={[
                  "rounded-xl border px-4 py-3 transition-colors",
                  blocked
                    ? "border-rose-300 bg-rose-50"
                    : "border-emerald-300 bg-emerald-50",
                ].join(" ")}
              >
                <div className="flex items-center gap-2">
                  {blocked ? (
                    <Lock className="h-4 w-4 text-rose-500 shrink-0" />
                  ) : (
                    <Unlock className="h-4 w-4 text-emerald-500 shrink-0" />
                  )}
                  <span className="font-semibold text-slate-800">
                    Aurora Hall 101
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  North Wing · capacity 30
                </p>
              </div>

              {/* Blocked toggle */}
              <div className="mt-3 flex items-center justify-between">
                <label
                  htmlFor="blocked-toggle"
                  className="text-sm text-slate-600"
                >
                  Mark room as blocked
                </label>
                <button
                  id="blocked-toggle"
                  type="button"
                  role="switch"
                  aria-checked={blocked}
                  onClick={() => setBlocked((b) => !b)}
                  className={[
                    "relative h-6 w-11 rounded-full transition-colors",
                    blocked ? "bg-rose-500" : "bg-slate-300",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
                      blocked ? "translate-x-5" : "translate-x-0",
                    ].join(" ")}
                  />
                </button>
              </div>
            </div>

            {/* Current time */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center gap-2">
                <Clock className="h-4 w-4 text-slate-400" />
                <h2 className="font-semibold text-slate-700">Current Time</h2>
              </div>
              <p className="font-mono text-lg font-semibold text-slate-800">
                {nowDisplay}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Simulated campus clock, fixed at 10:00 for reproducible testing.
                Booking start must be after this.
              </p>
            </div>
          </section>

          {/* Right: form + timeline + decision */}
          <section className="space-y-6">
            {/* Interval form */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-slate-400" />
                <h2 className="font-semibold text-slate-700">
                  Proposed Booking
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Start time */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-600">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={startTimeStr}
                    onChange={(e) => setStartTimeStr(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
                  />
                </div>

                {/* Duration */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-600">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={durationStr}
                    onChange={(e) => setDurationStr(e.target.value)}
                    placeholder="e.g. 60"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
                  />
                  <div className="mt-2 grid grid-cols-4 gap-1.5">
                    {DURATION_PRESETS.map((d) => (
                      <button
                        key={d}
                        onClick={() => setDurationStr(String(d))}
                        className={[
                          "rounded-lg border py-1.5 text-xs font-medium transition-all",
                          parsedDuration === d
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
                        ].join(" ")}
                      >
                        {d}m
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Input-level validation feedback */}
              {v.error && (
                <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  {v.error}
                </p>
              )}

              {/* Readout */}
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500">Start:</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {v.start !== null ? formatTime(v.start) : "—"}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500">End:</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {endInfo ? endInfo.display : "—"}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500">Length:</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {endInfo ? `${endInfo.end - v.start!} min` : "—"}
                  </span>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-semibold text-slate-700">
                  Today&apos;s Timeline
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-sky-300" />
                    Booked
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm border-2 border-dashed border-emerald-500 bg-emerald-400/20" />
                    Your slot
                  </span>
                </div>
              </div>
              <Timeline
                bookings={roomBookings}
                candidateStart={v.start}
                candidateEnd={endInfo && !endInfo.beyondDay ? endInfo.end : null}
                dayLength={DAY_LENGTH}
                decisionAvailable={result?.available ?? null}
              />
            </div>

            {/* Decision */}
            <DecisionBanner result={result} />

            {/* Existing bookings */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 font-semibold text-slate-700">
                Existing Bookings
                <span className="ml-2 text-sm font-normal text-slate-400">
                  {roomBookings.length} for this room
                </span>
              </h2>
              <ul className="divide-y divide-slate-100">
                {roomBookings.map((b) => (
                  <li
                    key={b.id}
                    className="flex items-center justify-between py-2.5"
                  >
                    <span className="text-sm font-medium text-slate-700">
                      {b.title}
                    </span>
                    <span className="font-mono text-sm text-slate-500">
                      {formatTime(b.start)} – {formatTime(b.end)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
                <Info className="h-3.5 w-3.5" />
                Checking availability never modifies this list.
              </p>
            </div>
          </section>
        </div>

        <footer className="mt-8 text-center text-xs text-slate-400">
          Fictional sample data · Prototype only
        </footer>
      </div>
    </div>
  );
}
