import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  analyticsEnabled,
  getStoredConsent,
  initAnalytics,
  OPEN_CONSENT_EVENT,
  setConsent,
  trackPageView,
} from "../lib/analytics";
import { PrimaryButton } from "./ui/PrimaryButton";

/** Loads analytics, tracks route changes, and asks for cookie consent. */
export function ConsentBanner() {
  const location = useLocation();
  const [open, setOpen] = useState(() => analyticsEnabled() && getStoredConsent() === null);

  useEffect(() => {
    initAnalytics();
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  useEffect(() => {
    trackPageView(location.pathname + location.search);
  }, [location.pathname, location.search]);

  if (!open) return null;

  const choose = (choice: "granted" | "denied") => {
    setConsent(choice);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-ink-200 bg-white p-4 shadow-[0_-4px_20px_rgba(15,23,42,0.08)] md:inset-x-auto md:bottom-4 md:right-4 md:max-w-md md:rounded-2xl md:border"
    >
      <p className="mb-3 text-[13px] leading-relaxed text-ink-600">
        We use cookies to understand how Rservo is used and to improve it. You can accept or decline
        analytics cookies; booking works either way.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => choose("denied")}
          className="flex-1 cursor-pointer rounded-2xl border border-ink-200 bg-white py-3.5 text-sm font-bold text-ink-700 hover:bg-ink-50"
        >
          Decline
        </button>
        <PrimaryButton className="flex-1" onClick={() => choose("granted")}>
          Accept
        </PrimaryButton>
      </div>
    </div>
  );
}
