"use server";

import { redirect } from "next/navigation";
import { PaymentConfigurationError } from "@/lib/domain-errors";
import { requireBusinessAccount } from "@/services/admin-auth.service";
import { createBusinessBillingPortalSession } from "@/services/business-subscription.service";
import type { SchedulingFormState } from "@/lib/schemas/scheduling";

export async function manageBusinessSubscriptionAction(
  _previousState: SchedulingFormState,
  _formData: FormData,
): Promise<SchedulingFormState> {
  const { companyId } = await requireBusinessAccount();
  let destination: string;
  try {
    destination = await createBusinessBillingPortalSession(companyId);
  } catch (error) {
    if (error instanceof PaymentConfigurationError) {
      return { message: error.message };
    }
    throw error;
  }
  redirect(destination);
}
