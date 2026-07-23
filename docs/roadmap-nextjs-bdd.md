# Roadmap de Reconstrução — Next.js + Tailwind CSS (BDD)

> Este arquivo é o **índice histórico** do roadmap. O conteúdo detalhado (Gherkin, tasks,
> microtasks) foi segregado por PR e por módulo em `docs/prs/`, seguindo a arquitetura
> definida em `docs/arquitetura-modular.md`. Mantido neste caminho porque é referenciado
> por nome em `.claude/rules/RULES-novas-funcionalidades.md`.

## Onde está cada coisa agora

- **Arquitetura modular** (core vs. módulos, convenção de pastas, módulos futuros):
  [`docs/arquitetura-modular.md`](./arquitetura-modular.md)
- **Índice geral de PRs** (todos os módulos): [`docs/prs/README.md`](./prs/README.md)
- **PRs do módulo Nutricionista** (único módulo em desenvolvimento hoje):
  [`docs/prs/nutricionista/README.md`](./prs/nutricionista/README.md)
- **Propósito do site atual** que está sendo reconstruído:
  [`docs/proposito-menu.md`](./proposito-menu.md)
- **Fonte clínica do formulário**: `docs/form-plan.md/plano-form.md`
- **Design tokens da marca e componentes**: [`docs/design_system.md`](./design_system.md)

## Decisões de arquitetura (resumo — detalhes em `arquitetura-modular.md`)

- Next.js 16 (App Router) + React 19, scaffolded em `frontend/`. Antes de codar, consultar
  `frontend/node_modules/next/dist/docs/` (breaking changes, ver `AGENTS.md`).
- UI: Tailwind CSS, seguindo os tokens semânticos (`surface`, `brand-*`, `accent-*`) e os
  componentes (`Button`, `Avatar`, `SocialLinks`, ...) definidos em `docs/design_system.md`.
  Sem biblioteca de componentes de terceiros (MUI foi descartado em favor de Tailwind puro
  em todo o app, não só na landing).
- HTTP: Axios sempre por trás de um gateway por domínio, nunca direto em componente.
- Backend: serviço Node dedicado na pasta `backend/` (repo/monorepo separado do
  `frontend/`, deploy próprio), usando **Supabase** (Postgres) como banco de dados —
  única fonte de verdade dos dados de domínio (pré-consultas, pacientes, antropometria,
  planos alimentares). O frontend nunca acessa o Supabase diretamente para dados
  clínicos — sempre via gateway → API do backend. Detalhes em
  `docs/arquitetura-modular.md` §2 (árvore de pastas do backend).
- Deploy: **Vercel**, `frontend/` e `backend/` como projetos separados (o backend expõe
  rotas HTTP via Vercel Functions/runtime Node). `NEXT_PUBLIC_API_URL` do frontend aponta
  para a URL do backend publicado.
- Autenticação: NextAuth — Google provider + Credentials (e-mail/senha) — só para a área
  da nutricionista; formulário público do paciente não exige login. Usuário/sessão são
  persistidos no Postgres do Supabase via `@auth/supabase-adapter`, configurado dentro do
  próprio `frontend/` (o backend não tem lógica de autenticação própria — só lê/escreve
  dados de domínio já autenticados).
- HTML sempre semântico, layout sempre mobile-first.
- Estrutura de pastas modular (`core/` vs `modules/<profissão>/`) desde o PR 0, mesmo com
  um único módulo (`nutricionista`) implementado agora — aplicada tanto no `frontend/`
  quanto no `backend/`.

## Ordem de execução da primeira entrega

```
PR 0 → PR 1 → PR 2 → PR 2.1 → PR 3 → PR 4 → PR 4.1 → PR 8
```

Ver `docs/prs/nutricionista/README.md` para a tabela completa com links e dependências.
