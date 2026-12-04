// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CreateBookingPayload } from "../types";
import { httpApiClient, setAccessTokenProvider, toQuestions, toServices } from "./httpClient";

const payload = {
  tenantSlug: "salon",
  tenantTimezone: "UTC",
  merchant: { id: "salon", name: "Salon" },
  pkg: { id: "1", name: "Cut", duration: 60, selectedPackages: [], selectedOptions: [] },
  schedule: { date: "2026-09-09", slot: "10:00 AM", startTime: "2026-09-09T10:00:00" },
  customer: { name: "Guest", phone: "0123456789", notes: "" },
  paymentMethod: "card",
  serviceId: 1,
  optionIds: [],
} as unknown as CreateBookingPayload;

describe("optional booking authentication", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({
      id: 1,
      booking_number: "BOOK-1",
      status: "pending",
      total_amount: 10,
      discount_amount: 0,
    }), { status: 200, headers: { "Content-Type": "application/json" } })));
  });

  it("omits Authorization for a guest booking", async () => {
    setAccessTokenProvider(async () => undefined);
    await httpApiClient.createBooking(payload);
    const [, init] = vi.mocked(fetch).mock.calls[0];
    expect(new Headers(init?.headers).has("Authorization")).toBe(false);
  });

  it("maps the WhatsApp choices and leaves them out when not asked", async () => {
    setAccessTokenProvider(async () => undefined);
    await httpApiClient.createBooking({ ...payload, whatsappReminderOptIn: false, whatsappMarketingOptIn: true });
    const asked = JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body));
    expect(asked.whatsapp_reminder_opt_in).toBe(false);
    expect(asked.whatsapp_marketing_opt_in).toBe(true);
    vi.mocked(fetch).mockClear();
    await httpApiClient.createBooking(payload);
    const silent = JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body));
    expect("whatsapp_reminder_opt_in" in silent).toBe(false);
    expect("whatsapp_marketing_opt_in" in silent).toBe(false);
  });

  it("uses the current Keycloak token for a signed-in booking", async () => {
    setAccessTokenProvider(async () => "customer-token");
    await httpApiClient.createBooking(payload);
    const [, init] = vi.mocked(fetch).mock.calls[0];
    expect(new Headers(init?.headers).get("Authorization")).toBe("Bearer customer-token");
  });

  it("does not retry an expired signed-in session as a guest booking", async () => {
    setAccessTokenProvider(async () => {
      throw new Error("Your session expired");
    });
    await expect(httpApiClient.createBooking(payload)).rejects.toThrow("session expired");
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("booking questions mapping", () => {
  it("drops inactive questions/choices and sorts by display order", () => {
    const questions = toQuestions([
      { id: 2, label: "B", input_type: "dropdown", is_required: true, display_order: 2, choices: [] },
      { id: 3, label: "Gone", input_type: "text", is_required: false, is_active: false },
      {
        id: 1,
        label: "A",
        input_type: "dropdown",
        is_required: true,
        display_order: 1,
        choices: [
          { id: 11, label: "Large", price_adjustment: "20.00", price_adjustment_pct: "0", duration_adjustment_minutes: 30, display_order: 2 },
          { id: 10, label: "Small", display_order: 1 },
          { id: 12, label: "Old", is_active: false },
        ],
      },
    ]);
    expect(questions.map((q) => q.id)).toEqual([1, 2]);
    expect(questions[0].choices.map((c) => c.label)).toEqual(["Small", "Large"]);
    expect(questions[0].choices[1]).toMatchObject({ priceAdjustment: 20, durationAdjustmentMinutes: 30 });
  });

  it("maps flexible duration and house rules onto the service", () => {
    const [service] = toServices(
      [{ id: 1, name: "Clean", description: null, price: "50", duration_mode: "flexible", base_duration_minutes: 90, house_rules: "<p>No pets</p>", house_rules_required: true, packages: [] }],
      60,
    );
    expect(service).toMatchObject({ durationMode: "flexible", duration: 90, houseRulesRequired: true, houseRules: "<p>No pets</p>" });
  });
});

describe("package and option durations", () => {
  it("maps each tier's own minutes and mode", () => {
    const [service] = toServices(
      [{
        id: 1, name: "Groom", description: null, price: "60", base_duration_minutes: 60, duration_mode: "fixed",
        packages: [{
          id: 2, name: "Spa", description: null, price: "0", duration_mode: "flexible", base_duration_minutes: 30,
          options: [
            { id: 3, name: "Scent", description: null, price: "5", base_duration_minutes: 15 },
            { id: 4, name: "Plain", description: null, price: "0" },
          ],
        }],
      }],
      45,
    );
    expect(service.duration).toBe(60);
    expect(service.packages[0]).toMatchObject({ duration: 30, durationMode: "flexible" });
    expect(service.packages[0].options[0]).toMatchObject({ duration: 15, durationMode: "fixed" });
    expect(service.packages[0].options[1]).toMatchObject({ duration: 0, durationMode: "fixed" });
  });

  it("treats packages without a duration as adding nothing (not the tenant default)", () => {
    const [service] = toServices(
      [{ id: 1, name: "Cut", description: null, price: "10", packages: [{ id: 2, name: "P", description: null, price: "0", options: [] }] }],
      45,
    );
    expect(service.duration).toBe(45);
    expect(service.packages[0].duration).toBe(0);
  });
});

describe("answers in quote and booking requests", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({
      currency: "MYR",
      billable_duration_minutes: 90,
      bonus_duration_minutes: 0,
      estimated_duration_minutes: 90,
      answer_adjustments: [{ question_id: 1, choice_id: 11, choice_label: "Large", price_adjustment: "20.00", price_adjustment_pct: "0", duration_adjustment_minutes: 30 }],
      lines: [{ type: "answer_modifier", id: null, name: "Condition-based adjustments", amount: "20.00", pricing_basis: "flat", pricing_role: "additive" }],
      subtotal: "110", peak_adjustment: "0", discount_amount: "0", processing_fee: "0", total_amount: "110", coupon: null,
    }), { status: 200, headers: { "Content-Type": "application/json" } })));
  });

  it("sends answers, omits duration, and maps the adjustments back", async () => {
    const quote = await httpApiClient.getQuote("salon", {
      startTimeLocalNaive: "2026-09-09T10:00:00",
      tenantTimezone: "UTC",
      serviceId: 1,
      optionIds: [],
      answers: [{ questionId: 1, choiceId: 11 }],
    });
    const body = JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body));
    expect(body.answers).toEqual([{ question_id: 1, choice_id: 11 }]);
    expect("duration_minutes" in body).toBe(false);
    expect(quote.estimatedDurationMinutes).toBe(90);
    expect(quote.answerAdjustments[0]).toMatchObject({ choiceLabel: "Large", priceAdjustment: 20, durationAdjustmentMinutes: 30 });
    expect(quote.lines[0].type).toBe("answer_modifier");
  });

  it("omits duration for flexible bookings and sends house rules acceptance", async () => {
    setAccessTokenProvider(async () => undefined);
    const flexible = { ...payload, pkg: { ...payload.pkg, durationMode: "flexible" }, answers: [{ questionId: 1, choiceId: 11 }], houseRulesAccepted: true } as unknown as CreateBookingPayload;
    await httpApiClient.createBooking(flexible).catch(() => undefined);
    const body = JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body));
    expect(body.house_rules_accepted).toBe(true);
    expect("duration_minutes" in body.slots[0]).toBe(false);
    expect(body.slots[0].answers).toEqual([{ question_id: 1, choice_id: 11 }]);
  });
});
