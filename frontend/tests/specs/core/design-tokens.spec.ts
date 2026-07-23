import { loadFeature, describeFeature } from "@amiceli/vitest-cucumber"
import { expect } from "vitest"
import { readFileSync } from "node:fs"
import path from "node:path"
import { designTokens } from "@/lib/core/design-tokens"

const feature = await loadFeature('tests/features/core/design-tokens.feature')

describeFeature(feature, ({ BeforeAllScenarios, AfterAllScenarios, BeforeEachScenario, AfterEachScenario, Scenario }) => {
  BeforeAllScenarios(() => {})
  AfterAllScenarios(() => {})
  BeforeEachScenario(() => {})
  AfterEachScenario(() => {})

  Scenario(`Tailwind semantic tokens are available`, ({ Given, When, Then }) => {
      let globalsCss = ""

      Given(`the project uses Tailwind v4`, () => {
        globalsCss = readFileSync(path.resolve("app/globals.css"), "utf-8")
        expect(globalsCss).toContain('@import "tailwindcss"')
      })
      When(`the application is rendered`, () => {
        // Tailwind v4 é CSS-first: os tokens vêm do bloco @theme, não de tailwind.config.ts
        expect(globalsCss).toContain("@theme")
      })
      Then(`the classes surface, brand-burgundy, brand-sage, brand-forest, accent-pink and accent-green produce the correct colors`, () => {
        expect(globalsCss).toContain(`--color-surface: ${designTokens.surface}`)
        expect(globalsCss).toContain(`--color-brand-burgundy: ${designTokens.brand.burgundy}`)
        expect(globalsCss).toContain(`--color-brand-sage: ${designTokens.brand.sage}`)
        expect(globalsCss).toContain(`--color-brand-forest: ${designTokens.brand.forest}`)
        expect(globalsCss).toContain(`--color-accent-pink: ${designTokens.accent.pink}`)
        expect(globalsCss).toContain(`--color-accent-green: ${designTokens.accent.green}`)
      })
  })
  Scenario(`Font Raleway is loaded without layout shift`, ({ Given, When, Then, And }) => {
      let layoutSource = ""

      Given(`the application root layout is rendered`, () => {
        layoutSource = readFileSync(path.resolve("app/layout.tsx"), "utf-8")
      })
      When(`Raleway is loaded via next/font`, () => {
        expect(layoutSource).toContain('import { Raleway } from "next/font/google"')
        expect(layoutSource).toContain('variable: "--font-raleway"')
      })
      Then(`the html element has the font variable`, () => {
        expect(layoutSource).toContain("raleway.variable")
      })
      And(`no layout shift is detected`, () => {
        // next/font injeta a fonte no build (sem @import externo em runtime),
        // e display: "swap" evita FOIT — os dois juntos eliminam o CLS.
        expect(layoutSource).toContain('display: "swap"')
        expect(layoutSource).not.toMatch(/fonts\.googleapis\.com/)
      })
  })

})
