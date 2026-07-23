# Módulo Nutricionista — PRs

> Escopo atual e único módulo em desenvolvimento. Ver `docs/arquitetura-modular.md` para
> a fronteira entre `core/` (compartilhado) e `modules/nutricionista/` (específico).
> Fonte clínica de verdade: `docs/form-plan.md/plano-form.md`. Fonte de regras
> transversais (balança, plano alimentar, dashboard): `.claude/rules/RULES-novas-funcionalidades.md`
> e os agentes `.claude/agents/{bluetooth-scale,meal-plan-builder,admin-dashboard}-agent.md`.

## Primeira entrega (ordem de execução)

| PR | Título | Depende de | Dono sugerido | Status |
|---|---|---|---|---|
| [PR 0](./PR-00-fundacao.md) | Fundação do projeto | — | — | ✅ Código concluído (2026-07-22). Falta só provisionar Supabase/Vercel (ação humana) |
| [PR 1](./PR-01-autenticacao.md) | Autenticação (Google + credenciais) | PR 0 | — | ✅ Código concluído (2026-07-22). Falta rodar a migration/provisionar Supabase (ação humana, mesmo bloqueio do PR 0) |
| [PR 2](./PR-02-formulario-pre-consulta.md) | Formulário de pré-consulta (MVP) | PR 0 | — | ⏭️ Próximo |
| [PR 2.1](./PR-02.1-antropometria-bluetooth.md) | Antropometria via balança Bluetooth + fallback manual | PR 2 | `bluetooth-scale-agent` | Não iniciado |
| [PR 3](./PR-03-gateway-formulario.md) | Gateway/integração do formulário com o backend | PR 2 | — | Não iniciado |
| [PR 4](./PR-04-dashboard.md) | Dashboard da nutricionista (listagem + detalhe) | PR 1, PR 3 | — | Não iniciado |
| [PR 4.1](./PR-04.1-perfil-paciente.md) | Perfil do paciente como hub central | PR 4 | `admin-dashboard-agent` | Não iniciado |
| [PR 8](./PR-08-plano-alimentar.md) | Construtor de plano alimentar + cálculo + PDF + envio | PR 4, PR 3 | `meal-plan-builder-agent` | Não iniciado |

> Ver o checklist detalhado de cada PR para o estado exato (tasks marcadas `[x]`). Um novo
> contexto/sessão deve ler o PR marcado "⏭️ Próximo" e seu checklist antes de começar.

⚠️ PR 4.1 e PR 8 competem pela mesma área de tela (perfil do paciente) — sequenciar, não
paralelizar.

## Backlog (sem PR agendado ainda)

Ver [`BACKLOG.md`](./BACKLOG.md): reconstrução da landing/link-tree, página de currículo,
lógica condicional do formulário, flags de atenção de comportamento alimentar, upload de
exames/rascunho/notificações, migração de domínio.
