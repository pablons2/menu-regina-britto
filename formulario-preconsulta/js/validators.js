/* ==========================================================================
   validators.js — Regras de validação client-side (PRD seção 11)
   Cada função retorna uma string de erro (vazio se válido).
   ========================================================================== */

const Validators = (() => {
  const nameRegex = /^[A-Za-zÀ-ÿ\s'-]{2,60}$/;

  const required = (v) => {
    const ok = v !== null && v !== undefined && String(v).trim() !== '';
    return ok ? '' : 'Campo obrigatório.';
  };

  const minLength = (v, n) => {
    const s = String(v ?? '').trim();
    return s.length >= n ? '' : `Mínimo de ${n} caracteres.`;
  };

  const maxLength = (v, n) => {
    const s = String(v ?? '');
    return s.length <= n ? '' : `Máximo de ${n} caracteres.`;
  };

  const pattern = (v, regex, msg) => (regex.test(String(v ?? '').trim()) ? '' : msg);

  const numberRange = (v, min, max) => {
    const n = Number(v);
    if (Number.isNaN(n)) return 'Informe um número válido.';
    return (n >= min && n <= max) ? '' : `Valor deve estar entre ${min} e ${max}.`;
  };

  const validDate = (v) => {
    if (!v) return 'Informe uma data.';
    const d = new Date(v + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return 'Data inválida.';
    if (d > new Date()) return 'A data não pode ser futura.';
    const age = ageFromDate(v);
    if (age < 5 || age > 120) return 'Idade resultante deve estar entre 5 e 120 anos.';
    return '';
  };

  const ageFromDate = (dateStr) => {
    const d = new Date(dateStr + 'T00:00:00');
    const now = new Date();
    let age = now.getFullYear() - d.getFullYear();
    const m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
    return age;
  };

  const atLeastOneChecked = (groupName) => {
    const checked = document.querySelectorAll(`input[name="${groupName}"]:checked`);
    return checked.length > 0 ? '' : 'Selecione ao menos uma opção.';
  };

  const oneRadioSelected = (groupName) => {
    const checked = document.querySelector(`input[name="${groupName}"]:checked`);
    return checked ? '' : 'Selecione uma opção.';
  };

  const name = (v) => {
    if (required(v)) return required(v);
    return pattern(v, nameRegex, 'Use apenas letras, acentos, espaços, hífen ou apóstrofo (2–60 caracteres).');
  };

  const textRange = (v, min, max, requiredField = true) => {
    if (requiredField && required(v)) return required(v);
    if (!v) return '';
    if (minLength(v, min)) return minLength(v, min);
    return maxLength(v, max);
  };

  const integerRange = (v, min, max, requiredField = true) => {
    if (requiredField && required(v)) return required(v);
    if (!v && v !== 0) return '';
    const n = Number(v);
    if (!Number.isInteger(n)) return 'Informe um número inteiro.';
    return numberRange(v, min, max);
  };

  const decimalRange = (v, min, max, requiredField = true) => {
    if (requiredField && required(v)) return required(v);
    if (!v && v !== 0) return '';
    return numberRange(v, min, max);
  };

  const consentChecked = (el) => (el && el.checked ? '' : 'É necessário aceitar o consentimento para enviar.');

  return {
    required, minLength, maxLength, pattern, numberRange,
    validDate, ageFromDate, atLeastOneChecked, oneRadioSelected,
    name, textRange, integerRange, decimalRange, consentChecked,
  };
})();
