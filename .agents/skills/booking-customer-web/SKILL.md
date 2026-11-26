---
name: booking-customer-web
description: Maintain the active React booking and checkout journey.
---

# Maintain the active React booking and checkout journey

Trace src/routes.tsx through BookingFlowContext and src/api/httpClient.ts. Keep the mock client aligned with the interface. Compare selected totals and server quote, display tenant-local slot times and convert on both quote and create. Verify public availability messaging, booking receipt or PaymentReturnPage as applicable. Run npm test and npm run build.

For incident diagnosis and scenario-specific verification, read [UI scenarios](references/ui-scenarios.md).

## Engineer handoff

For implementation, invoke an independent booking-code-verifier on the final working diff, including new files. Give it the original acceptance criteria. For cross-system changes assign one reviewer the entire transaction. Reverify subsequent edits. If unavailable, report verification blocked.

For a shared workflow, read the matching skill under the sibling AI-Booking-System/.agents/skills directory when available.
