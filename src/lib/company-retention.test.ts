import { describe, expect, it } from "vitest";
import {
  getAnonymizationCutoff,
  getCompanyAnonymizationDate,
  getCompanyLifecycleAction,
} from "./company-retention";

describe("company retention dates", () => {
  it("adds six calendar months and clamps month-end dates", () => {
    expect(getCompanyAnonymizationDate(new Date("2026-08-31T12:00:00.000Z"))).toEqual(
      new Date("2027-02-28T12:00:00.000Z"),
    );
  });

  it("keeps a deactivation on the same UTC day when the target month allows it", () => {
    expect(getCompanyAnonymizationDate(new Date("2026-01-15T09:30:00.000Z"))).toEqual(
      new Date("2026-07-15T09:30:00.000Z"),
    );
  });

  it("calculates the inclusive anonymization cutoff", () => {
    expect(getAnonymizationCutoff(new Date("2026-08-31T12:00:00.000Z"))).toEqual(
      new Date("2026-02-28T12:00:00.000Z"),
    );
  });

  it("offers deactivation for active companies", () => {
    expect(
      getCompanyLifecycleAction({
        status: "ACTIVE",
        stripeSubscriptionId: "sub_123",
        subscriptionStatus: "ACTIVE",
      }),
    ).toBe("deactivate");
  });

  it("requires subscription cancellation before deleting inactive companies", () => {
    expect(
      getCompanyLifecycleAction({
        status: "INACTIVE",
        stripeSubscriptionId: "sub_123",
        subscriptionStatus: "ACTIVE",
      }),
    ).toBe("retryCancellation");
  });

  it("offers deletion after cancellation or when no subscription exists", () => {
    expect(
      getCompanyLifecycleAction({
        status: "INACTIVE",
        stripeSubscriptionId: "sub_123",
        subscriptionStatus: "CANCELED",
      }),
    ).toBe("delete");
    expect(
      getCompanyLifecycleAction({
        status: "INACTIVE",
        stripeSubscriptionId: null,
        subscriptionStatus: "ACTIVE",
      }),
    ).toBe("delete");
  });
});
