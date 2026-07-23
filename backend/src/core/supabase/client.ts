import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

/**
 * Client único do Supabase, usando a service role key. Nunca importar este
 * módulo a partir de código que roda no navegador — é server-only por design
 * (o projeto backend/ inteiro só roda no Node). Ver
 * .claude/rules/RULES-novas-funcionalidades.md §2.
 */
const supabaseUrl = process.env.SUPABASE_URL ?? "";
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);
