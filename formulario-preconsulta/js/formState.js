/* ==========================================================================
   formState.js — Estado único em memória de todas as respostas (PRD M4)
   Não persiste em localStorage (dado sensível LGPD — PRD seção 8.5).
   ========================================================================== */

const FormState = (() => {
  const state = {};

  const set = (key, value) => { state[key] = value; };
  const get = (key) => state[key];
  const getAll = () => ({ ...state });
  const clear = () => {
    for (const k of Object.keys(state)) delete state[k];
  };

  // Coleta valores do formulário a partir dos elementos DOM nomeados.
  // Inputs de checkbox (grupos) viram arrays; demais viram string/boolean.
  const collectFromForm = (form) => {
    const data = new FormData(form);
    const result = {};
    for (const [key, value] of data.entries()) {
      if (result[key] === undefined) {
        result[key] = value;
      } else if (Array.isArray(result[key])) {
        result[key].push(value);
      } else {
        result[key] = [result[key], value];
      }
    }
    // Honeypot
    const honeypot = form.querySelector('input[name="website"]');
    if (honeypot) result.website = honeypot.value;
    // Consentimento LGPD
    const consent = form.querySelector('input[name="lgpd_consent"]');
    if (consent) result.lgpd_consent = consent.checked;
    Object.assign(state, result);
    return result;
  };

  return { set, get, getAll, clear, collectFromForm };
})();
