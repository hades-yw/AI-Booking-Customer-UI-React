import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "../api";
import type { PublicFeatures } from "../types";

interface FeaturesValue {
  /** False until the first fetch settles; gate redirects on this to avoid flashing the wrong page. */
  loaded: boolean;
  features: PublicFeatures;
  isEnabled: (flag: string) => boolean;
}

// Fail open: if the flags can't be loaded, behave as before (everything on).
const DEFAULTS: PublicFeatures = { flags: {}, settings: {} };

const FeaturesContext = createContext<FeaturesValue | null>(null);

export function FeaturesProvider({ children }: { children: ReactNode }) {
  const [features, setFeatures] = useState<PublicFeatures>(DEFAULTS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .getFeatures()
      .then((value) => !cancelled && setFeatures(value))
      .catch(() => {})
      .finally(() => !cancelled && setLoaded(true));
    return () => {
      cancelled = true;
    };
  }, []);

  const isEnabled = (flag: string) => features.flags[flag] ?? true;
  return <FeaturesContext.Provider value={{ loaded, features, isEnabled }}>{children}</FeaturesContext.Provider>;
}

export function useFeatures(): FeaturesValue {
  const value = useContext(FeaturesContext);
  if (!value) throw new Error("useFeatures must be used inside FeaturesProvider");
  return value;
}
