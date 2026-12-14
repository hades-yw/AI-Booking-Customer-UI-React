import { describe, expect, it } from "vitest";
import { cancellationBadge, combineDuration } from "./booking";

describe("combineDuration", () => {
  it("adds service, packages and options", () => {
    expect(
      combineDuration(
        { duration: 60, durationMode: "fixed" },
        [{ duration: 30, durationMode: "fixed" }],
        [{ duration: 15, durationMode: "fixed" }, { duration: 0 }],
      ),
    ).toEqual({ duration: 105, durationMode: "fixed" });
  });

  it("is flexible when the service is flexible", () => {
    expect(combineDuration({ duration: 90, durationMode: "flexible" }, [], []).durationMode).toBe("flexible");
  });

  it("is flexible when only a checked package or option is flexible", () => {
    const service = { duration: 60, durationMode: "fixed" as const };
    expect(combineDuration(service, [{ duration: 30, durationMode: "flexible" }], []).durationMode).toBe("flexible");
    expect(combineDuration(service, [], [{ duration: 10, durationMode: "flexible" }]).durationMode).toBe("flexible");
  });
});

describe("cancellationBadge", () => {
  const now = Date.parse("2026-12-14T00:00:00Z");
  const booking = { bookingRef: "A", status: "approved", startTime: "2026-12-16T03:00:00Z" };
  const pending = { bookingRef: "A", status: "pending" as const };
  const declined = { bookingRef: "A", status: "rejected" as const };

  it("marks pending and declined requests on upcoming bookings", () => {
    expect(cancellationBadge(booking, [pending], now)).toBe("requested");
    expect(cancellationBadge(booking, [declined], now)).toBe("declined");
  });

  it("uses the newest request", () => {
    expect(cancellationBadge(booking, [pending, declined], now)).toBe("requested");
  });

  it("shows nothing for past, closed or unrequested bookings", () => {
    expect(cancellationBadge({ ...booking, startTime: "2026-12-01T03:00:00Z" }, [pending], now)).toBeNull();
    expect(cancellationBadge({ ...booking, status: "cancelled" }, [pending], now)).toBeNull();
    expect(cancellationBadge({ ...booking, bookingRef: "B" }, [pending], now)).toBeNull();
  });
});
