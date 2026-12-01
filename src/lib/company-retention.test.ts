import { describe, expect, it } from "vitest";
import { getAnonymizationCutoff, getCompanyAnonymizationDate } from "./company-retention";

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
});
