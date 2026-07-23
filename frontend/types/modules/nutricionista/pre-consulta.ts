export type SexoBiologico = "feminino" | "masculino" | "intersexo";

export interface DadosPessoais {
  nome: string;
  dataNascimento: string;
  sexo: SexoBiologico;
  genero?: string;
  email: string;
  telefone: string;
  cidade?: string;
  profissao?: string;
  comoConheceu?: string;
}

export interface ObjetivoConsulta {
  categorias: string[];
  outro?: string;
  motivacao: string;
}

export interface HistoricoSaude {
  diagnosticos: string[];
  cirurgias?: string;
  historicoFamiliar: string[];
  suplementos?: string;
  alergias: string[];
  sintomasGastrointestinais: string[];
}

export interface HabitosAlimentares {
  refeicoesDia: number;
  horarios?: string;
  quemPrepara: string;
  alcool: string;
  agua: string;
  dietasPrevias?: string;
  usoSemPrescricao: boolean;
}

export interface AntropometriaManual {
  origem: "manual";
  peso: number;
  altura: number;
  pesoMeta?: number;
  variacaoPeso: string;
  variacaoQuilos?: number;
  circunferenciaAbdominal?: number;
}

export interface ObservacoesFinais {
  expectativa: string;
  prazo?: string;
  informacaoAdicional?: string;
  consentimentoLgpd: boolean;
}

export interface PreConsultaForm {
  dadosPessoais: DadosPessoais;
  objetivo: ObjetivoConsulta;
  historicoSaude: HistoricoSaude;
  habitosAlimentares: HabitosAlimentares;
  antropometria: AntropometriaManual;
  observacoesFinais: ObservacoesFinais;
}

export interface PreConsultaResponse {
  id: string;
  status: "enviado";
}
