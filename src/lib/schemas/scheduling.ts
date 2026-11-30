import { z } from "zod";

const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Informe um horário válido.");

export const serviceSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do serviço.").max(120),
  description: z
    .string()
    .trim()
    .max(500)
    .transform((value) => value || null),
  durationMinutes: z.coerce.number().int().min(15).max(480),
  price: z
    .string()
    .trim()
    .regex(/^\d{1,6}(?:[,.]\d{1,2})?$/, "Informe um valor válido.")
    .transform((value) => Math.round(Number(value.replace(",", ".")) * 100))
    .pipe(z.number().int().min(100).max(100_000_000)),
});

export const professionalSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do profissional.").max(120),
});

export const workingHoursSchema = z
  .object({
    professionalId: z.string().min(1),
    dayOfWeek: z.coerce.number().int().min(0).max(6),
    openTime: timeSchema,
    closeTime: timeSchema,
    isClosed: z.boolean(),
  })
  .superRefine((value, context) => {
    if (!value.isClosed && value.openTime >= value.closeTime) {
      context.addIssue({
        code: "custom",
        message: "O fechamento deve ser depois da abertura.",
        path: ["closeTime"],
      });
    }
  });

export const bookingAvailabilitySchema = z.object({
  slug: z.string().min(1).max(160),
  serviceId: z.string().min(1),
  professionalId: z.string().min(1),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((value) => {
      const date = new Date(`${value}T00:00:00.000Z`);
      if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value) {
        return false;
      }

      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      today.setUTCDate(today.getUTCDate() - 1);
      const lastBookableDay = new Date(today);
      lastBookableDay.setUTCDate(lastBookableDay.getUTCDate() + 90);
      return date >= today && date <= lastBookableDay;
    }, "Informe uma data válida."),
});

export const createAppointmentSchema = bookingAvailabilitySchema.extend({
  startsAt: z.string().datetime({ offset: true }),
});

export type SchedulingFormState = {
  fieldErrors?: Partial<
    Record<
      | "name"
      | "description"
      | "durationMinutes"
      | "price"
      | "professionalId"
      | "dayOfWeek"
      | "openTime"
      | "closeTime",
      string
    >
  >;
  message?: string;
};
