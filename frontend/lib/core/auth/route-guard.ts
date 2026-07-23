/**
 * Lógica pura de proteção de rotas, sem dependência do runtime do Next.js —
 * consumida pelo proxy.ts (ex-middleware.ts, ver AGENTS.md sobre a troca de
 * convenção no Next 16) para decidir redirecionamentos. Mantida separada para
 * ser testável sem precisar simular NextRequest/NextResponse.
 */

const AUTH_ROUTE = "/login";

/**
 * Rota protegida -> role exigida. Cada módulo registra seu prefixo aqui
 * (nunca hardcoded dentro de guardRoute) — é assim que a checagem fica
 * reaproveitável quando um módulo `psicologo`/`assistente-social` existir,
 * ver docs/arquitetura-modular.md §5 e PR 1 "Critérios de pronto".
 */
const PROTECTED_ROUTES: Record<string, string> = {
  "/dashboard": "nutricionista",
};

export interface RouteGuardInput {
  pathname: string;
  hasSession: boolean;
  role?: string | null;
}

export interface RouteGuardResult {
  redirectTo: string | null;
}

function requiredRoleFor(pathname: string): string | null {
  const match = Object.entries(PROTECTED_ROUTES).find(
    ([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  return match ? match[1] : null;
}

export function guardRoute({ pathname, hasSession, role }: RouteGuardInput): RouteGuardResult {
  const requiredRole = requiredRoleFor(pathname);
  if (!requiredRole) return { redirectTo: null };

  if (!hasSession) return { redirectTo: AUTH_ROUTE };
  if (role && role !== requiredRole) return { redirectTo: AUTH_ROUTE };

  return { redirectTo: null };
}
