import type { DefaultSession } from "next-auth";
import type { UserRole } from "@/generated/prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      companyId?: string;
      role: UserRole;
    } & DefaultSession["user"];
  }

  interface User {
    companyId?: string;
    role: UserRole;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    companyId?: string;
    role?: UserRole;
  }
}
