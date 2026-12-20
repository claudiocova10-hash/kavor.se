for (const player of document.querySelectorAll('.episode-player')) {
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
