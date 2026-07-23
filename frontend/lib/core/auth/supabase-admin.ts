import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Único ponto do frontend que fala direto com o Supabase — só para
 * usuário/sessão de autenticação (schema `next_auth`), nunca para dado
 * clínico. Usa a service role key, por isso é `server-only`: nunca deve
 * chegar ao bundle do client. Dado clínico segue sempre passando pelo
 * backend Node (`NEXT_PUBLIC_API_URL`), ver
 * .claude/rules/RULES-novas-funcionalidades.md §2.
 */
export function createSupabaseAdminClient() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórias para autenticação (PR 1).",
    );
  }

  return createClient(url, serviceRoleKey, {
    db: { schema: "next_auth" },
    auth: { persistSession: false },
  });
}
