import { describe, expect, it } from "vitest";
import { serviceSchema, workingHoursSchema } from "./scheduling";

describe("scheduling schemas", () => {
  it("normalizes a Brazilian service price to integer cents", () => {
    const result = serviceSchema.safeParse({
      name: "Corte",
      description: "",
      durationMinutes: "30",
      price: "59,90",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.price).toBe(5990);
      expect(result.data.description).toBeNull();
    }
  });

  it("rejects a closing time that is not after opening", () => {
    const result = workingHoursSchema.safeParse({
      professionalId: "professional-1",
      dayOfWeek: "1",
      openTime: "17:00",
      closeTime: "09:00",
      isClosed: false,
    });

    expect(result.success).toBe(false);
  });
});
