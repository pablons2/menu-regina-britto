import "server-only";
import bcrypt from "bcryptjs";
import type { createSupabaseAdminClient } from "./supabase-admin";

type SupabaseAdminClient = ReturnType<typeof createSupabaseAdminClient>;

/**
 * Verificação do provider de Credentials (e-mail/senha). Consulta a coluna
 * `password_hash` de `next_auth.users` (extensão do schema padrão do
 * @auth/supabase-adapter — ver supabase/migrations/0001_next_auth_schema.sql)
 * e compara com bcrypt. Nunca armazena/compara senha em texto plano.
 *
 * Recebe o client do Supabase por parâmetro (em vez de instanciar aqui) para
 * ser testável sem depender de rede/env reais.
 */
export interface CredentialsInput {
  email?: unknown;
  password?: unknown;
}

export interface AuthorizedUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

interface NextAuthUserRow {
  id: string;
  email: string;
  name: string | null;
  password_hash: string | null;
  role: string | null;
}

export async function verifyCredentials(
  credentials: CredentialsInput,
  client: SupabaseAdminClient,
): Promise<AuthorizedUser | null> {
  const email = typeof credentials.email === "string" ? credentials.email.trim().toLowerCase() : "";
  const password = typeof credentials.password === "string" ? credentials.password : "";

  if (!email || !password) return null;

  const { data, error } = await client
    .from("users")
    .select("id, email, name, password_hash, role")
    .eq("email", email)
    .maybeSingle<NextAuthUserRow>();

  if (error || !data || !data.password_hash) return null;

  const passwordMatches = await bcrypt.compare(password, data.password_hash);
  if (!passwordMatches) return null;

  return {
    id: data.id,
    email: data.email,
    name: data.name,
    role: data.role ?? "nutricionista",
  };
}
