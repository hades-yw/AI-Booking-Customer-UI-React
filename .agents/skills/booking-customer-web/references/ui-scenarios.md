# UI scenarios

### Customer sees a different price or time at checkout
Trace service selection through BookingFlowContext, the date/staff picker and the quote payload in src/api/httpClient.ts. Compare service base price, checked packages/options and answer adjustments with the server quote. Flexible duration is calculated on the server. Use the slot’s returned end time for display. Check in a browser timezone different from the tenant’s and compare UTC start times sent on quote and create. Use src/lib/booking.test.ts and src/api/httpClient.test.ts for the calculation and wire format.

### Booking is paused while checkout is open
Follow src/pages/CheckoutPage.tsx through availability lookup, focus/retry and final submit. During loading or lookup failure the customer cannot submit. Show a neutral availability message; keep wallet details in the merchant console. If creation is rejected after a successful check, refresh availability and keep payment from starting. Verify recovery with Check again. Exercise src/pages/CheckoutPage.test.tsx, including the completed-booking retry-key case.

### Login or a payment return interrupts booking
Trace guest Book Now through saved draft and account choice, and signed-in Book Now directly into scheduling. Check guest email collection and the signed-in account email using MerchantDetailPage.test.tsx and ConfirmationPage.test.tsx in src/pages. For a gateway return, read verified backend status; a paid-looking URL alone cannot confirm a booking. A verified deposit must retain the outstanding venue balance. Run src/pages/PaymentReturnPage.test.tsx and identify any mocked payment evidence in handoff.

Ask the independent reviewer to trace the reported symptom to an observable outcome and identify the exact regression check. Record which paths were exercised in a browser and which relied on test doubles.
