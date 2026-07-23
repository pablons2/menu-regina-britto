# Rules — Novas Funcionalidades (Balança BLE, Plano Alimentar/PDF, Dashboard)

> Complementa `AGENTS.md` e `roadmap-nextjs-bdd.md`. Este documento define regras
> transversais que valem para os três agentes novos (`bluetooth-scale-agent`,
> `meal-plan-builder-agent`, `admin-dashboard-agent`) e como essas frentes se encaixam
> no roadmap já aprovado.
>
> Os PRs citados abaixo (2.1, 4.1, 8) foram detalhados em BDD (Gherkin + tasks/microtasks)
> em `docs/prs/nutricionista/`. Os caminhos de arquivo citados neste documento seguem a
> convenção modular definida em `docs/arquitetura-modular.md`
> (`lib/core/**` = compartilhado entre módulos, `lib/modules/nutricionista/**` = específico
> desta profissão).

---

## 1. Onde isso entra no roadmap existente

Nenhuma dessas três frentes substitui os PRs já definidos — elas **estendem** o backlog
futuro. Sugestão de encaixe:

| Novo escopo | PR sugerido | Depende de |
|---|---|---|
| Antropometria via balança Bluetooth + fallback manual | **PR 2.1** (extensão da Etapa 6 do PR 2, antes considerada só manual) | PR 2 (stepper do formulário já existente) |
| Construtor de plano alimentar + PDF + envio | **PR 8** (substitui/expande o antigo PR 8 "flags de atenção" — renumerar se necessário) | PR 4 (dashboard) e PR 3 (gateway pattern já validado) |
| Melhoria do fluxo administrativo (hub por paciente) | **PR 4.1** (refino do PR 4 antes de virar backlog "fechado") | PR 4 |

Ordem de execução recomendada dentro da primeira entrega revisada:
**PR 0 → PR 1 → PR 2 → PR 2.1 → PR 3 → PR 4 → PR 4.1 → PR 8**

Não abrir os três PRs em paralelo por agentes diferentes sem coordenação — PR 4.1 e PR 8
competem pelo mesmo espaço de tela (perfil do paciente) e devem ser sequenciados, não
paralelizados, para evitar conflito de merge na mesma área de UI.

---

## 2. Regra de arquitetura: gateway por domínio, sem exceção

Toda nova fonte de dados externa introduzida por essas três frentes segue o padrão já
definido no PR 0 — **nunca** chamar `fetch`/`axios` direto em componente, e **nunca**
importar `navigator.bluetooth` fora do adapter dedicado:

- `lib/modules/nutricionista/gateways/antropometria.gateway.ts` (frontend) — persistência
  das leituras (bluetooth ou manual), consumido tanto pelo formulário público quanto pelo
  dashboard. Chama a API do backend Node — nunca escreve direto no Supabase a partir do
  client.
- `lib/modules/nutricionista/bluetooth/scale-adapter.ts` (frontend) — única porta de
  entrada para a Web Bluetooth API.
- `lib/modules/nutricionista/gateways/plano-alimentar.gateway.ts` (frontend) — CRUD de
  planos alimentares e disparo de geração/envio de PDF, via API do backend.
- `backend/src/modules/nutricionista/pdf/plano-alimentar-pdf.ts` (backend) — geração do
  documento, chamada apenas a partir do serviço Node (`backend/`), nunca do client nem de
  uma rota do Next.js. Gerado **sob demanda a cada envio/reenvio**, sem persistir o
  arquivo — a fonte de verdade é sempre o registro do plano alimentar versionado no
  Postgres (Supabase).

Stack de referência (ver `docs/arquitetura-modular.md` §2): frontend em Next.js na
Vercel, backend em Node na Vercel (repo/deploy separado), Supabase (Postgres) como banco
de dados de domínio. O frontend nunca acessa o Supabase diretamente para dado clínico —
só o backend tem a service role key.

---

## 3. Regra de dados clínicos sensíveis

- Toda leitura de balança ou item de plano alimentar carrega **origem e timestamp**
  (`fonte`, `medido_em` / `criado_em`) — nunca sobrescrever um valor anterior sem manter
  histórico. Dado antropométrico e plano alimentar são, na prática, prontuário — tratar
  com a mesma seriedade do bloco de histórico de saúde já definido em
  `plano-form.md` §8.
- Nenhum cálculo nutricional (calorias, macros, % de gordura corporal) pode ser inferido
  por modelo de linguagem ou estimativa "aproximada" no código — sempre a partir de base
  de dados de composição de alimentos definida (ex. TACO) ou do dado bruto retornado pela
  própria balança. Se a fonte de dados nutricional ainda não foi definida com a
  nutricionista, **isso é um bloqueador de PR 8**, não um detalhe a resolver depois.

---

## 4. Regra de compatibilidade e fallback

- Web Bluetooth API não existe no Safari/iOS — qualquer UI construída para a balança deve
  detectar isso e **degradar para o formulário manual sem fricção visível**, nunca exibir
  erro técnico ao paciente.
- Geração de PDF é sempre server-side, no backend Node (`backend/`) — nunca depender de
  `window.print()`, geração client-side, ou de uma rota do próprio Next.js, por
  consistência de layout e possibilidade de reenvio por e-mail sem o navegador da
  nutricionista aberto. Como o PDF não é persistido como arquivo (é regerado a cada
  envio/reenvio), os dados do plano alimentar precisam estar sempre versionados no
  Postgres (Supabase) **antes** do envio — nunca gerar/enviar a partir de estado que só
  existe em memória no client.

---

## 5. Regra de autoria clínica

O sistema **auxilia** o cálculo e a organização — nunca decide a conduta nutricional
sozinho. Isso vale para:
- Plano alimentar: sempre montado/editado pela nutricionista; nenhuma sugestão automática
  de dieta é publicada sem revisão explícita.
- Flags de atenção (comportamento alimentar, PR 8 do roadmap original): seguem visíveis
  apenas à profissional, nunca geram texto de "diagnóstico" automático ao paciente.

---

## 6. Critério de handoff entre agentes

Quando uma task tocar mais de uma área (ex.: exibir o histórico de pesagens dentro do
perfil do paciente), a regra é:
- `bluetooth-scale-agent` é dono do **adapter e da captura da leitura** no formulário
  público.
- `admin-dashboard-agent` é dono de **como essa leitura é exibida** no perfil do
  paciente.
- Nenhum dos dois deve duplicar o gateway `antropometria.gateway.ts` — é compartilhado,
  definido uma única vez, consumido dos dois lados.

O mesmo vale para `meal-plan-builder-agent` (dono do editor + cálculo + PDF) e
`admin-dashboard-agent` (dono de onde/como o plano aparece na navegação do dashboard).

---

## 7. Checklist antes de abrir PR de qualquer uma dessas três frentes

- [ ] Segue o gateway pattern (nenhuma chamada HTTP/Bluetooth direta em componente)
- [ ] Tem fallback ou estado vazio/erro tratado explicitamente
- [ ] Dado sensível (antropometria, plano alimentar) versionado, nunca sobrescrito
- [ ] Nenhum cálculo nutricional inventado sem base de dados definida
- [ ] Mobile-first validado (a nutricionista também usa o dashboard pelo celular entre
      consultas)
- [ ] PR referencia este documento e o `plano-form.md`/`roadmap-nextjs-bdd.md`
      correspondente na descrição
