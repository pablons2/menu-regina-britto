# Arquitetura Modular — Sistema Multi-Profissional

> Decisão de arquitetura: o sistema é desenhado desde já como um **monólito modular**,
> preparado para atender múltiplos tipos de profissional de saúde/atendimento no futuro
> (nutricionista, psicólogo, assistente social, ...), mesmo que **o escopo atual seja
> exclusivo para a nutricionista**. Nenhum código de outro módulo é criado agora — apenas
> a fronteira estrutural, para que adicionar um módulo novo no futuro seja extensão, não
> refatoração.
>
> Complementa `docs/proposito-menu.md`, `docs/roadmap-nextjs-bdd.md`,
> `docs/prs/nutricionista/**` e `.claude/rules/RULES-novas-funcionalidades.md`.

---

## 1. Princípios

1. **Módulo = profissão, não feature.** Um módulo agrupa as regras clínicas, telas e
   dados de um tipo de profissional (ex.: `nutricionista`). Balança Bluetooth, plano
   alimentar e dashboard **não são módulos separados** — são partes do módulo
   `nutricionista`, porque só fazem sentido nas regras dela.
2. **Core é genérico, módulo é específico.** Tudo que não depende de regra clínica
   (autenticação, cliente HTTP, tema visual, componentes de UI genéricos, motor de
   formulário em etapas) vive em `core/` e é reaproveitado por todos os módulos. Tudo que
   depende de conhecimento de domínio (o que perguntar num formulário de pré-consulta de
   nutrição vs. de psicologia, como se calcula uma métrica clínica, como é o PDF gerado)
   vive dentro do módulo.
3. **Um módulo nunca importa de dentro de outro módulo.** Se dois módulos precisarem
   compartilhar algo, esse algo sobe para `core/`, nunca é importado cruzado
   (`modules/psicologo` nunca importa de `modules/nutricionista`).
4. **O sistema deve ser robusto e facilitador do trabalho do profissional antes de ser
   "completo".** Cada tela nova de um módulo precisa de estado vazio, estado de erro e
   fallback definidos — não é opcional, é critério de "pronto" (já formalizado em
   `.claude/rules/RULES-novas-funcionalidades.md` §7 e nos três agentes de domínio).
5. **Nenhum módulo novo é criado até ter demanda real.** Hoje só existe `nutricionista`.
   `psicologo` e `assistente-social` aparecem nesta documentação apenas como prova de que
   a fronteira estrutural aguenta a extensão — não como código ou pasta vazia especulativa.

---

## 2. Convenção de pastas (a ser criada a partir do PR 0)

A convenção `core/` vs `modules/<profissão>/` se aplica **nos dois projetos** —
`frontend/` (Next.js, Vercel) e `backend/` (Node, Vercel, Supabase como banco). São dois
deploys/repos separados, não um monorepo com build compartilhado; cada um tem sua própria
árvore `core/`/`modules/`.

```
frontend/
├── app/
│   ├── (public)/
│   │   └── login/page.tsx                     # tela de login (core, serve qualquer módulo)
│   └── (nutricionista)/                        # route group do módulo — protegido por auth + role
│       ├── pre-consulta/page.tsx               # formulário público do módulo (sem login)
│       └── dashboard/
│           ├── page.tsx                        # listagem (home do dashboard)
│           └── pacientes/[id]/
│               ├── page.tsx                    # perfil consolidado do paciente (PR 4.1)
│               └── plano-alimentar/page.tsx    # editor de plano (PR 8)
│
├── lib/
│   ├── core/
│   │   ├── http/axios-client.ts                # instância única de axios, baseURL = URL do backend (PR 0)
│   │   ├── auth/                                # NextAuth: Google + Credentials + SupabaseAdapter (PR 1) — único ponto do frontend que fala direto com o Supabase (Postgres de usuário/sessão), nunca dado clínico
│   │   ├── design-tokens.ts                     # cores da marca em JS/TS, espelha tailwind.config.ts (uso em contextos sem classes Tailwind)
│   │   └── forms/stepper-engine.ts              # motor genérico de formulário em etapas
│   └── modules/
│       └── nutricionista/
│           ├── gateways/
│           │   ├── paciente.gateway.ts          # chama a API do backend (Node), nunca o Supabase direto
│           │   ├── pre-consulta.gateway.ts
│           │   ├── antropometria.gateway.ts
│           │   └── plano-alimentar.gateway.ts   # dispara geração/envio de PDF via API do backend — o PDF em si é gerado e enviado no backend, não aqui
│           └── bluetooth/scale-adapter.ts       # dono: bluetooth-scale-agent (só client-side, Web Bluetooth não existe no backend)
│
├── types/
│   ├── core/
│   └── modules/
│       └── nutricionista/
│           ├── pre-consulta.ts
│           ├── antropometria.ts
│           └── plano-alimentar.ts
│
└── components/
    ├── core/                                    # Button, EmptyState, ErrorState, Stepper UI...
    └── modules/
        └── nutricionista/
            ├── pre-consulta/
            └── dashboard/

backend/
├── src/
│   ├── core/
│   │   ├── http/server.ts                       # setup do servidor Node (rotas versionadas, ex. /api/v1/**), CORS restrito à origem do frontend
│   │   ├── supabase/client.ts                   # client único do Supabase (service role key, nunca exposta ao frontend/navegador)
│   │   └── email/                               # envio de e-mail transacional (usado pelo plano alimentar)
│   └── modules/
│       └── nutricionista/
│           ├── routes/
│           │   ├── pre-consultas.routes.ts
│           │   ├── pacientes.routes.ts
│           │   ├── antropometria.routes.ts
│           │   └── plano-alimentar.routes.ts
│           ├── pdf/plano-alimentar-pdf.ts       # dono: meal-plan-builder-agent — gera o PDF sob demanda a cada envio/reenvio, nunca persiste o arquivo (fonte de verdade é o registro do plano no Postgres)
│           └── nutricao/calculo.ts              # dono: meal-plan-builder-agent — cálculo puro de calorias/macros, única fonte de verdade (o editor no frontend nunca recalcula localmente)
```

Regra prática: **antes de criar um arquivo, pergunte "isso depende de saber o que é uma
consulta de nutrição?"** Se sim → `modules/nutricionista/` (no projeto certo — frontend
para UI/gateway, backend para persistência/regra de servidor). Se não (ex.: um botão, o
cliente axios, o client do Supabase) → `core/` do projeto correspondente.

Nota: `pdf/plano-alimentar-pdf.ts` e `nutricao/calculo.ts` vivem **só no backend** — antes
da definição do backend Node, esses caminhos estavam desenhados dentro de
`frontend/lib/modules/nutricionista/`; a regra de "geração de PDF sempre server-side"
(`.claude/rules/RULES-novas-funcionalidades.md` §4) e a de "nenhum cálculo nutricional
inventado" (§3) continuam valendo, só o servidor que as cumpre mudou de "uma rota
serverless do Next.js" para "o serviço `backend/`".

---

## 3. Como isso se encaixa no que já existe em `.claude/`

Os três agentes já criados (`bluetooth-scale-agent`, `meal-plan-builder-agent`,
`admin-dashboard-agent`) e a `RULES-novas-funcionalidades.md` foram escritos **antes**
desta convenção modular, com caminhos "flat" (ex. `lib/gateways/paciente.gateway.ts`,
`app/dashboard/**`). Como nenhum código ainda existe nesses caminhos (projeto ainda não
saiu do PR 0), a adoção da convenção modular não é uma migração — é a definição do
caminho final antes do primeiro commit de cada arquivo.

| Caminho citado nos agentes/rules (flat) | Caminho final (modular) |
|---|---|
| `app/dashboard/**` | `app/(nutricionista)/dashboard/**` |
| `lib/gateways/paciente.gateway.ts` | `lib/modules/nutricionista/gateways/paciente.gateway.ts` |
| `lib/gateways/antropometria.gateway.ts` | `lib/modules/nutricionista/gateways/antropometria.gateway.ts` |
| `lib/gateways/plano-alimentar.gateway.ts` | `lib/modules/nutricionista/gateways/plano-alimentar.gateway.ts` |
| `lib/bluetooth/scale-adapter.ts` | `lib/modules/nutricionista/bluetooth/scale-adapter.ts` (frontend) |
| `lib/pdf/plano-alimentar-pdf.ts` | `backend/src/modules/nutricionista/pdf/plano-alimentar-pdf.ts` (backend — decisão posterior: PDF é gerado no serviço Node, não no Next.js) |
| `lib/nutricao/calculo.ts` | `backend/src/modules/nutricionista/nutricao/calculo.ts` (backend — mesma decisão) |
| `app/dashboard/pacientes/[id]/plano-alimentar/**` | `app/(nutricionista)/dashboard/pacientes/[id]/plano-alimentar/**` |
| `components/pre-consulta/Antropometria*` | `components/modules/nutricionista/pre-consulta/Antropometria*` |

Os três arquivos de agente (`.claude/agents/*.md`) e a regra (`.claude/rules/RULES-novas-funcionalidades.md`)
foram atualizados nesta mesma mudança para citar os caminhos modulares acima, para que os
triggers "acionar PROATIVAMENTE ao trabalhar em `...`" continuem batendo com o código real
quando ele for escrito. Nenhuma responsabilidade, regra clínica ou critério de "pronto"
desses documentos foi alterado — só o prefixo de caminho.

---

## 4. Papel do formulário em etapas (`stepper-engine`)

Ponto de maior alavancagem para o futuro multi-módulo: o **motor** de formulário em
etapas (navegação, barra de progresso, validação por etapa, salvar rascunho) é genérico e
vive em `lib/core/forms/stepper-engine.ts` + `components/core/Stepper`. Ele recebe uma
**definição de schema** (lista de blocos, campos, validações, lógica condicional) como
dado, não como código hardcoded.

O módulo `nutricionista` define seu próprio schema clínico (os 10 blocos de
`docs/form-plan.md/plano-form.md`) e injeta no motor genérico. Quando um módulo
`psicologo` existir, ele define seu próprio schema clínico (perguntas completamente
diferentes) e reaproveita o mesmo motor — sem reescrever navegação de stepper, validação
ou lógica de salvar rascunho.

Esse é o principal ganho de robustez desta arquitetura: **a complexidade de UX de
formulário longo é resolvida uma vez só**, e cada módulo só cuida do que sabe de verdade
(a regra clínica da profissão).

---

## 5. Módulos futuros (não implementar agora — só a fronteira precisa aguentar)

| Módulo futuro | O que mudaria | O que NÃO muda |
|---|---|---|
| `psicologo` | Schema do formulário de pré-consulta, regras/flags clínicas próprias, tela de dashboard própria (`app/(psicologo)/dashboard`) | `core/` inteiro (auth, tema, http, stepper engine, componentes base) |
| `assistente-social` | Idem acima, com seu próprio domínio de dados (ex. situação socioeconômica em vez de antropometria) | Idem acima |

Critério para abrir o primeiro PR de um módulo novo, quando chegar a hora: nenhum código
do `core/` deveria precisar mudar de forma incompatível — se precisar, é sinal de que algo
que foi colocado em `core/` na verdade era específico do módulo `nutricionista` e precisa
"descer" para dentro dele antes.

---

## 6. Onde ficam as tasks concretas

Este documento define a fronteira. As tasks e microtasks de implementação, em BDD, ficam
em `docs/prs/nutricionista/` (ver `docs/prs/README.md` para a convenção de numeração).
