# PR 8 — Construtor de plano alimentar + cálculo + PDF + envio

Módulo: `nutricionista`. Depende do PR 4 (dashboard) e do padrão de gateway validado no
PR 3. Dono sugerido: `meal-plan-builder-agent` (`.claude/agents/meal-plan-builder-agent.md`).

> Numeração herdada de `.claude/rules/RULES-novas-funcionalidades.md` §1 — este PR
> **substitui/expande** o antigo "PR 8" do roadmap original (que era só "flags de
> atenção"). Esse escopo antigo foi renumerado para o backlog como **PR 9** — ver
> `BACKLOG.md`.

Referência de produto: **WebDiet** (usado como vara de medir, não como spec a clonar).

**Feature:** Como nutricionista, quero montar o plano alimentar de um paciente, calcular
automaticamente calorias/macros, gerar um PDF e enviá-lo, para não depender de planilhas
ou documentos manuais soltos.

```gherkin
Feature: Construtor de plano alimentar

  Scenario: Montagem de um plano com múltiplas refeições
    Given que estou no perfil de um paciente
    When crio um novo plano alimentar e adiciono refeições com itens (alimento, quantidade, unidade)
    Then o total de calorias e macros é calculado automaticamente
    And o cálculo não é editável manualmente (é sempre derivado dos itens)

  Scenario: Base de alimentos não definida
    Given que a fonte de dados de composição de alimentos ainda não foi definida com a nutricionista
    When o construtor de plano tenta calcular calorias/macros
    Then o sistema não inventa valores nutricionais
    And a decisão sobre a base de dados é tratada como bloqueador deste PR, não como detalhe a resolver depois

  Scenario: Salvar como modelo reutilizável
    Given que montei um plano alimentar
    When marco a opção "salvar como modelo"
    Then esse modelo fica disponível para reaplicar em outro paciente sem remontar do zero

  Scenario: Geração de PDF
    Given que um plano alimentar está pronto
    When clico em "Gerar PDF"
    Then o backend Node gera o PDF sob demanda, com o tema visual do produto e identificação da profissional
    And o PDF fica disponível para download, sem ser salvo como arquivo em nenhum storage

  Scenario: Envio ao paciente
    Given que o PDF do plano foi gerado
    When clico em "Enviar ao paciente"
    Then um e-mail com o plano (anexo ou link) é enviado ao paciente
    And vejo uma confirmação de envio
    And nada é enviado automaticamente sem essa ação explícita

  Scenario: Reenvio de um plano já enviado
    Given que um plano alimentar já foi enviado anteriormente ao paciente
    When clico em "Reenviar" a partir do registro versionado desse plano
    Then o backend regera o PDF a partir dos dados salvos no Postgres (nunca de um arquivo antigo em cache)
    And o conteúdo do PDF reenviado é idêntico ao que foi originalmente enviado, pois os dados de origem não mudaram

  Scenario: Plano publicado nunca é sobrescrito
    Given que um plano alimentar já foi publicado para um paciente
    When a nutricionista cria uma nova versão
    Then a versão anterior permanece consultável no histórico
    And não é apagada nem sobrescrita
```

**Tasks:**
- [ ] Confirmar com a nutricionista a fonte de dados de composição de alimentos (ex. TACO
      ou base licenciada) — **bloqueador**, não implementar cálculo sem isso definido.
      Quando definida, a base fica persistida no Postgres (Supabase), consumida só pelo
      backend
- [ ] Criar `types/modules/nutricionista/plano-alimentar.ts` (frontend, `PlanoAlimentar`,
      `Refeicao`, `ItemAlimento`, método de prescrição: `alimentos | equivalentes | qualitativo`)
      e o tipo espelho no backend
- [ ] Isolar cálculo em `backend/src/modules/nutricionista/nutricao/calculo.ts`, puro
      (sem I/O), testável com casos conhecidos — **única fonte de verdade**: o editor no
      frontend nunca reimplementa esse cálculo, mesmo para mostrar o total em tempo real
      (o total exibido vem da resposta do backend)
- [ ] Editor de refeições/itens em `app/(nutricionista)/dashboard/pacientes/[id]/plano-alimentar/page.tsx`
- [ ] Suporte a salvar/reaplicar modelo/template favorito
- [ ] `lib/modules/nutricionista/gateways/plano-alimentar.gateway.ts` (frontend) — CRUD +
      disparo de geração/envio de PDF, via API do backend Node
- [ ] Rotas correspondentes em `backend/src/modules/nutricionista/routes/plano-alimentar.routes.ts`
      (CRUD sobre o Postgres/Supabase, sempre por `INSERT` de nova versão — nunca `UPDATE`
      sobre um plano já publicado)
- [ ] `backend/src/modules/nutricionista/pdf/plano-alimentar-pdf.ts` — geração
      **server-side no backend Node**, nunca `window.print()`, geração client-side, nem
      rota do Next.js. Gerado **sob demanda a cada envio/reenvio**, sem persistir o
      arquivo em storage — a fonte de verdade é sempre o registro do plano no Postgres
- [ ] Fluxo de envio por e-mail com confirmação de envio, disparado do backend
      (`backend/src/core/email/`)
- [ ] Versionamento: plano publicado nunca é sobrescrito, sempre gera novo registro histórico

**Microtasks:**
- [ ] `chore(nutricao): define fonte de dados de composição de alimentos` (bloqueador — não seguir sem isso)
- [ ] `feat(plano-alimentar): cria tipos e schema do plano alimentar`
- [ ] `feat(backend): implementa cálculo puro de calorias/macros`
- [ ] `feat(plano-alimentar): implementa editor de refeições e itens`
- [ ] `feat(plano-alimentar): implementa salvar/reaplicar modelo favorito`
- [ ] `feat(backend): implementa rotas de plano alimentar com versionamento no Supabase`
- [ ] `feat(backend): implementa geração de PDF sob demanda no backend`
- [ ] `feat(backend): implementa envio por e-mail com confirmação`
- [ ] `feat(plano-alimentar): implementa versionamento sem sobrescrita`

**Critérios de "pronto"** (herdados de `.claude/agents/meal-plan-builder-agent.md`):
- [ ] Nutricionista monta um plano com múltiplas refeições e itens em poucos minutos
- [ ] Cálculo de calorias/macros bate com valores de referência conhecidos (testes),
      calculado só no backend
- [ ] PDF gerado sob demanda no backend Node, com tema do produto, baixável pela
      nutricionista, sem arquivo persistido em storage
- [ ] Reenvio de um plano já enviado regera o PDF a partir do registro versionado no
      Postgres, nunca de um arquivo em cache
- [ ] Envio por e-mail ao paciente funcional, com confirmação de envio
- [ ] Modelo/template favorito pode ser salvo e reaplicado a outro paciente
- [ ] Nenhum cálculo nutricional "no chute"; nenhuma sugestão automática de dieta sem revisão explícita da nutricionista
