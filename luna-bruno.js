function setupEpisode(player) {
  const film = player.querySelector('video');
  const start = player.querySelector('.episode-play');

  // Native controls work without JS. With JS the whole poster starts the film.
  function showControls() {
    start.hidden = true;
    film.controls = true;
  }

  start.addEventListener('click', () => {
    showControls();
    film.focus({ preventScroll: true });
    film.play().catch(() => { start.hidden = false; });
  });
  film.addEventListener('play', showControls);
  if (film.paused && !film.currentTime) {
    film.controls = false;
    start.hidden = false;
  }
}

document.querySelectorAll('.episode-player').forEach(setupEpisode);
document.querySelector('.travel-series')?.addEventListener('play', event => {
  for (const film of document.querySelectorAll('.episode-player video')) {
    if (film !== event.target && !film.paused) film.pause();
  }
}, true);

// Bridge the Pages build and CDN cache for visitors already on the homepage.
// New pages include all films directly, even when JavaScript is disabled.
async function premiere(id, previous, release, film, hashes) {
  const first = document.getElementById('luna-bruno-' + previous) || document.querySelector('.travel-series .episode');
  if (!first || document.getElementById('luna-bruno-' + id)) return;
  const elapsed = Date.now() - Date.parse(release);
  if (elapsed < 0) {
    setTimeout(() => premiere(id, previous, release, film, hashes), Math.min(-elapsed, 86400000));
    return;
  }
  const lang = document.documentElement.lang;
  if (!hashes[lang]) return;
  const raw = 'https://raw.githubusercontent.com/claudiocova10-hash/kavor.se/main';
  const base = '/assets/luna-bruno/';
  for (const host of (elapsed < 120000 ? [raw, ''] : ['', raw])) {
    try {
      const response = await fetch(host + base + id + '-' + lang + '.html?release=' + Math.floor(elapsed / 5000), {
        credentials: 'omit', integrity: 'sha256-' + hashes[lang], referrerPolicy: 'no-referrer'
      });
      if (!response.ok) continue;
      const template = document.createElement('template');
      template.innerHTML = await response.text();
      const entry = template.content.querySelector('#luna-bruno-' + id);
      if (host) {
        const video = entry.querySelector('video');
        video.crossOrigin = 'anonymous';
        for (const el of entry.querySelectorAll('video, track, video a')) {
          for (const attr of ['src', 'poster', 'href']) {
            const path = el.getAttribute(attr);
            if (path?.startsWith(base)) el.setAttribute(attr, host + path);
          }
        }
        video.addEventListener('error', () => {
          video.src = base + film;
        }, {once: true});
      }
      setupEpisode(entry.querySelector('.episode-player'));
      const latest = document.querySelector('.travel-series .episode');
      if (latest && latest.id > entry.id) {
        first.before(entry);
        return;
      }
      (latest || first).before(entry);
      first.closest('section').setAttribute('aria-labelledby', 'series-title-' + id);
      return;
    } catch { /* A missing or incomplete release must leave older episodes usable. */ }
  }
  if (elapsed < 3600000) setTimeout(() => premiere(id, previous, release, film, hashes), elapsed < 60000 ? 5000 : 30000);
}
premiere('02', '01', '2026-12-22T15:56:00Z', '02-vilken-otur.mp4', {
  sv: '5kfKkLLaJDp0rHNrfFP/bNHlPKnr97FOpvjbzA+C5D0=',
  en: 'LlACKUV3UxlrvYPddRpw/G6uGwvLlCxXfmw1rXIhMdE=',
  es: '17mXeyX/SSjF54nS3jbVP3TGmnhBCjQa4JHD3GtlKFk='
});
premiere('03', '02', '2026-12-28T17:00:00Z', '03-det-piper.mp4', {
  sv: 'rI/4lwf83SFkBBS/qbyJwZIRDc0jkyiVveWhKqHKALE=',
  en: 'Q1b7ZD04XJakuOSz9mMEDL+l9NR7DlEPDnDB9KUDeGY=',
  es: 'Krtaaa+l3p1saaZaSeAt91mZmL4CybYxjyYx8QBt73M='
});
premiere('03b', '03', '2026-12-31T17:00:00Z', '03b-nyarsloftet.mp4', {
  sv: '0FxvmtKNUw1bS7uLTwdsiHqmD8rNkgk+et8jWATcQcY=',
  en: '7PUjvGiqHFSZPJPn0DwXJCNuzlgWR9g8mwZyo5wA/5M=',
  es: 'YnErbsAth2BsYkPgLtZEdWCqvtWGqORVJvcTJx4P9d8='
});
premiere('04', '03', '2027-01-04T17:00:00Z', '04-det-ar-svinkallt.mp4', {
  sv: 'P8xt+bb4OtfUZdoxrgJt/HaW3ZvNx0Mnta4TeJk5DxQ=',
  en: 'NebrdKE+3MmHfCsoZVtaQTNgQSNKU3nPm8PYa3JBbf8=',
  es: 'hFtHUd7x0HQvxqk42+E/NRTLjcgzoKjxjh/eyz96Wzg='
});
premiere('05', '04', '2027-01-11T17:00:00Z', '05-har-du-glomt-nat.mp4', {
  sv: 'CynMfzPomOqZ67I95DrCbzv5wuumcA532j6jB0VV5gU=',
  en: 'QZ07nsgZPu9TxPJuLvK17HhMlCXjzYD9a2+e9PVIeqM=',
  es: 'Rbj5GRQ8D7tl7aARxHJ6sHstagdnJzPU+jU4cVB21dE='
});
premiere('06', '05', '2027-01-18T17:00:00Z', '06-dromhusbilen.mp4', {
  sv: 'OD0QOAELXMtV1tjiBopXeoHg1sDWXQCx2eVoefH8moU=',
  en: 'WspEgUzfU9qFMbQxPK2YBSkEG53DMNvsSAbjZ23J+cw=',
  es: '+An/e3DmswVzb1uWB7RyDkKC5YUWnheUlMoeh/FkDP0='
});
