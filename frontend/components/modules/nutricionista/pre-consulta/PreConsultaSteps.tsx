import type { FieldValue } from "@/lib/core/forms/stepper-engine";
import { calculateAge, formatPhone } from "@/lib/modules/nutricionista/forms/pre-consulta-schema";

export interface StepProps {
  values: Record<string, FieldValue>;
  errors: Record<string, string>;
  setValue: (id: string, value: FieldValue) => void;
}

const inputClass = "w-full rounded-xl border border-brand-sage/50 bg-white px-4 py-3 text-base text-brand-burgundy outline-none focus:ring-2 focus:ring-brand-burgundy";

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
      {children}
      {error && <p id={`${id}-error`} role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  );
}

function TextInput({ id, label, values, errors, setValue, type = "text", inputMode }: StepProps & { id: string; label: string; type?: string; inputMode?: "email" | "tel" | "numeric" | "decimal" }) {
  return (
    <Field id={id} label={label} error={errors[id]}>
      <input id={id} name={id} type={type} inputMode={inputMode} value={String(values[id] ?? "")} aria-invalid={Boolean(errors[id])} aria-describedby={errors[id] ? `${id}-error` : undefined} onChange={(event) => setValue(id, event.target.value)} className={inputClass} />
    </Field>
  );
}

function NumberInput({ id, label, values, errors, setValue, step = "1" }: StepProps & { id: string; label: string; step?: string }) {
  return (
    <Field id={id} label={label} error={errors[id]}>
      <input id={id} name={id} type="number" inputMode="decimal" min="0" step={step} value={String(values[id] ?? "")} aria-invalid={Boolean(errors[id])} onChange={(event) => setValue(id, event.target.value === "" ? "" : event.target.valueAsNumber)} className={inputClass} />
    </Field>
  );
}

function SelectInput({ id, label, options, values, errors, setValue }: StepProps & { id: string; label: string; options: [string, string][] }) {
  return (
    <Field id={id} label={label} error={errors[id]}>
      <select id={id} name={id} value={String(values[id] ?? "")} aria-invalid={Boolean(errors[id])} onChange={(event) => setValue(id, event.target.value)} className={inputClass}>
        <option value="">Selecione</option>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </Field>
  );
}

function TextArea({ id, label, values, errors, setValue }: StepProps & { id: string; label: string }) {
  return (
    <Field id={id} label={label} error={errors[id]}>
      <textarea id={id} name={id} rows={3} value={String(values[id] ?? "")} aria-invalid={Boolean(errors[id])} onChange={(event) => setValue(id, event.target.value)} className={inputClass} />
    </Field>
  );
}

function CheckGroup({ id, legend, options, values, errors, setValue }: StepProps & { id: string; legend: string; options: string[] }) {
  const selected = Array.isArray(values[id]) ? values[id] as readonly string[] : [];
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label key={option} className="flex min-h-12 items-center gap-3 rounded-xl border border-brand-sage/40 bg-white px-3 py-2">
            <input type="checkbox" checked={selected.includes(option)} onChange={() => setValue(id, selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option])} className="size-5 accent-brand-burgundy" />
            <span className="text-sm">{option}</span>
          </label>
        ))}
      </div>
      {errors[id] && <p role="alert" className="text-sm text-red-700">{errors[id]}</p>}
    </fieldset>
  );
}

export function DadosPessoaisStep(props: StepProps) {
  const age = calculateAge(String(props.values.dataNascimento ?? ""));
  return <div className="space-y-4">
    <TextInput {...props} id="nome" label="Nome completo" />
    <Field id="dataNascimento" label="Data de nascimento" error={props.errors.dataNascimento}>
      <input id="dataNascimento" name="dataNascimento" type="date" value={String(props.values.dataNascimento ?? "")} aria-invalid={Boolean(props.errors.dataNascimento)} onChange={(event) => props.setValue("dataNascimento", event.target.value)} className={inputClass} />
      {age !== null && <p className="text-sm text-brand-sage">Idade: {age} anos</p>}
    </Field>
    <SelectInput {...props} id="sexo" label="Sexo biológico" options={[["feminino", "Feminino"], ["masculino", "Masculino"], ["intersexo", "Intersexo"]]} />
    <TextInput {...props} id="genero" label="Gênero, se diferente (opcional)" />
    <TextInput {...props} id="email" label="E-mail" type="email" inputMode="email" />
    <Field id="telefone" label="Telefone/WhatsApp" error={props.errors.telefone}>
      <input id="telefone" name="telefone" type="tel" inputMode="tel" value={String(props.values.telefone ?? "")} aria-invalid={Boolean(props.errors.telefone)} onChange={(event) => props.setValue("telefone", formatPhone(event.target.value))} className={inputClass} />
    </Field>
    <TextInput {...props} id="cidade" label="Cidade/Estado (opcional)" />
    <TextInput {...props} id="profissao" label="Profissão (opcional)" />
  </div>;
}

export function ObjetivoStep(props: StepProps) {
  return <div className="space-y-4">
    <CheckGroup {...props} id="objetivos" legend="Quais são seus objetivos?" options={["Emagrecimento", "Ganho de massa muscular", "Reeducação alimentar", "Performance esportiva", "Controle de condição clínica", "Gestação/lactação", "Saúde infantil", "Relação com a comida", "Outro"]} />
    <TextInput {...props} id="objetivoOutro" label="Outro objetivo (opcional)" />
    <TextArea {...props} id="motivacao" label="O que te motivou a buscar acompanhamento agora?" />
  </div>;
}

export function HistoricoSaudeStep(props: StepProps) {
  return <div className="space-y-4">
    <CheckGroup {...props} id="diagnosticos" legend="Diagnósticos atuais" options={["Nenhum", "Diabetes", "Hipertensão", "Dislipidemia", "Tireoide", "SOP", "Doença renal", "Doença gastrointestinal", "Outro"]} />
    <TextArea {...props} id="cirurgias" label="Cirurgias relevantes (opcional)" />
    <CheckGroup {...props} id="historicoFamiliar" legend="Histórico familiar (opcional)" options={["Diabetes", "Obesidade", "Cardiopatias", "Câncer"]} />
    <TextArea {...props} id="suplementos" label="Suplementos em uso (opcional)" />
    <CheckGroup {...props} id="alergias" legend="Alergias e intolerâncias" options={["Nenhuma", "Lactose", "Glúten", "Proteína do leite", "Frutos do mar", "Oleaginosas", "Ovo", "Outra"]} />
    <CheckGroup {...props} id="sintomasGastrointestinais" legend="Sintomas gastrointestinais frequentes" options={["Nenhum", "Inchaço", "Constipação", "Diarreia", "Refluxo", "Gases"]} />
  </div>;
}

export function HabitosStep(props: StepProps) {
  return <div className="space-y-4">
    <NumberInput {...props} id="refeicoesDia" label="Quantas refeições faz por dia?" />
    <TextArea {...props} id="horarios" label="Horários habituais (opcional)" />
    <SelectInput {...props} id="quemPrepara" label="Quem prepara suas refeições?" options={[["propria", "Eu"], ["familia", "Família"], ["marmita", "Marmita"], ["restaurante", "Restaurante"], ["delivery", "Aplicativos de entrega"]]} />
    <SelectInput {...props} id="alcool" label="Consumo de bebida alcoólica" options={[["nunca", "Nunca"], ["raramente", "Raramente"], ["semanal", "Semanal"], ["diaria", "Diária"]]} />
    <SelectInput {...props} id="agua" label="Consumo diário de água" options={[["menos-500ml", "Menos de 500 ml"], ["500ml-1l", "500 ml a 1 L"], ["1l-2l", "1 a 2 L"], ["mais-2l", "Mais de 2 L"]]} />
    <TextArea {...props} id="dietasPrevias" label="Dietas anteriores e resultados (opcional)" />
    <label className="flex items-start gap-3 rounded-xl border border-brand-sage/40 bg-white p-3"><input type="checkbox" checked={props.values.usoSemPrescricao === true} onChange={(event) => props.setValue("usoSemPrescricao", event.target.checked)} className="mt-1 size-5 accent-brand-burgundy" /><span className="text-sm">Uso diuréticos, laxantes ou indutores de saciedade sem prescrição</span></label>
  </div>;
}

export function AntropometriaStep(props: StepProps) {
  return <div className="space-y-4">
    <p className="rounded-xl bg-accent-green/60 p-3 text-sm text-brand-forest">Estes dados são apenas para triagem e serão remedidos profissionalmente na consulta.</p>
    <NumberInput {...props} id="peso" label="Peso atual (kg)" step="0.1" />
    <NumberInput {...props} id="altura" label="Altura (cm)" step="0.1" />
    <NumberInput {...props} id="pesoMeta" label="Peso desejado (kg, opcional)" step="0.1" />
    <SelectInput {...props} id="variacaoPeso" label="Variação de peso nos últimos 6 meses" options={[["ganhou", "Ganhei peso"], ["perdeu", "Perdi peso"], ["estavel", "Permaneceu estável"]]} />
    <NumberInput {...props} id="variacaoQuilos" label="Variação aproximada (kg, opcional)" step="0.1" />
    <NumberInput {...props} id="circunferenciaAbdominal" label="Circunferência abdominal (cm, opcional)" step="0.1" />
  </div>;
}

export function ObservacoesStep(props: StepProps) {
  return <div className="space-y-4">
    <TextArea {...props} id="expectativa" label="O que espera alcançar com o acompanhamento?" />
    <TextInput {...props} id="prazo" label="Prazo que tem em mente (opcional)" />
    <TextArea {...props} id="informacaoAdicional" label="Algo mais que gostaria de compartilhar? (opcional)" />
    <label className="flex items-start gap-3 rounded-xl border border-brand-sage/50 bg-white p-4"><input id="consentimentoLgpd" name="consentimentoLgpd" type="checkbox" checked={props.values.consentimentoLgpd === true} onChange={(event) => props.setValue("consentimentoLgpd", event.target.checked)} className="mt-1 size-5 shrink-0 accent-brand-burgundy" /><span className="text-sm">Concordo com o uso dos meus dados conforme a política de privacidade (LGPD) e estou ciente de que este formulário não substitui a avaliação presencial.</span></label>
    {props.errors.consentimentoLgpd && <p role="alert" className="text-sm text-red-700">{props.errors.consentimentoLgpd}</p>}
  </div>;
}
