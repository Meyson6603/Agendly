import {
  createBusinessProfessional,
  createBusinessService,
  deleteProfessionalHours,
  claimAppointmentRefund,
  claimBusinessRefund,
  findBusinessAppointment,
  findBusinessRefund,
  findBusinessWorkspace,
  findProfessionalForCompany,
  markAppointmentRefundFailed,
  markAppointmentRefunded,
  setProfessionalActive,
  setServiceActive,
  upsertProfessionalHours,
} from "@/repositories/business.repository";
import {
  BusinessPlanLimitError,
  BusinessSubscriptionInactiveError,
} from "@/lib/domain-errors";
import { businessPlans } from "@/lib/business-plans";
import type {
  AppointmentRefundCommand,
  RefundRequestStatus,
} from "@/lib/payment-types";
import { findCompanySubscription } from "@/repositories/business-subscription.repository";
import type {
  professionalSchema,
  serviceSchema,
  workingHoursSchema,
} from "@/lib/schemas/scheduling";
import type { z } from "zod";

type ServiceInput = z.infer<typeof serviceSchema>;
type ProfessionalInput = z.infer<typeof professionalSchema>;
type WorkingHoursInput = z.infer<typeof workingHoursSchema>;

export function getBusinessWorkspace(companyId: string) {
  return findBusinessWorkspace(companyId);
}

export type BusinessWorkspace = NonNullable<
  Awaited<ReturnType<typeof findBusinessWorkspace>>
>;

function getRefundCommand(
  appointment: Awaited<ReturnType<typeof findBusinessAppointment>> | Awaited<
    ReturnType<typeof findBusinessRefund>
  >,
  companyId: string,
  appointmentId: string,
): AppointmentRefundCommand | null {
  if (!appointment) {
    return null;
  }
  if (
    appointment.paymentProvider === "MERCADO_PAGO" &&
    appointment.mercadoPagoPaymentId
  ) {
    return {
      provider: "MERCADO_PAGO",
      appointmentId,
      companyId,
      paymentId: appointment.mercadoPagoPaymentId,
    };
  }
  if (
    appointment.paymentProvider === "STRIPE" &&
    appointment.stripePaymentIntentId &&
    appointment.company.stripeAccountId
  ) {
    return {
      provider: "STRIPE",
      appointmentId,
      paymentIntentId: appointment.stripePaymentIntentId,
      stripeAccountId: appointment.company.stripeAccountId,
    };
  }
  return null;
}

export function addBusinessService(companyId: string, input: ServiceInput) {
  return createBusinessService({
    companyId,
    name: input.name,
    description: input.description,
    durationMinutes: input.durationMinutes,
    priceCents: input.price,
  });
}

export function changeServiceActive(
  companyId: string,
  serviceId: string,
  isActive: boolean,
) {
  return setServiceActive(companyId, serviceId, isActive);
}

export async function addBusinessProfessional(
  companyId: string,
  input: ProfessionalInput,
) {
  const company = await findCompanySubscription(companyId);
  if (!company) {
    throw new Error("Empresa não encontrada.");
  }
  if (
    company.subscriptionStatus !== "ACTIVE" &&
    company.subscriptionStatus !== "TRIALING"
  ) {
    throw new BusinessSubscriptionInactiveError();
  }

  const professional = await createBusinessProfessional({
    companyId,
    name: input.name,
    maxProfessionals: businessPlans[company.businessPlan].maxProfessionals,
  });
  if (!professional) {
    throw new BusinessPlanLimitError(
      businessPlans[company.businessPlan].maxProfessionals,
    );
  }
  return professional;
}

export async function saveWorkingHours(companyId: string, input: WorkingHoursInput) {
  const professional = await findProfessionalForCompany(companyId, input.professionalId);
  if (!professional) {
    return false;
  }

  if (input.isClosed) {
    await deleteProfessionalHours(companyId, input.professionalId, input.dayOfWeek);
    return true;
  }

  const toMinutes = (time: string) => {
    return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
  };

  await upsertProfessionalHours({
    companyId,
    professionalId: input.professionalId,
    dayOfWeek: input.dayOfWeek,
    openMinute: toMinutes(input.openTime),
    closeMinute: toMinutes(input.closeTime),
  });
  return true;
}

export function changeProfessionalActive(
  companyId: string,
  professionalId: string,
  isActive: boolean,
) {
  return setProfessionalActive(companyId, professionalId, isActive);
}

export async function cancelBusinessAppointment(
  companyId: string,
  appointmentId: string,
  requestRefund: (
    command: AppointmentRefundCommand,
  ) => Promise<RefundRequestStatus>,
) {
  const appointment = await findBusinessAppointment(companyId, appointmentId);
  if (!appointment || appointment.status !== "CONFIRMED") {
    return false;
  }

  if (appointment.paymentStatus === "PAID") {
    const command = getRefundCommand(appointment, companyId, appointmentId);
    if (!command) {
      throw new Error("O pagamento não possui dados suficientes para estorno.");
    }
    const claimed = await claimAppointmentRefund(companyId, appointmentId);
    if (claimed.count !== 1) {
      return false;
    }

    let refundStatus: "pending" | "succeeded";
    try {
      refundStatus = await requestRefund(command);
    } catch (error) {
      await markAppointmentRefundFailed(companyId, appointmentId);
      throw error;
    }
    if (refundStatus === "succeeded") {
      await markAppointmentRefunded(companyId, appointmentId);
    }
    return true;
  }

  return false;
}

export async function retryBusinessRefund(
  companyId: string,
  appointmentId: string,
  requestRefund: (
    command: AppointmentRefundCommand,
  ) => Promise<RefundRequestStatus>,
) {
  const appointment = await findBusinessRefund(companyId, appointmentId);
  if (!appointment) {
    return false;
  }
  const command = getRefundCommand(appointment, companyId, appointmentId);
  if (!command) {
    return false;
  }

  const claimed = await claimBusinessRefund(companyId, appointmentId);
  if (claimed.count !== 1) {
    return false;
  }

  let refundStatus: "pending" | "succeeded";
  try {
    refundStatus = await requestRefund(command);
  } catch (error) {
    await markAppointmentRefundFailed(companyId, appointmentId);
    throw error;
  }
  if (refundStatus === "succeeded") {
    await markAppointmentRefunded(companyId, appointmentId);
  }

  return true;
}
