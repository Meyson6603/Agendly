import { companyCategories } from "../schemas/company";
import type { BusinessSignupFormValues } from "../schemas/auth";

const fieldLimits = {
  name: 120,
  businessName: 120,
  slug: 160,
  category: 40,
  plan: 20,
  email: 254,
} as const;

function getStringValue(formData: FormData, field: keyof typeof fieldLimits) {
  const value = formData.get(field);
  return typeof value === "string" ? value.slice(0, fieldLimits[field]) : "";
}

export function normalizeBusinessSignupCategory(category: string) {
  return (
    companyCategories.find(
      (option) => option.value === category || option.label === category,
    )?.value ?? category
  );
}

export function getBusinessSignupFormValues(
  formData: FormData,
): BusinessSignupFormValues {
  return {
    name: getStringValue(formData, "name"),
    businessName: getStringValue(formData, "businessName"),
    slug: getStringValue(formData, "slug"),
    category: normalizeBusinessSignupCategory(getStringValue(formData, "category")),
    plan: getStringValue(formData, "plan"),
    email: getStringValue(formData, "email"),
    terms: formData.get("terms") === "on",
  };
}
