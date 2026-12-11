import { formatLocalNaiveTime } from "../../lib/date";
import type { TimeSlot } from "../../types";

interface TimeSlotGridProps {
  slots: TimeSlot[];
  selected: string | null;
  onSelect: (slot: TimeSlot) => void;
  /** When set, occupied slots offer "Join waitlist"; otherwise they are shown as full and are not clickable. */
  onJoinWaitlist?: (slot: TimeSlot) => void;
}

export function TimeSlotGrid({ slots, selected, onSelect, onJoinWaitlist }: TimeSlotGridProps) {
  if (slots.length === 0) {
    return (
      <div className="rounded-2xl bg-red-50 p-4 text-center">
        <p className="m-0 text-[13px] font-semibold text-red-500">No slots available on this date.</p>
        <p className="mb-0 mt-1 text-xs text-ink-400">Please choose another day.</p>
      </div>
    );
  }

  const allFull = slots.every((slot) => !slot.available);

  return (
    <div>
      {allFull && (
        <p className="mb-3 mt-0 rounded-2xl bg-amber-50 p-3 text-[12px] font-semibold text-amber-700">
          Every time on this date is taken.{onJoinWaitlist ? " Pick a time to join the waitlist." : " Please choose another day."}
        </p>
      )}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
        {slots.map((slot) => {
          const endLabel = slot.endTime ? formatLocalNaiveTime(slot.endTime) : null;
          if (!slot.available) {
            const joinable = Boolean(onJoinWaitlist);
            return (
              <button
                key={slot.label}
                type="button"
                disabled={!joinable}
                onClick={() => onJoinWaitlist?.(slot)}
                aria-label={`${slot.label} is full${joinable ? ", join waitlist" : ""}`}
                className={[
                  "flex flex-col items-center gap-0.5 rounded-xl border-[1.5px] border-dashed py-2.5 text-xs font-semibold transition-all",
                  joinable
                    ? "cursor-pointer border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100"
                    : "cursor-not-allowed border-ink-200 bg-ink-50 text-ink-300",
                ].join(" ")}
              >
                <span className={joinable ? "" : "line-through"}>{slot.label}</span>
                <span className="text-[10px] font-bold uppercase tracking-wide">{joinable ? "Join waitlist" : "Full"}</span>
              </button>
            );
          }
          const isSelected = selected === slot.label;
          return (
            <button
              key={slot.label}
              type="button"
              onClick={() => onSelect(slot)}
              className={[
                "flex flex-col items-center gap-0.5 rounded-xl py-2.5 text-xs font-semibold transition-all cursor-pointer",
                isSelected
                  ? "bg-brand-600 text-white shadow-[0_2px_10px_rgba(79,70,229,0.25)]"
                  : "border-[1.5px] border-ink-200 bg-white text-ink-600",
              ].join(" ")}
            >
              <span>{slot.label}</span>
              {endLabel && (
                <span className={`text-[10px] font-medium ${isSelected ? "text-white/75" : "text-ink-400"}`}>
                  – {endLabel}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
