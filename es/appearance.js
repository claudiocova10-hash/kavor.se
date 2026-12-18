(() => {
  const banner = document.querySelector('.social-banner');
  const track = banner.querySelector('.social-track');
  const toggle = banner.querySelector('.motion-toggle');

  // Four equal messages fill the strip. Only the original is read aloud.
  for (let i = 1; i < 4; i++) {
    const copy = track.firstElementChild.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    for (const link of copy.querySelectorAll('a')) link.tabIndex = -1;
    track.append(copy);
  }

  toggle.addEventListener('click', () => {
    const paused = document.body.classList.toggle('motion-paused');
    toggle.setAttribute('aria-label', paused
      ? 'Reanudar las imágenes y el texto en movimiento'
      : 'Pausar las imágenes y el texto en movimiento');
  });
  toggle.hidden = false;
  banner.classList.add('is-ready');
})();
