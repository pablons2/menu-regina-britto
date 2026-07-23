Feature: Gateway/integração do formulário com o backend
  @pending
  Scenario: Envio bem-sucedido
    Given que o paciente concluiu o formulário
    When o gateway envia o payload para a API
    Then a API retorna 201 com o id do registro
    And o status do registro é "enviado"

  @pending
  Scenario: Falha de rede no envio
    Given que o paciente concluiu o formulário
    When a chamada à API falha por problema de rede
    Then o formulário exibe uma mensagem de erro amigável
    And os dados preenchidos não são perdidos
