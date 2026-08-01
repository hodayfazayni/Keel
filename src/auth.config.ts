// auth.config.ts
import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  providers: [], 
  pages: { signIn: "/login" },
  callbacks: {
  authorized({ auth, request }) {
    const publicPaths = ["/", "/login", "/register"];
    const isPublic =
      publicPaths.includes(request.nextUrl.pathname) ||
      request.nextUrl.pathname.startsWith("/invite/");

    if (isPublic) return true;
    return !!auth?.user;
  },
},
} satisfies NextAuthConfig;