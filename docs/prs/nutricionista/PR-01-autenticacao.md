# PR 1 — Autenticação (Google + credenciais simples)

Módulo: `core` (login serve qualquer módulo futuro) com checagem de role específica do
módulo `nutricionista` na primeira entrega.

**Feature:** Como nutricionista, quero entrar no sistema com minha conta Google ou com
e-mail/senha, para acessar minha área restrita (dashboard) com segurança.

```gherkin
Feature: Autenticação da nutricionista

  Scenario: Login com Google
    Given que estou na tela de login
    When clico em "Entrar com Google"
    And autorizo o acesso na tela do Google
    Then sou redirecionada para o dashboard
    And minha sessão fica registrada

  Scenario: Login com e-mail e senha
    Given que estou na tela de login
    And já possuo uma conta com e-mail e senha cadastrados
    When preencho e-mail e senha corretos
    And clico em "Entrar"
    Then sou redirecionada para o dashboard

  Scenario: Tentativa de acesso ao dashboard sem login
    Given que não estou autenticada
    When acesso diretamente a URL do dashboard do módulo nutricionista
    Then sou redirecionada para a tela de login

  Scenario: Formulário público não exige login
    Given que sou uma paciente sem conta no sistema
    When acesso o link do formulário de pré-consulta
    Then consigo preencher e enviar sem precisar criar conta
```

> **Status (2026-07-22): tasks de código concluídas.** `next build` passa com env de
> placeholder; a migration SQL (`frontend/supabase/migrations/0001_next_auth_schema.sql`)
> ainda não foi rodada contra um projeto real (mesmo bloqueio humano do PR 0: Supabase
> ainda não provisionado). Sem isso, login por Google/credenciais não funciona em
> produção — só a estrutura de código está pronta. Ver comentário no topo da migration
> para os 3 passos manuais (rodar migration, expor schema `next_auth` na API do Supabase,
> criar a conta da nutricionista com `password_hash` em bcrypt).

**Tasks:**
- [x] Configurar NextAuth com Google provider (`GOOGLE_CLIENT_ID`/`SECRET`) em `lib/core/auth/`
- [x] Configurar Credentials provider (autenticação simples e-mail/senha) em `lib/core/auth/`
- [x] Configurar `@auth/supabase-adapter` no NextAuth para persistir usuários e sessões
      no Postgres do Supabase — o `frontend/` conecta ao Supabase diretamente só para
      esse propósito (via `SUPABASE_SERVICE_ROLE_KEY` server-only, nunca exposta ao
      client); dado clínico continua passando sempre pelo backend Node, nunca por aqui
      _(schema `next_auth` extendido com `password_hash`/`role` —
      `supabase/migrations/0001_next_auth_schema.sql`, ainda não aplicado)_
- [x] Criar tela `app/(public)/login/page.tsx` (semântica: `<form>`, `<label>`)
- [x] Middleware/guard para proteger rotas de `app/(nutricionista)/dashboard/**`
      _(Next 16 renomeou `middleware.ts` para `proxy.ts` — ver `frontend/proxy.ts`)_
- [x] Modelo de sessão inclui `role` (preparado para múltiplos módulos no futuro, mesmo
      que hoje só exista `nutricionista`)
- [x] Página/estado de sessão expirada e erro de login
      _(mapa de mensagens por código de erro do NextAuth em `app/(public)/login/page.tsx`,
      incluindo `SessionRequired`)_

**Microtasks:**
- [x] `feat(auth): configura NextAuth com provider Google`
- [x] `feat(auth): configura provider de credenciais`
- [x] `feat(auth): configura SupabaseAdapter para persistir usuário/sessão no Postgres`
- [x] `feat(auth): cria tela de login mobile-first com Tailwind e componentes de components/core`
- [x] `feat(auth): adiciona middleware de proteção de rotas do dashboard do módulo nutricionista`

**Critérios de "pronto":**
- [x] Acesso direto à URL do dashboard sem sessão redireciona para login
- [x] Formulário público (`/pre-consulta`) acessível sem login
- [x] Checagem de role reaproveitável por um middleware genérico, não hardcoded só para "nutricionista" no core
      _(`lib/core/auth/route-guard.ts`: mapa `prefixo -> role exigida`, `/dashboard` é só a
      primeira entrada)_
- [x] Usuário e sessão persistidos no Postgres do Supabase via `SupabaseAdapter`, não
      apenas em JWT/memória
      _(`session: { strategy: "database" }` em `lib/core/auth/auth.ts`)_
- [x] `SUPABASE_SERVICE_ROLE_KEY` usada pelo adapter nunca é exposta ao bundle client
      _(só em `lib/core/auth/auth.ts`, `supabase-admin.ts`, `credentials.ts` — todos
      `server-only` ou já fora do client bundle por natureza do NextAuth)_
