# PR 0 — Fundação do projeto

Módulo: `nutricionista` (mas o conteúdo deste PR é, por definição, o `core/` que qualquer
módulo futuro reaproveita — ver `docs/arquitetura-modular.md`). Cobre os dois projetos:
`frontend/` (Next.js) e `backend/` (Node + Supabase) — ver decisão de stack em
`docs/roadmap-nextjs-bdd.md` §"Decisões de arquitetura".

**Feature:** Como equipe de desenvolvimento, quero uma base de projeto configurada
(Tailwind com os tokens da marca, Axios, autenticação scaffolded, estrutura de pastas
modular, backend Node com Supabase) para construir as features seguintes com consistência
e sem retrabalho quando um módulo novo for criado.

```gherkin
Scenario: Tokens de design aplicados globalmente
  Given o projeto Next.js já scaffolded em frontend/, com Tailwind v4 instalado
  When a aplicação é renderizada
  Then as classes semânticas (surface, brand-burgundy, brand-sage, brand-forest, accent-pink, accent-green) estão disponíveis
  And a fonte Raleway é carregada via next/font sem layout shift

Scenario: Chamada HTTP nunca é feita direto em um componente
  Given um componente que precisa buscar ou enviar dados
  When o desenvolvedor precisa de uma chamada HTTP
  Then ele importa uma função de lib/modules/<modulo>/gateways/* ou lib/core/http
  And nunca importa axios diretamente dentro de app/**/*.tsx

Scenario: Fronteira modular respeitada desde o primeiro arquivo
  Given a convenção de pastas definida em docs/arquitetura-modular.md
  When um novo arquivo de gateway, tipo ou componente é criado
  Then ele é criado em lib/core/** (se genérico) ou lib/modules/nutricionista/** (se específico da profissão)
  And nunca em um caminho "flat" fora dessa convenção

Scenario: Backend acessível a partir do frontend
  Given o backend Node (pasta backend/) rodando localmente com o client Supabase configurado
  When o frontend chama NEXT_PUBLIC_API_URL
  Then recebe resposta de uma rota de healthcheck do backend
  And nenhuma chave de serviço do Supabase (service role) fica exposta no bundle do frontend
```

> **Status (2026-07-22): tasks de código concluídas.** Restam só as duas tasks que
> exigem uma conta/credencial real (criar o projeto no Supabase e configurar o deploy na
> Vercel) — não podem ser feitas por um agente sem acesso a essas contas. Ver nota no
> final da seção "Tasks — Backend". Tailwind v4 deste scaffold é **CSS-first** (não existe
> `tailwind.config.ts`): os tokens semânticos foram implementados via bloco `@theme` em
> `app/globals.css`, não em um arquivo de config — mesma paleta do doc, mecanismo
> diferente porque a v4 mudou a forma de configurar.

**Tasks:**
- [x] Confirmar/ajustar `tailwind.config.ts` com a paleta semântica de
      `docs/design_system.md` §2 (`surface`, `brand.*`, `accent.*`) — Tailwind v4 já está
      instalado no scaffold, não precisa adicionar dependência de UI
      _(feito via `@theme` em `app/globals.css` — v4 não usa `tailwind.config.ts`)_
- [x] Instalar `axios`
- [x] Instalar `next-auth` (Auth.js — confirmar compatibilidade com Next 16 em
      `frontend/node_modules/next/dist/docs/` antes de fixar versão)
      _(instalado `next-auth@5.0.0-beta.32`, único major com suporte a App Router;
      providers configurados no PR 1)_
- [x] Configurar `next/font/google` (Raleway) em `app/layout.tsx`, conforme
      `docs/design_system.md` §3
- [x] Limpar `app/globals.css` para o mínimo (`@tailwind base/components/utilities`),
      conforme `docs/design_system.md` §4
      _(equivalente v4: `@import "tailwindcss"` + bloco `@theme`)_
- [x] Criar `lib/core/design-tokens.ts` espelhando em JS/TS os mesmos hex do
      `tailwind.config.ts` — necessário para contextos sem classes Tailwind (ex.: geração
      de PDF no PR 8)
- [x] Criar `lib/core/http/axios-client.ts` (instância única, baseURL via env,
      interceptors de erro)
- [x] Criar estrutura de pastas conforme `docs/arquitetura-modular.md` §2:
      `app/(public)/`, `app/(nutricionista)/`, `lib/core/`, `lib/modules/nutricionista/`,
      `types/core/`, `types/modules/nutricionista/`, `components/core/`,
      `components/modules/nutricionista/`
- [x] Portar os componentes já desenhados em `docs/design_system.md` §5 (`Button`,
      `Avatar`, `SocialLinks`) para `components/core/`, com tipagem estrita e estados de
      foco acessíveis (já definidos no doc)
- [x] Criar `lib/core/forms/stepper-engine.ts` (motor genérico de formulário em etapas,
      recebe schema como dado — consumido pelo PR 2), estilizado com as mesmas classes
      Tailwind semânticas
      _(motor puro, sem UI — `components/core/Stepper` fica para o PR 2, que é quem
      consome o schema real do formulário)_
- [x] Definir `frontend/.env.example` com `NEXT_PUBLIC_API_URL` (URL do backend),
      `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXTAUTH_SECRET`,
      `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (server-only — usados pelo
      `SupabaseAdapter` do NextAuth no PR 1, nunca prefixados com `NEXT_PUBLIC_`)

**Tasks — Backend (`backend/`):**
- [x] Inicializar projeto Node + TypeScript em `backend/`, com `package.json` próprio
      (repo/deploy separado do `frontend/`, sem build compartilhado)
- [x] Instalar framework HTTP mínimo (Express) e configurar servidor com rotas
      versionadas (`/api/v1/**`) e uma rota de healthcheck
- [x] Instalar `@supabase/supabase-js` e criar client único em
      `backend/src/core/supabase/client.ts`, usando `SUPABASE_SERVICE_ROLE_KEY` —
      nunca exposto ao frontend/navegador
- [x] Criar estrutura de pastas espelhando o mesmo princípio modular do frontend:
      `backend/src/core/` (genérico) vs `backend/src/modules/nutricionista/`
      (específico) — ver `docs/arquitetura-modular.md` §2
- [x] Configurar CORS restrito à origem do frontend
- [x] Definir `backend/.env.example` com `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`,
      `PORT`, `FRONTEND_ORIGIN`
- [ ] **BLOQUEADO — requer ação humana:** Criar o projeto no Supabase (Postgres) e
      documentar como rodar migrations (ex. Supabase CLI) — só a base do projeto, sem
      tabelas de domínio ainda (essas nascem junto com cada PR que as usa: PR 3, PR 2.1,
      PR 8). Precisa da conta Supabase da nutricionista/equipe.
- [ ] **BLOQUEADO — requer ação humana:** Configurar deploy do backend na Vercel (Vercel
      Functions/runtime Node), como projeto separado do `frontend/`. Precisa da conta
      Vercel conectada ao repositório.

**Microtasks:**
- [x] `chore(deps): adiciona axios`
- [x] `feat(theme): ajusta tokens semânticos via @theme em app/globals.css (Tailwind v4)`
- [x] `feat(theme): configura next/font (Raleway) em app/layout.tsx`
- [x] `feat(theme): cria design-tokens.ts espelhando a paleta para uso fora do Tailwind`
- [x] `feat(http): cria cliente axios central em core`
- [x] `chore(structure): cria estrutura modular core/ e modules/nutricionista/`
- [x] `feat(ui): porta Button, Avatar e SocialLinks de design_system.md para components/core`
- [x] `feat(forms): cria motor genérico de stepper em core`
- [x] `chore(backend): inicializa projeto Node + TypeScript em backend/`
- [x] `feat(backend): configura servidor Express com rotas versionadas e healthcheck`
- [x] `feat(backend): cria client único do Supabase em core`
- [x] `chore(backend): cria estrutura modular core/ e modules/nutricionista/ no backend`
- [ ] `chore(backend): configura deploy na Vercel` — bloqueado, ver acima

**Critérios de "pronto":**
- [x] Nenhum import de `axios` fora de `lib/core/http` ou `lib/modules/*/gateways`
      _(verificado por teste automatizado: `tests/specs/core/http-boundaries.spec.ts`)_
- [x] Nenhum arquivo criado fora da convenção `core/` vs `modules/nutricionista/` (em
      nenhum dos dois projetos)
- [x] Classes Tailwind semânticas (`bg-surface`, `text-brand-burgundy`, etc.) renderizam
      com as cores de `docs/design_system.md`
- [x] Nenhuma dependência de biblioteca de componentes de terceiros (MUI, Chakra, etc.)
      foi introduzida — só Tailwind + componentes próprios
- [ ] Backend roda localmente e expõe healthcheck; frontend consegue chamá-lo via
      `NEXT_PUBLIC_API_URL` — **healthcheck local validado** (`backend/tests/specs/core/http-server.spec.ts`,
      `bun run dev` sobe em `:3333`); falta o teste ponta-a-ponta frontend→backend, que só
      faz sentido a partir do PR 3 (gateway), quando o frontend tiver algo real para
      chamar
- [x] `SUPABASE_SERVICE_ROLE_KEY` existe apenas em variáveis server-only (backend e, para
      o `SupabaseAdapter` do NextAuth, no `frontend/`) — nunca em variável `NEXT_PUBLIC_*`

**Próximo passo (para a próxima sessão/contexto):** PR 0 está pronto do lado de código;
o que falta (Supabase + Vercel) é responsabilidade humana. Pode-se seguir direto para o
**PR 1 — Autenticação** (`docs/prs/nutricionista/PR-01-autenticacao.md`), que já tem
`next-auth` instalado como dependência.
