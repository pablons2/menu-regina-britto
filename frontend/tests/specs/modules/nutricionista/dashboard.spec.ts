import { loadFeature, describeFeature } from "@amiceli/vitest-cucumber"

const feature = await loadFeature('tests/features/modules/nutricionista/dashboard.feature')

describeFeature(feature, ({ BeforeAllScenarios, AfterAllScenarios, BeforeEachScenario, AfterEachScenario, Scenario }) => {
  BeforeAllScenarios(() => {})
  AfterAllScenarios(() => {})
  BeforeEachScenario(() => {})
  AfterEachScenario(() => {})

  Scenario(`Listagem de formulários recebidos`, ({ Given, When, Then, And }) => {
      Given(`que estou autenticada como nutricionista`, () => { })
      When(`acesso o dashboard`, () => { })
      Then(`vejo uma lista dos formulários recebidos, mais recentes primeiro`, () => { })
      And(`cada item mostra nome do paciente, data de envio e status`, () => { })
  })
  Scenario(`Visualização detalhada de um formulário`, ({ Given, When, Then }) => {
      Given(`que estou na lista de formulários`, () => { })
      When(`clico em um paciente da lista`, () => { })
      Then(`vejo todas as respostas organizadas pelos mesmos blocos do formulário`, () => { })
  })
  Scenario(`Dashboard vazio`, ({ Given, When, Then, And }) => {
      Given(`que estou autenticada como nutricionista`, () => { })
      And(`ainda não há nenhum formulário recebido`, () => { })
      When(`acesso o dashboard`, () => { })
      Then(`vejo uma mensagem indicando que não há formulários ainda, com uma ação sugerida`, () => { })
  })
  Scenario(`Acesso negado a quem não é a nutricionista`, ({ Given, When, Then }) => {
      Given(`que estou autenticada com uma conta sem permissão de nutricionista`, () => { })
      When(`tento acessar o dashboard`, () => { })
      Then(`recebo uma mensagem de acesso negado`, () => { })
  })

})