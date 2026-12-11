import { Navigate } from "react-router-dom";
import { useFeatures } from "../context/FeaturesContext";
import { LandingPage } from "./LandingPage";
import { NotFoundPage } from "./NotFoundPage";

/** `/`: the landing page, or — when a platform admin has turned it off — the default merchant. */
export function HomeRoute() {
  const { loaded, features, isEnabled } = useFeatures();
  if (!loaded) return null;
  if (isEnabled("landing_page")) return <LandingPage />;
  const slug = features.settings.default_merchant_slug;
  if (slug) return <Navigate to={`/merchants/${slug}`} replace />;
  return <NotFoundPage />;
}
