import { z } from "zod";
import { hasValidCompanySlugFormat, isValidCompanySlug } from "../company-slug-format";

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

export const companySlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(160, "O endereço deve ter no máximo 160 caracteres.")
  .refine(
    (slug) => !slug || hasValidCompanySlugFormat(slug),
    "Use apenas letras, números e hífens.",
  )
  .refine(
    (slug) => !slug || isValidCompanySlug(slug),
    "Este endereço é reservado para uma página do sistema.",
  )
  .transform((slug) => slug || null);

export const companyFormSchema = z.object({
  name: z.string().trim().min(2, "Informe ao menos 2 caracteres.").max(120),
  slug: companySlugSchema,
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
  fieldErrors?: Partial<
    Record<"name" | "slug" | "category" | "contactEmail" | "phone", string>
  >;
  message?: string;
};
