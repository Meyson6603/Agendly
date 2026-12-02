import { getPrismaClient } from "@/lib/prisma";

export function saveMercadoPagoPreference(
  appointmentId: string,
  preference: { id: string; checkoutUrl: string },
) {
  return getPrismaClient().appointment.updateMany({
    where: {
      id: appointmentId,
      paymentProvider: "MERCADO_PAGO",
      status: "PENDING_PAYMENT",
      paymentStatus: "PENDING",
    },
    data: {
      mercadoPagoPreferenceId: preference.id,
      mercadoPagoCheckoutUrl: preference.checkoutUrl,
    },
  });
}
export function confirmMercadoPagoAppointmentPayment(data: {
  appointmentId: string;
  companyId: string;
  paymentId: string;
}) {
  return getPrismaClient().appointment.updateMany({
    where: {
      id: data.appointmentId,
      companyId: data.companyId,
      paymentProvider: "MERCADO_PAGO",
      status: "PENDING_PAYMENT",
      paymentStatus: "PENDING",
    },
    data: {
      status: "CONFIRMED",
      paymentStatus: "PAID",
      mercadoPagoPaymentId: data.paymentId,
    },
  });
}

export function failMercadoPagoAppointmentPayment(
  appointmentId: string,
  companyId: string,
) {
  return getPrismaClient().appointment.updateMany({
    where: {
      id: appointmentId,
      companyId,
      paymentProvider: "MERCADO_PAGO",
      status: "PENDING_PAYMENT",
      paymentStatus: "PENDING",
    },
    data: { status: "CANCELLED", paymentStatus: "FAILED" },
  });
}

export function markMercadoPagoRefundComplete(companyId: string, paymentId: string) {
  return getPrismaClient().appointment.updateMany({
    where: {
      companyId,
      paymentProvider: "MERCADO_PAGO",
      mercadoPagoPaymentId: paymentId,
      status: "CANCELLED",
      paymentStatus: "REFUND_PENDING",
    },
    data: { paymentStatus: "REFUNDED" },
  });
}
