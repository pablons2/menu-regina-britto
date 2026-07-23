# PR 2 — Formulário de pré-consulta (paciente) — MVP

Módulo: `nutricionista`. Motor de navegação/validação vem de `lib/core/forms/stepper-engine.ts`
(PR 0) — este PR só define o **schema clínico** e as telas de cada etapa.

Baseado na **Fase 1** de `docs/form-plan.md/plano-form.md`: blocos 1 (dados pessoais), 2
(objetivo), 3 (histórico de saúde), 4 (hábitos alimentares), 6 (antropometria — versão
manual; a versão Bluetooth é o PR 2.1), 10 (expectativas + consentimento LGPD) — **sem**
lógica condicional ainda (isso é backlog, ver `BACKLOG.md`).

**Feature:** Como paciente, quero preencher um formulário de pré-consulta em etapas pelo
celular, para que a nutricionista já chegue à consulta com uma visão clínica inicial.

```gherkin
Feature: Formulário de pré-consulta (MVP)

  Scenario: Navegação entre etapas
    Given que abri o link do formulário de pré-consulta
    When preencho os campos obrigatórios da etapa atual
    And clico em "Próximo"
    Then avanço para a próxima etapa
    And a barra de progresso é atualizada

  Scenario: Validação de campo obrigatório
    Given que estou em uma etapa do formulário
    When tento avançar sem preencher um campo obrigatório
    Then vejo uma mensagem de erro no campo
    And permaneço na etapa atual

  Scenario: Envio do formulário completo
    Given que preenchi todas as etapas obrigatórias
    And marquei o consentimento LGPD
    When clico em "Enviar"
    Then vejo uma tela de confirmação de envio
    And recebo um e-mail de confirmação
    And a nutricionista recebe uma notificação de novo formulário

  Scenario: Consentimento obrigatório
    Given que preenchi todo o formulário
    When não marco o checkbox de consentimento LGPD
    Then o botão "Enviar" permanece bloqueado

  Scenario: Formulário acessível em viewport mobile
    Given que acesso o formulário por um smartphone
    When navego pelas etapas
    Then todos os campos e botões são utilizáveis sem zoom horizontal
    And o teclado apropriado é exibido para cada tipo de campo (e-mail, telefone, data)
```

**Tasks:**
- [ ] Definir tipos em `types/modules/nutricionista/pre-consulta.ts` espelhando a
      estrutura de `plano-form.md` §5
- [ ] Definir o schema clínico (blocos 1,2,3,4,6,10) e injetar no `stepper-engine` do core
- [ ] Etapa 1 — Dados pessoais e contato (`<form>` semântico, máscara de telefone, cálculo
      de idade a partir da data de nascimento)
- [ ] Etapa 2 — Objetivo da consulta (multi-seleção + campo livre)
- [ ] Etapa 3 — Histórico de saúde
- [ ] Etapa 4 — Hábitos alimentares
- [ ] Etapa 6 — Antropometria manual (com nota visível de que será remedida na consulta)
- [ ] Etapa final — Expectativas + consentimento LGPD (checkbox obrigatório)
- [ ] Tela de confirmação de envio
- [ ] `lib/modules/nutricionista/gateways/pre-consulta.gateway.ts` com `submit()` e `saveDraft()`
- [ ] Componentes de etapa em `components/modules/nutricionista/pre-consulta/`
- [ ] Testes de validação de cada etapa

**Microtasks:**
- [ ] `feat(pre-consulta): cria tipos e schema de validação`
- [ ] `feat(pre-consulta): injeta schema clínico no stepper engine do core`
- [ ] `feat(pre-consulta): implementa etapa de dados pessoais`
- [ ] `feat(pre-consulta): implementa etapa de objetivo`
- [ ] `feat(pre-consulta): implementa etapa de histórico de saúde`
- [ ] `feat(pre-consulta): implementa etapa de hábitos alimentares`
- [ ] `feat(pre-consulta): implementa etapa de antropometria manual`
- [ ] `feat(pre-consulta): implementa etapa final e consentimento LGPD`
- [ ] `feat(pre-consulta): integra envio via gateway + tela de confirmação`

**Critérios de "pronto":**
- [ ] Etapa de antropometria manual expõe um ponto de extensão claro para o PR 2.1 acoplar
      a opção de balança Bluetooth sem refatorar a etapa
- [ ] Nenhuma etapa importa axios diretamente — só o gateway
- [ ] Formulário utilizável de ponta a ponta em viewport mobile
