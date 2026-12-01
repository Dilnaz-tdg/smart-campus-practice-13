import type { AvailabilityResult } from "@/lib/types";
import { CheckCircle2, XCircle } from "lucide-react";

interface Props {
  result: AvailabilityResult | null;
}

export default function DecisionBanner({ result }: Props) {
  if (!result) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500 text-center">
        Enter a valid start time and duration to see the availability result.
      </div>
    );
  }

  if (result.available) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 animate-in fade-in duration-200">
        <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
        <div>
          <p className="font-semibold text-emerald-800">Available</p>
          <p className="text-sm text-emerald-700">
            This time slot is open and meets all booking rules.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 animate-in fade-in duration-200">
      <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
      <div>
        <p className="font-semibold text-rose-800">Unavailable</p>
        <p className="text-sm text-rose-700">{result.reason}</p>
      </div>
    </div>
  );
}
