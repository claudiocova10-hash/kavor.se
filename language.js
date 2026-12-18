(() => {
  const language = document.documentElement.lang;
  const pick = document.querySelector('.lang-pick');
  const controls = ['sun-country','sun-site','sun-watts','sun-hours','sun-volts','sun-loss','sun-shade','battery-ah','battery-level'];
  const get = id => document.getElementById(id);
  const panels = [...document.querySelectorAll('main details')];
  const months = [...document.querySelectorAll('input[name="sun-month"]')];
  const pref = 'kavor.web.language', transfer = 'kavor.web.switch';
  const safe = read => {try {return read()} catch {return null}};
  const preferred = safe(() => localStorage.getItem(pref));
  if (location.pathname === '/' && !location.search && !location.hash && ['en','es'].includes(preferred)) {
    location.replace('/' + preferred + '/');
    return;
  }
  const state = safe(() => JSON.parse(sessionStorage.getItem(transfer)));
  if (state?.path === location.pathname && Date.now() - state.at < 30000) {
    safe(() => sessionStorage.removeItem(transfer));
    for (const id of controls) {
      const field = get(id);
      if (!field || typeof state.inputs?.[id] !== 'string') continue;
      field.value = state.inputs[id];
      field.dispatchEvent(new Event(field.tagName === 'SELECT' ? 'change' : 'input',{bubbles:true}));
    }
    const selected = months.find(m => m.value === state.month);
    if (selected) {
      selected.checked = true;
      selected.dispatchEvent(new Event('change',{bubbles:true}));
    }
    panels.forEach((detail,i) => {detail.open = Boolean(state.open?.[i])});
    if (state.paused) document.querySelector('.motion-toggle')?.click();
    if (state.atTop !== true && state.section && get(state.section)) {
      const target = get(state.section);
      requestAnimationFrame(() => scrollTo({top:scrollY+target.getBoundingClientRect().top-state.y, behavior:'instant'}));
    }
  }
  for (const link of pick.querySelectorAll('a')) link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    safe(() => localStorage.setItem(pref,link.lang));
    if (language === link.lang) {event.preventDefault();return}
    if (location.pathname.endsWith('/account.html') && new URLSearchParams(location.search).get('mode') === 'recovery') {
      link.search = '?mode=recovery';
    }
    const anchor = location.hash;
    if (/^#[\w-]+$/.test(anchor) && get(anchor.slice(1))) {
      link.hash = /^#(sv|en|es)$/.test(anchor) ? '#' + link.lang : anchor;
    }
    if (get('languageSelect')) safe(() => localStorage.setItem('kavorAccountLanguage',link.lang));
    const section = [...document.querySelectorAll('main [id],main[id]')].filter(el => {
      const r = el.getBoundingClientRect();
      return r.height && r.top <= document.querySelector('.site-header').offsetHeight+80 && r.bottom > 0;
    }).pop();
    safe(() => sessionStorage.setItem(transfer, JSON.stringify({
      path:link.pathname, at:Date.now(), inputs:Object.fromEntries(controls.filter(get).map(id => [id, get(id).value])),
      month:months.find(m=>m.checked)?.value, open:panels.map(el => el.open),
      paused:document.body.classList.contains('motion-paused'), atTop:scrollY < 10,
      section:section?.id, y:section?.getBoundingClientRect().top
    })));
  });
})();
