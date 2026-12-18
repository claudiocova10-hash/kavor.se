(() => {
  const guide = document.querySelector('#batteriguide');
  if (!guide) return;
  const capacity = guide.querySelector('#battery-ah');
  const level = guide.querySelector('#battery-level');
  const percent = guide.querySelector('#battery-percent');
  const error = guide.querySelector('#battery-error');
  const results = guide.querySelector('.battery-results');
  const format = new Intl.NumberFormat('sv-SE', { maximumFractionDigits: 2 });

  function update() {
    const raw = capacity.value.trim().replace(',', '.');
    const ah = /^\d+(?:\.\d+)?$/.test(raw) ? Number(raw) : NaN;
    const valid = ah >= 1 && ah <= 10000;
    const charge = Number(level.value);
    percent.textContent = charge + ' %';
    level.setAttribute('aria-valuetext', percent.textContent);
    capacity.setAttribute('aria-invalid', String(!valid));
    error.hidden = valid;
    results.hidden = !valid;
    guide.querySelector('.battery-key').hidden = !valid;
    if (!valid) return;

    for (const row of results.querySelectorAll('[data-reserve]')) {
      const reserve = Number(row.dataset.reserve);
      const available = ah * Math.max(0, charge - reserve) / 100;
      row.querySelector('strong').textContent = format.format(available) + ' Ah';
      row.style.setProperty('--stored', charge + '%');
      row.style.setProperty('--protected', Math.min(charge, reserve) + '%');
    }
  }

  capacity.addEventListener('input', update);
  level.addEventListener('input', update);
  guide.querySelector('.battery-inputs').hidden = false;
  update();
})();
