import { describe, expect, it } from "vitest";
import { fromZonedTime } from "date-fns-tz";
import { buildAvailableSlots } from "./availability";

describe("appointment availability", () => {
  it("filters occupied overlaps and creates local-time slots", () => {
    const timeZone = "America/Sao_Paulo";
    const busyStart = fromZonedTime("2026-12-01T09:30:00", timeZone);
    const busyEnd = fromZonedTime("2026-12-01T10:00:00", timeZone);
    const slots = buildAvailableSlots({
      date: "2026-12-01",
      openMinute: 9 * 60,
      closeMinute: 11 * 60,
      durationMinutes: 30,
      timeZone,
      now: fromZonedTime("2026-12-01T08:00:00", timeZone),
      busyIntervals: [{ startsAt: busyStart, endsAt: busyEnd }],
    });

    expect(slots.map((slot) => slot.label)).toEqual(["09:00", "10:00", "10:15", "10:30"]);
  });
});
