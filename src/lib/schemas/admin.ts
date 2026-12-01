import { z } from "zod";

export const deactivateCompanySchema = z.object({
  companyId: z.string().trim().min(1).max(64),
});
