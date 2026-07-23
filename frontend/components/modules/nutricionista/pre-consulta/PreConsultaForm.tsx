"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/core/Button";
import { StepperEngine, createInitialState, type FieldValue, type StepperState } from "@/lib/core/forms/stepper-engine";
import { preConsultaSchema, toPreConsultaForm } from "@/lib/modules/nutricionista/forms/pre-consulta-schema";
import { loadDraft, saveDraft, submitPreConsulta } from "@/lib/modules/nutricionista/gateways/pre-consulta.gateway";
import type { PreConsultaForm as PreConsultaPayload, PreConsultaResponse } from "@/types/modules/nutricionista/pre-consulta";
import { AntropometriaStep, DadosPessoaisStep, HabitosStep, HistoricoSaudeStep, ObjetivoStep, ObservacoesStep, type StepProps } from "./PreConsultaSteps";

const engine = new StepperEngine(preConsultaSchema);
const titles = ["Dados pessoais", "Objetivo da consulta", "Histórico de saúde", "Hábitos alimentares", "Antropometria", "Expectativas e consentimento"];
const steps = [DadosPessoaisStep, ObjetivoStep, HistoricoSaudeStep, HabitosStep, AntropometriaStep, ObservacoesStep];

function initialState(): StepperState {
  const draft = loadDraft();
  if (!draft) return createInitialState();
  return { currentStepIndex: draft.currentStepIndex, values: draft.values, errors: {} };
}

interface PreConsultaFormProps {
  submit?: (payload: PreConsultaPayload) => Promise<PreConsultaResponse>;
}

export function PreConsultaForm({ submit = submitPreConsulta }: PreConsultaFormProps) {
  const [state, setState] = useState(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [confirmation, setConfirmation] = useState<PreConsultaResponse | null>(null);

  useEffect(() => {
    saveDraft({ currentStepIndex: state.currentStepIndex, values: state.values });
  }, [state]);

  function setValue(id: string, value: FieldValue) {
    setState((current) => {
      const next = engine.setFieldValue(current, id, value);
      if (!current.errors[id]) return next;
      const { [id]: omitted, ...errors } = current.errors;
      void omitted;
      return { ...next, errors };
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");
    if (!engine.isLastStep(state)) {
      setState(engine.next(state));
      return;
    }
    const errors = engine.validateCurrentStep(state);
    if (Object.keys(errors).length > 0) {
      setState((current) => ({ ...current, errors }));
      return;
    }
    setIsSubmitting(true);
    try {
      const result = await submit(toPreConsultaForm(state.values));
      saveDraft({ currentStepIndex: 0, values: {} });
      setConfirmation(result);
    } catch {
      setSubmitError("Não foi possível enviar agora. Seus dados continuam salvos neste dispositivo. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <section className="mx-auto max-w-lg rounded-3xl bg-white p-6 text-center shadow-sm" aria-labelledby="confirmation-title">
        <h2 id="confirmation-title" className="text-2xl font-bold">Formulário enviado</h2>
        <p className="mt-3">Obrigada por compartilhar suas informações. Enviamos uma confirmação para seu e-mail e notificamos a nutricionista.</p>
        <p className="mt-4 text-sm text-brand-sage">Protocolo: {confirmation.id}</p>
      </section>
    );
  }

  const CurrentStep = steps[state.currentStepIndex];
  const stepProps: StepProps = { values: state.values, errors: state.errors, setValue };
  const progress = Math.round(engine.progress(state) * 100);
  const isLastStep = engine.isLastStep(state);
  const consentMissing = isLastStep && state.values.consentimentoLgpd !== true;

  return (
    <form onSubmit={handleSubmit} noValidate className="mx-auto w-full max-w-2xl rounded-3xl bg-surface p-4 shadow-sm sm:p-8">
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-sm text-brand-sage">
          <span>Etapa {state.currentStepIndex + 1} de {engine.totalSteps}</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-brand-sage/20" role="progressbar" aria-label="Progresso do formulário" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <div className="h-full rounded-full bg-brand-burgundy transition-all" style={{ width: `${progress}%` }} />
        </div>
        <h2 className="mt-5 text-xl font-bold sm:text-2xl">{titles[state.currentStepIndex]}</h2>
      </div>

      <CurrentStep {...stepProps} />

      {submitError && <p role="alert" className="mt-5 rounded-xl bg-accent-pink p-3 text-sm">{submitError}</p>}

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row">
        {state.currentStepIndex > 0 && <Button type="button" variant="secondary" onClick={() => setState(engine.back(state))}>Voltar</Button>}
        <Button type="submit" disabled={isSubmitting || consentMissing}>{isSubmitting ? "Enviando..." : isLastStep ? "Enviar" : "Próximo"}</Button>
      </div>
      <p className="mt-4 text-center text-xs text-brand-sage">Seu progresso fica salvo neste dispositivo.</p>
    </form>
  );
}
