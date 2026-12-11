import { CheckCircle, Clock, XCircle } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { PageContainer } from "../components/layout/PageContainer";
import { TopNav } from "../components/layout/TopNav";
import { ErrorState, LoadingState } from "../components/ui/AsyncState";
import { PrimaryButton } from "../components/ui/PrimaryButton";
import { useAsync } from "../lib/useAsync";
import type { WaitlistEntry } from "../types";

function inZone(utcIso: string, timeZone: string | undefined, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(undefined, { timeZone, ...options }).format(new Date(utcIso));
}

const STATUS_COPY: Record<WaitlistEntry["status"], { title: string; body: string }> = {
  waiting: { title: "You're on the waitlist", body: "We'll email you the moment this time opens up." },
  offered: { title: "A slot opened up!", body: "Book it now — it's first come, first served and your offer is held for a short time." },
  converted: { title: "Booked", body: "You booked this time. See you then!" },
  expired: { title: "This waitlist has ended", body: "The offer lapsed or the time passed. You can pick another time." },
  cancelled: { title: "You left the waitlist", body: "You won't be contacted about this time." },
};

export function WaitlistPage() {
  const { merchantId, token } = useParams();
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);
  const [left, setLeft] = useState<WaitlistEntry | null>(null);

  const { data, loading, error } = useAsync(
    () => (merchantId && token ? api.getWaitlistEntry(merchantId, token) : Promise.reject(new Error("missing"))),
    [merchantId, token],
  );
  const entry = left ?? data;

  const leave = async () => {
    if (!merchantId || !token) return;
    setLeaving(true);
    try {
      setLeft(await api.leaveWaitlist(merchantId, token));
    } finally {
      setLeaving(false);
    }
  };

  const copy = entry ? STATUS_COPY[entry.status] : undefined;
  const Icon = entry?.status === "offered" || entry?.status === "converted" ? CheckCircle : entry?.status === "waiting" ? Clock : XCircle;
  const active = entry?.status === "waiting" || entry?.status === "offered";

  return (
    <PageContainer>
      <TopNav title="Waitlist" onBack={() => navigate(-1)} />
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center px-6 py-10 text-center">
        {loading && <LoadingState label="Loading your waitlist spot…" />}
        {!loading && (error || !entry) && <ErrorState message="We couldn't find that waitlist spot." />}
        {entry && copy && (
          <>
            <Icon size={56} className={entry.status === "offered" ? "text-emerald-500" : "text-ink-300"} />
            <p className="mb-1 mt-4 text-2xl font-black text-ink-900">{copy.title}</p>
            <p className="m-0 text-[13px] text-ink-500">{copy.body}</p>

            <div className="mt-6 w-full rounded-[20px] border border-ink-100 bg-white p-5 text-left shadow-[0_4px_16px_rgba(0,0,0,0.07)]">
              {entry.serviceName && <p className="m-0 mb-1 text-sm font-bold text-ink-900">{entry.serviceName}</p>}
              <p className="m-0 text-[13px] text-ink-700">
                {inZone(entry.desiredStart, entry.tenantTimezone, { weekday: "long", day: "numeric", month: "long" })}
                {" · "}
                {inZone(entry.desiredStart, entry.tenantTimezone, { hour: "numeric", minute: "2-digit" })}
              </p>
              {entry.status === "waiting" && entry.position && (
                <p className="m-0 mt-2 text-[13px] text-ink-500">Your place in line: #{entry.position}</p>
              )}
              {entry.status === "offered" && entry.offerExpiresAt && (
                <p className="m-0 mt-2 text-[13px] font-semibold text-emerald-600">
                  Offer held until {inZone(entry.offerExpiresAt, entry.tenantTimezone, { hour: "numeric", minute: "2-digit" })}
                </p>
              )}
            </div>

            <div className="mt-6 flex w-full flex-col gap-3">
              {entry.status === "offered" && (
                <Link to={`/merchants/${merchantId}`} className="no-underline">
                  <PrimaryButton fullWidth>Book this slot</PrimaryButton>
                </Link>
              )}
              {active && (
                <button
                  type="button"
                  disabled={leaving}
                  onClick={() => void leave()}
                  className="cursor-pointer border-0 bg-transparent text-[13px] font-semibold text-red-500 hover:underline"
                >
                  {leaving ? "Leaving…" : "Leave waitlist"}
                </button>
              )}
              {!active && (
                <Link to={`/merchants/${merchantId}`} className="text-[13px] font-semibold text-brand-600 hover:underline">
                  Browse available times
                </Link>
              )}
            </div>
          </>
        )}
      </div>
    </PageContainer>
  );
}
