import { z } from "zod";
import { companyCategoryValues } from "./company";

const emailSchema = z
  .string()
  .trim()
  .email("Informe um e-mail válido.")
  .max(254)
  .transform((email) => email.toLowerCase());
const passwordSchema = z
  .string()
  .min(8, "A senha deve ter pelo menos 8 caracteres.")
  .max(128, "A senha deve ter no máximo 128 caracteres.");

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const registerSchema = loginSchema.extend({
  name: z.string().trim().min(2, "Informe seu nome.").max(120),
  businessName: z.string().trim().min(2, "Informe o nome do negócio.").max(120),
  category: z.enum(companyCategoryValues),
  terms: z.literal("on", "É necessário aceitar os termos."),
});

export const customerRegisterSchema = loginSchema.extend({
  name: z.string().trim().min(2, "Informe seu nome.").max(120),
  terms: z.literal("on", "É necessário aceitar os termos."),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CustomerRegisterInput = z.infer<typeof customerRegisterSchema>;
export type AuthFormField =
  "name" | "businessName" | "category" | "email" | "password" | "terms";

export type AuthFormState = {
  fieldErrors?: Partial<Record<AuthFormField, string>>;
  message?: string;
};
