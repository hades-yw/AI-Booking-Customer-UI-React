import { PaymentReturnPage } from "./pages/PaymentReturnPage";
import type { RouteObject } from "react-router-dom";
import { AuthPage } from "./pages/AuthPage";
import { AuthCallbackPage } from "./pages/AuthCallbackPage";
import { AboutPage } from "./pages/AboutPage";
import { BookingPage } from "./pages/BookingPage";
import { BookingReceiptPage } from "./pages/BookingReceiptPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { ConfirmationPage } from "./pages/ConfirmationPage";
import { HomeRoute } from "./pages/HomeRoute";
import { MerchantDetailPage } from "./pages/MerchantDetailPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProfilePage } from "./pages/ProfilePage";
import { WaitlistPage } from "./pages/WaitlistPage";

export const routes: RouteObject[] = [
  { path: "/payments/return", element: <PaymentReturnPage /> },
  { path: "/", element: <HomeRoute /> },
  { path: "/about", element: <AboutPage /> },
  { path: "/merchants/:merchantId", element: <MerchantDetailPage /> },
  { path: "/merchants/:merchantId/book", element: <BookingPage /> },
  { path: "/merchants/:merchantId/confirm", element: <ConfirmationPage /> },
  { path: "/merchants/:merchantId/checkout", element: <CheckoutPage /> },
  { path: "/merchants/:merchantId/booking/:bookingRef", element: <BookingReceiptPage /> },
  { path: "/merchants/:merchantId/waitlist/:token", element: <WaitlistPage /> },
  { path: "/login", element: <AuthPage /> },
  { path: "/register", element: <AuthPage /> },
  { path: "/forgot-password", element: <AuthPage /> },
  { path: "/reset-password", element: <AuthPage /> },
  { path: "/auth/callback", element: <AuthCallbackPage /> },
  { path: "/profile", element: <ProfilePage /> },
  { path: "*", element: <NotFoundPage /> },
];
