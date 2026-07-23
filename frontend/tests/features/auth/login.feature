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
