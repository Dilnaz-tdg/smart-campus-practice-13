import type { Booking } from "@/lib/types";
import { formatTime } from "@/lib/validation";

interface Props {
  bookings: Booking[];
  candidateStart: number | null;
  candidateEnd: number | null;
  dayLength: number; // 1440
  decisionAvailable?: boolean | null;
}

export default function Timeline({
  bookings,
  candidateStart,
  candidateEnd,
  dayLength,
  decisionAvailable = null,
}: Props) {
  const pct = (min: number) => `${(min / dayLength) * 100}%`;

  const hours: number[] = [];
  for (let h = 0; h <= 24; h += 3) hours.push(h * 60);

  const candidateValid =
    candidateStart !== null &&
    candidateEnd !== null &&
    candidateStart >= 0 &&
    candidateEnd <= dayLength &&
    candidateStart < candidateEnd;

  return (
    <div className="select-none">
      <div className="relative h-28 rounded-xl border border-slate-200 bg-slate-50/60 overflow-hidden">
        {/* hour gridlines */}
        {hours.map((m) => (
          <div
            key={m}
            className="absolute top-0 bottom-0 border-l border-slate-200"
            style={{ left: pct(m) }}
          >
            <span className="absolute top-1 left-1 text-[10px] text-slate-400">
              {formatTime(m)}
            </span>
          </div>
        ))}

        {/* existing bookings */}
        {bookings.map((b) => (
          <div
            key={b.id}
            className="absolute top-7 bottom-2 rounded bg-sky-200/70 border border-sky-300 px-1 overflow-hidden"
            style={{ left: pct(b.start), width: pct(b.end - b.start) }}
            title={`${b.title} (${formatTime(b.start)}\u2013${formatTime(b.end)})`}
          >
            <span className="text-[9px] leading-tight text-sky-900 font-medium line-clamp-2">
              {b.title}
            </span>
          </div>
        ))}

        {/* candidate interval */}
        {candidateValid && (
          <div
            className={[
              "absolute top-7 bottom-2 rounded border-2 border-dashed flex items-center justify-center",
              decisionAvailable === false
                ? "border-rose-400 bg-rose-400/15"
                : "border-emerald-500 bg-emerald-400/20",
            ].join(" ")}
            style={{ left: pct(candidateStart!), width: pct(candidateEnd! - candidateStart!) }}
          >
            <span className={["text-[9px] font-semibold", decisionAvailable === false ? "text-rose-700" : "text-emerald-700"].join(" ")}>
              {formatTime(candidateStart!)}–{formatTime(candidateEnd!)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
