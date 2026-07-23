Feature: Construtor de plano alimentar
  @pending
  Scenario: Montagem de um plano com múltiplas refeições
    Given que estou no perfil de um paciente
    When crio um novo plano alimentar e adiciono refeições com itens
    Then o total de calorias e macros é calculado automaticamente
    And o cálculo não é editável manualmente

  @pending
  Scenario: Base de alimentos não definida
    Given que a fonte de dados de composição de alimentos ainda não foi definida com a nutricionista
    When o construtor de plano tenta calcular calorias/macros
    Then o sistema não inventa valores nutricionais
    And a decisão sobre a base de dados é tratada como bloqueador deste PR

  @pending
  Scenario: Salvar como modelo reutilizável
    Given que montei um plano alimentar
    When marco a opção "salvar como modelo"
    Then esse modelo fica disponível para reaplicar em outro paciente sem remontar do zero

  @pending
  Scenario: Geração de PDF
    Given que um plano alimentar está pronto
    When clico em "Gerar PDF"
    Then o backend Node gera o PDF sob demanda, com o tema visual do produto
    And o PDF fica disponível para download, sem ser salvo como arquivo em nenhum storage

  @pending
  Scenario: Envio ao paciente
    Given que o PDF do plano foi gerado
    When clico em "Enviar ao paciente"
    Then um e-mail com o plano é enviado ao paciente
    And vejo uma confirmação de envio
    And nada é enviado automaticamente sem essa ação explícita

  @pending
  Scenario: Reenvio de um plano já enviado
    Given que um plano alimentar já foi enviado anteriormente ao paciente
    When clico em "Reenviar" a partir do registro versionado desse plano
    Then o backend regera o PDF a partir dos dados salvos no Postgres
    And o conteúdo do PDF reenviado é idêntico ao original

  @pending
  Scenario: Plano publicado nunca é sobrescrito
    Given que um plano alimentar já foi publicado para um paciente
    When a nutricionista cria uma nova versão
    Then a versão anterior permanece consultável no histórico
    And não é apagada nem sobrescrita
