// Google Tag Manager with Consent Mode v2. The container ID is a public
// identifier (not a secret); it is inlined at build time from VITE_GTM_ID.
// With no ID set (local dev, tests) every function here is a no-op.

const GTM_ID = import.meta.env.VITE_GTM_ID;
const STORAGE_KEY = "rservo_consent";

export type ConsentChoice = "granted" | "denied";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export const OPEN_CONSENT_EVENT = "rservo:open-consent";

export function analyticsEnabled(): boolean {
  return Boolean(GTM_ID);
}

export function getStoredConsent(): ConsentChoice | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

// GTM reads `arguments` objects from the dataLayer, so this must not be an arrow
// function or rest-args wrapper.
function gtag(..._args: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

function consentState(choice: ConsentChoice) {
  return {
    analytics_storage: choice,
    ad_storage: choice,
    ad_user_data: choice,
    ad_personalization: choice,
  };
}

let initialised = false;

/** Set consent defaults (denied unless previously granted) and load GTM once. */
export function initAnalytics(): void {
  if (!GTM_ID || initialised) return;
  initialised = true;

  window.dataLayer = window.dataLayer || [];
  gtag("consent", "default", { ...consentState(getStoredConsent() ?? "denied"), wait_for_update: 500 });

  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
  document.head.appendChild(script);
}

export function setConsent(choice: ConsentChoice): void {
  try {
    localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Storage blocked: the choice just won't persist across visits.
  }
  if (GTM_ID) gtag("consent", "update", consentState(choice));
}

/** SPA page view. Wire a GTM Custom Event trigger on `page_view` to fire tags. */
export function trackPageView(path: string): void {
  if (!GTM_ID) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "page_view", page_path: path, page_title: document.title });
}
