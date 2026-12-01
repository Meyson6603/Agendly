import NextAuth from "next-auth";
import { cookies } from "next/headers";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { BUSINESS_GOOGLE_LOGIN_COOKIE } from "@/lib/auth/business-google-login";
import { loginSchema } from "@/lib/schemas/auth";
import {
  authenticateAccountUser,
  getGoogleAccount,
  getGoogleBusinessAccount,
} from "@/services/account.service";
import type { UserRole } from "@/generated/prisma/client";

function isUserRole(value: unknown): value is UserRole {
  return value === "ADMIN" || value === "BUSINESS_OWNER" || value === "CUSTOMER";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google,
    Credentials({
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(credentials) {
        const result = loginSchema.safeParse(credentials);
        if (!result.success) {
          return null;
        }

        return authenticateAccountUser(result.data);
      },
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google") {
        return true;
      }

      const email = user.email?.trim().toLowerCase();
      if (!email) {
        return false;
      }

      const cookieStore = await cookies();
      const businessLogin = cookieStore.get(BUSINESS_GOOGLE_LOGIN_COOKIE)?.value === "1";
      if (businessLogin) {
        cookieStore.delete(BUSINESS_GOOGLE_LOGIN_COOKIE);
      }

      const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
      const databaseUser = businessLogin
        ? await getGoogleBusinessAccount(email)
        : await getGoogleAccount(
            email,
            user.name,
            Boolean(adminEmail && email === adminEmail),
          );
      if (!databaseUser) {
        return businessLogin ? "/cadastro?error=business-google-login" : false;
      }

      user.id = databaseUser.id;
      user.name = databaseUser.name;
      user.email = databaseUser.email;
      user.companyId = databaseUser.companyId ?? undefined;
      user.role = databaseUser.role;
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.companyId = user.companyId ?? undefined;
        token.role = user.role;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      if (session.user && typeof token.companyId === "string") {
        session.user.companyId = token.companyId;
      }
      if (session.user && isUserRole(token.role)) {
        session.user.role = token.role;
      }

      return session;
    },
  },
});
