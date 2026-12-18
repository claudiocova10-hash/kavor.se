(() => {
  'use strict';
  const survey = document.querySelector('.survey');
  const overview = survey.querySelector('.survey-overview');
  const output = overview.querySelector('output');
  const progress = overview.querySelector('progress');
  const reset = overview.querySelector('.clear-list');
  const prompt = overview.querySelector('.confirm-clear');
  const print = survey.querySelector('.print-list');
  const groups = [...survey.querySelectorAll('details')];
  const rows = [...survey.querySelectorAll('.buy-item')];
  const key = 'kavor_kopguide_v1';
  const checks = { husbil: new Set(), husvagn: new Set() };
  let type = 'husbil';

  function warnStorage() {
    overview.querySelector('.storage-info').textContent =
      'El navegador no puede guardar la lista. Las marcas nuevas solo se mantendrán mientras esta página siga abierta.';
  }

  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.type === 'husvagn') type = 'husvagn';
    for (const kind of Object.keys(checks)) {
      if (Array.isArray(saved?.[kind])) checks[kind] = new Set(saved[kind]);
    }
  } catch {
    warnStorage();
  }

  function save() {
    try {
      localStorage.setItem(key, JSON.stringify({
        type, husbil: [...checks.husbil], husvagn: [...checks.husvagn]
      }));
    } catch {
      warnStorage();
    }
  }

  function render() {
    for (const radio of overview.querySelectorAll('input')) radio.checked = radio.value === type;
    for (const row of rows) {
      row.hidden = !!row.dataset.for && row.dataset.for !== type;
      const box = row.querySelector('input');
      box.checked = !row.hidden && checks[type].has(box.value);
    }
    const count = survey.querySelectorAll('.buy-item input:checked').length;
    const total = survey.querySelectorAll('.buy-item:not([hidden])').length;
    progress.max = total;
    progress.value = count;
    output.textContent = count + ' de ' + total + ' comprobaciones realizadas';
    reset.disabled = !count;
    prompt.hidden = true;
    for (const group of groups) {
      const n = group.querySelectorAll('input:checked').length;
      const size = group.querySelectorAll('.buy-item:not([hidden])').length;
      group.querySelector('.subtotal').textContent = n + '/' + size;
      group.classList.toggle('complete', n === size);
    }
  }

  survey.addEventListener('change', event => {
    const input = event.target;
    if (input.type === 'radio') type = input.value;
    else if (input.checked) checks[type].add(input.value);
    else checks[type].delete(input.value);
    render();
    save();
  });

  reset.addEventListener('click', () => {
    prompt.querySelector('p').textContent = '¿Borrar las marcas de la lista de ' + (type === 'husbil' ? 'autocaravana' : 'caravana') + '? La otra lista no cambiará.';
    prompt.hidden = false;
    prompt.querySelector('.cancel').focus();
  });
  function cancel() {
    prompt.hidden = true;
    reset.focus();
  }
  prompt.querySelector('.cancel').addEventListener('click', cancel);
  prompt.addEventListener('keydown', event => {
    if (event.key === 'Escape') cancel();
  });
  prompt.querySelector('.confirm').addEventListener('click', () => {
    checks[type].clear();
    render();
    save();
    overview.querySelector('input:checked').focus();
  });

  let folded;
  window.addEventListener('beforeprint', () => {
    if (folded) return;
    folded = groups.filter(group => !group.open);
    for (const group of folded) group.open = true;
  });
  window.addEventListener('afterprint', () => {
    for (const group of folded || []) group.open = false;
    folded = null;
  });
  print.addEventListener('click', () => window.print());
  overview.hidden = false;
  print.hidden = false;
  render();
})();
