import type { DefaultSession } from "next-auth";

/**
 * `role` prepara a sessão para múltiplos módulos futuros (psicólogo,
 * assistente social, ...), mesmo hoje só existindo "nutricionista" — ver
 * docs/arquitetura-modular.md §5.
 */
declare module "next-auth" {
  interface Session {
    user: {
      role: string;
    } & DefaultSession["user"];
  }

  interface User {
    role?: string;
  }
}

declare module "@auth/core/adapters" {
  interface AdapterUser {
    role?: string;
  }
}
