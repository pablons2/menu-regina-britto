import { NextResponse } from "next/server";
import { auth } from "@/lib/core/auth/auth";
import { guardRoute } from "@/lib/core/auth/route-guard";

/**
 * Guard de rotas do módulo nutricionista (checagem otimista via sessão de
 * cookie, ver docs Next.js sobre Proxy). `proxy.ts` é a convenção do Next 16
 * — substitui o antigo `middleware.ts`, ver AGENTS.md.
 */
export default auth((req) => {
  const { redirectTo } = guardRoute({
    pathname: req.nextUrl.pathname,
    hasSession: Boolean(req.auth),
    role: req.auth?.user?.role,
  });

  if (redirectTo) {
    return NextResponse.redirect(new URL(redirectTo, req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\.(?:png|jpg|jpeg|svg|ico)$).*)"],
};
