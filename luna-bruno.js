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
          video.src = base + (lang === 'sv' ? film : id + '-' + lang + '.mp4');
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
  en: 'ymyci0MAbur5sZ/iBLLCNL+5hmxZIYz5nxEDXjoZ2/0=',
  es: '+K6UDLpvaaMUmwANDu/N3Ljot9koNL12y5E6AGGYRP4='
});
premiere('03', '02', '2026-12-28T17:00:00Z', '03-det-piper.mp4', {
  sv: 'rI/4lwf83SFkBBS/qbyJwZIRDc0jkyiVveWhKqHKALE=',
  en: 'AZFzLSS9jxF+k61/lCvI7gJR0YYCuBI2X72fCNUbdJ0=',
  es: 'uqv+ocjBQB9iqt+V0jG16hYa1InHrzOKrrcJlwhDNZU='
});
premiere('03b', '03', '2026-12-31T17:00:00Z', '03b-nyarsloftet.mp4', {
  sv: '0FxvmtKNUw1bS7uLTwdsiHqmD8rNkgk+et8jWATcQcY=',
  en: '9u3s30F1RzoePA8dIu00DpL36YytZ586nTUhuCbDDyU=',
  es: '5lWiBIvKwMG5NFgJT7LL1HmMdPA8nZ4cP3dgPptpzMw='
});
premiere('04', '03', '2027-01-04T17:00:00Z', '04-det-ar-svinkallt.mp4', {
  sv: 'P8xt+bb4OtfUZdoxrgJt/HaW3ZvNx0Mnta4TeJk5DxQ=',
  en: 'y0U2HuXTlcqiVpfMpo379l6ECOH+uQ1VTj2/i64Sxzk=',
  es: '0xDPH8vpPNjh1haP2Un0Oci4s4uW5M+EDHztos+z/VI='
});
premiere('05', '04', '2027-01-11T17:00:00Z', '05-har-du-glomt-nat.mp4', {
  sv: 'CynMfzPomOqZ67I95DrCbzv5wuumcA532j6jB0VV5gU=',
  en: 'm5iVNwsKMXL56yJvE5JI+EztHZ65gHsjdj4hvBGQbIE=',
  es: 'MoYi0VYWFG+uhaKcLTgbdzFaDTP5b2YCuoy1ZihZEOA='
});
premiere('06', '05', '2027-01-18T17:00:00Z', '06-dromhusbilen.mp4', {
  sv: 'OD0QOAELXMtV1tjiBopXeoHg1sDWXQCx2eVoefH8moU=',
  en: 'ovBusuXC091pFTR2Lmvp+uFa3zVD08egRlaWmI5ENWQ=',
  es: 'vOxr2E6CMBDNoY7kx5NPS53kKxfkE3O1t4j2rEpu9e4='
});
