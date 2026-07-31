// auth.config.ts
import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  providers: [], 
  pages: { signIn: "/login" },
  callbacks: {
    authorized({ auth, request }) {

      return !!auth?.user;
    },
  },
} satisfies NextAuthConfig;