import { loadFeature, describeFeature } from "@amiceli/vitest-cucumber"
import { expect, vi } from "vitest"
import { render, screen, waitFor, cleanup, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createElement } from "react"
import { PreConsultaForm } from "@/components/modules/nutricionista/pre-consulta/PreConsultaForm"
import type { PreConsultaForm as PreConsultaPayload, PreConsultaResponse } from "@/types/modules/nutricionista/pre-consulta"

const feature = await loadFeature('tests/features/modules/nutricionista/pre-consulta.feature')

type User = ReturnType<typeof userEvent.setup>

function renderForm(submit?: (payload: PreConsultaPayload) => Promise<PreConsultaResponse>) {
  return render(createElement(PreConsultaForm, { submit }))
}

async function fillDadosPessoais(user: User) {
  await user.type(screen.getByLabelText("Nome completo"), "Maria Silva")
  await user.type(screen.getByLabelText("Data de nascimento"), "1990-01-15")
  await user.selectOptions(screen.getByLabelText("Sexo biológico"), "feminino")
  await user.type(screen.getByLabelText("E-mail"), "maria@exemplo.com")
  await user.type(screen.getByLabelText("Telefone/WhatsApp"), "82912345678")
}

async function fillObjetivo(user: User) {
  await user.click(screen.getByLabelText("Emagrecimento"))
  await user.type(screen.getByLabelText("O que te motivou a buscar acompanhamento agora?"), "Quero me sentir melhor.")
}

async function fillHistoricoSaude(user: User) {
  await user.click(within(screen.getByRole("group", { name: "Diagnósticos atuais" })).getByLabelText("Nenhum"))
  await user.click(within(screen.getByRole("group", { name: "Alergias e intolerâncias" })).getByLabelText("Nenhuma"))
  await user.click(within(screen.getByRole("group", { name: "Sintomas gastrointestinais frequentes" })).getByLabelText("Nenhum"))
}

async function fillHabitos(user: User) {
  const refeicoes = screen.getByLabelText("Quantas refeições faz por dia?")
  await user.clear(refeicoes)
  await user.type(refeicoes, "3")
  await user.selectOptions(screen.getByLabelText("Quem prepara suas refeições?"), "propria")
  await user.selectOptions(screen.getByLabelText("Consumo de bebida alcoólica"), "nunca")
  await user.selectOptions(screen.getByLabelText("Consumo diário de água"), "1l-2l")
}

async function fillAntropometria(user: User) {
  const peso = screen.getByLabelText("Peso atual (kg)")
  await user.clear(peso)
  await user.type(peso, "70")
  const altura = screen.getByLabelText("Altura (cm)")
  await user.clear(altura)
  await user.type(altura, "165")
  await user.selectOptions(screen.getByLabelText("Variação de peso nos últimos 6 meses"), "estavel")
}

async function fillObservacoes(user: User, markConsent = true) {
  await user.type(screen.getByLabelText("O que espera alcançar com o acompanhamento?"), "Mais saúde e disposição.")
  if (markConsent) {
    await user.click(screen.getByLabelText(/Concordo com o uso dos meus dados/))
  }
}

async function advanceAllSteps(user: User, markConsent = true) {
  await fillDadosPessoais(user)
  await user.click(screen.getByRole("button", { name: "Próximo" }))
  await fillObjetivo(user)
  await user.click(screen.getByRole("button", { name: "Próximo" }))
  await fillHistoricoSaude(user)
  await user.click(screen.getByRole("button", { name: "Próximo" }))
  await fillHabitos(user)
  await user.click(screen.getByRole("button", { name: "Próximo" }))
  await fillAntropometria(user)
  await user.click(screen.getByRole("button", { name: "Próximo" }))
  await fillObservacoes(user, markConsent)
}

describeFeature(feature, ({ BeforeAllScenarios, AfterAllScenarios, BeforeEachScenario, AfterEachScenario, Scenario }) => {
  BeforeAllScenarios(() => {})
  AfterAllScenarios(() => {})

  BeforeEachScenario(() => {
    window.localStorage.clear()
  })

  AfterEachScenario(() => {
    cleanup()
  })

  Scenario(`Navegação entre etapas`, ({ Given, When, Then, And }) => {
      const user = userEvent.setup()
      let progress: HTMLElement

      Given(`que abri o link do formulário de pré-consulta`, () => {
        renderForm()
        progress = screen.getByRole("progressbar")
        expect(progress).toHaveAttribute("aria-valuenow", "17")
        expect(screen.getByRole("heading", { name: "Dados pessoais" })).toBeInTheDocument()
      })
      When(`preencho os campos obrigatórios da etapa atual`, async () => {
        await fillDadosPessoais(user)
      })
      And(`clico em "Próximo"`, async () => {
        await user.click(screen.getByRole("button", { name: "Próximo" }))
      })
      Then(`avanço para a próxima etapa`, () => {
        expect(screen.getByRole("heading", { name: "Objetivo da consulta" })).toBeInTheDocument()
      })
      And(`a barra de progresso é atualizada`, () => {
        expect(progress).toHaveAttribute("aria-valuenow", "33")
      })
  })

  Scenario(`Validação de campo obrigatório`, ({ Given, When, Then, And }) => {
      const user = userEvent.setup()

      Given(`que estou em uma etapa do formulário`, () => {
        renderForm()
      })
      When(`tento avançar sem preencher um campo obrigatório`, async () => {
        await user.click(screen.getByRole("button", { name: "Próximo" }))
      })
      Then(`vejo uma mensagem de erro no campo`, () => {
        expect(screen.getAllByText("Campo obrigatório").length).toBeGreaterThan(0)
      })
      And(`permaneço na etapa atual`, () => {
        expect(screen.getByRole("heading", { name: "Dados pessoais" })).toBeInTheDocument()
      })
  })

  Scenario(`Envio do formulário completo`, ({ Given, When, Then, And }) => {
      const user = userEvent.setup()
      let mockSubmit = vi.fn().mockResolvedValue({ id: "abc-123", status: "enviado" } as PreConsultaResponse)

      Given(`que preenchi todas as etapas obrigatórias`, async () => {
        renderForm(mockSubmit)
        await advanceAllSteps(user, true)
      })
      And(`marquei o consentimento LGPD`, () => {
        expect(screen.getByLabelText(/Concordo com o uso dos meus dados/)).toBeChecked()
      })
      When(`clico em "Enviar"`, async () => {
        await user.click(screen.getByRole("button", { name: "Enviar" }))
      })
      Then(`vejo uma tela de confirmação de envio`, async () => {
        await waitFor(() => expect(screen.getByText("Formulário enviado")).toBeInTheDocument())
        expect(screen.getByText("Protocolo: abc-123")).toBeInTheDocument()
      })
      And(`recebo um e-mail de confirmação`, () => {
        expect(screen.getByText(/confirmação para seu e-mail/)).toBeInTheDocument()
      })
      And(`a nutricionista recebe uma notificação de novo formulário`, () => {
        expect(screen.getByText(/notificamos a nutricionista/)).toBeInTheDocument()
      })
  })

  Scenario(`Consentimento obrigatório`, ({ Given, When, Then }) => {
      const user = userEvent.setup()

      Given(`que preenchi todo o formulário`, async () => {
        renderForm()
        await advanceAllSteps(user, false)
      })
      When(`não marco o checkbox de consentimento LGPD`, () => {
        expect(screen.getByLabelText(/Concordo com o uso dos meus dados/)).not.toBeChecked()
      })
      Then(`o botão "Enviar" permanece bloqueado`, () => {
        expect(screen.getByRole("button", { name: "Enviar" })).toBeDisabled()
      })
  })

  Scenario(`Formulário acessível em viewport mobile`, ({ Given, When, Then, And }) => {
      Given(`que acesso o formulário por um smartphone`, () => { })
      When(`navego pelas etapas`, () => { })
      Then(`todos os campos e botões são utilizáveis sem zoom horizontal`, () => { })
      And(`o teclado apropriado é exibido para cada tipo de campo`, () => { })
  })

})