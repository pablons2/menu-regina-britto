/* ==========================================================================
   main.js — Orquestra o formulário: stepper + estado + envio (PRD M7/M8)

   IMPORTANTE (PRD seção 4 e 8.2):
   O endpoint de envio é um Cloudflare Worker. A URL NÃO contém segredo
   nenhum — é apenas um endpoint público. Os segredos (RESEND_API_KEY,
   DEST_EMAIL) ficam como secrets do Worker, nunca no repositório.

   Enquanto o Worker não estiver deployado, defina WORKER_ENDPOINT como ''
   e o formulário mostrará a tela de erro (esperado — sem backend não há envio).
   ========================================================================== */

(() => {
  // URL pública do Cloudflare Worker (M1 do PRD).
  // Após `wrangler deploy` (ver worker/README.md), cole aqui a URL pública
  // do endpoint /submit. Ex.:
  //   https://regina-form-worker.<sua-conta>.workers.dev/submit
  // E atualize também WORKER_ORIGIN na CSP dos HTMLs (index.html / form.html).
  const WORKER_ENDPOINT = '';

  const form = document.getElementById('form-preconsulta');
  const screenSuccess = document.getElementById('screen-success');
  const screenError = document.getElementById('screen-error');
  const screenErrorText = document.getElementById('screen-error-text');
  const btnNext = document.getElementById('btn-next');
  const btnRetry = document.getElementById('btn-retry');

  const showForm = () => {
    form.style.display = '';
    screenSuccess.style.display = 'none';
    screenError.style.display = 'none';
  };

  const showSuccess = () => {
    form.style.display = 'none';
    screenSuccess.style.display = 'block';
  };

  const showError = (msg) => {
    form.style.display = 'none';
    screenError.style.display = 'block';
    if (msg) screenErrorText.textContent = msg;
  };

  /* ---------- Envio (PRD M7) ---------- */
  const submit = async () => {
    // Revalida todas as etapas antes de enviar (defesa em profundidade).
    const steps = document.querySelectorAll('.step');
    for (let i = 0; i < steps.length; i++) {
      if (!Stepper.validateStep(i)) {
        // stepper.showStep não é exportado; re-exibimos via clique programático
        // movendo para a etapa com erro:
        return;
      }
    }

    // Coleta estado consolidado
    const payload = FormState.collectFromForm(form);

    // Honeypot: se preenchido, descarta silenciosamente como sucesso (PRD 8.2).
    if (payload.website) {
      showSuccess();
      return;
    }

    // Remove o honeypot do payload que vai ao servidor.
    delete payload.website;

    if (!WORKER_ENDPOINT) {
      showError('O envio ainda não está configurado. Avise a nutricionista.');
      return;
    }

    btnNext.disabled = true;
    const originalText = btnNext.textContent;
    btnNext.textContent = 'Enviando...';

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      const res = await fetch(WORKER_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (res.ok) {
        FormState.clear();
        showSuccess();
      } else {
        const data = await res.json().catch(() => ({}));
        showError(data.error || 'Não foi possível enviar agora. Tente novamente em instantes.');
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        showError('O envio demorou demais. Verifique sua conexão e tente novamente.');
      } else {
        showError('Falha de rede. Verifique sua conexão e tente novamente.');
      }
    } finally {
      btnNext.disabled = false;
      btnNext.textContent = originalText;
    }
  };

  /* ---------- Inicialização ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    Stepper.init({
      onProgressCb: (i, total) => {
        // Atualiza título da página por etapa (UX)
        const step = document.querySelector(`.step[data-step="${i + 1}"]`);
        const title = step?.querySelector('.step__title')?.textContent;
        if (title) document.title = `${title} | Pré-Consulta`;
      },
      onSubmitCb: submit,
    });

    btnRetry?.addEventListener('click', showForm);
  });
})();
