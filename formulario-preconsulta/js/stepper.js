/* ==========================================================================
   stepper.js — Motor de navegação do wizard + campos condicionais (PRD M4/M5)
   - Mostra/esconde etapa atual, atualiza barra de progresso
   - Trava avanço se a etapa atual tiver erro de validação
   - Lógica de campos condicionais via data-show-when / data-show-value
   - Botão "Voltar" preserva dados (estado fica no DOM/form)
   ========================================================================== */

const Stepper = (() => {
  let steps = [];
  let current = 0;
  let onProgress = null;
  let onSubmit = null;

  /* ---------- Regras de validação por etapa (PRD seção 11) ----------
     Cada regra: { id, run: () => errorMsg }
     `run` lê o valor do DOM e retorna string de erro (vazio se válido).
  */
  const STEP_RULES = [
    // Etapa 1 — Dados Pessoais
    [
      { id: 'nome', run: () => Validators.name(document.getElementById('nome').value) },
      { id: 'sobrenome', run: () => Validators.name(document.getElementById('sobrenome').value) },
      { id: 'data_nascimento', run: () => Validators.validDate(document.getElementById('data_nascimento').value) },
      { id: 'sexo', run: () => Validators.oneRadioSelected('sexo'), group: true },
      { id: 'idade', run: () => Validators.integerRange(document.getElementById('idade').value, 1, 120) },
      { id: 'altura_cm', run: () => Validators.decimalRange(document.getElementById('altura_cm').value, 50, 250) },
    ],
    // Etapa 2 — Dados Clínicos/Patologias
    [
      { id: 'objetivos', run: () => Validators.textRange(document.getElementById('objetivos').value, 1, 500) },
      { id: 'dificuldade_alimentar', run: () => Validators.textRange(document.getElementById('dificuldade_alimentar').value, 1, 500) },
      { id: 'atitudes_emagrecer', run: () => Validators.textRange(document.getElementById('atitudes_emagrecer').value, 0, 500, false) },
      { id: 'uso_medicamentos', run: () => Validators.textRange(document.getElementById('uso_medicamentos').value, 0, 300, false) },
      { id: 'medicamento_controlado', run: () => {
        const checked = document.querySelectorAll('input[name="sintomas_emocionais"]:checked').length > 0;
        const v = document.getElementById('medicamento_controlado').value;
        if (checked) return Validators.textRange(v, 1, 300);
        return Validators.textRange(v, 0, 300, false);
      }},
      { id: 'apetite', run: () => Validators.oneRadioSelected('apetite'), group: true },
      { id: 'motivo_apetite', run: () => Validators.textRange(document.getElementById('motivo_apetite').value, 0, 300, false) },
    ],
    // Etapa 3 — Hábitos Alimentares
    [
      { id: 'alergia', run: () => Validators.oneRadioSelected('alergia'), group: true },
      { id: 'alergia_qual', run: () => {
        const sim = document.querySelector('input[name="alergia"]:checked')?.value === 'sim';
        const v = document.getElementById('alergia_qual').value;
        return sim ? Validators.textRange(v, 1, 200) : '';
      }},
      { id: 'refeicoes_fora', run: () => Validators.oneRadioSelected('refeicoes_fora'), group: true },
      { id: 'refeicoes_quantas', run: () => {
        const sim = document.querySelector('input[name="refeicoes_fora"]:checked')?.value === 'sim';
        const v = document.getElementById('refeicoes_quantas').value;
        return sim ? Validators.integerRange(v, 1, 30) : '';
      }},
      { id: 'refeicoes_quais', run: () => {
        const sim = document.querySelector('input[name="refeicoes_fora"]:checked')?.value === 'sim';
        const v = document.getElementById('refeicoes_quais').value;
        return sim ? Validators.textRange(v, 1, 300) : '';
      }},
      { id: 'vegetariano', run: () => Validators.oneRadioSelected('vegetariano'), group: true },
      { id: 'alcool', run: () => Validators.oneRadioSelected('alcool'), group: true },
      { id: 'alcool_frequencia', run: () => {
        const sim = document.querySelector('input[name="alcool"]:checked')?.value === 'sim';
        const v = document.getElementById('alcool_frequencia').value;
        return sim ? Validators.textRange(v, 1, 200) : '';
      }},
      { id: 'tabagismo', run: () => Validators.oneRadioSelected('tabagismo'), group: true },
      { id: 'tabagismo_frequencia', run: () => {
        const sim = document.querySelector('input[name="tabagismo"]:checked')?.value === 'sim';
        const v = document.getElementById('tabagismo_frequencia').value;
        return sim ? Validators.textRange(v, 1, 200) : '';
      }},
    ],
    // Etapa 4 — Rotina
    [
      { id: 'rotina_trabalho', run: () => Validators.textRange(document.getElementById('rotina_trabalho').value, 1, 800) },
      { id: 'horas_pe', run: () => Validators.decimalRange(document.getElementById('horas_pe').value, 0, 24) },
      { id: 'horas_sentado', run: () => Validators.decimalRange(document.getElementById('horas_sentado').value, 0, 24) },
      { id: 'horas_tv', run: () => Validators.decimalRange(document.getElementById('horas_tv').value, 0, 24) },
    ],
    // Etapa 5 — Exercícios (todos opcionais)
    [
      { id: 'exercicio_tipo', run: () => Validators.textRange(document.getElementById('exercicio_tipo').value, 0, 200, false) },
      { id: 'exercicio_horario', run: () => Validators.textRange(document.getElementById('exercicio_horario').value, 0, 200, false) },
      { id: 'exercicio_frequencia', run: () => Validators.textRange(document.getElementById('exercicio_frequencia').value, 0, 200, false) },
      { id: 'exercicio_duracao', run: () => Validators.textRange(document.getElementById('exercicio_duracao').value, 0, 200, false) },
    ],
    // Etapa 6 — Histórico de Peso
    [
      { id: 'historico_peso', run: () => Validators.textRange(document.getElementById('historico_peso').value, 1, 1000) },
    ],
    // Etapa 7 — Motivação e Hábitos Emocionais
    [
      { id: 'motivacao', run: () => Validators.textRange(document.getElementById('motivacao').value, 1, 1000) },
    ],
    // Etapa 8 — Outras Informações + LGPD
    [
      { id: 'outras_informacoes', run: () => Validators.textRange(document.getElementById('outras_informacoes').value, 0, 1000, false) },
      { id: 'lgpd_consent', run: () => Validators.consentChecked(document.getElementById('lgpd_consent')) },
    ],
  ];

  /* ---------- Helpers de UI ---------- */
  const showStep = (i) => {
    steps.forEach((s, idx) => s.classList.toggle('is-current', idx === i));
    updateProgress(i);
    const nextBtn = document.getElementById('btn-next');
    const backBtn = document.getElementById('btn-back');
    if (backBtn) backBtn.disabled = i === 0;
    if (nextBtn) {
      nextBtn.textContent = (i === steps.length - 1) ? 'Enviar' : 'Avançar';
    }
    // Foco no primeiro input da etapa (acessibilidade)
    const first = steps[i].querySelector('input, textarea, select');
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 50);
    if (onProgress) onProgress(i, steps.length);
  };

  const updateProgress = (i) => {
    const segs = document.querySelectorAll('.progress-bar__segment');
    segs.forEach((seg, idx) => {
      seg.classList.toggle('is-active', idx === i);
      seg.classList.toggle('is-done', idx < i);
      seg.setAttribute('aria-current', idx === i ? 'step' : 'false');
    });
  };

  /* ---------- Validação da etapa atual ---------- */
  const validateStep = (i) => {
    const rules = STEP_RULES[i] || [];
    let firstErrorEl = null;
    let allOk = true;

    rules.forEach((rule) => {
      const err = rule.run();
      // Para grupos (radio/checkbox), localiza pelo name; caso contrário por id.
      const el = rule.group
        ? document.querySelector(`input[name="${rule.id}"]`)
        : document.getElementById(rule.id);
      if (!el) return;
      const wrapper = el.closest('.field, .field-group');
      const errEl = wrapper?.querySelector('.field__error, .field-group__error');

      if (err) {
        allOk = false;
        if (wrapper) wrapper.classList.add('has-error');
        if (errEl) {
          errEl.textContent = err;
          errEl.setAttribute('role', 'status');
        }
        if (!firstErrorEl) firstErrorEl = el;
      } else {
        if (wrapper) wrapper.classList.remove('has-error');
        if (errEl) errEl.textContent = '';
      }
    });

    if (firstErrorEl) firstErrorEl.focus({ preventScroll: false });
    return allOk;
  };

  /* ---------- Campos condicionais ----------
     Elementos com [data-show-when] aparecem só quando o input nomeado
     tiver o valor igual a [data-show-value].
  */
  const initConditionals = () => {
    document.querySelectorAll('[data-show-when]').forEach((cond) => {
      const sourceName = cond.getAttribute('data-show-when');
      const expected = cond.getAttribute('data-show-value');
      const sources = document.querySelectorAll(`input[name="${sourceName}"]`);

      const toggle = () => {
        const checked = document.querySelector(`input[name="${sourceName}"]:checked`);
        const match = checked && checked.value === expected;
        cond.classList.toggle('is-visible', !!match);
        // Limpa o campo condicional quando escondido (evita enviar dado obsoleto)
        if (!match) {
          cond.querySelectorAll('input, textarea, select').forEach((el) => {
            if (el.type === 'radio' || el.type === 'checkbox') el.checked = false;
            else el.value = '';
          });
        }
      };

      sources.forEach((s) => s.addEventListener('change', toggle));
      toggle();
    });
  };

  /* ---------- Navegação ---------- */
  const next = () => {
    if (!validateStep(current)) return;
    if (current === steps.length - 1) {
      if (onSubmit) onSubmit();
      return;
    }
    current++;
    showStep(current);
  };

  const back = () => {
    if (current === 0) return;
    current--;
    showStep(current);
  };

  /* ---------- Validação em blur por campo ---------- */
  const initBlurValidation = () => {
    STEP_RULES.forEach((rules, stepIdx) => {
      rules.forEach((rule) => {
        // Para grupos (radio/checkbox), localiza pelo name; caso contrário por id.
        const el = rule.group
          ? document.querySelector(`input[name="${rule.id}"]`)
          : document.getElementById(rule.id);
        if (!el) return;
        const eventName = (el.type === 'radio' || el.type === 'checkbox') ? 'change' : 'blur';
        // Para grupos de rádio/checkbox, anexar a todos os inputs do grupo
        const targets = el.matches('input[type="radio"], input[type="checkbox"]')
          ? document.querySelectorAll(`input[name="${el.name}"]`)
          : [el];
        targets.forEach((t) => {
          t.addEventListener(eventName, () => {
            // Só valida se a etapa atual já tiver sido visitada
            if (stepIdx !== current) return;
            const err = rule.run();
            const wrapper = el.closest('.field, .field-group');
            const errEl = wrapper?.querySelector('.field__error, .field-group__error');
            if (err) {
              if (wrapper) wrapper.classList.add('has-error');
              if (errEl) errEl.textContent = err;
            } else {
              if (wrapper) wrapper.classList.remove('has-error');
              if (errEl) errEl.textContent = '';
            }
          });
        });
      });
    });
  };

  /* ---------- Inicialização ---------- */
  const init = ({ onProgressCb, onSubmitCb } = {}) => {
    steps = Array.from(document.querySelectorAll('.step'));
    onProgress = onProgressCb || null;
    onSubmit = onSubmitCb || null;
    if (!steps.length) return;

    initConditionals();
    initBlurValidation();

    document.getElementById('btn-next')?.addEventListener('click', next);
    document.getElementById('btn-back')?.addEventListener('click', back);

    // Teclado: Enter avança (exceto em textareas e selects)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'SELECT') {
        const activeStep = steps[current];
        if (activeStep && activeStep.contains(e.target)) {
          e.preventDefault();
          next();
        }
      }
    });

    showStep(0);
  };

  return { init, next, back, validateStep };
})();
