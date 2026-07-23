Feature: Servidor HTTP com rotas versionadas e healthcheck
  Scenario: Healthcheck responde
    Given o servidor Express está rodando
    When uma requisição GET é feita para /health
    Then a resposta tem status 200
    And o corpo indica status "ok"

  Scenario: Rotas de domínio são versionadas
    Given o servidor Express está rodando
    When uma requisição é feita para /api/v1/qualquer-coisa
    Then a rota responde dentro do namespace /api/v1
