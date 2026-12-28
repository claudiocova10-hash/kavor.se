// Keep links shared before the series moved off the homepage working.
(() => {
  function openSeries() {
    const hash = location.hash;
    if (!/^#(?:luna-och-brunos-resor|luna-bruno-\d+[a-z]?|episode-\d+[a-z]?|series-title-\d+[a-z]?)$/.test(hash)) return;
    const target = new URL('luna-och-brunos-resor.html', location.href);
    target.search = location.search;
    if (hash !== '#luna-och-brunos-resor') target.hash = hash;
    location.replace(target.href);
  }
  openSeries();
  window.addEventListener('hashchange', openSeries);
})();
