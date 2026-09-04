# Worker — Formulário de Pré-Consulta (Regina Britto Nutricionista)

Cloudflare Worker que recebe o POST do formulário em `/submit`, valida, sanitiza e envia o e-mail via Resend.

## Pré-requisitos

- Node.js 18+
- Conta na Cloudflare (free tier é suficiente)
- Conta no [Resend](https://resend.com) com API key e domínio de envio verificado

## Setup local

```bash
cd worker
npm install

# 1. Copie o template de secrets de desenvolvimento
cp .dev.vars.example .dev.vars
#    Edite .dev.vars com seus valores de TESTE (RESEND_API_KEY, DEST_EMAIL, etc.)

# 2. Crie o KV namespace para rate limiting
npx wrangler kv namespace create RATE_LIMIT
#    Anote o ID retornado e cole em wrangler.toml → [[kv_namespaces]] → id

# 3. Rode localmente
npm run dev
#    Worker disponível em http://localhost:8787
```

## Deploy para produção

```bash
# 1. Defina os secrets diretamente na Cloudflare (NUNCA em arquivo)
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put DEST_EMAIL
npx wrangler secret put ALLOWED_ORIGIN
npx wrangler secret put FROM_EMAIL

# 2. Atualize wrangler.toml:
#    - ALLOWED_ORIGIN em [vars] → URL do GitHub Pages (https://<usuario>.github.io)
#    - id do KV namespace criado

# 3. Deploy
npm run deploy
#    Anote a URL pública gerada (ex.: https://regina-form-worker.<sua-conta>.workers.dev)
```

## Após o deploy — integrar com o frontend

Com a URL pública do Worker em mãos, atualize **dois arquivos** no frontend:

### 1. `formulario-preconsulta/js/main.js` (linha 16)
```js
const WORKER_ENDPOINT = 'https://regina-form-worker.<sua-conta>.workers.dev/submit';
```

### 2. CSP nos HTMLs (`index.html` e `form.html`, linha 21)
```
connect-src 'self' https://regina-form-worker.<sua-conta>.workers.dev;
```
(Substitua o placeholder `WORKER_ORIGIN` pela URL base do Worker, **sem** o `/submit`.)

## Secrets x Variáveis

| Nome | Tipo | Onde | Descrição |
|------|------|------|-----------|
| `RESEND_API_KEY` | Secret | `wrangler secret put` | Chave da API Resend |
| `DEST_EMAIL` | Secret | `wrangler secret put` | E-mail da nutricionista |
| `ALLOWED_ORIGIN` | Secret | `wrangler secret put` | URL exata do GitHub Pages (CORS) |
| `FROM_EMAIL` | Secret | `wrangler secret put` | Remetente verificado no Resend |
| `RATE_LIMIT_MAX` | Var | `wrangler.toml [vars]` | Máx. de envios por IP por janela |
| `RATE_LIMIT_WINDOW_SECONDS` | Var | `wrangler.toml [vars]` | Janela de rate limiting (segundos) |
| `MAX_PAYLOAD_BYTES` | Var | `wrangler.toml [vars]` | Tamanho máximo do payload |

## Segurança (PRD seção 8.2)

- **CORS restrito**: só aceita a origem exata definida em `ALLOWED_ORIGIN`
- **Rate limiting**: por hash SHA-256 do IP, armazenado no KV com TTL (não guarda o IP em texto)
- **Honeypot**: campo `website` — se preenchido, descarta silenciosamente como `{ok:true}`
- **Limite de payload**: ~20kb
- **Sanitização anti-header-injection**: `\r` e `\n` removidos de campos usados em `subject`
- **Escape HTML**: todos os campos de texto livre são escapados no corpo do e-mail
- **Validação server-side**: revalida todo o schema do PRD seção 11, nunca confia no client
- **Nenhum segredo em arquivo versionado**: secrets via `wrangler secret put`, `.dev.vars` no `.gitignore`

## LGPD (PRD seção 8.5)

Dado de saúde é dado sensível (Art. 5º, XI da LGPD). O Worker:
- Não persiste o conteúdo do formulário em banco/KV
- Só armazena um hash de IP + contador para rate limiting (com expiração automática)
- Exige consentimento explícito (`lgpd_consent: true`) validado no servidor
