(() => {
  'use strict';

  // EU JRC PVGIS v5.3, PVGIS-ERA5, MRcalc horirrad=1, 2014–2023.
  // Sum H(h)_m for each calendar month / all its days (including leap days).
  // Horizontal surface, kWh/m²/day. Source queries are linked in the guide.
  // ISO country → location → average full-sun hours per day, January through December.
  const sitesByCountry = {
    SE: {
      'Varberg': [0.43, 1.18, 2.5, 4.54, 5.75, 6.17, 5.67, 4.36, 2.81, 1.38, 0.54, 0.29], // 57.11, 12.25
      'Stockholm': [0.34, 1.03, 2.32, 4.35, 5.61, 6.22, 5.8, 4.42, 2.74, 1.26, 0.42, 0.2], // 59.33, 18.07
      'Luleå': [0.08, 0.6, 2.12, 4.06, 5.39, 6.1, 5.41, 3.96, 2.15, 0.81, 0.14, 0.01], // 65.58, 22.15
    },
    DK: {
      'Billund': [0.51, 1.22, 2.47, 4.42, 5.38, 5.82, 5.31, 4.32, 2.83, 1.42, 0.62, 0.35], // 55.73, 9.12
      'København': [0.49, 1.28, 2.48, 4.43, 5.58, 5.96, 5.34, 4.35, 2.94, 1.42, 0.62, 0.34], // 55.68, 12.57
      'Skagen': [0.44, 1.19, 2.56, 4.71, 6.02, 6.54, 6.09, 4.62, 2.98, 1.43, 0.54, 0.29], // 57.72, 10.59
    },
    NO: {
      'Bergen': [0.18, 0.72, 1.91, 3.97, 4.92, 5.31, 4.79, 3.66, 2.25, 1.08, 0.25, 0.11], // 60.39, 5.32
      'Oslo': [0.34, 1.02, 2.39, 4.16, 5.14, 5.77, 5.25, 3.94, 2.42, 1.14, 0.36, 0.19], // 59.91, 10.75
      'Svolvær': [0.02, 0.38, 1.51, 3.24, 4.55, 5.19, 4.81, 3.38, 1.81, 0.7, 0.08, 0], // 68.23, 14.57
      'Tromsø': [0.01, 0.3, 1.48, 3.33, 4.51, 4.42, 4.2, 2.81, 1.51, 0.5, 0.04, 0], // 69.65, 18.96
    },
    FI: {
      'Helsinki': [0.26, 0.84, 2.27, 4.32, 5.78, 6.35, 5.75, 4.39, 2.59, 1.13, 0.35, 0.15], // 60.17, 24.94
      'Rovaniemi': [0.06, 0.48, 1.83, 3.64, 4.81, 5.38, 4.62, 3.2, 1.69, 0.64, 0.1, 0], // 66.5, 25.73
    },
    DE: {
      'Berlin': [0.64, 1.53, 2.68, 4.36, 5.29, 5.67, 5.22, 4.52, 3.23, 1.68, 0.85, 0.48], // 52.52, 13.4
      'Cochem': [0.79, 1.59, 2.82, 4.44, 5.11, 5.57, 5.18, 4.48, 3.26, 1.73, 0.96, 0.57], // 50.15, 7.17
      'Hamburg': [0.58, 1.36, 2.53, 4.42, 5.11, 5.57, 5.05, 4.33, 3, 1.58, 0.75, 0.4], // 53.55, 9.99
      'Lübeck': [0.58, 1.37, 2.56, 4.48, 5.26, 5.7, 5.15, 4.41, 3.06, 1.56, 0.74, 0.4], // 53.87, 10.69
      'München': [1.17, 2.13, 3.47, 4.75, 5.03, 5.84, 5.54, 4.71, 3.58, 2.28, 1.37, 0.93], // 48.14, 11.58
    },
    AT: {
      'Innsbruck': [1.47, 2.48, 3.86, 5.01, 4.95, 5.62, 5.28, 4.55, 3.64, 2.53, 1.61, 1.16], // 47.27, 11.4
      'Salzburg': [1.08, 2.12, 3.41, 4.65, 4.79, 5.69, 5.36, 4.52, 3.39, 2.25, 1.31, 0.84], // 47.8, 13.04
    },
    CH: {
      'Interlaken': [1.65, 2.69, 4.28, 5.75, 6.05, 5.96, 5.78, 5.05, 4.03, 2.87, 1.82, 1.37], // 46.69, 7.86
    },
    HR: {
      'Dubrovnik': [1.76, 2.61, 4.07, 5.44, 6.17, 6.92, 7.04, 6.23, 4.7, 3.23, 1.87, 1.54], // 42.65, 18.09
      'Poreč': [1.56, 2.44, 4.08, 5.39, 6.1, 6.94, 6.81, 5.96, 4.37, 2.91, 1.71, 1.3], // 45.23, 13.6
      'Rovinj': [1.57, 2.44, 4.08, 5.39, 6.1, 6.94, 6.81, 5.96, 4.37, 2.91, 1.71, 1.3], // 45.08, 13.64
      'Split': [1.72, 2.55, 4.12, 5.47, 6.14, 6.93, 7.03, 6.16, 4.59, 3.17, 1.81, 1.46], // 43.51, 16.44
    },
    IT: {
      'Cavallino-Treporti': [1.5, 2.32, 3.99, 5.29, 5.85, 6.73, 6.51, 5.74, 4.24, 2.79, 1.62, 1.22], // 45.46, 12.47
      'Lazise': [1.61, 2.41, 3.93, 4.96, 5.39, 6.28, 6.07, 5.33, 4.04, 2.67, 1.6, 1.26], // 45.51, 10.73
      'Rimini': [1.66, 2.53, 4.05, 5.41, 5.99, 6.9, 6.76, 5.96, 4.37, 2.96, 1.74, 1.42], // 44.06, 12.57
      'Roma': [1.88, 2.8, 4.15, 5.48, 6.24, 7.06, 7.11, 6.25, 4.6, 3.24, 1.98, 1.69], // 41.9, 12.5
    },
    FR: {
      'Argelès-sur-Mer': [2.02, 2.93, 4.22, 5.62, 6.43, 6.93, 6.87, 5.98, 4.61, 3.24, 2.2, 1.75], // 42.55, 3.02
      'Biarritz': [1.55, 2.42, 3.52, 4.79, 5.5, 5.8, 5.73, 5.33, 4.29, 2.92, 1.74, 1.41], // 43.48, -1.56
      'Nice': [1.87, 2.79, 4.33, 5.57, 6.37, 6.89, 6.99, 6.14, 4.69, 3.15, 2.04, 1.57], // 43.7, 7.27
      'Paris': [0.88, 1.81, 3.01, 4.7, 5.43, 5.84, 5.62, 4.82, 3.66, 2.12, 1.18, 0.76], // 48.86, 2.35
    },
    ES: {
      'Alicante': [2.58, 3.54, 4.84, 6.08, 7.14, 7.57, 7.41, 6.56, 5.04, 3.84, 2.76, 2.24], // 38.35, -0.48
      'Barcelona': [2.2, 3.12, 4.42, 5.62, 6.64, 7.12, 6.99, 5.96, 4.47, 3.25, 2.35, 1.94], // 41.39, 2.17
      'Benidorm': [2.64, 3.57, 4.87, 6.12, 7.22, 7.6, 7.41, 6.54, 5.04, 3.86, 2.78, 2.3], // 38.54, -0.13
      'Málaga': [2.77, 3.81, 5.02, 6.14, 7.26, 7.87, 7.8, 6.96, 5.56, 4.12, 3.02, 2.47], // 36.72, -4.42
      'Torrevieja': [2.72, 3.68, 4.95, 6.19, 7.26, 7.67, 7.49, 6.63, 5.19, 3.98, 2.89, 2.37], // 37.98, -0.68
      'Valencia': [2.53, 3.44, 4.68, 5.88, 7.04, 7.43, 7.26, 6.3, 4.8, 3.69, 2.68, 2.2], // 39.47, -0.38
    },
    PT: {
      'Albufeira': [2.69, 3.63, 4.99, 6.12, 7.32, 7.8, 7.89, 7.16, 5.65, 4.03, 2.87, 2.35], // 37.09, -8.25
      'Faro': [2.74, 3.69, 5.06, 6.16, 7.37, 7.83, 7.97, 7.19, 5.68, 4.09, 2.92, 2.4], // 37.02, -7.93
      'Lagos': [2.71, 3.65, 5.01, 6.15, 7.4, 7.79, 7.89, 7.15, 5.68, 4.08, 2.88, 2.38], // 37.1, -8.67
      'Lisboa': [2.39, 3.29, 4.7, 5.79, 7.11, 7.54, 7.69, 6.98, 5.43, 3.75, 2.52, 2.15], // 38.72, -9.14
    },
    IE: {
      'Dublin': [0.74, 1.48, 2.68, 4.12, 5.19, 5.45, 4.76, 3.99, 2.99, 1.73, 0.88, 0.54], // 53.35, -6.26
    },
    NL: {
      'Amsterdam': [0.72, 1.5, 2.81, 4.46, 5.33, 5.66, 5.35, 4.53, 3.16, 1.75, 0.91, 0.53], // 52.37, 4.9
    },
    PL: {
      'Gdańsk': [0.61, 1.46, 2.63, 4.49, 5.59, 6.02, 5.43, 4.58, 3.13, 1.61, 0.7, 0.43], // 54.35, 18.65
    },
    SI: {
      'Bled': [1.31, 2.04, 3.53, 4.74, 5.09, 6.01, 5.86, 5, 3.59, 2.28, 1.29, 1.05], // 46.37, 14.11
    },
    GR: {
      'Athens': [2.39, 3.27, 4.65, 6.06, 6.83, 7.34, 7.57, 6.74, 5.26, 3.74, 2.54, 2.06], // 37.98, 23.73
    },
  };
  const sunlight = Object.assign({}, ...Object.values(sitesByCountry));
  const months = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');

  function parseDecimal(value, min, max) {
    const raw = value.trim().replace(',', '.');
    const number = /^\d+(?:\.\d+)?$/.test(raw) ? Number(raw) : NaN;
    return number >= min && number <= max ? number : null;
  }

  function estimate({ watts, hours, volts, loss, shade }) {
    const wh = watts * hours * (1 - loss / 100) * (1 - shade / 100);
    return { wh, ah: wh / volts };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { sitesByCountry, sunlight, parseDecimal, estimate };
    return;
  }

  const get = name => document.getElementById('sun-' + name);
  const country = get('country');
  const place = get('site');
  const countryNames = {SE:'Suecia', DK:'Dinamarca', NO:'Noruega', FI:'Finlandia', DE:'Alemania', AT:'Austria', CH:'Suiza', HR:'Croacia', IT:'Italia', FR:'Francia', ES:'España', PT:'Portugal', IE:'Irlanda', NL:'Países Bajos', PL:'Polonia', SI:'Eslovenia', GR:'Grecia'};
  const names = { København:'Copenhague', Stockholm:'Estocolmo', München:'Múnich', Berlin:'Berlín', Hamburg:'Hamburgo', Salzburg:'Salzburgo', Nice:'Niza', Paris:'París', Dublin:'Dublín', Amsterdam:'Ámsterdam', Athens:'Atenas', Lazise:'Lazise (lago de Garda)', Svolvær:'Svolvær (Lofoten)' };
  const cityName = name => names[name] || name;
  for (const code of Object.keys(sitesByCountry).sort((a,b) => countryNames[a].localeCompare(countryNames[b], 'es'))) {
    country.add(new Option(countryNames[code], code, code === 'SE', code === 'SE'));
  }
  function showCities() {
    const cities = Object.keys(sitesByCountry[country.value]);
    cities.sort((a,b) => cityName(a).localeCompare(cityName(b), 'es'));
    place.replaceChildren(...cities.map(city => new Option(cityName(city), city)));
    place.add(new Option('Radiación personalizada', 'custom'));
    if (country.value === 'SE') place.value = 'Varberg';
  }
  showCities();
  country.addEventListener('change', () => { showCities(); update(); });
  const fields = {
    watts: [1, 10000, 'Introduce una potencia de entre 1 y 10 000 Wp.'],
    hours: [0, 24, 'Introduce entre 0 y 24 horas solares pico.'],
    volts: [1, 100, 'Introduce una tensión de carga de entre 1 y 100 V.'],
    loss: [0, 100, 'Introduce un porcentaje de pérdidas de entre el 0 y el 100 %.'],
  };
  const format = (n, decimals = 2) => n.toLocaleString('es-ES', { maximumFractionDigits: decimals });
  const result = (n, decimals) => n > 0 && n < 10 ** -decimals
    ? '< ' + format(10 ** -decimals, decimals) : format(n, decimals);
  const chart = get('calendar').querySelector('.sun-months');
  const output = document.querySelector('.sun-yield');
  const choices = months.map((month, i) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'sun-month';
    input.value = i;
    input.checked = i === 6;
    const bar = document.createElement('span');
    bar.setAttribute('aria-hidden', 'true');
    label.append(input, bar, month.slice(0, 3));
    chart.append(label);
    return input;
  });

  function update() {
    const site = get('site').value;
    const custom = site === 'custom';
    const month = choices.findIndex(item => item.checked);
    const shade = Number(get('shade').value);
    const values = { shade };
    get('calendar').hidden = custom;
    get('custom').hidden = !custom;
    get('pct').textContent = shade + ' %';
    get('shade').setAttribute('aria-valuetext', shade + ' por ciento');
    if (!custom) {
      sunlight[site].forEach((hours, i) => {
        choices[i].setAttribute('aria-label', months[i] + ', ' + format(hours) + ' horas solares pico');
        choices[i].nextElementSibling.style.height = (hours * 5) + 'px';
      });
      values.hours = sunlight[site][month];
    }
    const errors = [];
    for (const [key, [min, max, message]] of Object.entries(fields)) {
      if (!custom && key === 'hours') continue;
      const parsed = parseDecimal(get(key).value, min, max);
      get(key).setAttribute('aria-invalid', String(parsed === null));
      if (parsed === null) errors.push(message);
      values[key] = parsed;
    }
    get('light').textContent = custom ? 'Usa un valor diario para la inclinación de tu panel.'
      : format(values.hours) + ' horas solares pico al día en ' + months[month] + ' en ' + cityName(site) + '.';
    get('error').hidden = !errors.length;
    get('error').textContent = errors.join(' ');
    output.hidden = errors.length > 0;
    if (errors.length) return;

    const { wh, ah } = estimate(values);
    get('period').textContent = custom ? 'Radiación personalizada · por día'
      : cityName(site) + ' en ' + months[month] + ' · media diaria';
    get('wh').textContent = result(wh, 0) + ' Wh';
    get('ah').textContent = result(ah, 1) + ' Ah';
    get('basis').textContent = 'Cálculo con ' + format(values.volts) + ' V, ' + format(values.loss) +
      ' % de pérdidas del sistema y ' + (shade ? shade + ' % de pérdida adicional.' : 'sin sombra local.');
  }

  get('site').addEventListener('change', update);
  get('calendar').addEventListener('change', update);
  for (const key of [...Object.keys(fields), 'shade']) {
    get(key).addEventListener('input', update);
  }
  window.addEventListener('pageshow', update);
  update();
  get('more').hidden = false;
  document.getElementById('solar-controls').hidden = false;
})();
