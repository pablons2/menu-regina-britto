import { loadFeature, describeFeature } from "@amiceli/vitest-cucumber"

const feature = await loadFeature('tests/features/modules/nutricionista/gateway-pre-consulta.feature')

describeFeature(feature, ({ BeforeAllScenarios, AfterAllScenarios, BeforeEachScenario, AfterEachScenario, Scenario }) => {
  BeforeAllScenarios(() => {})
  AfterAllScenarios(() => {})
  BeforeEachScenario(() => {})
  AfterEachScenario(() => {})

  Scenario(`Envio bem-sucedido`, ({ Given, When, Then, And }) => {
      Given(`que o paciente concluiu o formulário`, () => { })
      When(`o gateway envia o payload para a API`, () => { })
      Then(`a API retorna 201 com o id do registro`, () => { })
      And(`o status do registro é "enviado"`, () => { })
  })
  Scenario(`Falha de rede no envio`, ({ Given, When, Then, And }) => {
      Given(`que o paciente concluiu o formulário`, () => { })
      When(`a chamada à API falha por problema de rede`, () => { })
      Then(`o formulário exibe uma mensagem de erro amigável`, () => { })
      And(`os dados preenchidos não são perdidos`, () => { })
  })

})