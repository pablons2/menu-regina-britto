/* ==========================================================================
   index.ts — Cloudflare Worker /submit
   Formulário de Pré-Consulta — Regina Britto Nutricionista (PRD M1)

   Responsabilidades (PRD seção 8.2):
   - CORS restrito a ALLOWED_ORIGIN
   - Rate limiting por IP via KV (janela de 1h, limite configurável)
   - Honeypot: descarta se campo `website` vier preenchido
   - Limite de tamanho de payload (~20kb)
   - Validação server-side do schema (PRD seção 11 — nunca confia no client)
   - Sanitização anti-injeção de cabeçalho de e-mail (\r, \n)
   - Escape HTML no corpo do e-mail
   - Envio via Resend API
   - Resposta padronizada {ok:true} / {ok:false, error:"..."}
   ========================================================================== */

export interface Env {
  // Secrets (wrangler secret put) — nunca em arquivo versionado
  RESEND_API_KEY: string;
  DEST_EMAIL: string;
  ALLOWED_ORIGIN: string;
  FROM_EMAIL: string;
  // Variáveis públicas (wrangler.toml [vars])
  RATE_LIMIT_MAX: string;
  RATE_LIMIT_WINDOW_SECONDS: string;
  MAX_PAYLOAD_BYTES: string;
  // KV namespace para rate limiting
  RATE_LIMIT: KVNamespace;
}

interface FieldRule {
  required: boolean;
  type: 'string' | 'text' | 'integer' | 'decimal' | 'date' | 'radio' | 'checkbox' | 'boolean';
  min?: number;
  max?: number;
  pattern?: RegExp;
  conditional?: { field: string; value: string };
}

/* ---------- Schema de validação (PRD seção 11) ----------
   Espelha as regras do client, mas revalidadas do zero no servidor.
*/
const SCHEMA: Record<string, FieldRule> = {
  nome: { required: true, type: 'string', min: 2, max: 60, pattern: /^[\p{L}\s'-]+$/u },
  sobrenome: { required: true, type: 'string', min: 2, max: 60, pattern: /^[\p{L}\s'-]+$/u },
  data_nascimento: { required: true, type: 'date', min: 5, max: 120 },
  sexo: { required: true, type: 'radio' },
  idade: { required: true, type: 'integer', min: 1, max: 120 },
  altura_cm: { required: true, type: 'decimal', min: 50, max: 250 },
  objetivos: { required: true, type: 'text', min: 1, max: 500 },
  dificuldade_alimentar: { required: true, type: 'text', min: 1, max: 500 },
  atitudes_emagrecer: { required: false, type: 'text', max: 500 },
  patologias: { required: false, type: 'checkbox' },
  uso_medicamentos: { required: false, type: 'text', max: 300 },
  sintomas_emocionais: { required: false, type: 'checkbox' },
  medicamento_controlado: { required: false, type: 'text', max: 300, conditional: { field: 'sintomas_emocionais', value: '__any__' } },
  apetite: { required: true, type: 'radio' },
  motivo_apetite: { required: false, type: 'text', max: 300 },
  alergia: { required: true, type: 'radio' },
  alergia_qual: { required: false, type: 'text', max: 200, conditional: { field: 'alergia', value: 'sim' } },
  refeicoes_fora: { required: true, type: 'radio' },
  refeicoes_quantas: { required: false, type: 'integer', min: 1, max: 30, conditional: { field: 'refeicoes_fora', value: 'sim' } },
  refeicoes_quais: { required: false, type: 'text', max: 300, conditional: { field: 'refeicoes_fora', value: 'sim' } },
  vegetariano: { required: true, type: 'radio' },
  alcool: { required: true, type: 'radio' },
  alcool_frequencia: { required: false, type: 'text', max: 200, conditional: { field: 'alcool', value: 'sim' } },
  tabagismo: { required: true, type: 'radio' },
  tabagismo_frequencia: { required: false, type: 'text', max: 200, conditional: { field: 'tabagismo', value: 'sim' } },
  rotina_trabalho: { required: true, type: 'text', min: 1, max: 800 },
  horas_pe: { required: true, type: 'decimal', min: 0, max: 24 },
  horas_sentado: { required: true, type: 'decimal', min: 0, max: 24 },
  horas_tv: { required: true, type: 'decimal', min: 0, max: 24 },
  exercicio_tipo: { required: false, type: 'text', max: 200 },
  exercicio_horario: { required: false, type: 'text', max: 200 },
  exercicio_frequencia: { required: false, type: 'text', max: 200 },
  exercicio_duracao: { required: false, type: 'text', max: 200 },
  historico_peso: { required: true, type: 'text', min: 1, max: 1000 },
  motivacao: { required: true, type: 'text', min: 1, max: 1000 },
  outras_informacoes: { required: false, type: 'text', max: 1000 },
  lgpd_consent: { required: true, type: 'boolean' },
};

const REQUIRED_FIELDS = Object.keys(SCHEMA);

/* ---------- Utilidades ---------- */

const json = (body: unknown, status = 200, origin = '') =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...(origin ? { 'Access-Control-Allow-Origin': origin } : {}),
      'Vary': 'Origin',
    },
  });

/** Remove \r e \n de um valor — previne injeção de cabeçalho de e-mail (PRD 8.2). */
const stripCRLF = (s: string): string => s.replace(/[\r\n]/g, '');

/** Escapa <, >, & para uso seguro no corpo HTML do e-mail (PRD 8.2). */
const escapeHTML = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Hash simples de IP para não armazenar o IP em texto no KV (PRD 8.5). */
const hashIP = async (ip: string): Promise<string> => {
  const data = new TextEncoder().encode(ip);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
};

/* ---------- Rate limiting via KV (PRD 8.2 / M1.4) ---------- */
const checkRateLimit = async (env: Env, ipHash: string): Promise<boolean> => {
  const max = parseInt(env.RATE_LIMIT_MAX || '5', 10);
  const windowSec = parseInt(env.RATE_LIMIT_WINDOW_SECONDS || '3600', 10);
  const key = `rl:${ipHash}`;
  const now = Date.now();
  const raw = await env.RATE_LIMIT.get(key);
  const count = raw ? parseInt(raw, 10) : 0;
  if (count >= max) return false;
  await env.RATE_LIMIT.put(key, String(count + 1), { expirationTtl: windowSec });
  return true;
};

/* ---------- Validação server-side (PRD 8.1 / seção 11) ---------- */
const validatePayload = (payload: Record<string, unknown>): string[] => {
  const errors: string[] = [];

  for (const [field, rule] of Object.entries(SCHEMA)) {
    const raw = payload[field];
    const isPresent = raw !== undefined && raw !== null && raw !== '';

    // Checa condicional: se o campo gatilho não tem o valor esperado, pula
    if (rule.conditional) {
      const triggerVal = payload[rule.conditional.field];
      if (rule.conditional.value === '__any__') {
        // __any__ = obrigatório se o campo gatilho tiver qualquer valor (checkbox group)
        const arr = Array.isArray(triggerVal) ? triggerVal : (triggerVal ? [triggerVal] : []);
        if (arr.length === 0) continue; // não obrigatório
      } else if (triggerVal !== rule.conditional.value) {
        continue; // não obrigatório
      }
    }

    if (rule.required && !isPresent) {
      errors.push(`Campo obrigatório ausente: ${field}`);
      continue;
    }
    if (!isPresent) continue; // opcional e vazio = ok

    if (rule.type === 'boolean') {
      if (raw !== true && raw !== 'true' && raw !== false) {
        errors.push(`Consentimento inválido: ${field}`);
      }
      continue;
    }

    if (rule.type === 'radio') {
      if (typeof raw !== 'string' || raw.length === 0) {
        errors.push(`Selecione uma opção: ${field}`);
      }
      continue;
    }

    if (rule.type === 'checkbox') {
      // 0 ou mais — sempre ok se presente
      continue;
    }

    const strVal = Array.isArray(raw) ? raw.join(', ') : String(raw);

    if (rule.type === 'integer') {
      const n = Number(strVal);
      if (!Number.isInteger(n) || (rule.min !== undefined && n < rule.min) || (rule.max !== undefined && n > rule.max)) {
        errors.push(`Valor inválido para ${field} (esperado inteiro ${rule.min}-${rule.max})`);
      }
      continue;
    }

    if (rule.type === 'decimal') {
      const n = Number(strVal);
      if (Number.isNaN(n) || (rule.min !== undefined && n < rule.min) || (rule.max !== undefined && n > rule.max)) {
        errors.push(`Valor inválido para ${field} (esperado decimal ${rule.min}-${rule.max})`);
      }
      continue;
    }

    if (rule.type === 'date') {
      const d = new Date(strVal);
      if (Number.isNaN(d.getTime())) {
        errors.push(`Data inválida: ${field}`);
        continue;
      }
      if (d > new Date()) {
        errors.push(`Data futura não permitida: ${field}`);
        continue;
      }
      // Idade resultante entre min e max anos
      const ageMs = Date.now() - d.getTime();
      const ageYears = ageMs / (1000 * 60 * 60 * 24 * 365.25);
      if (rule.min !== undefined && ageYears < rule.min) {
        errors.push(`Idade resultante fora do intervalo: ${field}`);
      }
      if (rule.max !== undefined && ageYears > rule.max) {
        errors.push(`Idade resultante fora do intervalo: ${field}`);
      }
      continue;
    }

    // string / text
    const len = strVal.length;
    if (rule.min !== undefined && len < rule.min) {
      errors.push(`Muito curto: ${field} (mínimo ${rule.min})`);
    }
    if (rule.max !== undefined && len > rule.max) {
      errors.push(`Muito longo: ${field} (máximo ${rule.max})`);
    }
    if (rule.pattern && !rule.pattern.test(strVal)) {
      errors.push(`Formato inválido: ${field}`);
    }
  }

  return errors;
};

/* ---------- Montagem do e-mail ---------- */
const FIELD_LABELS: Record<string, string> = {
  nome: 'Nome',
  sobrenome: 'Sobrenome',
  data_nascimento: 'Data de Nascimento',
  sexo: 'Sexo',
  idade: 'Idade',
  altura_cm: 'Altura (cm)',
  objetivos: 'Objetivos',
  dificuldade_alimentar: 'Dificuldade alimentar',
  atitudes_emagrecer: 'Atitudes para emagrecer',
  patologias: 'Patologias',
  uso_medicamentos: 'Uso de medicamentos',
  sintomas_emocionais: 'Sintomas emocionais',
  medicamento_controlado: 'Medicamento controlado',
  apetite: 'Apetite',
  motivo_apetite: 'Motivo (apetite)',
  alergia: 'Alergia/Intolerância',
  alergia_qual: 'Qual alergia',
  refeicoes_fora: 'Refeições fora de casa',
  refeicoes_quantas: 'Quantas refeições fora',
  refeicoes_quais: 'Quais refeições fora',
  vegetariano: 'Vegetariano/Vegano',
  alcool: 'Álcool',
  alcool_frequencia: 'Frequência (álcool)',
  tabagismo: 'Tabagismo',
  tabagismo_frequencia: 'Frequência (tabaco)',
  rotina_trabalho: 'Rotina de trabalho',
  horas_pe: 'Horas em pé',
  horas_sentado: 'Horas sentado',
  horas_tv: 'Horas de TV',
  exercicio_tipo: 'Tipo de exercício',
  exercicio_horario: 'Horário do exercício',
  exercicio_frequencia: 'Frequência do exercício',
  exercicio_duracao: 'Duração do exercício',
  historico_peso: 'Histórico de peso',
  motivacao: 'Motivação e hábitos emocionais',
  outras_informacoes: 'Outras informações',
};

const buildEmailHTML = (payload: Record<string, unknown>): string => {
  const rows = REQUIRED_FIELDS
    .filter((f) => payload[f] !== undefined && payload[f] !== '' && f !== 'lgpd_consent')
    .map((f) => {
      const label = escapeHTML(FIELD_LABELS[f] || f);
      const raw = payload[f];
      const val = Array.isArray(raw) ? raw.join(', ') : String(raw);
      return `<tr><td style="padding:6px 12px;border-bottom:1px solid #eee;font-weight:600;width:40%;vertical-align:top;">${label}</td><td style="padding:6px 12px;border-bottom:1px solid #eee;white-space:pre-wrap;">${escapeHTML(val)}</td></tr>`;
    })
    .join('\n');

  const nome = escapeHTML(String(payload.nome || ''));
  const sobrenome = escapeHTML(String(payload.sobrenome || ''));

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"><title>Nova pré-consulta — ${nome} ${sobrenome}</title></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1c1c1e;background:#f5f5f7;margin:0;padding:24px;">
  <div style="max-width:680px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08);">
    <div style="background:#000;color:#f5f5f7;padding:20px 24px;">
      <h1 style="margin:0;font-size:20px;font-weight:600;">Nova pré-consulta</h1>
      <p style="margin:4px 0 0;font-size:14px;color:#98989d;">${nome} ${sobrenome}</p>
    </div>
    <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.5;">
      ${rows}
    </table>
    <div style="padding:16px 24px;background:#f5f5f7;font-size:12px;color:#8e8e93;">
      Consentimento LGPD confirmado. Dado de saúde sensível (Art. 5º, XI) — uso exclusivo para a consulta.
    </div>
  </div>
</body>
</html>`;
};

/* ---------- Handler principal ---------- */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = env.ALLOWED_ORIGIN || '';

    // CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
          'Vary': 'Origin',
        },
      });
    }

    if (request.method !== 'POST') {
      return json({ ok: false, error: 'Método não permitido.' }, 405, origin);
    }

    const url = new URL(request.url);
    if (url.pathname !== '/submit') {
      return json({ ok: false, error: 'Endpoint não encontrado.' }, 404, origin);
    }

    // CORS: rejeita origens não autorizadas
    const reqOrigin = request.headers.get('Origin');
    if (reqOrigin !== origin) {
      return json({ ok: false, error: 'Origem não autorizada.' }, 403);
    }

    // Limite de tamanho do payload (PRD 8.2)
    const maxBytes = parseInt(env.MAX_PAYLOAD_BYTES || '20480', 10);
    const contentLength = parseInt(request.headers.get('Content-Length') || '0', 10);
    if (contentLength > maxBytes) {
      return json({ ok: false, error: 'Payload muito grande.' }, 413, origin);
    }

    let payload: Record<string, unknown>;
    try {
      const text = await request.text();
      if (text.length > maxBytes) {
        return json({ ok: false, error: 'Payload muito grande.' }, 413, origin);
      }
      payload = JSON.parse(text);
    } catch {
      return json({ ok: false, error: 'JSON inválido.' }, 400, origin);
    }

    // Honeypot (PRD 8.2 / M1.5) — descarta silenciosamente como sucesso
    if (payload.website) {
      return json({ ok: true }, 200, origin);
    }
    delete payload.website;

    // Rate limiting por IP (PRD 8.2 / M1.4)
    const clientIP = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'unknown';
    const ipHash = await hashIP(clientIP);
    const allowed = await checkRateLimit(env, ipHash);
    if (!allowed) {
      return json({ ok: false, error: 'Muitas tentativas. Tente novamente mais tarde.' }, 429, origin);
    }

    // Validação server-side (PRD 8.1 / seção 11)
    const errors = validatePayload(payload);
    if (errors.length > 0) {
      return json({ ok: false, error: 'Dados inválidos. Revise o formulário.' }, 422, origin);
    }

    // Sanitização anti-injeção de cabeçalho (PRD 8.2)
    const nome = stripCRLF(String(payload.nome || ''));
    const sobrenome = stripCRLF(String(payload.sobrenome || ''));
    const subject = stripCRLF(`Nova pré-consulta — ${nome} ${sobrenome}`);

    // Monta e envia via Resend
    const html = buildEmailHTML(payload);

    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: env.FROM_EMAIL,
          to: env.DEST_EMAIL,
          subject,
          html,
        }),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        console.error('Resend error:', res.status, errBody);
        return json({ ok: false, error: 'Não foi possível enviar agora. Tente novamente em instantes.' }, 502, origin);
      }

      return json({ ok: true }, 200, origin);
    } catch (err) {
      console.error('Resend fetch failed:', err);
      return json({ ok: false, error: 'Falha de comunicação com o serviço de e-mail.' }, 502, origin);
    }
  },
};
