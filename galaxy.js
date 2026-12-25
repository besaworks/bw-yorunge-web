(() => {
  const layer = document.getElementById('galaxy');
  const video = layer.querySelector('video');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let fallback;
  const timeout = setTimeout(remove, 90000);

  function showStill() {
    clearTimeout(fallback);
    video.pause();
    layer.classList.add('complete');
  }

  function remove() {
    clearTimeout(timeout);
    clearTimeout(fallback);
    window.removeEventListener('flutter-first-frame', finish);
    video.pause();
    layer.remove();
  }

  function finish() {
    if (reduced) return remove();
    // Fade the playing frame itself. Switching to the poster here skips ahead.
    clearTimeout(fallback);
    layer.style.opacity = '0';
    setTimeout(remove, 360);
  }

  window.addEventListener('flutter-first-frame', finish, { once: true });
  if (reduced) return;

  video.muted = true;
  video.addEventListener('playing', () => clearTimeout(fallback), { once: true });
  video.addEventListener('error', showStill, { once: true });
  fallback = setTimeout(showStill, 1500);
  video.src = 'andromeda.mp4';
  // Keep a steady rotation across engine startup and hold the last frame on slow loads.
  video.defaultPlaybackRate = 1.5;
  video.playbackRate = 1.5;
  video.play().catch(showStill);
})();
