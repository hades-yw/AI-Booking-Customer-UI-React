import { describe, expect, it } from "vitest";
import { combineDuration } from "./booking";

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
