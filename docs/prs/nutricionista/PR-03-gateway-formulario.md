# PR 3 — Gateway/integração do formulário com o backend

Módulo: `nutricionista`.

**Feature:** Como sistema, quero persistir as respostas do formulário de pré-consulta de
forma confiável, para que a nutricionista tenha acesso a elas no dashboard.

```gherkin
Scenario: Envio bem-sucedido
  Given que o paciente concluiu o formulário
  When o gateway envia o payload para a API
  Then a API retorna 201 com o id do registro
  And o status do registro é "enviado"

Scenario: Falha de rede no envio
  Given que o paciente concluiu o formulário
  When a chamada à API falha por problema de rede
  Then o formulário exibe uma mensagem de erro amigável
  And os dados preenchidos não são perdidos (permanecem no estado local)
```

**Tasks:**
- [ ] Definir contrato REST com o backend Node (`backend/`, que persiste no Postgres do
      Supabase): `POST /api/v1/pre-consultas`, `GET /api/v1/pre-consultas`,
      `GET /api/v1/pre-consultas/:id` — implementar as rotas correspondentes em
      `backend/src/modules/nutricionista/routes/pre-consultas.routes.ts`
- [ ] `NEXT_PUBLIC_API_URL` (frontend) aponta para a URL do backend publicado na Vercel
- [ ] Tratamento de erro/retry em `lib/modules/nutricionista/gateways/pre-consulta.gateway.ts`
- [ ] Persistência local temporária (rascunho) via `localStorage` ou API de draft
- [ ] Documentar contrato via JSDoc dos tipos de request/response no próprio gateway

**Microtasks:**
- [ ] `feat(pre-consulta): define contrato de API com o backend`
- [ ] `feat(backend): implementa rotas de pre-consultas persistindo no Supabase`
- [ ] `feat(pre-consulta): adiciona tratamento de erro e retry no gateway`
- [ ] `feat(pre-consulta): adiciona persistência local de rascunho`

**Critérios de "pronto":**
- [ ] Este é o gateway pattern de referência citado por `.claude/rules/RULES-novas-funcionalidades.md`
      §2 — qualquer gateway novo (antropometria, plano alimentar) segue a mesma forma
- [ ] Falha de rede nunca resulta em perda silenciosa dos dados preenchidos
- [ ] Registro de pré-consulta persistido no Postgres (Supabase) pelo backend — o
      frontend nunca escreve nele diretamente
