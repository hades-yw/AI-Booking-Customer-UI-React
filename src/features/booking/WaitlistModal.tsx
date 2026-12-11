import { CheckCircle, Mail, Phone, User, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";
import { ApiError } from "../../api/client";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { TextField } from "../../components/ui/TextField";
import { useAuth } from "../../context/AuthContext";
import { formatDate, formatLocalNaiveTime } from "../../lib/date";
import type { TimeSlot, WaitlistEntry } from "../../types";

interface WaitlistModalProps {
  tenantSlug: string;
  serviceId: number;
  staffId?: number;
  staffName?: string;
  slot: TimeSlot;
  onClose: () => void;
}

/** Naive local strings differ only in clock time, so the gap in minutes is the slot length. */
function minutesBetween(startNaive: string, endNaive: string): number {
  return Math.round((Date.parse(`${endNaive}Z`) - Date.parse(`${startNaive}Z`)) / 60000);
}

export function WaitlistModal({ tenantSlug, serviceId, staffId, staffName, slot, onClose }: WaitlistModalProps) {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [entry, setEntry] = useState<WaitlistEntry | null>(null);

  const canSubmit = name.trim() !== "" && /\S+@\S+\.\S+/.test(email) && !submitting;

  const submit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      setEntry(
        await api.joinWaitlist(tenantSlug, {
          serviceId,
          staffId,
          startTimeLocalNaive: slot.startTime,
          durationMinutes: minutesBetween(slot.startTime, slot.endTime),
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
        }),
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't join the waitlist. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const when = `${formatDate(slot.startTime.slice(0, 10))} · ${slot.label} – ${formatLocalNaiveTime(slot.endTime)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Join waitlist"
    >
      <div className="w-full max-w-md rounded-[24px] bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="m-0 text-base font-black text-ink-900">{entry ? "You're on the waitlist" : "Join the waitlist"}</p>
            <p className="m-0 mt-1 text-[13px] text-ink-500">
              {when}
              {staffName ? ` · ${staffName}` : ""}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer border-0 bg-transparent text-ink-400">
            <X size={18} />
          </button>
        </div>

        {entry ? (
          <div className="flex flex-col items-center gap-3 text-center">
            <CheckCircle size={44} className="text-emerald-500" />
            <p className="m-0 text-sm text-ink-700">
              You're <strong>#{entry.position ?? 1}</strong> in line. If this time opens up, we'll email{" "}
              <strong>{email}</strong> and hold it for you for 30 minutes.
            </p>
            <Link
              to={`/merchants/${tenantSlug}/waitlist/${entry.token}`}
              className="text-[13px] font-semibold text-brand-600 hover:underline"
            >
              View or leave your waitlist spot
            </Link>
            <PrimaryButton fullWidth onClick={onClose}>
              Done
            </PrimaryButton>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="m-0 text-[13px] text-ink-500">
              This time is full. Leave your details and we'll email you if it opens up — the longest-waiting person is offered it first.
            </p>
            <TextField icon={<User size={15} />} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
            <TextField icon={<Mail size={15} />} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <TextField icon={<Phone size={15} />} type="tel" placeholder="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} />
            {error && <p className="m-0 text-[13px] font-semibold text-red-500">{error}</p>}
            <PrimaryButton fullWidth disabled={!canSubmit} onClick={() => void submit()}>
              {submitting ? "Joining…" : "Join waitlist"}
            </PrimaryButton>
          </div>
        )}
      </div>
    </div>
  );
}
