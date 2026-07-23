import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { SupabaseAdapter } from "@auth/supabase-adapter";
import { verifyCredentials } from "./credentials";
import { createSupabaseAdminClient } from "./supabase-admin";

/**
 * Configuração central do NextAuth — Google + Credentials, com sessão e
 * usuário persistidos no Postgres do Supabase via SupabaseAdapter (nunca
 * apenas em JWT/memória, ver PR 1 "Critérios de pronto"). `SUPABASE_*` são
 * usadas só aqui e em `supabase-admin.ts`/`credentials.ts` — nunca chegam ao
 * bundle do client.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: SupabaseAdapter({
    url: process.env.SUPABASE_URL ?? "",
    secret: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  }),
  session: { strategy: "database" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    Credentials({
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      authorize: (credentials) => verifyCredentials(credentials, createSupabaseAdminClient()),
    }),
  ],
  callbacks: {
    session({ session, user }) {
      session.user.role = user.role ?? "nutricionista";
      return session;
    },
  },
});
