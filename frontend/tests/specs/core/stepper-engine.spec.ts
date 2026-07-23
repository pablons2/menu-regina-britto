import { loadFeature, describeFeature } from "@amiceli/vitest-cucumber"
import { expect } from "vitest"
import {
  StepperEngine,
  createInitialState,
  type StepperSchema,
  type StepperState,
  type DraftStorage,
} from "@/lib/core/forms/stepper-engine"

const feature = await loadFeature('tests/features/core/stepper-engine.feature')

const schema: StepperSchema = {
  steps: [
    { id: "identificacao", fields: [{ id: "nome", required: true }] },
    { id: "contato", fields: [{ id: "telefone", required: true }] },
  ],
}

describeFeature(feature, ({ BeforeAllScenarios, AfterAllScenarios, BeforeEachScenario, AfterEachScenario, Scenario }) => {
  BeforeAllScenarios(() => {})
  AfterAllScenarios(() => {})
  BeforeEachScenario(() => {})
  AfterEachScenario(() => {})

  Scenario(`Navigate to the next step`, ({ Given, When, Then, And }) => {
      let engine: StepperEngine
      let state: StepperState

      Given(`a stepper schema with multiple steps`, () => {
        engine = new StepperEngine(schema)
        state = createInitialState()
        expect(engine.totalSteps).toBe(2)
      })
      And(`the current step required fields are filled`, () => {
        state = engine.setFieldValue(state, "nome", "Regina")
      })
      When(`the user clicks "Próximo"`, () => {
        state = engine.next(state)
      })
      Then(`the stepper advances to the next step`, () => {
        expect(state.currentStepIndex).toBe(1)
        expect(engine.currentStep(state).id).toBe("contato")
      })
      And(`the progress bar is updated`, () => {
        expect(engine.progress(state)).toBe(1)
      })
  })
  Scenario(`Validation blocks progression`, ({ Given, When, Then, And }) => {
      let engine: StepperEngine
      let state: StepperState

      Given(`the user is on a step with required fields`, () => {
        engine = new StepperEngine(schema)
        state = createInitialState()
      })
      When(`they try to advance without filling a required field`, () => {
        state = engine.next(state)
      })
      Then(`an error message is shown for that field`, () => {
        expect(state.errors.nome).toBeTruthy()
      })
      And(`they remain on the current step`, () => {
        expect(state.currentStepIndex).toBe(0)
      })
  })
  Scenario(`Save draft`, ({ Given, When, Then, And }) => {
      let engine: StepperEngine
      let state: StepperState
      const memory = new Map<string, StepperState>()
      const storage: DraftStorage = {
        save: (key, value) => memory.set(key, value),
        load: (key) => memory.get(key) ?? null,
      }

      Given(`the user filled some fields`, () => {
        engine = new StepperEngine(schema, storage)
        state = createInitialState()
        state = engine.setFieldValue(state, "nome", "Regina")
      })
      When(`the save draft action is triggered`, () => {
        engine.saveDraft("draft-1", state)
      })
      Then(`the current form state is persisted`, () => {
        expect(memory.get("draft-1")?.values.nome).toBe("Regina")
      })
      And(`the user can resume later`, () => {
        const resumed = engine.loadDraft("draft-1")
        expect(resumed?.values.nome).toBe("Regina")
      })
  })

})
