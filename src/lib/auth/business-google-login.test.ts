import { describe, expect, it } from "vitest";
import { canUseBusinessGoogleLogin } from "./business-google-login";

describe("business Google login", () => {
  it("allows only active business owners", () => {
    expect(
      canUseBusinessGoogleLogin({
        role: "BUSINESS_OWNER",
        company: { status: "ACTIVE" },
      }),
    ).toBe(true);
    expect(
      canUseBusinessGoogleLogin({
        role: "BUSINESS_OWNER",
        company: { status: "INACTIVE" },
      }),
    ).toBe(false);
    expect(
      canUseBusinessGoogleLogin({
        role: "CUSTOMER",
        company: { status: "ACTIVE" },
      }),
    ).toBe(false);
    expect(canUseBusinessGoogleLogin(null)).toBe(false);
  });
});
