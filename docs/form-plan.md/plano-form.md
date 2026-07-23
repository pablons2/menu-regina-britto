# Plano: Formulário de Pré-Consulta Nutricional

> Documento de planejamento para a construção do formulário de pré-consulta de um sistema web voltado a nutricionistas. Elaborado com visão clínica (o que o profissional realmente precisa saber antes do primeiro atendimento) e visão de produto (UX, estrutura de dados, fluxo de implementação).

---

## 1. Objetivo do formulário

Coletar, **antes da primeira consulta**, as informações mínimas necessárias para que o nutricionista chegue à sessão com uma visão clínica inicial do paciente — reduzindo tempo de anamnese presencial e permitindo perguntas mais direcionadas.

Princípios de design:
- **Curto o suficiente para ser concluído** (meta: 8–12 min), longo o suficiente para ser clinicamente útil.
- **Progressivo**: dividido em blocos/etapas (stepper), não uma página única gigante.
- **Sem jargão técnico** — perguntas em linguagem acessível ao paciente leigo.
- **Campos sensíveis (saúde mental, peso, TCA) tratados com cuidado de tom e opção de "prefiro não responder".**
- **Adaptável por objetivo**: perguntas condicionais mudam se o paciente busca emagrecimento, ganho de massa, saúde esportiva, condição clínica (diabetes, renal, gestante), etc.

---

## 2. Estrutura geral (etapas do formulário)

1. Dados pessoais e de contato
2. Objetivo da consulta
3. Histórico de saúde
4. Histórico alimentar e hábitos atuais
5. Estilo de vida (sono, atividade física, estresse)
6. Antropometria (dados que o paciente consegue informar)
7. Exames e medicações
8. Relação com a comida / comportamento alimentar
9. Preferências e restrições alimentares
10. Expectativas e observações finais

Cada etapa deve ter uma barra de progresso e permitir salvar rascunho (o paciente pode não terminar de uma vez).

---

## 3. Detalhamento por bloco

### 3.1 Dados pessoais e de contato
| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| Nome completo | texto | Sim | |
| Data de nascimento | data | Sim | calcula idade automaticamente |
| Sexo biológico | seleção única (F/M/Intersexo) | Sim | relevante para cálculo de TMB/necessidades |
| Gênero (se diferente) | texto opcional | Não | inclusão |
| E-mail | e-mail | Sim | validação de formato |
| Telefone/WhatsApp | texto | Sim | máscara de telefone |
| Cidade/Estado | texto | Não | |
| Profissão | texto | Não | impacta rotina alimentar |
| Como conheceu o nutricionista | seleção | Não | indicador de marketing, não clínico |

### 3.2 Objetivo da consulta
- Pergunta principal (múltipla escolha, permite mais de um):
  - Emagrecimento
  - Ganho de massa muscular
  - Reeducação alimentar
  - Performance esportiva
  - Controle de condição clínica (diabetes, hipertensão, dislipidemia, etc.)
  - Saúde da gestação/lactação
  - Saúde infantil (se for consulta de responsável por menor)
  - Transtorno alimentar / relação com comida
  - Outro (campo livre)
- Campo aberto: "O que te motivou a buscar acompanhamento agora?"
- **Esse campo direciona quais blocos condicionais aparecem depois** (ex.: gestante → bloco extra de pré-natal; atleta → bloco de performance).

### 3.3 Histórico de saúde
- Possui diagnóstico médico atual? (múltipla escolha + "outro"): diabetes tipo 1/2, hipertensão, dislipidemia, hipo/hipertireoidismo, SOP, doença renal, doença hepática, doenças gastrointestinais (refluxo, gastrite, SII, doença celíaca), câncer, cardiopatias, nenhuma
- Cirurgias prévias relevantes (ex. bariátrica) — data e tipo
- Histórico familiar relevante (diabetes, obesidade, cardiopatias, câncer) — múltipla escolha
- Uso de suplementos atualmente (sim/não + quais)
- Alergias e intolerâncias alimentares (lista comum + campo livre): lactose, glúten, proteína do leite, frutos do mar, oleaginosas, ovo, outro
- Sintomas gastrointestinais frequentes (checkbox): inchaço, constipação, diarreia, refluxo, gases, nenhum

### 3.4 Histórico alimentar e hábitos atuais
- Quantas refeições faz por dia (número)
- Horários habituais das refeições (campo de texto livre ou grade simples: café, almoço, lanche, jantar, ceia)
- Quem prepara as refeições (própria pessoa / família / marmita / restaurante / apps de entrega)
- Consome bebida alcoólica? (frequência: nunca/raramente/semanal/diária + quantidade)
- Consumo de água por dia (faixa: <500ml, 500ml–1L, 1–2L, 2L+)
- Já fez dieta antes? (sim/não → se sim: qual tipo, resultado, por que parou)
- Uso de diuréticos, laxantes ou indutores de saciedade sem prescrição (sim/não) — sinal de alerta

### 3.5 Estilo de vida
- Pratica atividade física? (sim/não → tipo, frequência semanal, duração)
- Qualidade do sono (escala 1–5) e horas médias de sono
- Nível de estresse percebido (escala 1–5)
- Rotina de trabalho (sedentária, ativa, turnos irregulares)
- Fumante? (sim/não/ex-fumante)

### 3.6 Antropometria (autorreportada, será confirmada na consulta)
- Peso atual (kg)
- Altura (cm)
- Peso que considera ideal / meta (opcional)
- Houve variação de peso recente? (ganhou/perdeu/estável + quantos kg nos últimos 6 meses)
- Circunferência abdominal (opcional, com instrução de como medir)

> ⚠️ Nota de produto: deixar claro no formulário que esses dados serão **remedidos profissionalmente na consulta** — o valor autorreportado é só para triagem.

### 3.7 Exames e medicações
- Upload de exames laboratoriais recentes (PDF/imagem, opcional)
- Data do último exame de sangue
- Medicações em uso contínuo (campo livre, nome + dosagem se souber)
- Uso de anticoncepcional ou reposição hormonal (se aplicável)

### 3.8 Relação com a comida / comportamento alimentar
Tratar com tom acolhedor e opção de pular.
- Como descreveria sua relação com a comida hoje (escala ou texto livre)
- Já se sentiu descontrole em relação à comida (episódios de compulsão)? (sim/não/prefiro não responder)
- Já recebeu diagnóstico ou suspeita de transtorno alimentar? (sim/não/prefiro não responder)
- Come por motivos emocionais (estresse, tédio, ansiedade)? (nunca/às vezes/frequentemente)

> Se houver sinalização de risco (compulsão frequente + histórico de TA), o sistema deve **alertar o nutricionista antes da consulta**, não tentar triar/diagnosticar automaticamente.

### 3.9 Preferências e restrições alimentares
- Segue algum padrão alimentar (vegetariano, vegano, low carb, jejum intermitente, kosher, halal, outro)
- Alimentos que não gosta / recusa
- Alimentos que não pode consumir por outros motivos (religião, ética)
- Orçamento disponível para alimentação (baixo/médio/alto) — ajuda a montar plano viável

### 3.10 Expectativas e observações finais
- O que espera alcançar com o acompanhamento (texto livre)
- Prazo que tem em mente (opcional)
- Alguma informação adicional que gostaria de compartilhar antes da consulta (texto livre)
- Consentimento (checkbox obrigatório): concorda com o uso dos dados conforme a política de privacidade (LGPD) e ciência de que o formulário não substitui avaliação presencial

---

## 4. Regras de negócio e lógica condicional

- Se **objetivo = gestante/lactante** → exibir bloco extra: semana gestacional, acompanhamento pré-natal, intercorrências.
- Se **objetivo = performance esportiva** → exibir bloco extra: modalidade, frequência de treino, uso de suplementos ergogênicos.
- Se **idade < 18** → formulário deve ser preenchido por responsável, com campo de nome do responsável e parentesco.
- Se **sinalização de risco em comportamento alimentar** → marcar registro internamente com tag de atenção, visível só ao profissional, nunca ao paciente.
- Se **histórico clínico marcado (ex. doença renal, diabetes)** → sugerir ao nutricionista, no painel dele, materiais/checklists específicos (não obrigatório no MVP).

---

## 5. Estrutura de dados sugerida (alto nível)

```
PreConsultaForm
├── paciente_id
├── dados_pessoais { nome, data_nascimento, sexo, email, telefone, cidade }
├── objetivo { categorias[], motivacao_texto }
├── historico_saude { diagnosticos[], cirurgias[], historico_familiar[], alergias[], sintomas_gi[] }
├── habitos_alimentares { refeicoes_dia, horarios, quem_prepara, alcool, agua, dietas_previas[] }
├── estilo_vida { atividade_fisica, sono, estresse, rotina_trabalho, fumante }
├── antropometria { peso, altura, variacao_peso, circunferencia_abdominal }
├── exames_medicacoes { exames_anexos[], medicacoes[] }
├── comportamento_alimentar { relacao_comida, compulsao, diagnostico_ta, comer_emocional }
├── preferencias { padrao_alimentar, alimentos_recusados[], restricoes_religiosas, orcamento }
├── observacoes_finais { expectativa, prazo, texto_livre }
├── consentimento_lgpd (bool)
├── status (rascunho | enviado | revisado_pelo_profissional)
├── flags_atencao[] (interno, não visível ao paciente)
└── criado_em / atualizado_em
```

---

## 6. UX e acessibilidade

- Formulário em **etapas (stepper)** com barra de progresso e opção "salvar e continuar depois".
- Perguntas sensíveis (comportamento alimentar) devem vir **acompanhadas de uma frase de acolhimento** antes do bloco (ex.: "As próximas perguntas nos ajudam a te oferecer um cuidado mais completo. Você pode pular qualquer uma delas.").
- Todos os campos sensíveis com opção "prefiro não responder".
- Responsivo (mobile-first — grande parte dos pacientes preencherá pelo celular).
- Tempo estimado de preenchimento visível no início.
- Confirmação de envio + e-mail para o paciente e notificação para o nutricionista.

---

## 7. Fases de implementação sugeridas

| Fase | Escopo | Entregável |
|---|---|---|
| 1 – MVP | Blocos 1, 2, 3, 4, 6, 10 (essenciais) + envio simples | Formulário funcional single-flow, sem lógica condicional |
| 2 | Blocos 5, 7, 9 + lógica condicional por objetivo | Formulário adaptativo |
| 3 | Bloco 8 (comportamento alimentar) + sistema de flags de atenção para o profissional | Camada clínica sensível |
| 4 | Painel do nutricionista: visualização estruturada da resposta, exportação em PDF, histórico de formulários por paciente | Integração com prontuário |
| 5 | Melhorias: salvar rascunho, upload de exames, notificações automáticas, LGPD/consentimento formal | Produto maduro |

---

## 8. Pontos de atenção legal/ético (Brasil)

- **LGPD**: dados de saúde são "dados sensíveis" — exigem consentimento explícito e finalidade clara. Preciso de termo de consentimento e política de privacidade acessíveis no formulário.
- O formulário **não deve emitir diagnóstico automático** (ex. não calcular "você pode ter TCA"), apenas coletar informação para o profissional avaliar.
- Armazenamento de exames/anexos deve seguir boas práticas de segurança (criptografia em repouso, acesso restrito ao profissional responsável).

---

## 9. Próximos passos sugeridos

1. Validar com o nutricionista quais campos são realmente indispensáveis no MVP (evitar formulário longo demais e queda de conclusão).
2. Definir stack técnica (ex.: formulário em React + backend com banco relacional ou Firestore) — a definir conforme o restante do sistema.
3. Prototipar o fluxo em wireframe antes de codar.
4. Implementar Fase 1 (MVP) e testar com pacientes reais/beta.