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
// New pages include both films directly, even when JavaScript is disabled.
async function premiere() {
  const first = document.getElementById('luna-bruno-01');
  if (!first || document.getElementById('luna-bruno-02')) return;
  const elapsed = Date.now() - Date.parse('2026-12-23T19:00:00Z');
  if (elapsed < 0) {
    setTimeout(premiere, Math.min(-elapsed, 86400000));
    return;
  }
  const lang = document.documentElement.lang;
  const hashes = {
    sv: 'bvI4bcALb8VBIOqgeCjtdyKmCTOX2osuz12/zzErPg4=',
    en: 'LKNbdEcqfZC+LeRjb1V0seuZzEjCATsCwbMWJtFamLg=',
    es: 'DWsmvOOZN8ygvGim+YGMcabxZPR9p4YgFcMt1WViHT0='
  };
  if (!hashes[lang]) return;
  const raw = 'https://raw.githubusercontent.com/claudiocova10-hash/kavor.se/main';
  const base = '/assets/luna-bruno/';
  for (const host of (elapsed < 120000 ? [raw, ''] : ['', raw])) {
    try {
      const response = await fetch(host + base + '02-' + lang + '.html?release=' + Math.floor(elapsed / 5000), {
        credentials: 'omit', integrity: 'sha256-' + hashes[lang], referrerPolicy: 'no-referrer'
      });
      if (!response.ok) continue;
      const template = document.createElement('template');
      template.innerHTML = await response.text();
      const entry = template.content.querySelector('#luna-bruno-02');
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
          video.src = base + '02-vilken-otur.mp4';
        }, {once: true});
      }
      setupEpisode(entry.querySelector('.episode-player'));
      first.before(entry);
      first.closest('section').setAttribute('aria-labelledby', 'series-title-02');
      return;
    } catch { /* A missing or incomplete release must leave episode 1 usable. */ }
  }
  if (elapsed < 3600000) setTimeout(premiere, elapsed < 60000 ? 5000 : 30000);
}
premiere();
