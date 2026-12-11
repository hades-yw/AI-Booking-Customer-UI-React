import { Link } from "react-router-dom";
import { analyticsEnabled, OPEN_CONSENT_EVENT } from "../../lib/analytics";

const LINKS = ["Contact", "Terms", "Privacy"];

/** Static footer shown at the bottom of every page's normal content flow. */
export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-8 border-t border-ink-100 bg-white px-4 py-6 md:px-8">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col items-center gap-3 text-center">
        <span className="text-[13px] font-extrabold text-ink-900">Rservo</span>
        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
          <Link to="/about" className="text-xs text-ink-500 hover:text-ink-700">
            About
          </Link>
          {LINKS.map((label) => (
            <a key={label} href="#" className="text-xs text-ink-500 hover:text-ink-700">
              {label}
            </a>
          ))}
          {analyticsEnabled() && (
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
              className="cursor-pointer border-0 bg-transparent p-0 text-xs text-ink-500 hover:text-ink-700"
            >
              Cookie settings
            </button>
          )}
        </nav>
        <p className="text-[11px] text-ink-400">&copy; {year} Rservo. All rights reserved.</p>
      </div>
    </footer>
  );
}
