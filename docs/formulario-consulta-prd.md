# PRD + Especificação Técnica — Formulário de Pré-Consulta Nutricional

**Origem analisada:** https://form.jotform.com/243107544269660 ("Formulário Pré-Consulta")
**Destino:** formulário próprio (HTML/CSS/JS), hospedado em GitHub Pages, com envio por e-mail via backend serverless
**Autor do documento:** Claude (análise técnica)
**Data:** 03/09/2026

---

## 1. Contexto

O formulário atual roda no JotForm e cobre uma anamnese nutricional completa: dados pessoais, histórico clínico, hábitos alimentares, rotina, exercícios, histórico de peso e aspectos emocionais ligados à alimentação. É um formulário longo, dividido em 8 páginas (wizard), com campos condicionais (ex.: "Alergia? Sim → Qual?").

O pedido é substituir essa dependência externa por um formulário próprio, versionado no repositório, mantendo a mesma cobertura de dados, mas com identidade visual própria, melhor controle sobre segurança e sem custo de plataforma.

## 2. Objetivo do produto

Entregar um formulário multi-etapas, mobile-first, com estética Apple, que colete os mesmos dados do formulário original, valide tudo no cliente e no servidor, e envie o resultado por e-mail para `mreginabritto@gmail.com` sem expor esse endereço (ou qualquer segredo) no código-fonte público do repositório.

## 3. Escopo

**Dentro do escopo**
- Recriação de todas as 8 seções do formulário original, campo a campo.
- Sistema de validação client-side e server-side.
- Envio de e-mail via função serverless (o endereço de destino fica fora do repositório).
- Design system Apple-like, mobile-first, com dark mode automático.
- Proteção contra spam/bot, injeção de dados e abuso de endpoint.
- Aviso de consentimento LGPD (dado de saúde é dado sensível, Art. 5º, XI da LGPD).

**Fora do escopo (a menos que você peça depois)**
- Painel administrativo para a nutricionista ver respostas antigas.
- Persistência em banco de dados (o fluxo atual é "preencheu → virou e-mail", sem guardar histórico em lugar nenhum).
- Autenticação de pacientes.
- Assistente de IA para resumir respostas (mas a arquitetura já é desenhada para não quebrar se isso for adicionado depois — ver seção 8.4).

## 4. Por que ".env" sozinho não resolve no GitHub Pages

Vale alinhar isso antes de qualquer linha de código, porque muda a arquitetura inteira.

GitHub Pages serve arquivos estáticos direto para o navegador. Todo `.js` que ele entrega é lido por qualquer pessoa que abrir "Exibir código-fonte" ou a aba Network do navegador. Um arquivo `.env` processado em build time e "injetado" no JS final continua **visível no bundle final** — não existe servidor no meio para segurar o segredo. Ou seja: colocar o e-mail de destino num `.env` e depois montar o `fetch()` direto do navegador para um serviço de e-mail com esse endereço não esconde nada, só move o texto de um arquivo para outro.

A forma correta de esconder um segredo é ter **um componente que roda fora do navegador do usuário** — uma função serverless. Nela sim o `.env` (ou o mecanismo de "secrets" da plataforma) fica realmente inacessível ao público, porque o código roda no servidor da Cloudflare/Vercel/Netlify, não no dispositivo de quem preenche o formulário.

**Arquitetura resultante:**

```
[Navegador do paciente]                [Cloudflare Worker]              [Resend API]
  form.html (GitHub Pages)  --POST-->    /submit endpoint      --POST-->  envia e-mail
  script.js valida no client             valida de novo (nunca             para o endereço
  fetch() manda JSON                     confia só no client)              guardado como
                                          lê DEST_EMAIL e                  secret no Worker
                                          RESEND_API_KEY dos
                                          secrets do Worker
                                          (nunca aparecem no
                                          repositório)
```

O frontend continua 100% em GitHub Pages, como você pediu. Só o endpoint de envio mora em outro lugar — é uma URL a mais que o `script.js` chama, nada muda na forma como o site é hospedado ou publicado.

| Opção de backend | Onde fica o segredo | Custo | Quando escolher |
|---|---|---|---|
| **Cloudflare Workers + Resend** (recomendado) | `wrangler secret put` — nunca no git | Free tier generoso | Controle total, sem vendor lock-in forte, resposta rápida |
| Netlify/Vercel Functions | Variáveis de ambiente do painel | Free tier | Se você já for hospedar algo lá também |
| EmailJS | Chave pública fica exposta por design, mas o serviço já é feito pra isso (restringe por domínio/origin) | Free tier limitado | Prototipagem rápida, menos controle sobre validação server-side |
| Formspree | Endpoint com ID do form, não é secreto mas é protegido por rate limit deles | Free tier limitado | Solução mais rápida de implementar, menos flexível para regras próprias |

Este documento segue com **Cloudflare Workers + Resend** como escolha principal, porque é o único das opções acima que dá espaço real para validação server-side robusta e anti-abuso sob seu controle — que é o que você pediu ao falar em "arquitetura precisa" e "segurança".

## 5. Requisitos funcionais (mapeados do formulário original)

| Seção | Campos | Observação |
|---|---|---|
| 1. Dados Pessoais | Nome, Sobrenome, Data de Nascimento, Sexo, Idade, Altura | |
| 2. Dados Clínicos/Patologias | Objetivos, Dificuldade alimentar, Atitudes ao emagrecer, Patologias (múltipla escolha), Uso de medicamentos, Ansiedade/Depressão/Irritabilidade (múltipla escolha), Medicamento controlado, Apetite, Motivo | Vários campos condicionais |
| 3. Hábitos Alimentares | Alergia/Intolerância (+Qual), Refeições fora de casa (+Quantas/Quais), Vegetariano/Vegano/Não, Álcool (+Frequência), Tabagismo (+Frequência) | Todos com sub-campo condicional |
| 4. Rotina | Rotina de trabalho, Horas em pé, Horas sentado, Horas TV/computador | |
| 5. Exercícios Físicos | Tipo, Horário, Frequência, Duração | |
| 6. Histórico de Peso | Texto guiado (peso máx/mín, dietas anteriores, satisfação, dificuldade) | |
| 7. Motivação e Hábitos Emocionais | Texto guiado (motivação, sentimento atual, relação emoção×comida) | |
| 8. Outras Informações | Texto livre | |
| **Novo** — Consentimento LGPD | Checkbox obrigatório + link para política de privacidade | Não existia no original, necessário por ser dado de saúde |
| **Novo** — Honeypot anti-bot | Campo invisível | Proteção, não aparece pro usuário |

## 6. Requisitos não funcionais

- **Performance:** first load < 100kb (sem frameworks pesados — vanilla JS é suficiente aqui).
- **Responsividade:** mobile-first, breakpoints a partir de 375px.
- **Acessibilidade:** labels associados, navegação por teclado, contraste AA, mensagens de erro anunciadas via `aria-live`.
- **Disponibilidade:** formulário funciona offline até o momento do envio (dados ficam em memória/local até o submit); se o envio falhar, os dados não somem — usuário pode tentar de novo sem perder o preenchimento.
- **Privacidade (LGPD):** dado de saúde é dado sensível. Consentimento explícito, finalidade clara, e nenhum armazenamento além do e-mail em si (nada fica salvo em banco).
- **Sem dependência de conta Google/JotForm** para o funcionamento do formulário.

## 7. Design System — Apple-like, mobile-first

Não dá (nem é legal) empacotar a fonte San Francisco da Apple direto no CSS, mas o *stack* de sistema abaixo resolve isso de forma legítima: em dispositivos Apple, `-apple-system` **é** literalmente a SF Pro renderizada pelo próprio SO; em outros sistemas, cai graciosamente em fontes equivalentes.

```css
:root {
  /* Tipografia */
  --font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display",
               "Segoe UI", Roboto, Helvetica, Arial, sans-serif;

  /* Cores — modo claro */
  --color-bg: #F5F5F7;
  --color-surface: #FFFFFF;
  --color-text-primary: #1D1D1F;
  --color-text-secondary: #6E6E73;
  --color-accent: #0071E3;
  --color-accent-pressed: #0058B0;
  --color-border: #D2D2D7;
  --color-error: #FF3B30;
  --color-success: #34C759;

  /* Espaçamento (escala 4pt) */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px;
  --space-4: 16px; --space-5: 24px; --space-6: 32px; --space-7: 48px;

  /* Raio e sombra */
  --radius-md: 14px;
  --radius-lg: 20px;
  --shadow-card: 0 8px 30px rgba(0,0,0,0.06);

  /* Movimento */
  --ease-standard: cubic-bezier(0.4, 0, 0.2, 1);
  --duration-fast: 180ms;
  --duration-base: 280ms;
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: #000000;
    --color-surface: #1C1C1E;
    --color-text-primary: #F5F5F7;
    --color-text-secondary: #98989D;
    --color-border: #38383A;
  }
}
```

**Componentes-chave:**
- Barra de progresso fina no topo (8 segmentos, um por etapa), com transição suave entre steps.
- Inputs com label flutuante, altura mínima de 44px (alvo de toque recomendado pela HIG da Apple).
- Botões: primário sólido azul com `border-radius: var(--radius-md)`, secundário em texto simples ("Voltar").
- Cards com `backdrop-filter: blur(20px)` sutil para o cabeçalho fixo no mobile.
- Transição entre etapas: fade + slide horizontal de 16px, `var(--duration-base)`, sem libs externas (CSS puro com `@keyframes` ou View Transitions API).

## 8. Segurança — detalhado

### 8.1 Validação em duas camadas
Client-side valida para dar feedback imediato (UX). Server-side **revalida tudo do zero** — o Worker nunca confia no que o navegador mandou, porque um `fetch()` pode ser forjado por qualquer ferramenta (curl, Postman) ignorando o HTML inteiro.

### 8.2 Proteções no Worker (servidor)
- **CORS restrito**: só aceita requisições vindas da origem exata do GitHub Pages (`Access-Control-Allow-Origin` fixo, não `*`).
- **Rate limiting**: limite por IP (ex.: 5 submissões/hora) usando Cloudflare KV ou Durable Objects, evita flood.
- **Cloudflare Turnstile**: CAPTCHA invisível gratuito, sem fricção para o paciente, bloqueia bots antes de gastar cota de e-mail.
- **Honeypot**: campo `website` escondido via CSS (não `display:none`, que bots já ignoram — usar posicionamento fora da tela). Se vier preenchido, descarta a submissão silenciosamente.
- **Limite de tamanho de payload**: rejeita JSON acima de ~20kb (o texto livre mais longo do form não passa disso).
- **Sanitização anti-injeção de cabeçalho de e-mail**: todo campo que alimenta `subject`/`reply-to` remove `\r` e `\n` antes de montar a chamada da API de e-mail — sem isso, alguém poderia injetar cabeçalhos extras (CC oculto, novo destinatário) via um campo de texto comum.
- **Escaping no corpo do e-mail**: campos de texto livre são inseridos no template HTML do e-mail com escape de `<`, `>`, `&` — evita que uma resposta vire HTML/script executável se o e-mail for aberto num cliente que renderiza HTML.
- **Segredos**: `RESEND_API_KEY` e `DEST_EMAIL` como secrets do Worker (`wrangler secret put`), nunca em variável commitada.

### 8.3 Proteções no frontend
- **CSP** (Content-Security-Policy) via meta tag, bloqueando scripts inline não autorizados e conexões para domínios fora da allowlist (só o endpoint do Worker).
- Nenhum `eval`, nenhum `innerHTML` com dado do usuário sem sanitização — usar `textContent` para exibir qualquer coisa digitada de volta na tela (ex.: numa etapa de revisão antes do envio).
- Todos os `<input>` com `maxlength` correspondente ao limite validado no servidor (defesa em profundidade, não só estética).

### 8.4 Sobre "prompt injection"
Hoje o formulário não passa nenhum dado por um LLM — vai direto pro e-mail. Então prompt injection clássica (o texto do paciente tentando manipular um modelo de IA) não se aplica ainda. Mas como o formulário tem vários campos de texto livre bem sensíveis (histórico emocional, patologias), vale deixar registrado para o caso de, no futuro, você quiser um resumo automático das respostas via IA:

- Nunca inserir texto do paciente direto dentro de um prompt de sistema. Sempre tratar como *dado*, delimitado explicitamente (ex.: bloco JSON, ou tags claras tipo `<resposta_paciente>`), nunca como instrução.
- Se algum dia usar IA para resumir, pedir saída em formato estruturado (JSON com schema fixo) em vez de texto livre — reduz o espaço para o modelo "obedecer" a algo escondido no texto do paciente.
- Isso é só para o backend nesse cenário futuro — o formulário atual não precisa disso porque não há LLM no caminho, mas a arquitetura do Worker já separa dado de paciente (`payload.respostas`) de lógica de envio, então dá pra plugar isso depois sem redesenhar nada.

### 8.5 LGPD
Dado de saúde é dado sensível (Art. 5º, XI). Requisitos mínimos:
- Checkbox de consentimento obrigatório antes do envio, com link para uma página curta explicando finalidade (uso exclusivo da nutricionista para a consulta) e que não há venda/compartilhamento de dados.
- Nenhuma persistência além do e-mail — o Worker não grava nada em disco/KV além do necessário para rate limiting (e isso pode ser só um hash de IP + timestamp, não o conteúdo do formulário).

## 9. Estrutura de repositório recomendada

```
formulario-preconsulta/
├── index.html
├── /css
│   └── styles.css
├── /js
│   ├── validators.js
│   ├── formState.js
│   ├── stepper.js
│   └── main.js
├── /assets
│   └── logo.svg
├── worker/
│   ├── src/index.ts
│   ├── wrangler.toml
│   └── .dev.vars          (local only, no git — secrets de teste)
├── .gitignore              (inclui .dev.vars, .env)
└── README.md
```

---

## 10. Especificação modular em microtarefas

Cada módulo é pensado para caber em um commit/PR pequeno. Ordem recomendada de execução: **M0 → M1 → M2 → M3 → M4 → M5 → M6 → M7 → M8 → M9 → M10**. M1 (backend) pode ser feito em paralelo com M2/M3 (frontend), já que são independentes até M7.

### M0 — Setup do projeto
- [ ] Criar repositório (ou branch) para o novo formulário.
- [ ] Estrutura de pastas conforme seção 9.
- [ ] `.gitignore` cobrindo `.env`, `.dev.vars`, `node_modules`.
- [ ] README com instruções de rodar localmente (`npx serve` ou Live Server).

### M1 — Backend serverless (Cloudflare Worker)
- [ ] Criar projeto Worker (`npm create cloudflare@latest`).
- [ ] Configurar conta na Resend, verificar domínio de envio (ou usar domínio de teste deles no início).
- [ ] Definir secrets: `wrangler secret put RESEND_API_KEY`, `wrangler secret put DEST_EMAIL`, `wrangler secret put ALLOWED_ORIGIN`.
- [ ] Endpoint `POST /submit`: recebe JSON, valida schema (ver M1.1), monta e-mail, chama Resend.
- [ ] M1.1 — Schema de validação server-side (mesma regra da tabela da seção 11, reimplementada em TS, sem depender do client).
- [ ] M1.2 — Sanitização de headers (remover `\r\n` de campos usados em subject/reply-to).
- [ ] M1.3 — CORS restrito à origin do GitHub Pages.
- [ ] M1.4 — Rate limiting por IP via Cloudflare KV (janela de 1h, limite configurável).
- [ ] M1.5 — Checagem de honeypot (rejeita se campo `website` vier preenchido).
- [ ] M1.6 — Verificação de token do Cloudflare Turnstile antes de processar.
- [ ] M1.7 — Resposta padronizada (`{ok:true}` / `{ok:false, error:"..."}`), sem vazar detalhes internos em erro.
- [ ] Deploy do Worker (`wrangler deploy`), anotar a URL pública gerada.

### M2 — Design system (tokens CSS)
- [ ] Criar `styles.css` com as custom properties da seção 7 (cores, tipografia, espaçamento, raio, sombra, easing).
- [ ] Suporte a dark mode via `prefers-color-scheme`.
- [ ] Reset CSS mínimo (box-sizing, remoção de margin default, `-webkit-tap-highlight-color: transparent`).
- [ ] Componentes base: `.btn-primary`, `.btn-secondary`, `.input-field`, `.field-error`, `.progress-bar`.

### M3 — Estrutura HTML do wizard (8 etapas)
- [ ] M3.1 — Etapa 1: Dados Pessoais (nome, sobrenome, data nascimento, sexo, idade, altura).
- [ ] M3.2 — Etapa 2: Dados Clínicos/Patologias (inclui grupo de checkboxes de patologias e de sintomas emocionais).
- [ ] M3.3 — Etapa 3: Hábitos Alimentares (todos os campos condicionais Sim/Não).
- [ ] M3.4 — Etapa 4: Rotina.
- [ ] M3.5 — Etapa 5: Exercícios Físicos.
- [ ] M3.6 — Etapa 6: Histórico de Peso (textarea guiada).
- [ ] M3.7 — Etapa 7: Motivação e Hábitos Emocionais (textarea guiada).
- [ ] M3.8 — Etapa 8: Outras Informações + checkbox de consentimento LGPD + campo honeypot escondido.
- [ ] M3.9 — Barra de progresso e cabeçalho fixo com logo.
- [ ] M3.10 — Marcação semântica correta (`<fieldset>`/`<legend>` para grupos de rádio e checkbox, `<label for="">` em todo input).

### M4 — Motor de navegação entre etapas (JS)
- [ ] `formState.js`: objeto único guardando o estado de todas as respostas em memória.
- [ ] `stepper.js`: mostra/esconde etapa atual, atualiza barra de progresso, trava avanço se a etapa atual tiver erro de validação.
- [ ] Lógica de campos condicionais (ex.: mostrar "Qual?" só se "Alergia" = Sim).
- [ ] Botão "Voltar" preserva os dados já digitados (nada é resetado ao navegar entre etapas).

### M5 — Validadores (client-side)
- [ ] `validators.js` com uma função por tipo de regra: `required`, `minLength`, `maxLength`, `pattern`, `numberRange`, `validDate`, `atLeastOneChecked`.
- [ ] Aplicar as regras da tabela da seção 11 campo a campo.
- [ ] Exibir mensagem de erro inline, abaixo do campo, com `aria-live="polite"` para leitores de tela.
- [ ] Validação em `blur` (ao sair do campo) e novamente ao tentar avançar de etapa.
- [ ] Foco automático no primeiro campo com erro ao tentar avançar.

### M6 — Segurança client-side
- [ ] Meta tag de CSP restringindo `connect-src` só à URL do Worker.
- [ ] Campo honeypot posicionado fora da tela via CSS (não `display:none`).
- [ ] Sanitização de qualquer valor exibido de volta na tela (usar `textContent`, nunca `innerHTML` com dado do usuário).
- [ ] `maxlength` em todos os inputs de texto espelhando o limite validado no servidor.
- [ ] Widget do Cloudflare Turnstile embutido na última etapa.

### M7 — Integração de envio
- [ ] `main.js`: no submit final, monta o JSON com todas as respostas de `formState`.
- [ ] `fetch()` POST para a URL do Worker (M1), com timeout e tratamento de erro de rede.
- [ ] Estado de "enviando..." no botão (desabilitado, evita duplo clique).
- [ ] Tratamento de resposta: sucesso → tela de confirmação; erro → mensagem clara + dados permanecem preenchidos para nova tentativa.

### M8 — Estados de UI
- [ ] Tela de sucesso pós-envio (mensagem + ilustração simples, sem depender de imagem pesada).
- [ ] Tela de erro genérica (ex.: "não foi possível enviar agora, tente novamente em instantes").
- [ ] Indicador de progresso salvo (opcional: `localStorage` para retomar preenchimento se a aba fechar sem enviar — avaliar se você quer isso, dado que o conteúdo é sensível e ficaria no dispositivo do paciente).

### M9 — Acessibilidade
- [ ] Navegação completa via teclado (Tab, Enter avança, Shift+Tab volta).
- [ ] Contraste mínimo AA em todos os textos sobre fundo.
- [ ] `aria-current="step"` na etapa ativa da barra de progresso.
- [ ] Teste com leitor de tela (VoiceOver, já que o padrão visual é Apple, faz sentido testar no ecossistema deles primeiro).

### M10 — Deploy e CI/CD
- [ ] GitHub Actions: lint básico (ex.: `eslint` no JS) a cada push.
- [ ] Publicação automática do frontend no GitHub Pages a cada merge na branch principal.
- [ ] Deploy do Worker separado (`wrangler deploy` via Action própria, usando secret do GitHub Actions para `CLOUDFLARE_API_TOKEN` — esse sim é o único "segredo do repositório", e mesmo assim fica em GitHub Secrets, nunca em arquivo versionado).

### M11 — QA final
- [ ] Teste ponta a ponta em iPhone real (Safari) e Android (Chrome).
- [ ] Teste de todos os campos condicionais (ida e volta entre etapas sem perder estado).
- [ ] Teste de rate limit (confirmar que a 6ª tentativa na mesma hora é bloqueada).
- [ ] Teste de honeypot (preencher via DevTools e confirmar rejeição silenciosa).
- [ ] Confirmar que o e-mail chega formatado e legível em `mreginabritto@gmail.com`.
- [ ] Confirmar, inspecionando o bundle publicado, que nenhum segredo aparece em texto plano (busca por "resend", "api_key", o e-mail de destino no JS servido).

---

## 11. Tabela de validadores por campo

| Campo | Tipo | Obrigatório | Regra |
|---|---|---|---|
| Nome | texto | Sim | 2–60 caracteres, só letras/acentos/espaço |
| Sobrenome | texto | Sim | mesma regra do Nome |
| Data de Nascimento | data | Sim | data real de calendário, não pode ser futura, idade resultante entre 5 e 120 anos |
| Sexo | rádio | Sim | uma opção selecionada |
| Idade | número | Sim | inteiro, 1–120 |
| Altura (cm) | número | Sim | 50–250, decimais permitidos |
| Objetivos | texto longo | Sim | 1–500 caracteres |
| Dificuldade alimentar | texto longo | Sim | 1–500 caracteres |
| Atitudes ao emagrecer | texto longo | Não | até 500 caracteres |
| Patologias | checkbox múltiplo | Não | 0 ou mais selecionadas |
| Uso de medicamentos | texto longo | Não | até 300 caracteres |
| Ansiedade/Depressão/Irritabilidade | checkbox múltiplo | Não | 0 ou mais selecionadas |
| Medicamento controlado | texto longo | Condicional | obrigatório se algum sintoma acima marcado |
| Apetite | rádio | Sim | uma opção selecionada |
| Motivo (apetite) | texto longo | Não | até 300 caracteres |
| Alergia/Intolerância | rádio Sim/Não | Sim | — |
| Qual (alergia) | texto | Condicional | obrigatório se "Sim" acima |
| Refeições fora de casa | rádio Sim/Não | Sim | — |
| Quantas / Quais | número + texto | Condicional | obrigatórios se "Sim" acima |
| Vegetariano/Vegano/Não | rádio | Sim | uma opção |
| Álcool | rádio Sim/Não | Sim | — |
| Frequência (álcool) | texto | Condicional | obrigatório se "Sim" |
| Tabagismo | rádio Sim/Não | Sim | — |
| Frequência (tabaco) | texto | Condicional | obrigatório se "Sim" |
| Rotina de trabalho | texto longo | Sim | 1–800 caracteres |
| Horas em pé / sentado / TV | número | Sim | 0–24 cada, soma ideal ≤ 24 (aviso não bloqueante se passar) |
| Exercícios (tipo/horário/frequência/duração) | texto | Não | até 200 caracteres cada |
| Histórico de peso | texto longo | Sim | 1–1000 caracteres |
| Motivação e hábitos emocionais | texto longo | Sim | 1–1000 caracteres |
| Outras informações | texto longo | Não | até 1000 caracteres |
| Consentimento LGPD | checkbox | Sim | precisa estar marcado para habilitar o botão de envio |
| Honeypot (`website`) | texto (oculto) | — | precisa estar vazio; se vier preenchido, submissão é descartada |

## 12. Critérios de aceite gerais

- Nenhum segredo (e-mail de destino, chave de API) aparece em texto plano em qualquer arquivo do repositório GitHub Pages, incluindo o bundle final servido ao navegador.
- Todos os campos obrigatórios e condicionais da tabela da seção 11 são bloqueados corretamente no client e revalidados no servidor.
- Um envio malformado direto ao endpoint do Worker (via curl, ignorando o HTML) é rejeitado do mesmo jeito que seria pelo formulário.
- O e-mail final chega legível, com todas as respostas organizadas por seção, sem HTML quebrado nem headers injetados.
- Formulário utilizável de ponta a ponta em uma tela de 375px de largura sem scroll horizontal.

## 13. Próximos passos

Este documento cobre planejamento. Para a implementação, a sugestão é seguir a ordem M0→M11. Posso começar agora pelo M1 (Worker) e M2+M3 (HTML/CSS do wizard) — são as duas frentes que dão o esqueleto funcional mais rápido — ou, se preferir, começar por qualquer módulo específico.