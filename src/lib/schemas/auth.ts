import { z } from "zod";

const emailSchema = z.string().trim().email("Informe um e-mail válido.");
const passwordSchema = z.string().min(8, "A senha deve ter pelo menos 8 caracteres.");

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const registerSchema = loginSchema.extend({
  name: z.string().trim().min(2, "Informe seu nome."),
  businessName: z.string().trim().min(2, "Informe o nome do negócio."),
  terms: z.literal("on", "É necessário aceitar os termos."),
});
