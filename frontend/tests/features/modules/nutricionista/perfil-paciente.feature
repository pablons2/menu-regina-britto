Feature: Perfil consolidado do paciente
  @pending
  Scenario: Visão consolidada sem navegação extra
    Given que estou no perfil de um paciente
    When a página carrega
    Then vejo, sem sair da página: resumo da pré-consulta, histórico de pesagens e o plano alimentar atual

  @pending
  Scenario: Destaque de formulário ainda não revisado
    Given que um paciente enviou um formulário de pré-consulta ainda não revisado
    When acesso a listagem principal do dashboard
    Then esse paciente aparece com destaque visual de "não revisado"

  @pending
  Scenario: Histórico de planos alimentares consultável
    Given que um paciente já teve mais de um plano alimentar publicado
    When acesso a seção de plano alimentar do perfil dele
    Then vejo o plano atual e consigo consultar as versões anteriores
    And nenhuma versão anterior foi sobrescrita

  @pending
  Scenario: Carregamento independente por seção
    Given que estou no perfil de um paciente
    When uma das seções demora para carregar
    Then as outras seções já aparecem carregadas
    And a tela inteira não fica bloqueada esperando todos os dados

  @pending
  Scenario: Ações rápidas visíveis sem scroll
    Given que estou no perfil de um paciente, em mobile
    When a página carrega
    Then as ações "Nova pesagem", "Editar plano alimentar", "Baixar PDF do plano atual" e "Enviar plano ao paciente" estão visíveis no topo, sem precisar rolar
