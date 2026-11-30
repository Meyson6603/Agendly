import { z } from "zod";

export const companyCategoryValues = [
  "BARBERSHOP",
  "BEAUTY_SALON",
  "NAIL_STUDIO",
  "ESTHETICS",
  "OTHER",
] as const;

export type CompanyCategoryValue = (typeof companyCategoryValues)[number];

export const companyCategories: ReadonlyArray<{
  value: CompanyCategoryValue;
  label: string;
}> = [
  { value: "BARBERSHOP", label: "Barbearia" },
  { value: "BEAUTY_SALON", label: "Salão de beleza" },
  { value: "NAIL_STUDIO", label: "Estúdio de unhas" },
  { value: "ESTHETICS", label: "Estética" },
  { value: "OTHER", label: "Outro" },
];

export const companyCategoryLabels: Record<CompanyCategoryValue, string> = {
  BARBERSHOP: "Barbearia",
  BEAUTY_SALON: "Salão de beleza",
  NAIL_STUDIO: "Estúdio de unhas",
  ESTHETICS: "Estética",
  OTHER: "Outro",
};

export const companyStatuses = {
  ACTIVE: "Ativa",
  INACTIVE: "Inativa",
} as const;

export const companyFormSchema = z.object({
  name: z.string().trim().min(2, "Informe ao menos 2 caracteres.").max(120),
  category: z.enum(companyCategoryValues),
  contactEmail: z
    .string()
    .trim()
    .email("Informe um e-mail válido.")
    .max(254)
    .transform((email) => email.toLowerCase()),
  phone: z
    .string()
    .trim()
    .max(30, "O telefone deve ter no máximo 30 caracteres.")
    .transform((phone) => (phone.length > 0 ? phone : null)),
});

export type CompanyFormInput = z.infer<typeof companyFormSchema>;
export type CompanyFormState = {
  fieldErrors?: Partial<Record<"name" | "category" | "contactEmail" | "phone", string>>;
  message?: string;
};
