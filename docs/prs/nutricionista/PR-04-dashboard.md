# PR 4 — Dashboard da nutricionista (listagem + detalhe)

Módulo: `nutricionista`. Escopo inicial do dashboard — o refino em "hub por paciente" é o
PR 4.1.

**Feature:** Como nutricionista, quero ver de forma estruturada as respostas dos
formulários de pré-consulta enviados pelos pacientes, para me preparar antes de cada
consulta.

```gherkin
Feature: Dashboard da nutricionista

  Scenario: Listagem de formulários recebidos
    Given que estou autenticada como nutricionista
    When acesso o dashboard
    Then vejo uma lista dos formulários recebidos, mais recentes primeiro
    And cada item mostra nome do paciente, data de envio e status

  Scenario: Visualização detalhada de um formulário
    Given que estou na lista de formulários
    When clico em um paciente da lista
    Then vejo todas as respostas organizadas pelos mesmos blocos do formulário

  Scenario: Dashboard vazio
    Given que estou autenticada como nutricionista
    And ainda não há nenhum formulário recebido
    When acesso o dashboard
    Then vejo uma mensagem indicando que não há formulários ainda, com uma ação sugerida

  Scenario: Acesso negado a quem não é a nutricionista
    Given que estou autenticada com uma conta sem permissão de nutricionista
    When tento acessar o dashboard
    Then recebo uma mensagem de acesso negado
```

**Tasks:**
- [ ] `app/(nutricionista)/dashboard/page.tsx` — listagem (tabela com Tailwind em desktop,
      lista de cards empilhados em mobile — mobile-first, componentes em
      `components/modules/nutricionista/dashboard/`)
- [ ] `app/(nutricionista)/dashboard/pacientes/[id]/page.tsx` — detalhe do formulário por
      paciente (base do que o PR 4.1 evolui para hub completo)
- [ ] `lib/modules/nutricionista/gateways/paciente.gateway.ts` — `list()`, `getById()`,
      consumindo `GET /api/v1/pacientes` e `GET /api/v1/pacientes/:id` do backend Node
      (dados vindos do Postgres/Supabase)
- [ ] Estado vazio (empty state) com ação sugerida e estado de erro de carregamento com
      retry explícito
- [ ] Checagem de papel/role reaproveitando o middleware do PR 1 (nunca reimplementar
      checagem de sessão localmente)

**Microtasks:**
- [ ] `feat(dashboard): cria listagem de formulários recebidos`
- [ ] `feat(dashboard): cria tela de detalhe do formulário por paciente`
- [ ] `feat(dashboard): adiciona estados vazio e de erro`
- [ ] `feat(dashboard): reforça checagem de role via middleware existente`

**Critérios de "pronto":**
- [ ] Da listagem, a nutricionista chega ao detalhe de um paciente em um clique
- [ ] Estado vazio tem mensagem clara + ação sugerida (não é uma tela em branco)
- [ ] Estado de erro tem retry explícito, nunca falha silenciosa
- [ ] Nenhuma rota nova escapa do middleware de proteção por papel
