export type AppointmentRefundCommand =
  | {
      provider: "STRIPE";
      appointmentId: string;
      paymentIntentId: string;
      stripeAccountId: string;
    }
  | {
      provider: "MERCADO_PAGO";
      appointmentId: string;
      companyId: string;
      paymentId: string;
    };

export type RefundRequestStatus = "pending" | "succeeded";
