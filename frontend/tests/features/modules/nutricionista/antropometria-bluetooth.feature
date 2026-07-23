Feature: Antropometria via balança Bluetooth
  @pending
  Scenario: Navegador sem suporte a Web Bluetooth (ex. Safari/iOS)
    Given que acesso o formulário por um navegador sem suporte à Web Bluetooth API
    When chego na etapa de Antropometria
    Then a opção de conectar balança nem é exibida
    And vou direto para o preenchimento manual, sem mensagem de erro

  @pending
  Scenario: Conexão bem-sucedida
    Given que meu navegador suporta Web Bluetooth
    When clico em "Conectar balança" e autorizo o pareamento
    And a leitura de peso é recebida
    Then vejo o valor lido e posso confirmá-lo antes de avançar
    And posso editar o valor manualmente mesmo após a leitura

  @pending
  Scenario: Timeout ou falha de conexão
    Given que iniciei a tentativa de conexão com a balança
    When a conexão não é concluída em até 15 segundos
    Then vejo a mensagem "Não conseguimos conectar com a balança"
    And o botão "Preencher manualmente" aparece em destaque, não escondido

  @pending
  Scenario: Leitura de bioimpedância disponível
    Given que a balança conectada fornece métricas de bioimpedância
    When a leitura é concluída
    Then gordura corporal, água corporal e massa muscular aparecem como campos opcionais
    And nenhuma dessas métricas é calculada pelo cliente caso a balança não as forneça

  @pending
  Scenario: Permissão de Bluetooth só é pedida por gesto explícito
    Given que estou na etapa de Antropometria
    When o componente é apenas montado na tela (sem clique)
    Then nenhum pedido de permissão de Bluetooth é disparado automaticamente
