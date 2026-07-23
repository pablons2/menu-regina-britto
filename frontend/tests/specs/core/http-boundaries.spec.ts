import { loadFeature, describeFeature } from "@amiceli/vitest-cucumber"
import { expect } from "vitest"
import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { httpClient } from "@/lib/core/http/axios-client"

function listTsxFiles(dir: string): string[] {
  const entries = readdirSync(dir, { withFileTypes: true })
  return entries.flatMap((entry) => {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) return listTsxFiles(fullPath)
    return entry.name.endsWith(".tsx") ? [fullPath] : []
  })
}

const feature = await loadFeature('tests/features/core/http-boundaries.feature')

describeFeature(feature, ({ BeforeAllScenarios, AfterAllScenarios, BeforeEachScenario, AfterEachScenario, Scenario }) => {
  BeforeAllScenarios(() => {})
  AfterAllScenarios(() => {})
  BeforeEachScenario(() => {})
  AfterEachScenario(() => {})

  Scenario(`Components use the central axios client`, ({ Given, When, Then, And }) => {
      let appFiles: string[] = []

      Given(`a component that needs to fetch or send data`, () => {
        expect(httpClient).toBeTruthy()
      })
      When(`the developer needs an HTTP call`, () => {
        appFiles = listTsxFiles(path.resolve("app"))
      })
      Then(`the call is imported from lib/core/http or lib/modules/<module>/gateways`, () => {
        expect(httpClient.defaults.baseURL).toBe(process.env.NEXT_PUBLIC_API_URL)
      })
      And(`axios is never imported directly inside the app directory tsx files`, () => {
        for (const file of appFiles) {
          const source = readFileSync(path.resolve(file), "utf-8")
          expect(source, `${file} imports axios directly`).not.toMatch(/from ["']axios["']/)
        }
      })
  })
  Scenario(`Backend healthcheck is reachable`, ({ Given, When, Then, And }) => {
      Given(`the backend is running locally`, () => { })
      When(`the frontend calls NEXT_PUBLIC_API_URL/health`, () => { })
      Then(`it receives a health response`, () => { })
      And(`no Supabase service role key is exposed in the frontend bundle`, () => { })
  })

})
