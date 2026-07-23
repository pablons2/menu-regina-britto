import type { FieldValue, StepperSchema } from "@/lib/core/forms/stepper-engine";
import type { PreConsultaForm, SexoBiologico } from "@/types/modules/nutricionista/pre-consulta";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\(\d{2}\) \d{4,5}-\d{4}$/;

const optionalPositiveNumber = (label: string) => (value: FieldValue) =>
  value === undefined || value === "" || (typeof value === "number" && value > 0)
    ? null
    : `${label} deve ser maior que zero`;

export const preConsultaSchema: StepperSchema = {
  steps: [
    {
      id: "dados-pessoais",
      fields: [
        { id: "nome", required: true },
        {
          id: "dataNascimento",
          required: true,
          validate: (value) =>
            typeof value === "string" && new Date(`${value}T00:00:00`) <= new Date()
              ? null
              : "Informe uma data de nascimento válida",
        },
        { id: "sexo", required: true },
        {
          id: "email",
          required: true,
          validate: (value) => typeof value === "string" && emailPattern.test(value) ? null : "Informe um e-mail válido",
        },
        {
          id: "telefone",
          required: true,
          validate: (value) => typeof value === "string" && phonePattern.test(value) ? null : "Informe um telefone válido",
        },
      ],
    },
    {
      id: "objetivo",
      fields: [
        { id: "objetivos", required: true },
        { id: "motivacao", required: true },
      ],
    },
    {
      id: "historico-saude",
      fields: [
        { id: "diagnosticos", required: true },
        { id: "alergias", required: true },
        { id: "sintomasGastrointestinais", required: true },
      ],
    },
    {
      id: "habitos-alimentares",
      fields: [
        {
          id: "refeicoesDia",
          required: true,
          validate: (value) => typeof value === "number" && value >= 1 && value <= 15 ? null : "Informe entre 1 e 15 refeições",
        },
        { id: "quemPrepara", required: true },
        { id: "alcool", required: true },
        { id: "agua", required: true },
      ],
    },
    {
      id: "antropometria",
      fields: [
        { id: "peso", required: true, validate: optionalPositiveNumber("Peso") },
        { id: "altura", required: true, validate: optionalPositiveNumber("Altura") },
        { id: "pesoMeta", validate: optionalPositiveNumber("Peso desejado") },
        { id: "variacaoPeso", required: true },
        { id: "variacaoQuilos", validate: optionalPositiveNumber("Variação de peso") },
        { id: "circunferenciaAbdominal", validate: optionalPositiveNumber("Circunferência abdominal") },
      ],
    },
    {
      id: "observacoes-finais",
      fields: [
        { id: "expectativa", required: true },
        { id: "consentimentoLgpd", required: true },
      ],
    },
  ],
};

const text = (values: Record<string, FieldValue>, key: string) => String(values[key] ?? "");
const list = (values: Record<string, FieldValue>, key: string) => Array.isArray(values[key]) ? [...values[key] as readonly string[]] : [];
const number = (values: Record<string, FieldValue>, key: string) => Number(values[key]);
const optionalNumber = (values: Record<string, FieldValue>, key: string) => values[key] === "" || values[key] === undefined ? undefined : Number(values[key]);

export function toPreConsultaForm(values: Record<string, FieldValue>): PreConsultaForm {
  return {
    dadosPessoais: {
      nome: text(values, "nome"),
      dataNascimento: text(values, "dataNascimento"),
      sexo: text(values, "sexo") as SexoBiologico,
      genero: text(values, "genero") || undefined,
      email: text(values, "email"),
      telefone: text(values, "telefone"),
      cidade: text(values, "cidade") || undefined,
      profissao: text(values, "profissao") || undefined,
      comoConheceu: text(values, "comoConheceu") || undefined,
    },
    objetivo: {
      categorias: list(values, "objetivos"),
      outro: text(values, "objetivoOutro") || undefined,
      motivacao: text(values, "motivacao"),
    },
    historicoSaude: {
      diagnosticos: list(values, "diagnosticos"),
      cirurgias: text(values, "cirurgias") || undefined,
      historicoFamiliar: list(values, "historicoFamiliar"),
      suplementos: text(values, "suplementos") || undefined,
      alergias: list(values, "alergias"),
      sintomasGastrointestinais: list(values, "sintomasGastrointestinais"),
    },
    habitosAlimentares: {
      refeicoesDia: number(values, "refeicoesDia"),
      horarios: text(values, "horarios") || undefined,
      quemPrepara: text(values, "quemPrepara"),
      alcool: text(values, "alcool"),
      agua: text(values, "agua"),
      dietasPrevias: text(values, "dietasPrevias") || undefined,
      usoSemPrescricao: values.usoSemPrescricao === true,
    },
    antropometria: {
      origem: "manual",
      peso: number(values, "peso"),
      altura: number(values, "altura"),
      pesoMeta: optionalNumber(values, "pesoMeta"),
      variacaoPeso: text(values, "variacaoPeso"),
      variacaoQuilos: optionalNumber(values, "variacaoQuilos"),
      circunferenciaAbdominal: optionalNumber(values, "circunferenciaAbdominal"),
    },
    observacoesFinais: {
      expectativa: text(values, "expectativa"),
      prazo: text(values, "prazo") || undefined,
      informacaoAdicional: text(values, "informacaoAdicional") || undefined,
      consentimentoLgpd: values.consentimentoLgpd === true,
    },
  };
}

export function calculateAge(dateOfBirth: string, today = new Date()): number | null {
  if (!dateOfBirth) return null;
  const birth = new Date(`${dateOfBirth}T00:00:00`);
  if (Number.isNaN(birth.getTime()) || birth > today) return null;
  let age = today.getFullYear() - birth.getFullYear();
  const beforeBirthday = today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  const split = digits.length === 11 ? 7 : 6;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, split)}-${digits.slice(split)}`;
}
