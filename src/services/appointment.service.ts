import { Prisma } from "@/generated/prisma/client";
import {
  createAppointmentHold,
  findAvailableSlots,
  findPublicBookingPage,
  findSlotsInTransaction,
} from "@/repositories/appointment.repository";
import { failMercadoPagoAppointmentPayment } from "@/repositories/mercado-pago-appointment.repository";
import { getPrismaClient } from "@/lib/prisma";
import {
  BookingUnavailableError,
  PaymentConfigurationError,
} from "@/lib/domain-errors";
import type {
  bookingAvailabilitySchema,
  createAppointmentSchema,
} from "@/lib/schemas/scheduling";
import type { z } from "zod";
import { createMercadoPagoAppointmentCheckout } from "@/services/mercado-pago-payment.service";
import { isMercadoPagoConfigured } from "@/lib/mercado-pago/config";

type AvailabilityInput = z.infer<typeof bookingAvailabilitySchema>;
type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;

export async function getPublicBookingPage(slug: string) {
  return findPublicBookingPage(slug);
}

export async function getBookingAvailability(input: AvailabilityInput) {
  const company = await findPublicBookingPage(input.slug);
  if (!company) {
    return null;
  }

  return findAvailableSlots({
    companyId: company.id,
    serviceId: input.serviceId,
    professionalId: input.professionalId,
    date: input.date,
  });
}

export async function createAppointmentCheckout(
  input: CreateAppointmentInput,
  customerId: string,
) {
  const company = await findPublicBookingPage(input.slug);
  if (!company || !company.mercadoPagoUserId) {
    throw new BookingUnavailableError();
  }
  if (!isMercadoPagoConfigured()) {
    throw new PaymentConfigurationError();
  }

  const startsAt = new Date(input.startsAt);
  let appointment: { id: string; companyId: string };

  try {
    appointment = await getPrismaClient().$transaction(
      async (transaction) => {
        const availableSlots = await findSlotsInTransaction(transaction, {
          companyId: company.id,
          serviceId: input.serviceId,
          professionalId: input.professionalId,
          date: input.date,
        });
        if (
          !availableSlots?.some(
            (slot) => new Date(slot.startsAt).getTime() === startsAt.getTime(),
          )
        ) {
          throw new BookingUnavailableError();
        }

        const service = await transaction.service.findFirst({
          where: {
            id: input.serviceId,
            companyId: company.id,
            isActive: true,
          },
          select: { durationMinutes: true, priceCents: true },
        });
        if (!service) {
          throw new BookingUnavailableError();
        }

        return createAppointmentHold(transaction, {
          companyId: company.id,
          serviceId: input.serviceId,
          professionalId: input.professionalId,
          customerId,
          startsAt,
          endsAt: new Date(startsAt.getTime() + service.durationMinutes * 60_000),
          priceCents: service.priceCents,
          paymentProvider: "MERCADO_PAGO",
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") {
      throw new BookingUnavailableError();
    }
    throw error;
  }

  try {
    return await createMercadoPagoAppointmentCheckout(appointment.id);
  } catch (error) {
    await failMercadoPagoAppointmentPayment(appointment.id, appointment.companyId);
    throw error;
  }
}
