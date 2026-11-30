import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCustomerCheckoutUrl } from "@/services/customer.service";
import { requireCustomerAccount } from "@/services/admin-auth.service";

async function ResumePaymentContent({
  params,
}: {
  params: Promise<{ appointmentId: string }>;
}): Promise<never> {
  await connection();
  const { appointmentId } = await params;
  const customer = await requireCustomerAccount();
  const checkoutUrl = await getCustomerCheckoutUrl(customer.id, appointmentId);

  if (!checkoutUrl) {
    redirect("/cliente?checkout=expired");
  }

  redirect(checkoutUrl);
}

export default function ResumePaymentPage({
  params,
}: {
  params: Promise<{ appointmentId: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <ResumePaymentContent params={params} />
    </Suspense>
  );
}
