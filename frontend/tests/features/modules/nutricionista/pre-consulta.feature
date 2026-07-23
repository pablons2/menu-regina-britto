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

  @pending
  Scenario: Formulário acessível em viewport mobile
    Given que acesso o formulário por um smartphone
    When navego pelas etapas
    Then todos os campos e botões são utilizáveis sem zoom horizontal
    And o teclado apropriado é exibido para cada tipo de campo
