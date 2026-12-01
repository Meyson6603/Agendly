import type { ZodIssue } from "zod";
import type { AuthFormField } from "@/lib/schemas/auth";

function isAuthFormField(field: unknown): field is AuthFormField {
  return (
    field === "name" ||
    field === "businessName" ||
    field === "slug" ||
    field === "category" ||
    field === "plan" ||
    field === "email" ||
    field === "password" ||
    field === "terms"
  );
}

export function getAuthFieldErrors(
  issues: readonly ZodIssue[],
): Partial<Record<AuthFormField, string>> {
  const fieldErrors: Partial<Record<AuthFormField, string>> = {};

  for (const issue of issues) {
    const field = issue.path[0];
    if (isAuthFormField(field) && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }

  return fieldErrors;
}
