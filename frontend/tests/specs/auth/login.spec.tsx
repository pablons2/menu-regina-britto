import { loadFeature, describeFeature } from "@amiceli/vitest-cucumber"
import { expect, vi } from "vitest"
import { readFileSync } from "node:fs"
import path from "node:path"
import { render, screen, waitFor, cleanup } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { LoginForm } from "@/components/core/LoginForm"
import { guardRoute } from "@/lib/core/auth/route-guard"

vi.mock("next-auth/react", () => ({
  signIn: vi.fn(),
}))

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
}))

const mockedSignIn = vi.mocked(signIn)
const mockedUseRouter = vi.mocked(useRouter)

const feature = await loadFeature('tests/features/auth/login.feature')

describeFeature(feature, ({ BeforeAllScenarios, AfterAllScenarios, BeforeEachScenario, AfterEachScenario, Scenario }) => {
  BeforeAllScenarios(() => {})
  AfterAllScenarios(() => {})
  BeforeEachScenario(() => {
    mockedSignIn.mockReset()
    mockedUseRouter.mockReset()
    mockedUseRouter.mockReturnValue({ push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  })
  AfterEachScenario(() => {
    cleanup()
  })

  Scenario(`Login com Google`, ({ Given, When, Then, And }) => {
      Given(`que estou na tela de login`, () => {
        render(<LoginForm />)
        expect(screen.getByRole("button", { name: "Entrar com Google" })).toBeInTheDocument()
      })
      When(`clico em "Entrar com Google"`, async () => {
        await userEvent.click(screen.getByRole("button", { name: "Entrar com Google" }))
      })
      And(`autorizo o acesso na tela do Google`, () => {
        // A autorização acontece na tela do Google (fora do app) — o app só
        // dispara o fluxo, ver chamada a signIn("google", ...) abaixo.
        expect(mockedSignIn).toHaveBeenCalledTimes(1)
      })
      Then(`sou redirecionada para o dashboard`, () => {
        expect(mockedSignIn).toHaveBeenCalledWith("google", { redirectTo: "/dashboard" })
      })
      And(`minha sessão fica registrada`, () => {
        const authSource = readFileSync(path.resolve("lib/core/auth/auth.ts"), "utf-8")
        expect(authSource).toContain("SupabaseAdapter")
        expect(authSource).toContain('strategy: "database"')
      })
  })

  Scenario(`Login com e-mail e senha`, ({ Given, When, Then, And }) => {
      let push: ReturnType<typeof vi.fn>

      Given(`que estou na tela de login`, () => {
        push = vi.fn()
        mockedUseRouter.mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>)
        render(<LoginForm />)
      })
      And(`já possuo uma conta com e-mail e senha cadastrados`, () => {
        mockedSignIn.mockResolvedValueOnce({ error: undefined, code: undefined, status: 200, ok: true, url: "/dashboard" })
      })
      When(`preencho e-mail e senha corretos`, async () => {
        await userEvent.type(screen.getByLabelText("E-mail"), "regina@nutricionista.com")
        await userEvent.type(screen.getByLabelText("Senha"), "senha-correta")
      })
      And(`clico em "Entrar"`, async () => {
        await userEvent.click(screen.getByRole("button", { name: "Entrar" }))
      })
      Then(`sou redirecionada para o dashboard`, async () => {
        expect(mockedSignIn).toHaveBeenCalledWith("credentials", {
          email: "regina@nutricionista.com",
          password: "senha-correta",
          redirect: false,
          redirectTo: "/dashboard",
        })
        await waitFor(() => expect(push).toHaveBeenCalledWith("/dashboard"))
      })
  })

  Scenario(`Tentativa de acesso ao dashboard sem login`, ({ Given, When, Then }) => {
      let hasSession: boolean

      Given(`que não estou autenticada`, () => {
        hasSession = false
      })
      When(`acesso diretamente a URL do dashboard do módulo nutricionista`, () => {
        const { redirectTo } = guardRoute({ pathname: "/dashboard", hasSession })
        expect(redirectTo).toBe("/login")
      })
      Then(`sou redirecionada para a tela de login`, () => {
        const { redirectTo } = guardRoute({ pathname: "/dashboard/pacientes/1", hasSession })
        expect(redirectTo).toBe("/login")
      })
  })

  Scenario(`Formulário público não exige login`, ({ Given, When, Then }) => {
      Given(`que sou uma paciente sem conta no sistema`, () => {
        // sem sessão — mesmo cenário de guarda usado no dashboard
      })
      When(`acesso o link do formulário de pré-consulta`, () => {
        const { redirectTo } = guardRoute({ pathname: "/pre-consulta", hasSession: false })
        expect(redirectTo).toBeNull()
      })
      Then(`consigo preencher e enviar sem precisar criar conta`, () => {
        const { redirectTo } = guardRoute({ pathname: "/pre-consulta", hasSession: false })
        expect(redirectTo).toBeNull()
      })
  })

})
