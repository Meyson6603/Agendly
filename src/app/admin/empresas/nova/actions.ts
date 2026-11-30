"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { companyFormSchema } from "@/lib/schemas/company";
import { registerCompany } from "@/services/company.service";
import { requireAdmin } from "@/services/admin-auth.service";
import type { CompanyFormState } from "@/lib/schemas/company";

export async function createCompanyAction(
  _previousState: CompanyFormState,
  formData: FormData,
): Promise<CompanyFormState> {
  await requireAdmin();

  const result = companyFormSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!result.success) {
    const fieldErrors: NonNullable<CompanyFormState["fieldErrors"]> = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0];
      if (
        (field === "name" ||
          field === "category" ||
          field === "contactEmail" ||
          field === "phone") &&
        !fieldErrors[field]
      ) {
        fieldErrors[field] = issue.message;
      }
    }
    return { fieldErrors };
  }

  await registerCompany(result.data);
  revalidatePath("/admin");
  redirect("/admin");
}
