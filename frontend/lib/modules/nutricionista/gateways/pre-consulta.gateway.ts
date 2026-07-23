import { httpClient } from "@/lib/core/http/axios-client";
import type { FieldValue } from "@/lib/core/forms/stepper-engine";
import type { PreConsultaForm, PreConsultaResponse } from "@/types/modules/nutricionista/pre-consulta";

const DRAFT_KEY = "pre-consulta-draft";

export interface PreConsultaDraft {
  currentStepIndex: number;
  values: Record<string, FieldValue>;
}

export async function submitPreConsulta(payload: PreConsultaForm): Promise<PreConsultaResponse> {
  const { data } = await httpClient.post<PreConsultaResponse>("/api/v1/pre-consultas", payload);
  return data;
}

export function loadDraft(): PreConsultaDraft | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(DRAFT_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (typeof parsed === "object" && parsed !== null && "currentStepIndex" in parsed && "values" in parsed) {
      return parsed as PreConsultaDraft;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveDraft(draft: PreConsultaDraft): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}
