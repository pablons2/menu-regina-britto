# PRs — Índice

> Cada PR do roadmap vive em um arquivo próprio, em Gherkin (BDD) + checklist de tasks e
> microtasks, agrupado **por módulo** — ver `docs/arquitetura-modular.md` para o que
> "módulo" significa aqui.

## Convenção

- `docs/prs/<modulo>/PR-<numero>-<slug>.md` — um PR por arquivo.
- Números com sufixo (`2.1`, `4.1`) são **extensões** do PR base, abertas depois dele,
  nunca em paralelo com ele.
- `docs/prs/<modulo>/BACKLOG.md` — itens já desenhados mas ainda sem PR agendado.
- Hoje só existe o módulo `nutricionista`. Quando um módulo novo entrar em escopo (ex.
  `psicologo`), ele ganha sua própria pasta irmã (`docs/prs/psicologo/`) com a mesma
  convenção — nada aqui pressupõe que só vai existir um módulo.

## Módulos

| Módulo | Status | Pasta |
|---|---|---|
| Nutricionista | Em desenvolvimento (escopo atual) | [`nutricionista/`](./nutricionista/) |
| Psicólogo | Não iniciado — apenas previsto na arquitetura | — |
| Assistente social | Não iniciado — apenas previsto na arquitetura | — |

## Ordem de execução — módulo Nutricionista

Definida em `.claude/rules/RULES-novas-funcionalidades.md` §1, após a inclusão das
frentes de balança Bluetooth, plano alimentar e refino do dashboard:

```
PR 0 → PR 1 → PR 2 → PR 2.1 → PR 3 → PR 4 → PR 4.1 → PR 8
```

PR 4.1 e PR 8 disputam a mesma área de tela (perfil do paciente) — **não abrir/paralelizar
os dois ao mesmo tempo**, para evitar conflito de merge.

Ver [`nutricionista/README.md`](./nutricionista/README.md) para a lista completa com
links.
