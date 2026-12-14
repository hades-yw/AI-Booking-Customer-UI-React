import type { BookingCancellationRequest, BookingSummary } from "../types";
import type {
  BookingAnswerInput,
  BookingQuestion,
  DurationMode,
  Merchant,
  Quote,
  Service,
  ServiceOption,
  ServicePackage,
  ServicePackageTier,
} from "../types";

export function isFlexible(pkg: Pick<ServicePackage, "durationMode">): boolean {
  return pkg.durationMode === "flexible";
}

// Mirrors the backend's app/utils/duration.py::resolve_duration: durations are additive
// (service base + checked packages + checked options), and the booking is flexible when the
// service or any checked package/option is flexible. Answer adjustments are server-side only.
export function combineDuration(
  service: Pick<Service, "duration" | "durationMode">,
  packages: Pick<ServicePackageTier, "duration" | "durationMode">[],
  options: Pick<ServiceOption, "duration" | "durationMode">[],
): { duration: number; durationMode: DurationMode } {
  const children = [...packages, ...options];
  const flexible = service.durationMode === "flexible" || children.some((c) => c.durationMode === "flexible");
  const duration = service.duration + children.reduce((sum, c) => sum + (c.duration ?? 0), 0);
  return { duration, durationMode: flexible ? "flexible" : "fixed" };
}

// Flexible services must send no duration at all (never 0) so the backend
// computes it from the base duration + answers.
export function requestedDuration(pkg: ServicePackage): number | undefined {
  return isFlexible(pkg) ? undefined : pkg.duration;
}

export function durationLabel(pkg: ServicePackage, quote?: Quote | null): string {
  if (isFlexible(pkg)) {
    const minutes = quote?.estimatedDurationMinutes ?? pkg.duration;
    return `~${minutes} min`;
  }
  return `${pkg.duration} min`;
}

export function questionsFor(merchant: Merchant, pkg: ServicePackage): BookingQuestion[] {
  return merchant.services.find((s) => s.id === pkg.id)?.questions ?? [];
}

function isAnswered(question: BookingQuestion, answers: BookingAnswerInput[]): boolean {
  const answer = answers.find((a) => a.questionId === question.id);
  if (question.inputType === "text" || question.inputType === "notes") {
    return Boolean(answer?.textValue?.trim());
  }
  // A choice question with no active choices can't be answered, so it can't block the booking.
  if (question.choices.length === 0) return true;
  return answer?.choiceId !== undefined;
}

export function hasUnansweredRequired(questions: BookingQuestion[], answers: BookingAnswerInput[]): boolean {
  return questions.some((q) => q.isRequired && !isAnswered(q, answers));
}

// Drops empty text answers so they aren't sent to the backend.
export function cleanAnswers(answers: BookingAnswerInput[]): BookingAnswerInput[] {
  return answers.filter((a) => a.choiceId !== undefined || Boolean(a.textValue?.trim()));
}

// Badge for an upcoming, still-active booking that has a cancellation request.
// `requests` come newest first, so the first match is the current one.
export function cancellationBadge(
  booking: Pick<BookingSummary, "bookingRef" | "status" | "startTime">,
  requests: Pick<BookingCancellationRequest, "bookingRef" | "status">[],
  now: number = Date.now(),
): "requested" | "declined" | null {
  const status = booking.status.toLowerCase();
  if (status !== "pending" && status !== "approved") return null;
  if (!(new Date(booking.startTime).getTime() > now)) return null;
  const latest = requests.find((r) => r.bookingRef === booking.bookingRef);
  if (latest?.status === "pending") return "requested";
  if (latest?.status === "rejected") return "declined";
  return null;
}
