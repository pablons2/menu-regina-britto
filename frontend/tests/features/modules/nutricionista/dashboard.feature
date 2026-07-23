Feature: Dashboard da nutricionista
  @pending
  Scenario: Listagem de formulários recebidos
    Given que estou autenticada como nutricionista
    When acesso o dashboard
    Then vejo uma lista dos formulários recebidos, mais recentes primeiro
    And cada item mostra nome do paciente, data de envio e status

  @pending
  Scenario: Visualização detalhada de um formulário
    Given que estou na lista de formulários
    When clico em um paciente da lista
    Then vejo todas as respostas organizadas pelos mesmos blocos do formulário

  @pending
  Scenario: Dashboard vazio
    Given que estou autenticada como nutricionista
    And ainda não há nenhum formulário recebido
    When acesso o dashboard
    Then vejo uma mensagem indicando que não há formulários ainda, com uma ação sugerida

  @pending
  Scenario: Acesso negado a quem não é a nutricionista
    Given que estou autenticada com uma conta sem permissão de nutricionista
    When tento acessar o dashboard
    Then recebo uma mensagem de acesso negado
