/**
 * Motor genérico de formulário em etapas. Recebe o schema (blocos, campos,
 * validações) como dado — nenhuma regra clínica vive aqui. Cada módulo define
 * seu próprio schema e injeta neste motor. Ver docs/arquitetura-modular.md §4.
 */

export type FieldValue = string | number | boolean | readonly string[] | null | undefined;

export interface StepperField {
  id: string;
  required?: boolean;
  validate?: (value: FieldValue, values: Record<string, FieldValue>) => string | null;
}

export interface StepperStep {
  id: string;
  fields: StepperField[];
}

export interface StepperSchema {
  steps: StepperStep[];
}

export interface StepperState {
  currentStepIndex: number;
  values: Record<string, FieldValue>;
  errors: Record<string, string>;
}

export interface DraftStorage {
  save(key: string, state: StepperState): void;
  load(key: string): StepperState | null;
}

export function createInitialState(): StepperState {
  return { currentStepIndex: 0, values: {}, errors: {} };
}

export class StepperEngine {
  constructor(
    private readonly schema: StepperSchema,
    private readonly storage?: DraftStorage,
  ) {}

  get totalSteps(): number {
    return this.schema.steps.length;
  }

  currentStep(state: StepperState): StepperStep {
    return this.schema.steps[state.currentStepIndex];
  }

  progress(state: StepperState): number {
    if (this.schema.steps.length === 0) return 0;
    return (state.currentStepIndex + 1) / this.schema.steps.length;
  }

  isLastStep(state: StepperState): boolean {
    return state.currentStepIndex >= this.schema.steps.length - 1;
  }

  validateCurrentStep(state: StepperState): Record<string, string> {
    const errors: Record<string, string> = {};
    for (const field of this.currentStep(state).fields) {
      const value = state.values[field.id];
      if (
        field.required &&
        (value === undefined || value === null || value === "" || value === false ||
          (Array.isArray(value) && value.length === 0))
      ) {
        errors[field.id] = "Campo obrigatório";
        continue;
      }
      const validationError = field.validate?.(value, state.values);
      if (validationError) errors[field.id] = validationError;
    }
    return errors;
  }

  setFieldValue(state: StepperState, fieldId: string, value: FieldValue): StepperState {
    return { ...state, values: { ...state.values, [fieldId]: value } };
  }

  next(state: StepperState): StepperState {
    const errors = this.validateCurrentStep(state);
    if (Object.keys(errors).length > 0) {
      return { ...state, errors };
    }
    return {
      ...state,
      currentStepIndex: this.isLastStep(state)
        ? state.currentStepIndex
        : state.currentStepIndex + 1,
      errors: {},
    };
  }

  back(state: StepperState): StepperState {
    return {
      ...state,
      currentStepIndex: Math.max(0, state.currentStepIndex - 1),
      errors: {},
    };
  }

  saveDraft(key: string, state: StepperState): void {
    this.storage?.save(key, state);
  }

  loadDraft(key: string): StepperState | null {
    return this.storage?.load(key) ?? null;
  }
}
