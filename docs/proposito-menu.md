# Propósito e Finalidade do Menu (`menu_html`)

> Documento de análise do site estático atual (`menu_html/`), como base de entendimento antes da reconstrução em Next.js. Cobre o que existe hoje, para que serve, e por que precisa ser reconstruído.

---

## 1. O que é

`menu_html/` é o site estático (HTML + Tailwind via CDN + JS puro) publicado hoje em **nutrireginabritto.com.br** (domínio customizado, ver `CNAME`, hospedagem tipo GitHub Pages) para **Regina Britto**, nutricionista com atendimento em **Maceió** e **Piranhas (AL)**.

Arquivos e papéis:

| Arquivo | Papel |
|---|---|
| `index.html` | Página principal — um **"link in bio"** minimalista (logo, foto, menu de 4 botões, ícones sociais, modal de clínicas). É a porta de entrada real hoje (compartilhada no Instagram). |
| `web_site.html` | Versão alternativa, mais antiga, **estilo site institucional completo** (W3.CSS): seções Home / Onde Atendo / Sobre / Contato, depoimentos, formulário de contato genérico. Parece ser um formato anterior sendo substituído pelo link-tree enxuto do `index.html` — sinal de mudança de estratégia (institucional → hub de links mobile-first). |
| `curriculo.html` | Página de currículo com link para `curriculo.pdf`, reaproveitando o mesmo modal de clínicas. |
| `static/main.js` | Renderiza o menu principal dinamicamente a partir de um array (`list_menu_principal`), controla abrir/fechar do modal de clínicas e da sidebar do `web_site.html`. |
| `static/style.css` | Estilos complementares ao Tailwind/W3.css. |
| `CNAME` | Aponta o domínio customizado — confirma hospedagem estática. |

---

## 2. Finalidade (objetivo de negócio)

O site funciona como **hub central de contato e conversão** — um único link compartilhado nas redes sociais que substitui múltiplos links soltos. Concretamente, ele existe para:

1. **Agendamento via WhatsApp** — os botões "Maceió" e "Piranhas" abrem o WhatsApp com mensagem pré-formatada de agendamento. A segmentação por cidade sugere intenção futura de rotear para agendas/atendentes diferentes por praça de atendimento.
2. **Pré-cadastro/pré-consulta** — botão que leva a um formulário **hospedado externamente no Jotform**. É a etapa que reduz o tempo de anamnese presencial (ver `docs/form-plan.md/plano-form.md` para o desenho clínico completo dessa etapa).
3. **Localização das clínicas parceiras** — modal com deep links do Google Maps para os locais físicos de atendimento (hoje: Fisio + Recovery, Nutriclin; historicamente também Villa Spa e uma "Clínica E. Avançada", removidas nos commits `d62a0e8` e `fe05709`).
4. **Identidade de marca** — reforça a paleta visual (cream/sage/burgundy/soft-pink), logo e presença institucional (Instagram, WhatsApp, LinkedIn ainda placeholder).
5. **Credibilidade profissional** — página de currículo, usada em prospecção/parcerias com clínicas.

Em resumo: **não é um site de conteúdo, é um funil de conversão** — visitante do Instagram → um clique → WhatsApp ou formulário.

---

## 3. Limitações técnicas atuais (motivo da reconstrução)

- **Tailwind via CDN em runtime**, sem build/purge — bundle desnecessário, sem tipagem, sem tree-shaking.
- **HTML pouco semântico**: `<div>`/`<span>` no lugar de `<nav>`, `<main>`, `<section>`, `<button>`; poucos atributos ARIA.
- **Menu renderizado via `innerHTML`** concatenando strings a partir de um array JS solto — sem sanitização, sem tipos, sem testes; risco de XSS se esse array passar a receber dado dinâmico.
- **Formulário de pré-cadastro é externo (Jotform)**: a nutricionista não é dona dos dados, não há integração com um futuro dashboard/prontuário, e não há espaço para a lógica condicional clínica desenhada em `plano-form.md` (gestante, atleta, sinalização de risco, etc.).
- **Sem dashboard**: nenhuma visão estruturada das respostas — consulta manual no Jotform.
- **Sem autenticação/controle de acesso.**
- **`web_site.html` mistura W3.CSS + Tailwind CDN** (dois design systems concorrendo) e tem um formulário de contato apontando para um endpoint inexistente (`/action_page.php`).
- **Responsividade não é mobile-first de fato** (classes tipo `w3-hide-medium` remendando o layout), apesar de a maioria dos pacientes acessar pelo celular.
- **Duplicação de modal de clínicas** entre `index.html` e `curriculo.html`.

Esses pontos justificam a reconstrução em Next.js: build real, componentes tipados, HTML semântico por padrão, formulário e dashboard como parte do mesmo sistema (dono dos dados), e autenticação para a área da nutricionista.

Ver `docs/roadmap-nextjs-bdd.md` para o plano de PRs/tasks da reconstrução.
